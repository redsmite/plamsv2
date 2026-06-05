<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Stage;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $authUser = $request->attributes->get('auth_user');

        // Overall stats
        $totalActive    = Application::where('isActive', 1)->where('isCompleted', 0)->count();
        $totalCompleted = Application::where('isCompleted', 1)->count();
        $totalRejected  = Application::where('isRejected', 1)->count();
        $totalProtested = Application::where('isProtested', 1)->count();
        $totalSMD       = Application::where('isEndorsedSMD', 1)->count();

        // Per application type stats
        $byType = Application::select('application_type', DB::raw('count(*) as total'))
            ->where('isActive', 1)
            ->groupBy('application_type')
            ->get();

        // Stage statistics (applications per stage)
        $stageStats = Stage::withCount(['applications as active_count' => function ($q) {
                $q->where('isActive', 1)->where('isCompleted', 0);
            }])
            ->orderBy('stage_number')
            ->get(['id', 'stage_name', 'stage_number', 'application_type', 'working_days']);

        // User's personal stats
        $myInboxCount = 0;
        $myStages     = [];

        if ($authUser) {
            $myStageIds = $authUser->assignedStages->pluck('stage_id');

            $myInboxCount = Application::where('isActive', 1)
                ->where('isCompleted', 0)
                ->whereIn('stage_id', $myStageIds)
                ->count();

            // Average time elapsed for user's stage
            $myStages = Stage::whereIn('id', $myStageIds)
                ->withCount(['applications as pending_count' => function ($q) {
                    $q->where('isActive', 1)->where('isCompleted', 0);
                }])
                ->get();
        }

        // RFPA average time elapsed
        $rfpaAvg = Application::where('application_type', 'RFPA')
            ->where('isActive', 1)
            ->avg('time_elapsed');

        // Recent applications (last 10)
        $recentApplications = Application::with(['stage', 'assignedTo'])
            ->where('isActive', 1)
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        // Overdue applications (RFPA time_elapsed > 120)
        $overdueCount = Application::where('application_type', 'RFPA')
            ->where('isActive', 1)
            ->where('isCompleted', 0)
            ->where('time_elapsed', '>', 120)
            ->count();

        return Inertia::render('Dashboard/Index', [
            'stats' => [
                'totalActive'    => $totalActive,
                'totalCompleted' => $totalCompleted,
                'totalRejected'  => $totalRejected,
                'totalProtested' => $totalProtested,
                'totalSMD'       => $totalSMD,
                'byType'         => $byType,
                'rfpaAvg'        => round($rfpaAvg ?? 0, 2),
                'overdueCount'   => $overdueCount,
                'myInboxCount'   => $myInboxCount,
            ],
            'stageStats'         => $stageStats,
            'myStages'           => $myStages,
            'recentApplications' => $recentApplications->map(fn($a) => [
                'id'               => $a->id,
                'application_number' => $a->application_number,
                'application_type' => $a->application_type,
                'applicant_name'   => $a->applicant_name,
                'stage_name'       => $a->stage?->stage_name,
                'stage_number'     => $a->stage?->stage_number,
                'time_elapsed'     => $a->time_elapsed,
                'date_filed'       => $a->date_filed?->format('Y-m-d'),
                'isRejected'       => $a->isRejected,
                'isProtested'      => $a->isProtested,
            ]),
        ]);
    }
}
