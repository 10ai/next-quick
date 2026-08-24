import { execFileSync } from 'child_process';

function runNpm(args: string[]) {
    execFileSync('npm', args, { stdio: 'inherit' });
}

function toPackageList(pkg: string) {
    return pkg.trim().split(/\s+/).filter(Boolean);
}

export const NPM = {
    install: (pkg: string) => {
        runNpm(['install', ...toPackageList(pkg)]);
    },
    installDev: (pkg: string) => {
        runNpm(['install', '-D', ...toPackageList(pkg)]);
    },
};
