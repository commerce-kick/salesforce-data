import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);

const CONFIG_FILE = "salesforce-data.json";

export const defaultConfig = {
  dataPath: "./cartridge/scripts/data",
  basePath: "./cartridge/scripts",
  typesPath: "./types",
  generateTypes: true,
};

export function getConfigPath() {
  return path.join(process.cwd(), CONFIG_FILE);
}

export function configExists() {
  return fs.existsSync(getConfigPath());
}

export function readConfig() {
  if (!configExists()) {
    return defaultConfig;
  }

  try {
    const content = fs.readFileSync(getConfigPath(), "utf8");
    return { ...defaultConfig, ...JSON.parse(content) };
  } catch (error) {
    //@ts-ignore
    console.error("Error reading config:", error.message);
    return defaultConfig;
  }
}

export function writeConfig(config: {
  basePath: string;
  dataPath: string;
  typesPath: string;
}) {
  const configPath = getConfigPath();
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
}

export function ensureDirectories(config: {
  basePath: string;
  dataPath: string;
  typesPath: string;
}) {
  const dirs = [config.basePath, config.dataPath, config.typesPath];

  dirs.forEach((dir) => {
    const fullPath = path.join(process.cwd(), dir);
    if (!fs.existsSync(fullPath)) {
      fs.mkdirSync(fullPath, { recursive: true });
    }
  });
}
