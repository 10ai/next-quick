import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('utils/read-config-file.js', () => ({ readConfig: vi.fn() }));

import { readConfig } from 'utils/read-config-file.js';
import createCommand from './createCommand.js';

const mockedReadConfig = vi.mocked(readConfig);

afterEach(() => {
    vi.restoreAllMocks();
    mockedReadConfig.mockReset();
});

describe('createCommand', () => {
    const plugins = {
        enabled: { install: vi.fn() },
        disabled: { install: vi.fn() },
    };

    it('returns the command configuration', () => {
        const pluginConfigFile = { name: 'config', plugins: {} };
        const action = vi.fn(async () => undefined);

        const command = createCommand({
            requiresProjectInitialized: false,
            plugins,
            pluginConfigFile,
            action,
        });

        expect(command.requiresProjectInitialized).toBe(false);
        expect(command.plugins).toBe(plugins);
        expect(command.pluginConfigFile).toBe(pluginConfigFile);
    });

    it('reads config when project initialization is required', async () => {
        mockedReadConfig.mockReturnValue({ projectPath: '/project' });
        const action = vi.fn(async () => undefined);
        const command = createCommand({
            requiresProjectInitialized: true,
            plugins,
            pluginConfigFile: { name: 'config', plugins: {} },
            action,
        });

        await command.execute();

        expect(mockedReadConfig).toHaveBeenCalledOnce();
        expect(action).toHaveBeenCalledWith({ plugins });
    });

    it('filters plugins explicitly disabled in the config file', async () => {
        const action = vi.fn(async () => undefined);
        const command = createCommand({
            requiresProjectInitialized: false,
            plugins,
            pluginConfigFile: { name: 'config', plugins: { disabled: false } },
            action,
        });

        await command.execute();

        expect(action).toHaveBeenCalledWith({ plugins: { enabled: plugins.enabled } });
    });

    it('keeps plugins absent from or enabled in the config file', async () => {
        const action = vi.fn(async () => undefined);
        const command = createCommand({
            requiresProjectInitialized: false,
            plugins,
            pluginConfigFile: { name: 'config', plugins: { enabled: true } },
            action,
        });

        await command.execute();

        expect(action).toHaveBeenCalledWith({ plugins });
    });
});
