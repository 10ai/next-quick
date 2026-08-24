import { execSync, ExecSyncOptions } from 'child_process';

/**
 * Runs a shell command, streaming its output to the terminal by default.
 */
export default function runCommand(cmd: string, options: ExecSyncOptions = {}) {
    execSync(cmd, { stdio: 'inherit', ...options });
}
