import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('child_process', () => ({ execSync: vi.fn() }));

import { execSync } from 'child_process';
import setupGitRepo from './setup-git-repo.js';

afterEach(() => {
    vi.restoreAllMocks();
});

describe('setupGitRepo', () => {
    const directories: string[] = [];

    afterEach(() => {
        directories.splice(0).forEach((directory) => fs.rmSync(directory, { recursive: true, force: true }));
    });

    function createDirectory() {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'next-quick-git-'));
        directories.push(directory);
        return directory;
    }

    it('does not initialize an existing repository', () => {
        const directory = createDirectory();
        fs.mkdirSync(path.join(directory, '.git'));

        setupGitRepo(directory);

        expect(execSync).not.toHaveBeenCalled();
    });

    it('initializes a directory without a git repository', () => {
        const directory = createDirectory();

        setupGitRepo(directory);

        expect(execSync).toHaveBeenCalledWith('git init', { cwd: directory, stdio: 'inherit' });
    });
});
