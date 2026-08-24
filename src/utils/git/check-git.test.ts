import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('child_process', () => ({ execSync: vi.fn() }));
vi.mock('inquirer', () => ({ default: { prompt: vi.fn() } }));

import { execSync } from 'child_process';
import inquirer from 'inquirer';
import { hasRemote, hasUnpushedChanges, isGitRepository, validateGitHubStatus } from './check-git.js';

const exec = vi.mocked(execSync);
const prompt = vi.mocked(inquirer.prompt);

const exitError = (code?: number): never => {
    throw new Error(`process.exit(${code})`);
};

afterEach(() => {
    vi.restoreAllMocks();
    exec.mockReset();
    prompt.mockReset();
});

describe('git checks', () => {
    it('checks whether the directory is a repository', () => {
        exec.mockImplementationOnce(() => '');
        expect(isGitRepository()).toBe(true);
        exec.mockImplementationOnce(() => {
            throw new Error('not a repository');
        });
        expect(isGitRepository()).toBe(false);
    });

    it('checks whether a remote is configured', () => {
        exec.mockReturnValueOnce('origin\n');
        expect(hasRemote()).toBe(true);
        exec.mockReturnValueOnce('  ');
        expect(hasRemote()).toBe(false);
        exec.mockImplementationOnce(() => {
            throw new Error('git unavailable');
        });
        expect(hasRemote()).toBe(false);
    });

    it('checks unpushed changes silently and verbosely', () => {
        exec.mockReturnValueOnce('');
        expect(hasUnpushedChanges(true)).toBe(false);
        exec.mockImplementationOnce(() => {
            throw new Error('dirty');
        });
        expect(hasUnpushedChanges(true)).toBe(true);
        exec.mockImplementationOnce(() => {
            throw new Error('dirty');
        });
        const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        expect(hasUnpushedChanges(false)).toBe(true);
        expect(warning).toHaveBeenCalledWith(expect.stringContaining('uncommitted changes'));
    });

    it('exits when the directory is not a repository', async () => {
        exec.mockImplementationOnce(() => {
            throw new Error('not a repository');
        });
        vi.spyOn(process, 'exit').mockImplementation(exitError);

        await expect(validateGitHubStatus()).rejects.toThrow('process.exit(1)');
    });

    it('exits when the repository has no remote', async () => {
        exec.mockReturnValueOnce('');
        exec.mockReturnValueOnce('');
        vi.spyOn(process, 'exit').mockImplementation(exitError);

        await expect(validateGitHubStatus()).rejects.toThrow('process.exit(1)');
    });

    it('prompts when changes exist and exits when the user declines', async () => {
        exec.mockReturnValueOnce('');
        exec.mockReturnValueOnce('origin\n');
        exec.mockImplementationOnce(() => {
            throw new Error('dirty');
        });
        prompt.mockResolvedValueOnce({ continue: false });
        vi.spyOn(process, 'exit').mockImplementation(exitError);

        await expect(validateGitHubStatus()).rejects.toThrow('process.exit(1)');
        expect(prompt).toHaveBeenCalledOnce();
    });

    it('resolves when the user confirms dirty changes', async () => {
        exec.mockReturnValueOnce('');
        exec.mockReturnValueOnce('origin\n');
        exec.mockImplementationOnce(() => {
            throw new Error('dirty');
        });
        prompt.mockResolvedValueOnce({ continue: true });

        await expect(validateGitHubStatus()).resolves.toBeUndefined();
    });

    it('resolves for a clean repository', async () => {
        exec.mockReturnValueOnce('');
        exec.mockReturnValueOnce('origin\n');
        exec.mockReturnValueOnce('');

        await expect(validateGitHubStatus()).resolves.toBeUndefined();
        expect(prompt).not.toHaveBeenCalled();
    });
});
