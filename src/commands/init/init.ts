import fs from 'fs';
import path from 'path';
import inquirer from 'inquirer';
import { chdir } from 'process';
import installPlugins from 'utils/install-plugins.js';
import colors from 'picocolors';
import setupGitRepo from 'utils/git/setup-git-repo.js';
import createCommand from '../createCommand.js';
import { ICommand } from 'types/ICommand.js';
import allPlugins from './plugins/index.js';
import pluginConfigFile from './plugins/config.json';
import { log, logFailure, LogLevel, LogColor, command } from 'utils/logger.js';
import runCommand from 'utils/exec.js';
import { writeJsonFile } from 'utils/fs/json-file.js';
import writeProjectFile from 'utils/fs/write-project-file.js';

/**
 * Initializes a new project by prompting the user for a project name and a GitHub template.
 */

const initProject: ICommand = createCommand({
    requiresProjectInitialized: false,
    plugins: allPlugins,
    pluginConfigFile,
    action: async (context) => {
        const { cyan } = colors;
        try {
            const answers = await inquirer.prompt([
                {
                    type: 'input',
                    name: 'projectName',
                    message: 'Project name:',
                    validate: (input) => {
                        if (input.length === 0) {
                            return 'Project name cannot be empty.';
                        } else if (/^[a-z0-9-_]+$/.test(input)) {
                            if (fs.existsSync(input)) {
                                return 'A directory with this name already exists.';
                            }
                            return true;
                        }
                        return 'Project name must be all lowercase and can only include letters, numbers, underscores, and hyphens.';
                    },
                },
            ]);

            const projectName = answers.projectName;
            const projectPath = path.join(process.cwd(), projectName);
            const configPath = path.join(projectPath, '.nextquickrc');
            const defaultConfig = { projectName };

            if (!fs.existsSync(projectPath)) {
                fs.mkdirSync(projectPath, { recursive: true });
            }

            createNextApp(projectPath);

            chdir(projectPath);

            setupGitRepo(projectPath);

            // Create an .env.local file
            writeProjectFile('.env.local', '', { projectPath });

            installPlugins(context.plugins);

            runCommand('npm run prettier');

            writeJsonFile(configPath, defaultConfig);
            log(`Config file .nextquickrc created in ${configPath}`, LogLevel.checkmark, LogColor.cyan, true, true);
            log(`Project ${cyan(projectName)} initialized.`, LogLevel.checkmark);
            log(`Run ${command(`cd ${projectName}`)} then run ${command('next-quick')} to view new commands.`);
        } catch (error) {
            logFailure('Failed to initialize project', error);
        }
    },
});

function createNextApp(projectPath: string) {
    const FLAGS = '--use-npm --typescript --tailwind  --eslint --app --src-dir --import-alias "@/*"';
    runCommand(`npx create-next-app@latest . ${FLAGS}`, { cwd: projectPath });
}

export default initProject;
