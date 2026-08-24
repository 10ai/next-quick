import { execSync } from 'child_process';
import inquirer from 'inquirer';
import colors from 'picocolors';
import { log, LogLevel } from 'utils/logger.js';
import { withContext } from 'utils/errors.js';

/**
 * Validates the current Git repository status to ensure that the project can be deployed.
 * - Checks if it's a Git repository
 * - Checks if it has a remote
 * - Checks if there are unpushed changes
 */
async function validateGitHubStatus() {
    const { yellow } = colors;
    if (!isGitRepository()) {
        log('This directory is not a Git repository. Did you mean to run: next-quick init', LogLevel.error);
        process.exit(1);
    }
    if (!hasRemote()) {
        log('This Git repository does not have a remote.', LogLevel.error);
        log('Please create a new repository in your GitHub organization, then');
        log('git remote add origin https://github.com/YourOrganizationName/YourRepositoryName.git', LogLevel.command);

        process.exit(1);
    }
    if (hasUnpushedChanges(true)) {
        const answers = await inquirer.prompt([
            {
                type: 'confirm',
                name: 'continue',
                message: "You have uncommitted changes that won't be reflected in the deployment. Continue?",
                default: false,
                prefix: yellow('⚠️'),
            },
        ]);
        if (!answers.continue) {
            process.exit(1);
        }
    }
}

function isGitRepository() {
    try {
        execSync('git rev-parse --is-inside-work-tree', { stdio: 'ignore' });
        return true;
    } catch {
        return false;
    }
}

function hasRemote() {
    try {
        const result = execSync('git remote', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
        return result.trim().length > 0;
    } catch (error) {
        throw withContext('Failed to list Git remotes', error);
    }
}

function hasUnpushedChanges(silent: boolean): boolean {
    let status: string;
    try {
        // --untracked-files=no: only tracked, uncommitted changes matter for a deployment
        status = execSync('git status --porcelain --untracked-files=no', {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe'],
        });
    } catch (error) {
        throw withContext('Failed to read Git status', error);
    }
    const hasChanges = status.trim().length > 0;
    if (hasChanges && !silent) {
        log("You have uncommitted changes that won't be reflected in the deployment.", LogLevel.warn);
    }
    return hasChanges;
}

export { validateGitHubStatus, isGitRepository, hasRemote, hasUnpushedChanges };
