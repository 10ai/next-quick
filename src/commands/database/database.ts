import createCommand from '../createCommand.js';
import pluginConfigFile from './plugins/config.json';
import allPlugins from './plugins/index.js';
import { PluginRegistry } from 'types/plugin.js';
import { ICommand } from 'types/ICommand.js';
import { selectOption } from 'utils/inquirer/prompts.js';
import { logFailure } from 'utils/logger.js';

/**
 * Adds a database to the project by prompting the user to select a database option.
 */
const addDatabase: ICommand = createCommand({
    requiresProjectInitialized: true,
    plugins: allPlugins,
    pluginConfigFile,
    action: async (context) => {
        const dbOptions = [
            { name: 'MongoDB', value: 'mongodb' },
            { name: 'Other - I will set up the database myself', value: 'other' },
            /* TODO
            // { name: 'MySQL', value: 'mysql' },
            // { name: 'PostgreSQL', value: 'postgresql' },
            */
        ];
        try {
            const selectedOption = await selectOption({
                message: 'Choose a database for your project:',
                options: dbOptions,
                name: 'database',
                invalidMessage: 'Invalid database selection.',
            });
            if (!selectedOption) {
                return;
            }
            await setupDatabase(selectedOption.value, context.plugins);
        } catch (error) {
            logFailure('Failed to add database', error);
        }
    },
});

async function setupDatabase(database: string, plugins: PluginRegistry) {
    const pluginsToInstall = [];
    switch (database) {
        case 'mongodb':
            pluginsToInstall.push('mongoose');
            plugins.mongoose.install({});
            break;
        case 'other':
            break;
        /* TODO
        // case 'mysql':
        //     packageToInstall = 'mysql2'; // or 'sequelize' for an ORM approach
        //     break;
        // case 'postgresql':
        //     packageToInstall = 'pg'; // or 'sequelize' for an ORM approach
        //     break;
        */
    }
    if (pluginsToInstall.length === 0) {
        console.log('No database package specified for installation.');
    }
}

export default addDatabase;
