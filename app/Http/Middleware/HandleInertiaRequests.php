<?php

namespace App\Http\Middleware;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $userId = session('auth_user_id');
        $user   = $userId ? User::with('assignedStages.stage')->find($userId) : null;

        return array_merge(parent::share($request), [
            'auth' => [
                'user' => $user ? [
                    'id'             => $user->id,
                    'user_id'        => $user->user_id,
                    'employee_name'  => $user->employee_name,
                    'user_type'      => $user->user_type,
                    'stage_access'   => $user->stage_access,
                    'isActive'       => $user->isActive,
                    'assigned_stages' => $user->assignedStages->map(fn($a) => [
                        'stage_id'     => $a->stage_id,
                        'stage_name'   => $a->stage?->stage_name,
                        'stage_number' => $a->stage?->stage_number,
                    ])->values()->toArray(),
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error'   => fn () => $request->session()->get('error'),
            ],
        ]);
    }
}
