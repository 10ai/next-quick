import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('templateCopyTransfer', () => {
    const directories: string[] = [];

    afterEach(async () => {
        await Promise.all(directories.splice(0).map((directory) => fs.rm(directory, { recursive: true, force: true })));
        vi.restoreAllMocks();
    });

    it('recursively copies fixture files and trims slash delimiters', async () => {
        const targetRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'next-quick-transfer-'));
        directories.push(targetRoot);
        const fixtureRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'template', 'fixture');
        directories.push(path.dirname(fixtureRoot));
        await fs.mkdir(path.join(fixtureRoot, 'nested', 'deep'), { recursive: true });
        await fs.writeFile(path.join(fixtureRoot, 'root.txt'), 'root');
        await fs.writeFile(path.join(fixtureRoot, 'nested', 'deep', 'file.txt'), 'nested');
        const cwd = vi.spyOn(process, 'cwd').mockReturnValue(targetRoot);
        const { default: templateCopyTransfer } = await import('./template-copy-transfer.js');

        await templateCopyTransfer('/fixture/', '/output/');

        expect(cwd).toHaveBeenCalled();
        expect(await fs.readFile(path.join(targetRoot, 'output', 'root.txt'), 'utf8')).toBe('root');
        expect(await fs.readFile(path.join(targetRoot, 'output', 'nested', 'deep', 'file.txt'), 'utf8')).toBe('nested');
    });
});
