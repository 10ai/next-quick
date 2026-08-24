import runCommand from 'utils/exec.js';

export const NPM = {
    install: (pkg: string) => {
        runCommand(`npm install ${pkg}`);
    },
    installDev: (pkg: string) => {
        runCommand(`npm install ${pkg} -D`);
    },
};
