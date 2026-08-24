import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextquickRcExists, readConfig } from './read-config-file.js';

const exitError = (code?: number): never => {
    throw new Error(`process.exit(${code})`);
};

describe('read config file', () => {
    const directories: string[] = [];
    let cwd: ReturnType<typeof vi.spyOn>;

    afterEach(() => {
        cwd?.mockRestore();
        directories.splice(0).forEach((directory) => fs.rmSync(directory, { recursive: true, force: true }));
        vi.restoreAllMocks();
    });

    function useTempDirectory() {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'next-quick-config-'));
        directories.push(directory);
        cwd = vi.spyOn(process, 'cwd').mockReturnValue(directory);
        return directory;
    }

    it('returns the config path when .nextquickrc exists', () => {
        const directory = useTempDirectory();
        fs.writeFileSync(path.join(directory, '.nextquickrc'), '{}');

        expect(nextquickRcExists()).toBe(path.join(directory, '.nextquickrc'));
    });

    it('returns false when .nextquickrc is absent', () => {
        useTempDirectory();

        expect(nextquickRcExists()).toBe(false);
    });

    it('reads valid JSON config', () => {
        const directory = useTempDirectory();
        fs.writeFileSync(path.join(directory, '.nextquickrc'), '{"projectPath":"demo"}');

        expect(readConfig()).toEqual({ projectPath: 'demo' });
    });

    it('exits when JSON is malformed', () => {
        const directory = useTempDirectory();
        fs.writeFileSync(path.join(directory, '.nextquickrc'), '{');
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        vi.spyOn(process, 'exit').mockImplementation(exitError);

        expect(() => readConfig()).toThrow('process.exit(1)');
    });

    it('exits when the config file is missing', () => {
        useTempDirectory();
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
        vi.spyOn(process, 'exit').mockImplementation(exitError);

        expect(() => readConfig()).toThrow('process.exit(1)');
    });
});
