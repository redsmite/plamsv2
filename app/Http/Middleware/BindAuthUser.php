<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;

class BindAuthUser
{
    public function handle(Request $request, Closure $next)
    {
        $userId = session('auth_user_id');

        if ($userId) {
            $user = User::with('assignedStages.stage')->find($userId);
            if ($user) {
                $request->attributes->set('auth_user', $user);
            }
        }

        return $next($request);
    }
}
