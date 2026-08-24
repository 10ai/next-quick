import { log, LogLevel } from 'utils/logger.js';

/**
 * Normalizes an unknown thrown value into an Error.
 */
export function toError(value: unknown): Error {
    return value instanceof Error ? value : new Error(String(value));
}

/**
 * Wraps an error with additional context, keeping the original message and stack.
 */
export function withContext(context: string, value: unknown): Error {
    const error = toError(value);
    const wrapped = new Error(`${context}: ${error.message}`);
    wrapped.stack = error.stack;
    return wrapped;
}

/**
 * Runs a command, reporting any failure to the user and exiting with a non-zero code.
 */
export async function runCommand(name: string, execute: () => Promise<void>) {
    try {
        await execute();
    } catch (error) {
        log(`Command ${name} failed: ${toError(error).message}`, LogLevel.error, undefined, true);
        process.exitCode = 1;
    }
}
