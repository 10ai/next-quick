import * as fs from 'fs';
import * as dotenv from 'dotenv';
import path from 'path';
import colors from 'picocolors';
import { log, LogLevel } from 'utils/logger.js';
import { toError } from 'utils/errors.js';

// Function to check if required environment variables are set in .env.local
export default function checkEnvVars(envVars: string[]): boolean {
    const { white, cyan } = colors;
    const cwd = process.cwd();
    const filePath = path.resolve(cwd, '.env.local');
    // Check if .env.local file exists
    if (!fs.existsSync(filePath)) {
        log('.env.local file does not exist.', LogLevel.error);
        return false;
    }

    // Read and parse the .env.local file
    let envConfig: dotenv.DotenvParseOutput;
    try {
        envConfig = dotenv.parse(fs.readFileSync(filePath));
    } catch (error) {
        log(`Failed to read ${filePath}: ${toError(error).message}`, LogLevel.error);
        return false;
    }

    // Check each required environment variable
    const missingVars: string[] = [];
    envVars.forEach((varName) => {
        if (!(varName in envConfig)) {
            missingVars.push(`${white('-')} ${cyan(varName)}`);
        }
    });

    // Report results
    if (missingVars.length > 0) {
        log(`Missing environment variables in .env.local:\n${missingVars.join('\n')}`, LogLevel.error, undefined, true);
        return false;
    }
    return true;
}
