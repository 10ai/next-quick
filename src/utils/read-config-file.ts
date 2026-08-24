import fs from 'fs';
import path from 'path';
import { readJsonFile } from 'utils/fs/json-file.js';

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
    if (configPath) {
        const config = readJsonFile<{ projectPath?: string }>(configPath);
        if (!config) {
            process.exit(1);
        }
        return config;
    }
    console.error(
        '.nextquickrc does not exist in the current directory. Run `nextquick init` to create a new project.'
    );
    process.exit(1);
}
