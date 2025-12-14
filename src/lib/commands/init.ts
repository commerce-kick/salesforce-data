import chalk from 'chalk';
import fs from 'fs';
import inquirer from 'inquirer';
import ora from 'ora';
import path from 'path';
import { fileURLToPath } from 'url';
import { configExists, ensureDirectories, writeConfig } from '../config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function initCommand() {
  console.log(chalk.cyan.bold('\n🚀 Salesforce Data Initialization\n'));

  if (configExists()) {
    const { overwrite } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'overwrite',
        message: 'Config file already exists. Overwrite?',
        default: false
      }
    ]);

    if (!overwrite) {
      console.log(chalk.yellow('Initialization cancelled.'));
      return;
    }
  }

  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'basePath',
      message: 'Base path for scripts:',
      default: './cartridge/scripts'
    },
    {
      type: 'input',
      name: 'dataPath',
      message: 'Path for Data classes:',
      default: './cartridge/scripts/data'
    },
    {
      type: 'input',
      name: 'typesPath',
      message: 'Path for TypeScript types:',
      default: './types'
    },
    {
      type: 'confirm',
      name: 'generateTypes',
      message: 'Auto-generate TypeScript types?',
      default: true
    }
  ]);

  const spinner = ora('Creating project structure...').start();

  try {
    // Write config
    writeConfig(answers);
    
    // Create directories
    ensureDirectories(answers);
    
    // Copy BaseData.js
    const baseDataTemplate = path.join(__dirname, '../../templates/BaseData.template.js');
    const baseDataDest = path.join(process.cwd(), answers.basePath, 'BaseData.js');
    
    fs.copyFileSync(baseDataTemplate, baseDataDest);
    
    spinner.succeed('Project structure created!');
    
    console.log(chalk.green('\n✅ Initialization complete!\n'));
    console.log(chalk.cyan('Files created:'));
    console.log(chalk.gray(`  - sfcc-data.config.json`));
    console.log(chalk.gray(`  - ${answers.basePath}/BaseData.js`));
    console.log(chalk.gray(`  - ${answers.dataPath}/ (directory)`));
    console.log(chalk.gray(`  - ${answers.typesPath}/ (directory)`));
    
    console.log(chalk.cyan('\n📝 Next steps:'));
    console.log(chalk.gray('  1. Run: npx salesforce-data create ProductTile'));
    console.log(chalk.gray('  2. Edit the generated Data class'));
    console.log(chalk.gray('  3. Run: npx salesforce-data generate-types'));
    
  } catch (error) {
    spinner.fail('Failed to initialize');
    throw error;
  }
}