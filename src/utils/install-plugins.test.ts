import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import installPlugins from './install-plugins.js';

describe('installPlugins', () => {
    const directories: string[] = [];
    let cwd: ReturnType<typeof vi.spyOn>;

    afterEach(() => {
        cwd?.mockRestore();
        directories.splice(0).forEach((directory) => fs.rmSync(directory, { recursive: true, force: true }));
        vi.restoreAllMocks();
    });

    function useTempDirectory() {
        const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'next-quick-plugins-'));
        directories.push(directory);
        cwd = vi.spyOn(process, 'cwd').mockReturnValue(directory);
        return directory;
    }

    it('installs every plugin and merges package JSON updates', () => {
        const directory = useTempDirectory();
        fs.writeFileSync(
            path.join(directory, 'package.json'),
            JSON.stringify({ dependencies: { existing: '1' }, private: false })
        );
        const firstInstall = vi.fn((updates) => {
            updates.dependencies = { added: '2' };
        });
        const secondInstall = vi.fn((updates) => {
            updates.private = true;
        });
        const failingInstall = vi.fn(() => {
            throw new Error('plugin failed');
        });
        vi.spyOn(console, 'error').mockImplementation(() => undefined);

        installPlugins({
            first: { install: firstInstall },
            second: { install: secondInstall },
            failing: { install: failingInstall },
        });

        expect(firstInstall).toHaveBeenCalledOnce();
        expect(secondInstall).toHaveBeenCalledOnce();
        expect(failingInstall).toHaveBeenCalledOnce();
        expect(console.error).toHaveBeenCalledWith('Failed to initialize plugin failing:', expect.any(Error));
        expect(JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8'))).toEqual({
            dependencies: { existing: '1', added: '2' },
            private: true,
        });
        expect(fs.readFileSync(path.join(directory, 'package.json'), 'utf8')).toContain('\n  "dependencies"');
    });

    it('returns early when package.json cannot be read', () => {
        const directory = useTempDirectory();
        const install = vi.fn();
        vi.spyOn(console, 'error').mockImplementation(() => undefined);

        installPlugins({ plugin: { install } });

        expect(install).toHaveBeenCalledOnce();
        expect(console.error).toHaveBeenCalledWith('Failed to read package.json:', expect.any(Error));
        expect(fs.readdirSync(directory)).toEqual([]);
    });
});
