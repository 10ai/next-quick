import fs from 'fs';
import { logFailure } from 'utils/logger.js';

/**
 * Reads and parses a JSON file.
 * @returns The parsed contents, or undefined if the file cannot be read or parsed.
 */
export function readJsonFile<T>(filePath: string): T | undefined {
    let content = '';
    try {
        content = fs.readFileSync(filePath, 'utf8');
    } catch (error) {
        logFailure(`Failed to read ${filePath}`, error);
        return undefined;
    }
    try {
        return JSON.parse(content) as T;
    } catch (error) {
        logFailure(`Failed to parse ${filePath}`, error);
        return undefined;
    }
}

/**
 * Serializes data as formatted JSON and writes it to a file.
 * @returns Whether the write succeeded.
 */
export function writeJsonFile(filePath: string, data: unknown): boolean {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (error) {
        logFailure(`Failed to write ${filePath}`, error);
        return false;
    }
}
