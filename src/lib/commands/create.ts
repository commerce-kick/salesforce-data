import chalk from "chalk";
import fs from "fs";
import inquirer from "inquirer";
import ora from "ora";
import path from "path";
import { configExists, readConfig } from "../config.js";
import {
  generateDataTemplate,
  generateEmbeddedDataTemplate,
} from "../templates.js";

export async function createCommand(name: string, _: unknown) {
  if (!configExists()) {
    console.log(chalk.red("❌ Not initialized. Run: npx @commerce-kick/salesforce-data init"));
    process.exit(1);
  }

  const config = readConfig();

  const output = config.basePath + "/data";

  const className = name.endsWith("Data") ? name : `${name}Data`;
  const fileName = `${className}.js`;
  const filePath = path.join(process.cwd(), output, fileName);

  if (fs.existsSync(filePath)) {
    const { overwrite } = await inquirer.prompt([
      {
        type: "confirm",
        name: "overwrite",
        message: `${fileName} already exists. Overwrite?`,
        default: false,
      },
    ]);

    if (!overwrite) {
      console.log(chalk.yellow("Cancelled."));
      return;
    }
  }

  console.log(chalk.cyan.bold(`\n📝 Creating ${className}\n`));

  const answers = await inquirer.prompt([
    {
      type: "list",
      name: "type",
      message: "Type of Data class:",
      choices: [
        { name: "Standard Data Class", value: "data" },
        { name: "Embedded/Nested Data Class", value: "embedded" },
      ],
      default: "data",
    },
    {
      type: "confirm",
      name: "addFields",
      message: "Add fields now?",
      default: true,
    },
  ]);

  let fields = [];

  if (answers.addFields) {
    let addingFields = true;

    while (addingFields) {
      const fieldAnswers = await inquirer.prompt([
        {
          type: "input",
          name: "name",
          message: "Field name:",
          validate: (input) => input.trim() !== "" || "Field name required",
        },
        {
          type: "list",
          name: "type",
          message: "Field type:",
          choices: [
            "string",
            "number",
            "boolean",
            "date",
            "array",
            "object",
            "data",
            "collection",
          ],
        },
      ]);

      if (fieldAnswers.type === "data" || fieldAnswers.type === "collection") {
        const { of } = await inquirer.prompt([
          {
            type: "input",
            name: "of",
            message: `Related Data class (e.g., ImageData):`,
            validate: (input) => input.trim() !== "" || "Data class required",
          },
        ]);
        //@ts-ignore
        fieldAnswers.of = of;
      }

      const { hasDefault } = await inquirer.prompt([
        {
          type: "confirm",
          name: "hasDefault",
          message: "Add default value?",
          default: false,
        },
      ]);

      if (hasDefault) {
        const { defaultValue } = await inquirer.prompt([
          {
            type: "input",
            name: "defaultValue",
            message: "Default value:",
            default:
              fieldAnswers.type === "array"
                ? "() => []"
                : fieldAnswers.type === "object"
                ? "() => ({})"
                : fieldAnswers.type === "string"
                ? "''"
                : fieldAnswers.type === "number"
                ? "0"
                : fieldAnswers.type === "boolean"
                ? "false"
                : "",
          },
        ]);
        //@ts-ignore
        fieldAnswers.default = defaultValue;
      }

      fields.push(fieldAnswers);

      const { addAnother } = await inquirer.prompt([
        {
          type: "confirm",
          name: "addAnother",
          message: "Add another field?",
          default: false,
        },
      ]);

      addingFields = addAnother;
    }
  }

  const spinner = ora(`Creating ${fileName}...`).start();

  try {
    const template =
      answers.type === "embedded"
        ? generateEmbeddedDataTemplate(className, { fields })
        : generateDataTemplate(className, { fields });

    fs.writeFileSync(filePath, template);

    spinner.succeed(`${fileName} created!`);

    console.log(chalk.green(`\n✅ ${className} created successfully!\n`));
    console.log(chalk.cyan("File location:"));
    console.log(chalk.gray(`  ${output}/${fileName}`));

    if (config.generateTypes) {
      console.log(chalk.cyan("\n💡 Next step:"));
      console.log(chalk.gray("  Run: npx @commerce-kick/salesforce-data generate"));
    }
  } catch (error) {
    spinner.fail("Failed to create Data class");
    throw error;
  }
}
