import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import checkIfAnyDirectoryExists from './check-directory.js';

describe('checkIfAnyDirectoryExists', () => {
    const directories: string[] = [];
    let cwd: ReturnType<typeof vi.spyOn>;

    afterEach(() => {
        cwd?.mockRestore();
        directories.splice(0).forEach((directory) => fs.rmSync(directory, { recursive: true, force: true }));
        vi.restoreAllMocks();
    });

    function useTempDirectory() {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'next-quick-directory-'));
        directories.push(directory);
        cwd = vi.spyOn(process, 'cwd').mockReturnValue(directory);
        return directory;
    }

    it('returns true when the current directory contains a directory', () => {
        const directory = useTempDirectory();
        fs.mkdirSync(path.join(directory, 'nested'));

        expect(checkIfAnyDirectoryExists()).toBe(true);
    });

    it('returns false when the current directory contains only files', () => {
        const directory = useTempDirectory();
        fs.writeFileSync(path.join(directory, 'file.txt'), 'content');

        expect(checkIfAnyDirectoryExists()).toBe(false);
    });
});
