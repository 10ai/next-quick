import inquirer from 'inquirer';
import createCommand from '../createCommand.js';
import pluginConfigFile from './plugins/config.json';
import allPlugins from './plugins/index.js';
import { PluginRegistry } from 'types/plugin.js';
import { ICommand } from 'types/ICommand.js';
import { withContext } from 'utils/errors.js';
import { requirePlugin } from 'utils/install-plugins.js';
import { log } from 'utils/logger.js';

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
        const answers = await inquirer.prompt([
            {
                type: 'list',
                name: 'database',
                message: 'Choose a database for your project:',
                choices: dbOptions.map((db) => db.name),
            },
        ]);

        const selectedOption = dbOptions.find((db) => db.name === answers.database);
        if (!selectedOption) {
            throw new Error(`Invalid database selection: ${answers.database}`);
        }
        // console.log(`Setting up ${selectedOption.name} for your project...`);
        await setupDatabase(selectedOption.value, context.plugins);
    },
});

async function setupDatabase(database: string, plugins: PluginRegistry) {
    const pluginsToInstall = [];
    switch (database) {
        case 'mongodb':
            pluginsToInstall.push('mongoose');
            try {
                await requirePlugin(plugins, 'mongoose').install({});
            } catch (error) {
                throw withContext('Failed to set up MongoDB', error);
            }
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
    if (pluginsToInstall.length > 0) {
        // try {
        //     console.log(`Installing ${packageToInstall} in ${projectPath}...`);
        //     // NPM.install(packageToInstall);
        //     console.log(`${packageToInstall} installed successfully.`);
        // } catch (error) {
        //     console.error(`Error installing ${packageToInstall}:`, error);
        // }
    } else {
        log('No database package specified for installation.');
    }
}

export default addDatabase;
