/**
 * Syntax verification across all JavaScript / ES Module source and test files.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');

async function collectJsFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectJsFiles(full)));
    } else if (entry.name.endsWith('.mjs') || entry.name.endsWith('.js')) {
      files.push(full);
    }
  }
  return files;
}

async function main() {
  const dirs = ['src', 'public', 'tests', 'scripts'].map((d) => path.join(ROOT, d));
  const allFiles = [];
  for (const d of dirs) {
    allFiles.push(...(await collectJsFiles(d)));
  }

  for (const file of allFiles) {
    await execFileAsync(process.execPath, ['--check', file]);
  }
  process.stdout.write(`Syntax check passed for ${allFiles.length} JS/MJS files.\n`);
}

main().catch((err) => {
  process.stderr.write(`Verification failed: ${err.message}\n`);
  process.exit(1);
});
