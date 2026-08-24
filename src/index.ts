#!/usr/bin/env node

import { program } from 'commander';
import initProject from './commands/init/init.js';
import addDatabase from './commands/database/database.js';
import deploy from './commands/deploy/deploy.js';
import auth from './commands/auth/auth.js';
import { nextquickRcExists } from 'utils/read-config-file.js';
import checkIfAnyDirectoryExists from 'utils/check-directory.js';
import { runCommand, toError } from 'utils/errors.js';
import colors from 'picocolors';
import { ICommand } from 'types/ICommand.js';
import { log, LogLevel } from 'utils/logger.js';

// Safety net so unexpected failures surface with a non-zero exit code instead of being swallowed
process.on('unhandledRejection', (reason) => {
    log(toError(reason).message, LogLevel.error);
    process.exit(1);
});
process.on('uncaughtException', (error) => {
    log(toError(error).message, LogLevel.error);
    process.exit(1);
});

program.name('next-quick').description('CLI to initialize and set up volunteer management systems');

const runner = (name: string, cmd: ICommand) => () => runCommand(name, () => cmd.execute());

const { green } = colors;
// Only show init command if .nextquickrc does not exist
if (!nextquickRcExists()) {
    program
        .command('init')
        .description('Initialize a new volunteer management project')
        .action(runner('init', initProject));
    // Case for if they created a project but haven't cd into it yet
    // If a directory exists, add help text to the end of message to remind them to cd into the project directory
    if (checkIfAnyDirectoryExists()) {
        program.addHelpText(
            'after',
            `\n${green(`* If you've already initialized a project, make sure to cd into the project directory before running any other commands.`)}\n`
        );
    }
} else {
    // Only show rest of commands if .nextquickrc exists
    program.command('deploy').description('Deploy the project').action(runner('deploy', deploy));
    program.command('database').description('Add a database to the project').action(runner('database', addDatabase));
    program.command('auth').description('Add authentication to the project').action(runner('auth', auth));
}

program.parse(process.argv);
