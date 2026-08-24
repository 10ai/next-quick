import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import checkEnvVars from './check-env-vars.js';

describe('checkEnvVars', () => {
    const directories: string[] = [];
    let cwd: ReturnType<typeof vi.spyOn>;

    afterEach(() => {
        cwd?.mockRestore();
        directories.splice(0).forEach((directory) => fs.rmSync(directory, { recursive: true, force: true }));
        vi.restoreAllMocks();
    });

    function useTempDirectory() {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'next-quick-env-'));
        directories.push(directory);
        cwd = vi.spyOn(process, 'cwd').mockReturnValue(directory);
        return directory;
    }

    it('returns false when .env.local is missing', () => {
        useTempDirectory();
        vi.spyOn(console, 'error').mockImplementation(() => undefined);

        expect(checkEnvVars(['API_KEY'])).toBe(false);
        expect(console.error).toHaveBeenCalledWith('.env.local file does not exist.');
    });

    it('returns true when all required variables are present', () => {
        const directory = useTempDirectory();
        fs.writeFileSync(path.join(directory, '.env.local'), 'API_KEY=secret\nDATABASE_URL=test');

        expect(checkEnvVars(['API_KEY', 'DATABASE_URL'])).toBe(true);
    });

    it('reports missing variables', () => {
        const directory = useTempDirectory();
        fs.writeFileSync(path.join(directory, '.env.local'), 'API_KEY=secret');
        vi.spyOn(console, 'error').mockImplementation(() => undefined);

        expect(checkEnvVars(['API_KEY', 'DATABASE_URL'])).toBe(false);
        expect(console.error).toHaveBeenCalledWith(expect.stringContaining('DATABASE_URL'));
    });
});
