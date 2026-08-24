import { afterEach, describe, expect, it, vi } from 'vitest';
import { command, log, LogColor, LogLevel } from './logger.js';

describe('logger', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('formats commands with their text', () => {
        expect(command('npm install')).toContain('npm install');
    });

    it('logs each level and routes errors to stderr', () => {
        const output = vi.spyOn(console, 'log').mockImplementation(() => undefined);
        const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

        log('success', LogLevel.success);
        log('check', LogLevel.checkmark);
        log('warning', LogLevel.warn);
        log('failure', LogLevel.error);
        log('command', LogLevel.command);
        log('plain', LogLevel.default);

        expect(output.mock.calls.map(([text]) => text).join('\n')).toContain('Success!');
        expect(output.mock.calls.map(([text]) => text).join('\n')).toContain('✔');
        expect(output.mock.calls.map(([text]) => text).join('\n')).toContain('⚠');
        expect(output.mock.calls.map(([text]) => text).join('\n')).toContain('command');
        expect(output.mock.calls.map(([text]) => text).join('\n')).toContain('plain');
        expect(error).toHaveBeenCalledWith(expect.stringContaining('✖ Error: failure'));
    });

    it('supports every text color without relying on terminal color output', () => {
        const output = vi.spyOn(console, 'log').mockImplementation(() => undefined);

        [LogColor.green, LogColor.red, LogColor.cyan, LogColor.yellow, LogColor.white, LogColor.default].forEach(
            (color) => log('colored text', LogLevel.default, color)
        );

        expect(output).toHaveBeenCalledTimes(6);
        output.mock.calls.forEach(([text]) => expect(text).toContain('colored text'));
    });

    it('adds optional newlines before and after a message', () => {
        const output = vi.spyOn(console, 'log').mockImplementation(() => undefined);

        log('message', LogLevel.default, LogColor.default, true, true);

        expect(output.mock.calls).toEqual([[''], ['message'], ['']]);
    });
});
