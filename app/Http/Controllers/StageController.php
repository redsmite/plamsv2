<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Stage;
use App\Models\User;
use App\Models\UserAssignmentStage;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StageController extends Controller
{
    public function index(Request $request)
    {
        $authUser = $request->attributes->get('auth_user');

        $stages = Stage::with(['assignedUsers.user', 'applications' => function ($q) {
                $q->where('isActive', 1)->where('isCompleted', 0);
            }])
            ->orderBy('stage_number')
            ->get()
            ->map(function ($stage) use ($authUser) {
                $appCount = $stage->applications->count();
                return [
                    'id'               => $stage->id,
                    'stage_name'       => $stage->stage_name,
                    'stage_number'     => $stage->stage_number,
                    'application_type' => $stage->application_type,
                    'working_days'     => $stage->working_days,
                    'isTimeStop'       => $stage->isTimeStop,
                    'application_count'=> $appCount,
                    'assigned_users'   => $stage->assignedUsers->map(fn($a) => [
                        'id'            => $a->user->id ?? null,
                        'employee_name' => $a->user->employee_name ?? 'N/A',
                        'user_type'     => $a->user->user_type ?? null,
                    ]),
                ];
            });

        return Inertia::render('Stages/Index', [
            'stages'   => $stages,
            'allUsers' => User::where('isActive', 1)->orderBy('employee_name')->get(['id', 'employee_name', 'user_type']),
        ]);
    }

    public function show(Request $request, int $id)
    {
        $stage    = Stage::with(['assignedUsers.user'])->findOrFail($id);
        $authUser = $request->attributes->get('auth_user');

        $applications = Application::with(['examiner', 'assignedTo'])
            ->where('stage_id', $id)
            ->where('isActive', 1)
            ->where('isCompleted', 0)
            ->orderBy('created_at')
            ->get()
            ->map(function ($a) use ($stage) {
                return [
                    'id'                 => $a->id,
                    'application_number' => $a->application_number,
                    'application_type'   => $a->application_type,
                    'applicant_name'     => $a->applicant_name,
                    'time_elapsed'       => $a->time_elapsed,
                    'date_filed'         => $a->date_filed?->format('Y-m-d'),
                    'isProtested'        => $a->isProtested,
                    'isRejected'         => $a->isRejected,
                    'deadline_status'    => Stage::getDeadlineStatus(
                        $a->time_elapsed ?? 0,
                        $stage->working_days
                    ),
                    'examiner'           => $a->examiner?->employee_name,
                ];
            });

        return Inertia::render('Stages/Show', [
            'stage'        => [
                'id'               => $stage->id,
                'stage_name'       => $stage->stage_name,
                'stage_number'     => $stage->stage_number,
                'application_type' => $stage->application_type,
                'working_days'     => $stage->working_days,
                'assigned_users'   => $stage->assignedUsers->map(fn($a) => [
                    'id'            => $a->user->id ?? null,
                    'employee_name' => $a->user->employee_name ?? 'N/A',
                    'user_type'     => $a->user->user_type ?? null,
                ]),
            ],
            'applications' => $applications,
        ]);
    }

    public function assignUser(Request $request, int $stageId)
    {
        $authUser = $request->attributes->get('auth_user');

        if (!$authUser->canManageUsers()) {
            return back()->with('error', 'Insufficient permissions.');
        }

        $validated = $request->validate([
            'user_id' => 'required|integer|exists:user,id',
        ]);

        $exists = UserAssignmentStage::where('stage_id', $stageId)
            ->where('user_id', $validated['user_id'])
            ->exists();

        if (!$exists) {
            UserAssignmentStage::create([
                'stage_id' => $stageId,
                'user_id'  => $validated['user_id'],
            ]);

            // Update stage_access on user
            $user = User::find($validated['user_id']);
            $currentAccess = $user->getStageAccessArray();
            if (!in_array($stageId, $currentAccess)) {
                $currentAccess[] = $stageId;
                $user->stage_access = implode(', ', $currentAccess);
                $user->save();
            }
        }

        return back()->with('success', 'User assigned to stage.');
    }

    public function removeUser(Request $request, int $stageId, int $userId)
    {
        $authUser = $request->attributes->get('auth_user');

        if (!$authUser->canManageUsers()) {
            return back()->with('error', 'Insufficient permissions.');
        }

        UserAssignmentStage::where('stage_id', $stageId)
            ->where('user_id', $userId)
            ->delete();

        return back()->with('success', 'User removed from stage.');
    }
}
