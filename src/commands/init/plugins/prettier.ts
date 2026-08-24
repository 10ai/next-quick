import { Plugin } from 'types/plugin.js';
import path from 'path';
import { NPM } from 'utils/package-manager.js';
import { readJsonFile, writeJsonFile } from 'utils/fs/json-file.js';
import writeProjectFile from 'utils/fs/write-project-file.js';
import { StringIndexableObject } from 'types/shared.js';

const VERBOSE = false;

const prettier: Plugin = {
    install: (packageJsonAdditions) => {
        VERBOSE && console.log('Installing Prettier...');
        NPM.installDev('prettier eslint-plugin-prettier eslint-config-prettier');

        VERBOSE && console.log('Configuring Prettier...');
        updateEslintConfig(process.cwd());
        createPrettierConfig(process.cwd());
        createPrettierIgnore(process.cwd());
        packageJsonAdditions.scripts = packageJsonAdditions.scripts || {};
        packageJsonAdditions.scripts.prettier = 'prettier --write .';

        VERBOSE && console.log('Prettier installed and configured.');
    },
};

function updateEslintConfig(projectPath: string) {
    const eslintConfigPath = path.join(projectPath, '.eslintrc.json'); // Adjust based on actual ESLint config file name

    const eslintConfig = readJsonFile<StringIndexableObject>(eslintConfigPath);
    if (!eslintConfig) {
        return;
    }

    // Ensure 'extends' is an array and includes Prettier configs
    const extendsArray = Array.isArray(eslintConfig.extends) ? eslintConfig.extends : [eslintConfig.extends];
    eslintConfig.extends = [...extendsArray, 'plugin:prettier/recommended'];

    // Write the updated configuration back to the file
    writeJsonFile(eslintConfigPath, eslintConfig);

    VERBOSE && console.log('ESLint configuration updated to include Prettier.');
}

function createPrettierConfig(projectPath: string) {
    const config = {
        printWidth: 120,
        singleQuote: true,
        useTabs: false,
        tabWidth: 4,
        semi: true,
        bracketSpacing: true,
        arrowParens: 'always',
        trailingComma: 'es5',
        bracketSameLine: false,
        jsxSingleQuote: true,
    };

    writeJsonFile(path.join(projectPath, '.prettierrc'), config);

    VERBOSE && console.log('Prettier configuration created.');
}

function createPrettierIgnore(projectPath: string) {
    writeProjectFile(
        '.prettierignore',
        `
`,
        { projectPath }
    );
}

export default prettier;
