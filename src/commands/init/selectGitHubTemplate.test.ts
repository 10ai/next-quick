import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('utils/exec-async.js', () => ({ default: vi.fn() }));

import template from './selectGitHubTemplate.js';

describe('GitHub template selection', () => {
    const directories: string[] = [];

    afterEach(() => {
        directories.splice(0).forEach((directory) => fs.rmSync(directory, { recursive: true, force: true }));
        vi.restoreAllMocks();
    });

    it('creates the default README and config for None', async () => {
        const projectPath = fs.mkdtempSync(path.join(os.tmpdir(), 'next-quick-template-'));
        directories.push(projectPath);
        const target = path.join(projectPath, 'project');

        await template.action({ template: 'None' }, 'my-project', target);

        expect(fs.readFileSync(path.join(target, 'README.md'), 'utf8')).toBe(
            '# my-project\n\nProject initialized with NextJS CLI.'
        );
        expect(fs.readFileSync(path.join(target, 'config.json'), 'utf8')).toBe('{}');
    });

    it('reports an invalid template selection', async () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

        await template.action({ template: 'unknown' }, 'my-project', '/tmp/project');

        expect(error).toHaveBeenCalledWith('Invalid template selected.');
    });
});
