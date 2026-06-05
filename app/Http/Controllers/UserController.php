<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\UserAssignmentStage;
use App\Models\Stage;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $authUser = $request->attributes->get('auth_user');

        if (!$authUser->canManageUsers()) {
            abort(403, 'Insufficient permissions.');
        }

        $users = User::with('assignedStages.stage')
            ->orderBy('employee_name')
            ->paginate(20);

        $stages = Stage::orderBy('stage_number')->get(['id', 'stage_name', 'stage_number']);

        return Inertia::render('Users/Index', [
            'users'  => $users->map(fn($u) => [
                'id'             => $u->id,
                'employee_name'  => $u->employee_name,
                'user_type'      => $u->user_type,
                'stage_access'   => $u->stage_access,
                'isActive'       => $u->isActive,
                'assigned_stages'=> $u->assignedStages->map(fn($a) => [
                    'stage_id'     => $a->stage_id,
                    'stage_name'   => $a->stage?->stage_name,
                    'stage_number' => $a->stage?->stage_number,
                ]),
            ]),
            'pagination' => [
                'current_page' => $users->currentPage(),
                'last_page'    => $users->lastPage(),
                'total'        => $users->total(),
            ],
            'stages' => $stages,
            'userTypes' => [
                'admin', 'red', 'ard-ts', 'division_chief',
                'section_chief', 'unit_head', 'examiner',
                'investigator', 'geodetic_engineer', 'employee',
            ],
        ]);
    }

    public function toggleActive(Request $request, int $id)
    {
        $authUser = $request->attributes->get('auth_user');

        if (!$authUser->canActivateUsers()) {
            return back()->with('error', 'Insufficient permissions to activate/deactivate users.');
        }

        $user = User::findOrFail($id);
        $user->isActive = !$user->isActive;
        $user->save();

        $status = $user->isActive ? 'activated' : 'deactivated';
        return back()->with('success', "User {$user->employee_name} {$status}.");
    }

    public function updateType(Request $request, int $id)
    {
        $authUser = $request->attributes->get('auth_user');

        if (!$authUser->canManageUsers()) {
            return back()->with('error', 'Insufficient permissions.');
        }

        $validated = $request->validate([
            'user_type' => 'required|in:admin,red,ard-ts,division_chief,section_chief,unit_head,examiner,investigator,geodetic_engineer,employee',
        ]);

        $user = User::findOrFail($id);

        // Prevent upgrading to same or higher level than current auth user
        $targetLevel = User::HIERARCHY[$validated['user_type']] ?? 0;
        if ($targetLevel >= $authUser->getHierarchyLevel() && $authUser->user_type !== 'admin') {
            return back()->with('error', 'Cannot assign a user type equal to or higher than your own level.');
        }

        $user->user_type = $validated['user_type'];
        $user->save();

        return back()->with('success', 'User type updated.');
    }
}
