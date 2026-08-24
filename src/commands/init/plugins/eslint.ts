import { Plugin } from 'types/plugin.js';
import writeProjectFile from 'utils/fs/write-project-file.js';

/**
 * EsLint should already be installed in create-next-app,
 * we will be doing extra configurations
 */

const eslint: Plugin = {
    install: (packageJsonAdditions) => {
        packageJsonAdditions.scripts = packageJsonAdditions.scripts || {};
        packageJsonAdditions.scripts.lint = 'next lint src --fix';
        createEslintIgnore();
    },
};

function createEslintIgnore() {
    writeProjectFile(
        '.eslintignore',
        `*.json
`
    );
}

export default eslint;
