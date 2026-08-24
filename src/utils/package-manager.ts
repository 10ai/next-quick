import { execSync } from 'child_process';
import { withContext } from 'utils/errors.js';

function runCmd(cmd: string) {
    try {
        execSync(cmd, { stdio: 'inherit' });
    } catch (error) {
        throw withContext(`Command failed: ${cmd}`, error);
    }
}

export const NPM = {
    install: (pkg: string) => {
        runCmd(`npm install ${pkg}`);
    },
    installDev: (pkg: string) => {
        runCmd(`npm install ${pkg} -D`);
    },
};
