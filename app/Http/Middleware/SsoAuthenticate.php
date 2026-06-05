<?php

namespace App\Http\Middleware;

use App\Services\SsoAuthService;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Session;

class SsoAuthenticate
{
    public function handle(Request $request, Closure $next)
    {
        // 1. Already authenticated in this PHP session — pass through
        if (Session::has('auth_user_id')) {
            return $next($request);
        }

        // 2. session_id provided in URL — try to authenticate
        $sessionId = $request->query('session_id');

        if ($sessionId) {
            $user = SsoAuthService::authenticate($sessionId);

            if ($user) {
                Session::put('auth_user_id', $user->id);
                Session::put('auth_session_id', $sessionId);

                // Strip session_id from URL cleanly via redirect
                $cleanUrl = $request->fullUrlWithoutQuery('session_id');
                return redirect($cleanUrl);
            }

            // Invalid session_id
            return redirect()->route('unauthorized')
                ->with('error', 'Invalid or expired session. Please log in through the DENR portal.');
        }

        // 3. No session at all — redirect to unauthorized page
        return redirect()->route('unauthorized');
    }
}
