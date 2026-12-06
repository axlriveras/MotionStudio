import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkMedia, profiles} from './media-checks.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const cli = join(root, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');

function run(args, capture = false) {
  if (!existsSync(cli)) throw new Error('Faltan dependencias. Ejecuta npm ci.');
  const result = spawnSync(process.execPath, [cli, ...args], {
    cwd: root,
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    maxBuffer: 16 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Remotion falló (${result.status ?? result.signal}): ${result.stderr ?? ''}`);
  return result.stdout;
}

function localFile(file) {
  if (!file) throw new Error('Indica la ruta de un archivo local.');
  const full = resolve(file);
  if (!statSync(full).isFile()) throw new Error('La ruta no es un archivo.');
  return full;
}

function probe(file) {
  return JSON.parse(run(['ffprobe', '-v', 'error', '-show_format', '-show_streams', '-of', 'json', localFile(file)], true));
}

function verify(file, profile, requireAudio = false) {
  const errors = checkMedia(probe(file), profile, {requireAudio});
  if (errors.length) throw new Error(errors.join('\n'));
  console.log('Validación técnica aprobada:', file);
}

function doctor() {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  const version = pkg.dependencies.remotion;
  for (const [name, declared] of Object.entries({...pkg.dependencies, ...pkg.devDependencies})) {
    if (name === 'remotion' || name.startsWith('@remotion/')) {
      if (declared !== version || lock.packages['node_modules/' + name]?.version !== version) {
        throw new Error('Versión de Remotion incompatible: ' + name);
      }
    }
  }
  console.log('Node:', process.version, '| Remotion:', version);
  run(['ffmpeg', '-version']);
  run(['ffprobe', '-version']);
}

function smoke() {
  const cache = join(root, '.cache');
  mkdirSync(cache, {recursive: true});
  const dir = mkdtempSync(join(cache, 'render-smoke-'));
  try {
    const entry = join(dir, 'entry.tsx');
    const output = join(dir, 'smoke.mp4');
    writeFileSync(entry, [
      "import React from 'react';",
      "import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';",
      "const Frame = () => {",
      "  const frame = useCurrentFrame();",
      "  return <AbsoluteFill style={{backgroundColor: '#111827'}}><div style={{width: 48, height: 48, backgroundColor: '#38bdf8', transform: 'translateX(' + (frame * 8) + 'px)'}} /></AbsoluteFill>;",
      "};",
      "registerRoot(() => <Composition id='SmokeTest' component={Frame} width={320} height={180} fps={30} durationInFrames={15} />);",
      '',
    ].join('\n'));
    run(['render', entry, 'SmokeTest', output, '--codec=h264', '--pixel-format=yuv420p', '--is-production=false', '--concurrency=1']);
    verify(output, {width: 320, height: 180, fps: 30});
  } finally {
    rmSync(dir, {recursive: true, force: true});
  }
}

try {
  const [command, ...args] = process.argv.slice(2);
  switch (command) {
    case 'doctor':
      if (args.length) throw new Error('doctor no acepta argumentos.');
      doctor();
      break;
    case 'probe':
      if (args.length !== 1) throw new Error('Uso: npm run media:probe -- archivo.mp4');
      console.log(JSON.stringify(probe(args[0]), null, 2));
      break;
    case 'verify': {
      const [file, name, ...flags] = args;
      if (!Object.hasOwn(profiles, name) || flags.length > 1 || flags.some((flag) => flag !== '--require-audio')) {
        throw new Error('Uso: npm run media:verify -- archivo.mp4 vertical|square|horizontal [--require-audio]');
      }
      verify(file, profiles[name], flags.includes('--require-audio'));
      break;
    }
    case 'smoke':
      if (args.length) throw new Error('smoke no acepta argumentos.');
      smoke();
      break;
    default:
      throw new Error('Comando desconocido.');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
