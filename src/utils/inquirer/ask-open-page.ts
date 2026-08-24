import open from 'open';
import colors from 'picocolors';
import { confirmPrompt } from 'utils/inquirer/prompts.js';

export async function askOpenPage(action: string, url: string) {
    const { cyan } = colors;
    const confirmed = await confirmPrompt(`\n${action}: ${cyan(url)}\nOpen page now?`);
    if (!confirmed) {
        process.exit(1);
    }
    open(url);
}
