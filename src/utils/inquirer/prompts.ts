import inquirer from 'inquirer';
import { log, LogLevel } from 'utils/logger.js';

interface NamedOption {
    name: string;
}

/**
 * Asks a yes/no question.
 */
export async function confirmPrompt(
    message: string,
    options: { default?: boolean; prefix?: string } = {}
): Promise<boolean> {
    const answers = await inquirer.prompt([
        {
            type: 'confirm',
            name: 'confirmed',
            message,
            default: options.default ?? true,
            ...(options.prefix ? { prefix: options.prefix } : {}),
        },
    ]);
    return answers.confirmed;
}

/**
 * Prompts the user to pick one of `options` by its display name.
 * @returns The selected option, or undefined if the answer matches no option.
 */
export async function selectOption<T extends NamedOption>(config: {
    message: string;
    options: T[];
    name?: string;
    invalidMessage?: string;
}): Promise<T | undefined> {
    const { message, options, name = 'selection', invalidMessage = 'Invalid selection.' } = config;
    const answers = await inquirer.prompt([
        {
            type: 'list',
            name,
            message,
            choices: options.map((option) => option.name),
        },
    ]);
    const selectedOption = options.find((option) => option.name === answers[name]);
    if (!selectedOption) {
        log(invalidMessage, LogLevel.error);
        return undefined;
    }
    return selectedOption;
}

/**
 * Prompts for a value that cannot be left empty.
 */
export async function promptRequiredInput(config: {
    message: string;
    emptyMessage: string;
    name?: string;
    password?: boolean;
}): Promise<string> {
    const { message, emptyMessage, name = 'value', password = false } = config;
    const answers = await inquirer.prompt([
        {
            type: password ? 'password' : 'input',
            name,
            message,
            validate: (input: string) => (input.length === 0 ? emptyMessage : true),
        },
    ]);
    return answers[name];
}
