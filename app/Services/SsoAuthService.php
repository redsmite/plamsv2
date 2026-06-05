<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class SsoAuthService
{
    /**
     * Authenticate via SSO session_id.
     *
     * Flow:
     *  1. Open SSH tunnel to remote server (if not already open)
     *  2. Query core_session on remote denr_ncr DB for the session_id
     *  3. Match core_session.userid → plamsv2.user.user_id
     *  4. Return active local User or null
     */
    public static function authenticate(string $sessionId): ?User
    {
        try {
            // Open SSH tunnel before querying remote DB
            SshTunnelService::open();

            // Query remote SSO DB
            $session = DB::connection('sso')
                ->table('core_session')
                ->where('session_id', $sessionId)
                ->first();

            if (!$session) {
                Log::warning('SSO: session_id not found', ['session_id' => substr($sessionId, 0, 8).'…']);
                return null;
            }

            // core_session may use 'userid' or 'user_id'
            $remoteUserId = $session->userid ?? $session->user_id ?? null;

            if (!$remoteUserId) {
                Log::warning('SSO: no userid in session record', ['session_id' => substr($sessionId, 0, 8).'…']);
                return null;
            }

            // Find matching local user
            $user = User::where('user_id', $remoteUserId)
                ->where('isActive', 1)
                ->first();

            if (!$user) {
                Log::warning('SSO: local user not found or inactive', [
                    'remote_user_id' => $remoteUserId,
                ]);
                return null;
            }

            Log::info('SSO: authenticated', [
                'employee_name' => $user->employee_name,
                'user_type'     => $user->user_type,
            ]);

            return $user;

        } catch (\Exception $e) {
            Log::error('SSO authentication error: '.$e->getMessage(), [
                'exception' => get_class($e),
            ]);
            return null;
        }
    }
}
