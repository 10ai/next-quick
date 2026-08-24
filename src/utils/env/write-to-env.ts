import { existsSync, appendFileSync } from 'fs';
import colors from 'picocolors';
import { log, LogLevel } from 'utils/logger.js';
import { withContext } from 'utils/errors.js';

const envLocalPath = '.env.local';

/**
 * Writes to the .env.local file.
 * @throws if the file is missing or cannot be written to.
 */
export default function writeToEnv(key: string, value: string) {
    const { cyan } = colors;
    if (!existsSync(envLocalPath)) {
        throw new Error(`${envLocalPath} file does not exist. Run next-quick init to create the project files.`);
    }
    try {
        // Append a new line to the .env.local file
        appendFileSync(envLocalPath, `\n${key}=${value}\n`);
    } catch (error) {
        throw withContext(`Failed to append ${key} to ${envLocalPath}`, error);
    }
    log(`Added new line for ${cyan(key)} to ${envLocalPath} file.`, LogLevel.checkmark, undefined, true);
}
