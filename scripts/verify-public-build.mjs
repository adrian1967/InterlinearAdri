import {
  lstatSync,
  readdirSync,
  readFileSync
} from 'node:fs';

import {
  resolve,
  relative,
  sep
} from 'node:path';

const root = resolve(process.argv[2] ?? 'build');
const violations = new Set();

let fileCount = 0;

const protectedPath =
  /(?:^|\/)(?:vaticanus|lexicons|data-local)(?:\/|$)|(?:^|\/)(?:vaticanus_|tbesg-complet)/i;

function inspectDirectory(directory) {
  for (const entry of readdirSync(directory, {
    withFileTypes: true
  })) {
    const path = resolve(directory, entry.name);
    const name = relative(root, path).split(sep).join('/');

    if (protectedPath.test(name)) {
      violations.add('Protected resource detected in build.');
    }

    if (entry.isSymbolicLink()) {
      violations.add('Symbolic link detected in build.');
    } else if (entry.isDirectory()) {
      inspectDirectory(path);
    } else if (entry.isFile()) {
      fileCount++;
    } else {
      violations.add('Unexpected filesystem entry.');
    }
  }
}

try {
  if (!lstatSync(root).isDirectory()) {
    throw new Error('Invalid build directory.');
  }

  inspectDirectory(root);

  for (const required of [
    'index.html',
    'manifest.webmanifest',
    'sw.js'
  ]) {
    const path = resolve(root, required);

    if (!lstatSync(path).isFile()) {
      violations.add(`Invalid required file: ${required}`);
    }
  }

  const serviceWorker = readFileSync(
    resolve(root, 'sw.js'),
    'utf8'
  );

  if (/Vaticanus_|lexicons\/|tbesg-complet|data-local\//i.test(serviceWorker)) {
    violations.add('Protected resource reference detected in service worker.');
  }

  if (violations.size > 0) {
    for (const violation of violations) {
      console.error(`FAIL: ${violation}`);
    }

    process.exitCode = 1;
  } else {
    console.log(`Files inspected: ${fileCount}`);
    console.log('PASS: Public build verification successful.');
  }
} catch (error) {
  console.error('FAIL: Build verification could not complete.');
  console.error(error.message);
  process.exitCode = 1;
}
