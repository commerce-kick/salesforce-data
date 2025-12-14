import chalk from "chalk";
import fs from "fs";
import ora from "ora";
import path from "path";
import { configExists, readConfig } from "../config";

const typeMap = {
  string: "string",
  number: "number",
  boolean: "boolean",
  date: "string",
  array: "any[]",
  object: "Record<string, any>",
};

function parseSchema(filePath: string) {
  const content = fs.readFileSync(filePath, "utf8");

  const classMatch = content.match(/var\s+(\w+)\s*=\s*\w+\.extend\(/);
  if (!classMatch) return null;

  const className = classMatch[1];

  const imports = [];
  const importRegex = /var\s+(\w+)\s*=\s*require\(['"]\.\.?\/(\w+)['"]\);?/g;
  let importMatch;
  while ((importMatch = importRegex.exec(content)) !== null) {
    if (importMatch[1] !== "BaseData") {
      imports.push(importMatch[1]);
    }
  }

  const schemaStart = content.indexOf("schema: {");
  if (schemaStart === -1) return null;

  let braceCount = 0;
  let schemaEnd = -1;
  let inSchema = false;

  for (let i = schemaStart; i < content.length; i++) {
    if (content[i] === "{") {
      braceCount++;
      inSchema = true;
    } else if (content[i] === "}") {
      braceCount--;
      if (inSchema && braceCount === 0) {
        schemaEnd = i;
        break;
      }
    }
  }

  if (schemaEnd === -1) return null;

  const schemaContent = content.substring(schemaStart + 9, schemaEnd);
  const properties = {};

  const propRegex = /(\w+):\s*{([^}]*(?:{[^}]*}[^}]*)*)}/g;
  let propMatch;

  while ((propMatch = propRegex.exec(schemaContent)) !== null) {
    const propName = propMatch[1];
    const propConfig = propMatch[2];

    if (!propConfig || !propName) {
      return;
    }

    const typeMatch = propConfig.match(/type:\s*['"](\w+)['"]/);
    const ofMatch = propConfig.match(/of:\s*(\w+)/);
    const hasDefault = propConfig.indexOf("default:") !== -1;

    //@ts-ignore
    properties[propName] = {
      type: typeMatch ? typeMatch[1] : "any",
      ofType: ofMatch ? ofMatch[1] : null,
      optional: hasDefault,
    };
  }

  return { className, properties, imports };
}

function generateInterface(schema: {
  className: string;
  properties: any;
  imports: any;
}) {
  const { className, properties, imports } = schema;
  const interfaceName = `${className}Type`;

  let code = "/**\n * Auto-generated TypeScript definitions\n";
  code += ` * Generated from ${className}.js\n */\n\n`;

  if (imports && imports.length > 0) {
    imports.forEach((importName: string) => {
      code += `import type { ${importName}Type } from './${importName}';\n`;
    });
    code += "\n";
  }

  code += `export interface ${interfaceName} {\n`;

  for (const propName in properties) {
    const config = properties[propName];
    const optional = config.optional ? "?" : "";
    let propType;

    if (config.type === "data" && config.ofType) {
      propType = `${config.ofType}Type | null`;
    } else if (config.type === "collection" && config.ofType) {
      propType = `${config.ofType}Type[]`;
    } else {
      //@ts-ignore
      propType = typeMap[config.type] || "any";
    }

    code += `    ${propName}${optional}: ${propType};\n`;
  }

  code += "}\n\n";

  code += `export interface ${className}Constructor {\n`;
  code += `    from(data: any): ${interfaceName} | null;\n`;
  code += `    collect(items: any[] | any): ${interfaceName}[];\n`;
  code += `    optional(data: any): ${interfaceName} | null;\n`;
  code += "}\n\n";

  code += `declare const ${className}: ${className}Constructor;\n`;
  code += `export default ${className};\n`;

  return code;
}

export async function generateTypesCommand() {
  if (!configExists()) {
    console.log(chalk.red("❌ Not initialized. Run: npx salesforce-data init"));
    process.exit(1);
  }

  const config = readConfig();
  const dataPath = path.join(process.cwd(), config.dataPath);
  const typesPath = path.join(process.cwd(), config.typesPath);

  if (!fs.existsSync(dataPath)) {
    console.log(chalk.red(`❌ Data path not found: ${config.dataPath}`));
    process.exit(1);
  }

  const spinner = ora("Generating TypeScript types...").start();

  try {
    const files = fs.readdirSync(dataPath).filter((f) => f.endsWith(".js"));

    if (files.length === 0) {
      spinner.warn("No Data classes found");
      return;
    }

    let generated = 0;

    files.forEach((file) => {
      const filePath = path.join(dataPath, file);
      const schema = parseSchema(filePath);

      if (schema) {
        //@ts-ignore
        const typeCode = generateInterface(schema);
        const outputFile = path.join(typesPath, file.replace(".js", ".d.ts"));

        fs.writeFileSync(outputFile, typeCode);
        generated++;
      }
    });

    spinner.succeed(
      `Generated ${generated} TypeScript definition${
        generated !== 1 ? "s" : ""
      }`
    );

    console.log(chalk.green("\n✅ Type generation complete!\n"));
    console.log(chalk.cyan("Generated files:"));
    files.forEach((file) => {
      const schema = parseSchema(path.join(dataPath, file));
      if (schema) {
        console.log(
          chalk.gray(`  - ${config.typesPath}/${file.replace(".js", ".d.ts")}`)
        );
      }
    });
  } catch (error) {
    spinner.fail("Failed to generate types");
    throw error;
  }
}
