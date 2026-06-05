<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\ApplicantJoint;
use App\Models\ApplicationHistory;
use App\Models\Stage;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class ApplicationController extends Controller
{
    // =========================================================
    // LIST VIEWS
    // =========================================================

    public function allApplications(Request $request)
    {
        $query = Application::with(['stage', 'assignedTo', 'examiner'])
            ->where('isActive', 1)
            ->where('isCompleted', 0)
            ->where('isRejected', 0);

        $this->applyFilters($query, $request);

        $applications = $query->orderBy('created_at', 'desc')->paginate(20);

        return Inertia::render('Applications/All', [
            'applications' => $this->transformApplications($applications),
            'filters'      => $request->only(['search', 'type', 'stage_id']),
            'stages'       => Stage::orderBy('stage_number')->get(['id', 'stage_name', 'stage_number']),
        ]);
    }

    public function inbox(Request $request)
    {
        $authUser   = $request->attributes->get('auth_user');
        $myStageIds = $authUser->assignedStages->pluck('stage_id');

        $query = Application::with(['stage', 'assignedTo', 'examiner', 'jointApplicants'])
            ->where('isActive', 1)
            ->where('isCompleted', 0)
            ->where('isRejected', 0)
            ->whereIn('stage_id', $myStageIds);

        $this->applyFilters($query, $request);

        $applications = $query->orderByRaw(
            '(SELECT stage_number FROM stages WHERE stages.id = application.stage_id) ASC'
        )->paginate(30);

        $stages = Stage::whereIn('id', $myStageIds)->orderBy('stage_number')->get();

        return Inertia::render('Applications/Inbox', [
            'applications' => $this->transformApplications($applications),
            'myStages'     => $stages,
            'filters'      => $request->only(['search', 'stage_id']),
        ]);
    }

    public function completed(Request $request)
    {
        $applications = Application::with(['stage', 'examiner'])
            ->where('isCompleted', 1)
            ->orderBy('dateCompleted', 'desc')
            ->paginate(20);

        return Inertia::render('Applications/Completed', [
            'applications' => $this->transformApplications($applications),
        ]);
    }

    public function rejected(Request $request)
    {
        $applications = Application::with(['stage', 'examiner'])
            ->where('isRejected', 1)
            ->orderBy('dateRejected', 'desc')
            ->paginate(20);

        return Inertia::render('Applications/Rejected', [
            'applications' => $this->transformApplications($applications),
        ]);
    }

    public function endorsedSmd(Request $request)
    {
        $applications = Application::with(['stage', 'examiner'])
            ->where('isEndorsedSMD', 1)
            ->orderBy('dateEndorsedSMD', 'desc')
            ->paginate(20);

        return Inertia::render('Applications/EndorsedSmd', [
            'applications' => $this->transformApplications($applications),
        ]);
    }

    public function adr(Request $request)
    {
        $applications = Application::with(['stage', 'examiner'])
            ->where('isProtested', 1)
            ->orderBy('dateProtested', 'desc')
            ->paginate(20);

        return Inertia::render('Applications/Adr', [
            'applications' => $this->transformApplications($applications),
        ]);
    }

    // =========================================================
    // SHOW SINGLE APPLICATION
    // =========================================================

    public function show(Request $request, int $id)
    {
        $application = Application::with([
            'stage',
            'examiner',
            'investigator',
            'assignedBy',
            'assignedTo',
            'jointApplicants',
            'history.fromStage',
            'history.toStage',
            'history.actedBy',
        ])->findOrFail($id);

        // All stages for return-to list
        $stages = Stage::orderBy('stage_number')->get(['id', 'stage_name', 'stage_number', 'working_days']);

        $examiners = User::where('user_type', User::TYPE_EXAMINER)
            ->where('isActive', 1)
            ->orderBy('employee_name')
            ->get(['id', 'employee_name']);

        return Inertia::render('Applications/Show', [
            'application' => $this->transformSingleApplication($application),
            'stages'      => $stages,
            'examiners'   => $examiners,
        ]);
    }

    // =========================================================
    // CREATE APPLICATION
    // =========================================================

    public function store(Request $request)
    {
        $authUser = $request->attributes->get('auth_user');

        $validated = $request->validate([
            'application_type'      => 'required|in:RFPA,MSA,IGPSA',
            'rfpa_application_type' => 'required_if:application_type,RFPA|nullable|in:single,joint,multiple',
            'date_filed'            => 'required|date',
            'lot_no'                => 'nullable|integer',
            'block_no'              => 'nullable|integer',
            'survey_no'             => 'nullable|string|max:50',
            'area_sqm'              => 'nullable|numeric|min:0',
            'applicant_name'        => 'required|string|max:150',
            'applicant_sex'         => 'required|in:Male,Female',
            'spouse_name'           => 'nullable|string|max:150',
            'spouse_sex'            => 'nullable|in:Male,Female',
            'joint_applicants'              => 'nullable|array',
            'joint_applicants.*.applicant_name' => 'required|string|max:150',
            'joint_applicants.*.applicant_sex'  => 'required|in:Male,Female',
        ]);

        // Stage 1 is entry point for all application types
        $firstStage = Stage::where('stage_number', 1)->first();

        if (!$firstStage) {
            return back()->with('error', 'Stage 1 not found. Please run the StageSeeder: php artisan db:seed --class=StageSeeder');
        }

        $appNumber = Application::generateApplicationNumber($validated['application_type']);

        $application = Application::create([
            'application_type'      => $validated['application_type'],
            'rfpa_application_type' => $validated['rfpa_application_type'] ?? null,
            'application_number'    => $appNumber,
            'date_filed'            => $validated['date_filed'],
            'lot_no'                => $validated['lot_no'] ?? null,
            'block_no'              => $validated['block_no'] ?? null,
            'survey_no'             => $validated['survey_no'] ?? null,
            'area_sqm'              => $validated['area_sqm'] ?? null,
            'applicant_name'        => $validated['applicant_name'],
            'applicant_sex'         => $validated['applicant_sex'],
            'spouse_name'           => ($validated['rfpa_application_type'] === 'joint') ? ($validated['spouse_name'] ?? null) : null,
            'spouse_sex'            => ($validated['rfpa_application_type'] === 'joint') ? ($validated['spouse_sex'] ?? null) : null,
            'isActive'              => 1,
            'stage_id'              => $firstStage->id,
            'time_elapsed'          => 0,
            'returnCounter'         => 0,
        ]);

        // Save co-applicants for multiple type
        if (($validated['rfpa_application_type'] ?? null) === 'multiple' && !empty($validated['joint_applicants'])) {
            foreach ($validated['joint_applicants'] as $ja) {
                ApplicantJoint::create([
                    'application_id' => $application->id,
                    'applicant_name' => $ja['applicant_name'],
                    'applicant_sex'  => $ja['applicant_sex'],
                    'date_filed'     => $validated['date_filed'],
                ]);
            }
        }

        // Initial history entry
        ApplicationHistory::create([
            'application_id' => $application->id,
            'from_stage_id'  => null,
            'to_stage_id'    => $firstStage->id,
            'action'         => 'created',
            'acted_by'       => $authUser->id,
            'remarks'        => 'Application created',
            'days_elapsed'   => 0,
        ]);

        return redirect()->route('applications.show', $application->id)
            ->with('success', "Application {$appNumber} created and placed at Stage 1.");
    }

    // =========================================================
    // UPDATE APPLICATION (basic field edits — Stage 1 only)
    // =========================================================

    public function update(Request $request, int $id)
    {
        $application = Application::findOrFail($id);

        $validated = $request->validate([
            'date_filed'  => 'sometimes|date',
            'lot_no'      => 'nullable|integer',
            'block_no'    => 'nullable|integer',
            'survey_no'   => 'nullable|string|max:50',
            'area_sqm'    => 'nullable|numeric|min:0',
            'serial_no'   => 'nullable|string|max:50',
            'patent_no'   => 'nullable|string|max:50',
            'applicant_name' => 'sometimes|string|max:150',
            'applicant_sex'  => 'sometimes|in:Male,Female',
            'spouse_name'    => 'nullable|string|max:150',
            'spouse_sex'     => 'nullable|in:Male,Female',
        ]);

        $application->fill($validated)->save();

        return back()->with('success', 'Application updated successfully.');
    }

    // =========================================================
    // ADVANCE TO NEXT STAGE
    // =========================================================

    public function advance(Request $request, int $id)
    {
        $application = Application::with('stage')->findOrFail($id);
        $authUser    = $request->attributes->get('auth_user');

        if ($application->isCompleted) {
            return back()->with('error', 'Application is already completed.');
        }
        if ($application->isRejected) {
            return back()->with('error', 'Rejected applications cannot be advanced.');
        }

        $validated = $request->validate([
            'remarks'         => 'nullable|string|max:1000',
            'serial_no'       => 'nullable|string|max:50',
            'patent_no'       => 'nullable|string|max:50',
            'examiner_id'     => 'nullable|integer|exists:user,id',
            'investigator_id' => 'nullable|integer|exists:user,id',
        ]);

        $currentStageNum = $application->stage?->stage_number ?? 0;

        $nextStage = Stage::where('stage_number', $currentStageNum + 1)->first();

        if (!$nextStage) {
            return back()->with('error', 'No next stage exists. This may already be the final stage.');
        }

        // Stage 27: only RED or admin can approve
        if ($nextStage->stage_number == Application::STAGE_APPROVED) {
            if (!in_array($authUser->user_type, [User::TYPE_RED, User::TYPE_ADMIN])) {
                return back()->with('error', 'Only the Regional Executive Director (RED) can approve at Stage 27.');
            }
        }

        // Calculate days elapsed on current stage before moving
        $lastHistory = ApplicationHistory::where('application_id', $application->id)
            ->orderBy('created_at', 'desc')
            ->first();

        $daysOnCurrentStage = 0;
        if ($lastHistory) {
            $daysOnCurrentStage = (float) Carbon::parse($lastHistory->created_at)
                ->startOfDay()
                ->diffInDays(now()->startOfDay());
        }

        // Stage-specific field updates
        if (($validated['patent_no'] ?? null) && $nextStage->stage_number >= Application::STAGE_TIME_START) {
            $application->patent_no = $validated['patent_no'];
        }
        if (($validated['serial_no'] ?? null) && $nextStage->stage_number == Application::STAGE_SERIAL_INPUT) {
            $application->serial_no = $validated['serial_no'];
        }
        if (($validated['examiner_id'] ?? null) && in_array($nextStage->stage_number, [3, 12])) {
            $application->examiner_id = $validated['examiner_id'];
            $application->assigned_by = $authUser->id;
        }
        if ($validated['investigator_id'] ?? null) {
            $application->investigator_id = $validated['investigator_id'];
        }

        // Accumulate time_elapsed for RFPA from Stage 6 onwards
        if ($application->application_type === Application::TYPE_RFPA
            && $currentStageNum >= Application::STAGE_TIME_START
            && !$application->isProtested
        ) {
            $application->time_elapsed = (float)($application->time_elapsed ?? 0) + $daysOnCurrentStage;
        }

        // Log history before advancing
        ApplicationHistory::create([
            'application_id' => $application->id,
            'from_stage_id'  => $application->stage_id,
            'to_stage_id'    => $nextStage->id,
            'action'         => 'advance',
            'acted_by'       => $authUser->id,
            'remarks'        => $validated['remarks'] ?? null,
            'days_elapsed'   => $daysOnCurrentStage,
        ]);

        // Update stage and stage-specific flags
        $application->stage_id = $nextStage->id;

        if ($nextStage->stage_number == Application::STAGE_CENRO_DONE) {
            $application->isCENROCompleted   = 1;
            $application->dateCENROCompleted = now()->toDateString();
        }
        if ($nextStage->stage_number == Application::STAGE_APPROVED) {
            $application->isApproved  = 1;
            $application->dateApproved = now();
        }
        if ($nextStage->stage_number == Application::STAGE_COMPLETED) {
            $application->isCompleted   = 1;
            $application->dateCompleted = now();
        }

        $application->save();

        return back()->with('success', "Application advanced to Stage {$nextStage->stage_number}: {$nextStage->stage_name}.");
    }

    // =========================================================
    // RETURN TO PREVIOUS STAGE
    // =========================================================

    public function returnStage(Request $request, int $id)
    {
        $application = Application::with('stage')->findOrFail($id);
        $authUser    = $request->attributes->get('auth_user');

        $validated = $request->validate([
            'target_stage_id' => 'required|integer|exists:stages,id',
            'remarks'         => 'required|string|max:1000',
        ]);

        $targetStage       = Stage::findOrFail($validated['target_stage_id']);
        $currentStageNum   = $application->stage?->stage_number ?? 0;
        $targetStageNum    = $targetStage->stage_number;

        if ($targetStageNum >= $currentStageNum) {
            return back()->with('error', 'Target stage must be earlier than the current stage.');
        }

        // Days spent on current stage
        $lastHistory = ApplicationHistory::where('application_id', $application->id)
            ->orderBy('created_at', 'desc')
            ->first();

        $daysOnStage = $lastHistory
            ? (float) Carbon::parse($lastHistory->created_at)->startOfDay()->diffInDays(now()->startOfDay())
            : 0;

        // Add elapsed days to time_elapsed for RFPA
        if ($application->application_type === Application::TYPE_RFPA
            && $currentStageNum >= Application::STAGE_TIME_START
            && !$application->isProtested
        ) {
            $application->time_elapsed = (float)($application->time_elapsed ?? 0) + $daysOnStage;
        }

        ApplicationHistory::create([
            'application_id' => $application->id,
            'from_stage_id'  => $application->stage_id,
            'to_stage_id'    => $targetStage->id,
            'action'         => 'return',
            'acted_by'       => $authUser->id,
            'remarks'        => $validated['remarks'],
            'days_elapsed'   => $daysOnStage,
        ]);

        $application->stage_id      = $targetStage->id;
        $application->returnCounter = ($application->returnCounter ?? 0) + 1;
        $application->save();

        return back()->with('success', "Application returned to Stage {$targetStageNum}: {$targetStage->stage_name}. Return count: {$application->returnCounter}.");
    }

    // =========================================================
    // REJECT APPLICATION
    // =========================================================

    public function reject(Request $request, int $id)
    {
        $application = Application::findOrFail($id);
        $authUser    = $request->attributes->get('auth_user');

        if (!$authUser->canRejectApplications()) {
            return back()->with('error', 'You do not have permission to reject applications.');
        }

        $validated = $request->validate([
            'reason' => 'required|string|max:2000',
        ]);

        $application->update([
            'isRejected'     => 1,
            'dateRejected'   => now(),
            'reasonRejected' => $validated['reason'],
            'isActive'       => 0,
        ]);

        ApplicationHistory::create([
            'application_id' => $application->id,
            'from_stage_id'  => $application->stage_id,
            'to_stage_id'    => null,
            'action'         => 'rejected',
            'acted_by'       => $authUser->id,
            'remarks'        => $validated['reason'],
        ]);

        return back()->with('success', 'Application has been rejected.');
    }

    // =========================================================
    // PROTEST / ADR
    // =========================================================

    public function protest(Request $request, int $id)
    {
        $application = Application::findOrFail($id);
        $authUser    = $request->attributes->get('auth_user');

        $validated = $request->validate([
            'reason' => 'required|string|max:2000',
        ]);

        $application->update([
            'isProtested'     => 1,
            'dateProtested'   => now(),
            'reasonProtested' => $validated['reason'],
        ]);

        ApplicationHistory::create([
            'application_id' => $application->id,
            'from_stage_id'  => $application->stage_id,
            'to_stage_id'    => $application->stage_id,
            'action'         => 'protested',
            'acted_by'       => $authUser->id,
            'remarks'        => $validated['reason'],
        ]);

        return back()->with('success', 'Application filed for ADR. TAT counter paused.');
    }

    // =========================================================
    // ENDORSE TO SMD (Stage 9 — Geodetic Engineers only)
    // =========================================================

    public function endorseSmd(Request $request, int $id)
    {
        $application = Application::findOrFail($id);
        $authUser    = $request->attributes->get('auth_user');

        if (!$authUser->canEndorseSMD()) {
            return back()->with('error', 'Only Geodetic Engineers can endorse applications to SMD.');
        }

        $validated = $request->validate([
            'reason' => 'nullable|string|max:1000',
        ]);

        $application->update([
            'isEndorsedSMD'    => 1,
            'dateEndorsedSMD'  => now(),
            'reasonEndorsedSMD'=> $validated['reason'] ?? null,
        ]);

        ApplicationHistory::create([
            'application_id' => $application->id,
            'from_stage_id'  => $application->stage_id,
            'to_stage_id'    => $application->stage_id,
            'action'         => 'endorsed_smd',
            'acted_by'       => $authUser->id,
            'remarks'        => $validated['reason'] ?? 'Endorsed to SMD',
        ]);

        return back()->with('success', 'Application endorsed to SMD.');
    }

    // =========================================================
    // ASSIGN EXAMINER (Stages 3 & 12)
    // =========================================================

    public function assignExaminer(Request $request, int $id)
    {
        $application = Application::findOrFail($id);
        $authUser    = $request->attributes->get('auth_user');

        if (!$authUser->canAssignExaminer()) {
            return back()->with('error', 'You do not have permission to assign examiners.');
        }

        $validated = $request->validate([
            'examiner_id' => 'required|integer|exists:user,id',
        ]);

        $examiner = User::findOrFail($validated['examiner_id']);

        $application->update([
            'examiner_id' => $validated['examiner_id'],
            'assigned_by' => $authUser->id,
        ]);

        ApplicationHistory::create([
            'application_id' => $application->id,
            'from_stage_id'  => $application->stage_id,
            'to_stage_id'    => $application->stage_id,
            'action'         => 'assigned_examiner',
            'acted_by'       => $authUser->id,
            'remarks'        => "Examiner assigned: {$examiner->employee_name}",
        ]);

        return back()->with('success', "Examiner assigned: {$examiner->employee_name}.");
    }

    // =========================================================
    // PRIVATE HELPERS
    // =========================================================

    private function applyFilters($query, Request $request): void
    {
        if ($search = trim($request->get('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('application_number', 'like', "%{$search}%")
                  ->orWhere('applicant_name', 'like', "%{$search}%")
                  ->orWhere('survey_no', 'like', "%{$search}%")
                  ->orWhere('serial_no', 'like', "%{$search}%");
            });
        }
        if ($type = $request->get('type')) {
            $query->where('application_type', $type);
        }
        if ($stageId = $request->get('stage_id')) {
            $query->where('stage_id', $stageId);
        }
    }

    private function transformApplications($paginator): array
    {
        return [
            'data' => collect($paginator->items())->map(fn($a) => $this->transformSingleApplication($a))->values()->toArray(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page'    => $paginator->lastPage(),
                'total'        => $paginator->total(),
                'per_page'     => $paginator->perPage(),
            ],
        ];
    }

    private function transformSingleApplication(Application $a): array
    {
        $workingDays    = $a->stage?->working_days;
        $deadlineStatus = $workingDays
            ? Stage::getDeadlineStatus((float)($a->time_elapsed ?? 0), $workingDays)
            : 'none';

        $rfpaPct = 0;
        if ($a->application_type === Application::TYPE_RFPA && $a->time_elapsed > 0) {
            $rfpaPct = round(((float)$a->time_elapsed / Application::RFPA_MAX_DAYS) * 100, 1);
        }

        return [
            'id'                    => $a->id,
            'application_number'    => $a->application_number,
            'application_type'      => $a->application_type,
            'rfpa_application_type' => $a->rfpa_application_type,
            'date_filed'            => $a->date_filed?->format('Y-m-d'),
            'lot_no'                => $a->lot_no,
            'block_no'              => $a->block_no,
            'survey_no'             => $a->survey_no,
            'area_sqm'              => $a->area_sqm,
            'serial_no'             => $a->serial_no,
            'patent_no'             => $a->patent_no,
            'applicant_name'        => $a->applicant_name,
            'applicant_sex'         => $a->applicant_sex,
            'spouse_name'           => $a->spouse_name,
            'spouse_sex'            => $a->spouse_sex,
            'isActive'              => $a->isActive,
            'isRejected'            => (bool)$a->isRejected,
            'isProtested'           => (bool)$a->isProtested,
            'isEndorsedSMD'         => (bool)$a->isEndorsedSMD,
            'isCENROCompleted'      => (bool)$a->isCENROCompleted,
            'isApproved'            => (bool)$a->isApproved,
            'isCompleted'           => (bool)$a->isCompleted,
            'dateRejected'          => $a->dateRejected?->format('Y-m-d H:i'),
            'dateProtested'         => $a->dateProtested?->format('Y-m-d H:i'),
            'dateEndorsedSMD'       => $a->dateEndorsedSMD?->format('Y-m-d H:i'),
            'dateCENROCompleted'    => $a->dateCENROCompleted?->format('Y-m-d'),
            'dateApproved'          => $a->dateApproved?->format('Y-m-d H:i'),
            'dateCompleted'         => $a->dateCompleted?->format('Y-m-d H:i'),
            'reasonRejected'        => $a->reasonRejected,
            'reasonProtested'       => $a->reasonProtested,
            'reasonEndorsedSMD'     => $a->reasonEndorsedSMD,
            'time_elapsed'          => (float)($a->time_elapsed ?? 0),
            'rfpa_elapsed_pct'      => $rfpaPct,
            'returnCounter'         => $a->returnCounter ?? 0,
            'deadline_status'       => $deadlineStatus,
            'stage' => $a->stage ? [
                'id'           => $a->stage->id,
                'stage_name'   => $a->stage->stage_name,
                'stage_number' => $a->stage->stage_number,
                'working_days' => $a->stage->working_days,
            ] : null,
            'examiner' => $a->examiner ? [
                'id'            => $a->examiner->id,
                'employee_name' => $a->examiner->employee_name,
            ] : null,
            'investigator' => $a->investigator ? [
                'id'            => $a->investigator->id,
                'employee_name' => $a->investigator->employee_name,
            ] : null,
            'assigned_to' => $a->assignedTo ? [
                'id'            => $a->assignedTo->id,
                'employee_name' => $a->assignedTo->employee_name,
            ] : null,
            'joint_applicants' => isset($a->jointApplicants) ? $a->jointApplicants->map(fn($j) => [
                'id'             => $j->id,
                'applicant_name' => $j->applicant_name,
                'applicant_sex'  => $j->applicant_sex,
            ])->toArray() : [],
            'history' => isset($a->history) ? $a->history->map(fn($h) => [
                'id'          => $h->id,
                'action'      => $h->action,
                'from_stage'  => $h->fromStage?->stage_name,
                'to_stage'    => $h->toStage?->stage_name,
                'acted_by'    => $h->actedBy?->employee_name,
                'remarks'     => $h->remarks,
                'days_elapsed'=> $h->days_elapsed,
                'created_at'  => $h->created_at?->format('Y-m-d H:i'),
            ])->toArray() : [],
        ];
    }
}
