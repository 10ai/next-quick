import fs from 'fs';
import path from 'path';

/**
 * Writes a file relative to the project directory (defaults to the current working directory).
 * @returns The absolute path of the written file.
 */
export default function writeProjectFile(
    relativePath: string,
    content: string,
    options: { projectPath?: string; mode?: number } = {}
): string {
    const { projectPath = process.cwd(), mode } = options;
    const filePath = path.join(projectPath, relativePath);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, { encoding: 'utf8', ...(mode !== undefined ? { mode } : {}) });
    return filePath;
}
