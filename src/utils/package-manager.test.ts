import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('child_process', () => ({ execSync: vi.fn() }));

import { execSync } from 'child_process';
import { NPM } from './package-manager.js';

afterEach(() => {
    vi.restoreAllMocks();
});

describe('NPM package manager', () => {
    it('runs install with inherited stdio', () => {
        NPM.install('lodash');

        expect(execSync).toHaveBeenCalledWith('npm install lodash', { stdio: 'inherit' });
    });

    it('runs dev install with inherited stdio', () => {
        NPM.installDev('typescript');

        expect(execSync).toHaveBeenCalledWith('npm install typescript -D', { stdio: 'inherit' });
    });
});
