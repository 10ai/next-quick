import { PluginRegistry } from 'types/plugin.js';
import { StringIndexableObject } from 'types/shared.js';
import colors from 'picocolors';
import path from 'path';
import { log, logFailure, LogLevel, LogColor } from 'utils/logger.js';
import { readJsonFile, writeJsonFile } from 'utils/fs/json-file.js';

export default function installPlugins(plugins: PluginRegistry) {
    const cyan = colors.cyan;
    log('Installing additional plugins...');
    const packageJsonAdditions = {};

    Object.keys(plugins).forEach((pluginName) => {
        try {
            log(`- ${cyan(pluginName)}`);
            const plugin = plugins[pluginName];
            plugin.install(packageJsonAdditions);
        } catch (error) {
            logFailure(`Failed to initialize plugin ${pluginName}`, error);
        }
    });
    // Add new JSON to package.json all at once
    applyPackageJsonAdditions(packageJsonAdditions);
}

function applyPackageJsonAdditions(updates: StringIndexableObject) {
    const packageJsonPath = path.join(process.cwd(), 'package.json');
    const packageJson = readJsonFile<StringIndexableObject>(packageJsonPath);
    if (!packageJson) {
        return;
    }

    // Iterate over the updates object and merge each section into packageJson
    Object.keys(updates).forEach((key) => {
        if (typeof updates[key] === 'object' && !Array.isArray(updates[key]) && updates[key] !== null) {
            // Assume a nested object structure and merge accordingly
            packageJson[key] = { ...packageJson[key], ...updates[key] };
        } else {
            // For top-level fields or arrays, replace or set the value directly
            packageJson[key] = updates[key];
        }
    });

    // Write the updated package.json back
    if (!writeJsonFile(packageJsonPath, packageJson)) {
        return;
    }
    log(`package.json has been updated.`, LogLevel.checkmark, LogColor.cyan, true);
}
