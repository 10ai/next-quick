import fs from 'fs';

/**
 * Checks if any directory exists in the current working directory.
 * @returns {boolean} True if any directory exists, false otherwise.
 */
export default function checkIfAnyDirectoryExists() {
    const cwd = process.cwd();
    // withFileTypes avoids a stat per entry, which would throw on broken symlinks
    return fs.readdirSync(cwd, { withFileTypes: true }).some((entry) => entry.isDirectory());
}
