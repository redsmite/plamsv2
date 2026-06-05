<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;

/**
 * Opens and maintains an SSH tunnel so the application can reach
 * the remote DENR NCR MySQL server through the local port 3307.
 *
 * Requires `sshpass` to be installed on the server.
 * sudo apt install sshpass   (Ubuntu/Debian)
 * brew install hudochenkov/sshpass/sshpass  (macOS)
 *
 * For production, consider using a persistent tunnel managed by
 * supervisord rather than opening a new process per-request.
 */
class SshTunnelService
{
    /** PID of the currently open tunnel process (within this PHP process). */
    private static ?int $pid = null;

    /** How many seconds to wait for the tunnel to be ready. */
    private const WAIT_SECONDS = 2;

    public static function open(): bool
    {
        // If we already have a live tunnel, reuse it.
        if (self::isAlive()) {
            return true;
        }

        $host      = env('SSH_TUNNEL_HOST');
        $port      = env('SSH_TUNNEL_PORT', 22);
        $user      = env('SSH_TUNNEL_USER');
        $password  = env('SSH_TUNNEL_PASSWORD');
        $localPort = env('SSH_TUNNEL_LOCAL_PORT', 3307);

        if (!$host || !$user) {
            Log::error('SshTunnelService: SSH_TUNNEL_HOST / SSH_TUNNEL_USER not set in .env');
            return false;
        }

        $cmd = sprintf(
            'sshpass -p %s ssh'
            . ' -o StrictHostKeyChecking=no'
            . ' -o BatchMode=no'
            . ' -o ConnectTimeout=10'
            . ' -o ServerAliveInterval=30'
            . ' -o ExitOnForwardFailure=yes'
            . ' -N'                              // no remote command
            . ' -L %d:127.0.0.1:3306'           // local_port:remote_mysql
            . ' %s@%s -p %d'                    // user@host -p ssh_port
            . ' > /dev/null 2>&1 & echo $!',    // background + print PID
            escapeshellarg($password),
            (int) $localPort,
            escapeshellarg($user),
            escapeshellarg($host),
            (int) $port
        );

        $output = [];
        exec($cmd, $output);

        $pid = isset($output[0]) && is_numeric(trim($output[0]))
            ? (int) trim($output[0])
            : null;

        if (!$pid) {
            Log::error('SshTunnelService: failed to start SSH tunnel process.');
            return false;
        }

        self::$pid = $pid;

        // Give the tunnel time to establish before the first DB query.
        sleep(self::WAIT_SECONDS);

        Log::info('SshTunnelService: tunnel opened.', ['pid' => $pid, 'local_port' => $localPort]);
        return true;
    }

    public static function close(): void
    {
        if (self::$pid && self::isAlive()) {
            posix_kill(self::$pid, SIGTERM);
            Log::info('SshTunnelService: tunnel closed.', ['pid' => self::$pid]);
        }
        self::$pid = null;
    }

    public static function isAlive(): bool
    {
        return self::$pid !== null && posix_kill(self::$pid, 0);
    }
}
