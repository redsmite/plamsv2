<?php

namespace App\Console\Commands;

use App\Models\Application;
use App\Models\ApplicationHistory;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class UpdateTatCommand extends Command
{
    protected $signature   = 'plams:update-tat';
    protected $description = 'Update time_elapsed for all active RFPA applications (run daily via scheduler)';

    public function handle(): int
    {
        $this->info('Updating TAT for active RFPA applications…');

        // Only RFPA, active, not completed, not protested (ADR stops the count)
        $applications = Application::with(['stage'])
            ->where('application_type', 'RFPA')
            ->where('isActive', 1)
            ->where('isCompleted', 0)
            ->where('isProtested', 0)       // ADR pauses TAT
            ->whereNotNull('stage_id')
            ->get();

        $updated   = 0;
        $overdue   = 0;

        foreach ($applications as $app) {
            $stageNum = $app->stage?->stage_number ?? 0;

            // TAT only counts from Stage 6 onwards
            if ($stageNum < 6) {
                continue;
            }

            // Find when this app last moved into its current stage
            $lastMove = ApplicationHistory::where('application_id', $app->id)
                ->where('to_stage_id', $app->stage_id)
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$lastMove) {
                continue;
            }

            // Days elapsed since entering the current stage
            $daysInCurrentStage = Carbon::parse($lastMove->created_at)
                ->startOfDay()
                ->diffInDays(now()->startOfDay());

            // Increment time_elapsed by 1 working day
            $app->time_elapsed = ($app->time_elapsed ?? 0) + 1;
            $app->save();

            $updated++;

            if ($app->time_elapsed > Application::RFPA_MAX_DAYS) {
                $overdue++;
                Log::warning("PLAMS TAT OVERDUE: Application #{$app->id} ({$app->application_number}) — {$app->time_elapsed} days elapsed.");
            }
        }

        $this->info("Done. Updated: {$updated} applications. Overdue: {$overdue}.");
        return Command::SUCCESS;
    }
}
