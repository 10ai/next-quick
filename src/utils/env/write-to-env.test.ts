import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import writeToEnv from './write-to-env.js';

describe('writeToEnv', () => {
    const directories: string[] = [];
    const originalCwd = process.cwd();

    afterEach(() => {
        process.chdir(originalCwd);
        directories.splice(0).forEach((directory) => fs.rmSync(directory, { recursive: true, force: true }));
        vi.restoreAllMocks();
    });

    function useTempDirectory() {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'next-quick-write-env-'));
        directories.push(directory);
        process.chdir(directory);
        return directory;
    }

    it('appends a key-value pair when .env.local exists', () => {
        const directory = useTempDirectory();
        fs.writeFileSync(path.join(directory, '.env.local'), 'EXISTING=value');

        writeToEnv('NEW_KEY', 'new-value');

        expect(fs.readFileSync(path.join(directory, '.env.local'), 'utf8')).toBe('EXISTING=value\nNEW_KEY=new-value\n');
    });

    it('logs an error when .env.local does not exist', () => {
        useTempDirectory();
        vi.spyOn(console, 'error').mockImplementation(() => undefined);

        writeToEnv('NEW_KEY', 'new-value');

        expect(console.error).toHaveBeenCalledWith(expect.stringContaining('file does not exist'));
    });

    it('logs failures while appending', () => {
        const directory = useTempDirectory();
        fs.mkdirSync(path.join(directory, '.env.local'));
        vi.spyOn(console, 'error').mockImplementation(() => undefined);

        writeToEnv('NEW_KEY', 'new-value');

        expect(console.error).toHaveBeenCalledWith(expect.stringContaining('Failed to write'));
    });
});
