import inquirer from 'inquirer';
import open from 'open';
import colors from 'picocolors';
import { log, LogLevel } from 'utils/logger.js';
import { toError } from 'utils/errors.js';

export async function askOpenPage(action: string, url: string) {
    const { cyan } = colors;
    const answers = await inquirer.prompt([
        {
            type: 'confirm',
            name: 'continue',
            message: `\n${action}: ${cyan(url)}\nOpen page now?`,
            default: true,
        },
    ]);
    if (!answers.continue) {
        process.exit(1);
    }
    try {
        await open(url);
    } catch (error) {
        // Not being able to launch a browser shouldn't abort setup, but the user has to know
        log(`Could not open ${cyan(url)}: ${toError(error).message}`, LogLevel.warn);
        log(`Please open ${cyan(url)} manually to continue.`, LogLevel.warn);
    }
}
