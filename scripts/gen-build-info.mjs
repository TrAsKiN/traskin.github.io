// Écrit src/app/build-info.ts avec le hash git court du commit courant.
// Lancé automatiquement avant `npm start` / `npm run build` (voir package.json).

import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

let hash = 'dev';
try {
  hash = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
    .toString()
    .trim();
} catch {
  // Pas de git (tarball, etc.) -> garde 'dev'.
}

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'app', 'build-info.ts');
writeFileSync(
  out,
  `// Généré par scripts/gen-build-info.mjs — ne pas éditer à la main.\n` +
    `export const BUILD_HASH = '${hash}';\n`,
);
console.log('build-info.ts ->', hash);
