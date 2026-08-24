import createCommand from '../createCommand.js';
import pluginConfigFile from './plugins/config.json';

import allPlugins from './plugins/index.js';
import { ICommand } from 'types/ICommand.js';
import { log, logFailure } from 'utils/logger.js';
import { selectOption } from 'utils/inquirer/prompts.js';
import colors from 'picocolors';

/**
 * Auth command to set up authentication for the project
 */
const auth: ICommand = createCommand({
    requiresProjectInitialized: true,
    plugins: allPlugins,
    pluginConfigFile,
    action: async (context) => {
        const plugins = context.plugins;
        const authOptions = [
            { name: 'Kinde (Recommended) https://kinde.com/', value: 'kinde' },
            { name: 'Other - I will set up auth myself', value: 'other' },
        ];
        try {
            const selectedOption = await selectOption({
                message: 'Choose an authentication option for your project:',
                options: authOptions,
                name: 'auth',
                invalidMessage: 'Invalid auth selection.',
            });
            if (!selectedOption) {
                return;
            }
            const { cyan } = colors;
            log(`Setting up ${cyan(selectedOption.name)} for your project...`);
            switch (selectedOption.value) {
                case 'kinde':
                    plugins.kinde.install({});
                    break;
                case 'other':
                    break;
            }
        } catch (error) {
            logFailure('Failed to add auth', error);
        }
    },
});

export default auth;
