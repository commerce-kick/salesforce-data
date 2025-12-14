#!/usr/bin/env node
//@ts-nocheck

import chalk from "chalk";
import { Command } from "commander";
import { createCommand } from "../lib/commands/create.js";
import { generateTypesCommand } from "../lib/commands/generate.js";
import { initCommand } from "../lib/commands/init.js";


const program = new Command();

program
  .name("salesforce-data")
  .description("CLI tool to generate DTO classes for Salesforce Commerce Cloud")
  .version("1.0.0");

program
  .command("init")
  .description("Initialize salesforce-data in your project")
  .action(async () => {
    try {
      await initCommand();
    } catch (error) {
      console.error(chalk.red("Error:"), error.message);
      process.exit(1);
    }
  });

program
  .command("create <name>")
  .description("Create a new Data class (e.g., create ProductTile)")
  .option("-t, --type <type>", "Type of data class (data, embedded)", "data")
  .action(async (name, options) => {
    try {
      await createCommand(name, options);
    } catch (error) {
      console.error(chalk.red("Error:"), error.message);
      process.exit(1);
    }
  });

program
  .command("generate")
  .description("Generate TypeScript types from Data classes")
  .action(async () => {
    try {
      await generateTypesCommand();
    } catch (error) {
      console.error(chalk.red("Error:"), error.message);
      process.exit(1);
    }
  });

program.parse();