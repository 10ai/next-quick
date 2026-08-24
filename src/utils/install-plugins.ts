import { PluginRegistry } from 'types/plugin.js';
import { StringIndexableObject } from 'types/shared.js';
import colors from 'picocolors';
import fs from 'fs';
import path from 'path';
import { log, LogLevel, LogColor } from 'utils/logger.js';
import { withContext } from 'utils/errors.js';

/**
 * Looks up a plugin by name, failing loudly when it is disabled in the command's plugin config.
 */
export function requirePlugin(plugins: PluginRegistry, pluginName: string) {
    const plugin = plugins[pluginName];
    if (!plugin) {
        throw new Error(`Plugin ${pluginName} is not available. Enable it in the command's plugins/config.json.`);
    }
    return plugin;
}

export default async function installPlugins(plugins: PluginRegistry) {
    const cyan = colors.cyan;
    log('Installing additional plugins...');
    const packageJsonAdditions = {};

    for (const pluginName of Object.keys(plugins)) {
        log(`- ${cyan(pluginName)}`);
        try {
            await plugins[pluginName].install(packageJsonAdditions);
        } catch (error) {
            throw withContext(`Failed to install plugin ${pluginName}`, error);
        }
    }
    // Add new JSON to package.json all at once
    applyPackageJsonAdditions(packageJsonAdditions);
}

function applyPackageJsonAdditions(updates: StringIndexableObject) {
    const packageJsonPath = path.join(process.cwd(), 'package.json');
    let packageJson: StringIndexableObject;
    try {
        packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    } catch (error) {
        throw withContext(`Failed to read ${packageJsonPath}`, error);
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
    try {
        fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2), 'utf8');
    } catch (error) {
        throw withContext(`Failed to write ${packageJsonPath}`, error);
    }
    log(`package.json has been updated.`, LogLevel.checkmark, LogColor.cyan, true);
}
