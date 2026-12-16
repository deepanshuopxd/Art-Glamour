import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootEnvPath = path.resolve(import.meta.dirname, '..', '.env');
if (fs.existsSync(rootEnvPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(rootEnvPath);
}

const [, , command, ...args] = process.argv;
if (!command) {
  console.error('Usage: node with-root-env.mjs <command> [...args]');
  process.exit(1);
}

const result = spawnSync(command, args, {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: process.env,
});

process.exit(result.status ?? 1);
