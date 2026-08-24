import fs from 'fs';
import path from 'path';
import { log, LogLevel } from 'utils/logger.js';
import { toError } from 'utils/errors.js';

// Check if the .nextquickrc file exists in the current directory
export function nextquickRcExists(): string | false {
    const filePath = path.join(process.cwd(), '.nextquickrc');
    if (!fs.existsSync(filePath)) {
        return false;
    }
    return filePath;
}

// Utility function to read the .nextquickrc file
export function readConfig(): { projectPath?: string } | undefined {
    const configPath = nextquickRcExists();
    if (!configPath) {
        log(
            '.nextquickrc does not exist in the current directory. Run `next-quick init` to create a new project.',
            LogLevel.error
        );
        process.exit(1);
    }
    try {
        return JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    } catch (error) {
        log(`Failed to read ${configPath}: ${toError(error).message}`, LogLevel.error);
        process.exit(1);
    }
}
