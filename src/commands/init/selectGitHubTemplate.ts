import fs from 'fs';
import path from 'path';
import execAsync from 'utils/exec-async.js';
import { log } from 'utils/logger.js';
import { withContext } from 'utils/errors.js';

const templates = [
    { name: 'None', url: 'None' },
];

const prompt = {
    type: 'list',
    name: 'template',
    message: 'Choose a template for your project:',
    choices: templates.map((t) => t.name),
};

const action = async (answers: { template: string }, projectName: string, projectPath: string): Promise<void> => {
    const { url } = templates.find((t) => t.name === answers.template) || {};
    if (url) {
        if (url === 'None') {
            createDefaultTemplate(projectName, projectPath);
        } else {
            await cloneTemplate(url, projectName);
        }
    } else {
        throw new Error(`Invalid template selected: ${answers.template}`);
    }
};

async function cloneTemplate(githubUrl: string, projectName: string): Promise<void> {
    log(`Cloning template from ${githubUrl} into ${projectName}...`);
    try {
        // git writes progress to stderr on success, so only a rejection means failure
        const { stdout } = await execAsync(`git clone ${githubUrl} ${projectName}`);
        log(stdout);
    } catch (error) {
        throw withContext(`Failed to clone template from ${githubUrl}`, error);
    }
}

function createDefaultTemplate(projectName: string, projectPath: string) {
    fs.mkdirSync(projectPath, { recursive: true });
    fs.writeFileSync(
        path.join(projectPath, 'README.md'),
        `# ${projectName}\n\nProject initialized with NextJS CLI.`
    );
    fs.writeFileSync(path.join(projectPath, 'config.json'), '{}');
}

export default { prompt, action };
