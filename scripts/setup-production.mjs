// Installs the optional production toolkit at the exact core version.
// Run from npm so that the same package manager updates both manifest and lockfile.
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const version = pkg.dependencies.remotion;
if (!/^\d+\.\d+\.\d+$/.test(version) || !process.env.npm_execpath) {
  console.error('Ejecuta npm run setup:production con una versión exacta de Remotion.');
  process.exit(1);
}
const packages = ['@remotion/transitions', '@remotion/motion-blur', '@remotion/google-fonts', '@remotion/layout-utils'];
const result = spawnSync(process.execPath, [process.env.npm_execpath, 'install', '--save-exact', ...packages.map((name) => name + '@' + version)], {cwd: root, stdio: 'inherit'});
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
