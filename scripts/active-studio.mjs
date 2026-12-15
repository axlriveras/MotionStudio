import {spawn, spawnSync} from 'node:child_process';
import {closeSync, mkdirSync, mkdtempSync, openSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const pattern = /^production\/([a-z0-9]+(?:-[a-z0-9]+)*)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const brands = {'nayarit-en-punto': 'Nayarit-en-punto', 'axl-rivera': 'Axl-Rivera', 'stay-see': 'Stay-See'};
const commands = new Set(['studio', 'compositions', 'render', 'still']);

function git(cwd, args, output = 'pipe') {
  const r = spawnSync('git', args, {
    cwd, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
    stdio: ['ignore', output, 'pipe'],
  });
  if (r.error) throw r.error;
  if (r.status !== 0) throw Error('git ' + args[0] + ': ' + String(r.stderr || r.signal || r.status).trim());
  return r.stdout || '';
}

export function production(name, sha) {
  const match = pattern.exec(name);
  if (!match) return null;
  const [, brand, project] = match;
  const source = 'src/brands/' + brand + '/projects/' + project;
  return {
    name, sha, brand, project, source,
    assets: 'public/brands/' + brand + '/projects/' + project,
    entry: source + '/register.tsx',
  };
}

function tree(cwd, sha, paths) {
  return git(cwd, ['ls-tree', '-rz', '--full-tree', sha, '--', ...paths])
    .split('\0').filter(Boolean).map((record) => {
      const match = /^([0-7]{6}) (\w+) ([0-9a-f]+)\t([\s\S]+)$/.exec(record);
      if (!match) throw Error('Entrada Git no válida.');
      const [, mode, type, oid, path] = match;
      return {mode, type, oid, path};
    });
}

function ready(cwd, project) {
  return tree(cwd, project.sha, [project.entry]).some(
    (entry) => entry.path === project.entry && entry.type === 'blob' && entry.mode === '100644',
  );
}

export function discover(cwd, {fetch = true, warn = console.warn} = {}) {
  if (fetch) {
    git(cwd, ['fetch', '--no-tags', '--no-recurse-submodules', '--prune', 'origin',
      '+refs/heads/production/*:refs/remotes/origin/production/*']);
  }
  const prefix = 'refs/remotes/origin/';
  return git(cwd, ['for-each-ref', '--format=%(refname) %(objectname)', 'refs/remotes/origin/production/'])
    .trim().split('\n').filter(Boolean).flatMap((line) => {
      const [ref, sha] = line.split(' ');
      const project = production(ref.slice(prefix.length), sha);
      if (!project) {
        warn('Rama no reconocida: ' + ref);
        return [];
      }
      return [{...project, ready: ready(cwd, project)}];
    }).sort((a, b) => a.name.localeCompare(b.name));
}

function copyTree(cwd, dest, sha, paths) {
  for (const entry of tree(cwd, sha, paths)) {
    const {mode, type, oid, path} = entry;
    if (type !== 'blob' || !['100644', '100755'].includes(mode) ||
        /[\u0000-\u001f\u007f\\\ufffd]/.test(path) ||
        path.split('/').some((part) => !part || part === '.' || part === '..') ||
        !paths.some((prefix) => path === prefix || path.startsWith(prefix + '/'))) {
      throw Error('Ruta o modo Git no permitido: ' + path);
    }
    const target = join(dest, ...path.split('/'));
    mkdirSync(dirname(target), {recursive: true});
    // Never overwrite a base file or another production's file.
    const fd = openSync(target, 'wx');
    try {
      git(cwd, ['cat-file', 'blob', oid], fd);
    } finally {
      closeSync(fd);
    }
  }
}

export function registry(projects) {
  const imports = [];
  const groups = new Map();
  projects.forEach((p, i) => {
    imports.push('import Project' + i + ' from ' + JSON.stringify('./' + p.entry.slice(4, -4)) + ';');
    if (!groups.has(p.brand)) groups.set(p.brand, []);
    groups.get(p.brand).push('    <Folder name={' + JSON.stringify(p.project) + '}><Project' + i + ' /></Folder>');
  });
  const folders = [...groups].map(([brand, rows]) =>
    '  <Folder name={' + JSON.stringify(Object.hasOwn(brands, brand) ? brands[brand] : brand) + '}>\n' + rows.join('\n') + '\n  </Folder>',
  );
  return [
    "import React from 'react';",
    "import {Folder, registerRoot} from 'remotion';",
    ...imports,
    'registerRoot(() => <>',
    ...folders,
    '</>);',
    '',
  ].join('\n');
}

// Read-only committed snapshots: no checkout, merge, worktree or changes to the user's files.
// A fresh, isolated staging directory is used for each invocation, so concurrent renders
// cannot mutate another preview. The only deletions are directories created by this function.
export function snapshot(cwd, {branch, fetch = true, select = '', warn = console.warn} = {}) {
  const head = git(cwd, ['rev-parse', 'HEAD']).trim();
  const current = branch || git(cwd, ['symbolic-ref', '--short', 'HEAD']).trim();
  const local = production(current, head);
  if (current !== 'main' && !local) throw Error('El catálogo de producción se abre desde main o una rama production/<marca>/<proyecto>.');
  const available = local ? [{...local, ready: ready(cwd, local)}] : discover(cwd, {fetch, warn});
  const selected = available.filter((p) => !select || p.brand + '/' + p.project === select);
  if (select && selected.length === 0) throw Error('No existe la producción: ' + select);
  for (const p of selected.filter((p) => !p.ready)) warn('Pendiente de registro: ' + p.name);
  const projects = selected.filter((p) => p.ready);
  if (select && !projects.length) throw Error('La producción seleccionada no tiene register.tsx.');
  const cache = join(cwd, '.cache');
  mkdirSync(cache, {recursive: true});
  const directory = mkdtempSync(join(cache, 'active-studio-'));
  const cleanup = () => rmSync(directory, {recursive: true, force: true});
  try {
    copyTree(cwd, directory, head, ['src', 'public']);
    if (!local) {
      for (const p of projects) copyTree(cwd, directory, p.sha, [p.source, p.assets]);
    }
    const entry = join(directory, 'src', 'active-studio-entry.tsx');
    const publicDir = join(directory, 'public');
    mkdirSync(publicDir, {recursive: true});
    writeFileSync(entry, registry(projects), {flag: 'wx'});
    return {directory, entry, publicDir, projects, cleanup};
  } catch (error) {
    cleanup();
    throw error;
  }
}

// Acknowledgement and an exact expected commit are required. Deletion is scoped to
// one production ref; a concurrent push prevents it. Never merge a video into main.
export function finish(cwd, selection, expectedSha, confirmed) {
  if (!confirmed || !/^[0-9a-f]{40}$/.test(expectedSha || '')) {
    throw Error('Confirma la entrega y especifica el SHA completo de la producción.');
  }
  const name = 'production/' + selection;
  if (!production(name, expectedSha)) throw Error('Identificador de producción inválido.');
  const current = git(cwd, ['branch', '--show-current']).trim();
  if (current !== 'main') throw Error('Cierra las producciones desde main.');
  const project = discover(cwd).find((p) => p.name === name);
  if (!project || project.sha !== expectedSha) throw Error('La rama no existe o cambió: revisa su SHA.');
  const ref = 'refs/heads/' + name;
  // Force-with-lease protects the deletion against a concurrent update; no commit is rewritten.
  git(cwd, ['push', '--force-with-lease=' + ref + ':' + expectedSha, 'origin', ':' + ref]);
  discover(cwd);
  return name;
}

function runCli(cwd, args) {
  const cli = join(cwd, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
  return new Promise((done, reject) => {
    const child = spawn(process.execPath, [cli, ...args], {cwd, stdio: 'inherit'});
    const forward = (signal) => { if (child.exitCode === null) child.kill(signal); };
    const interrupt = () => forward('SIGINT');
    const terminate = () => forward('SIGTERM');
    process.on('SIGINT', interrupt);
    process.on('SIGTERM', terminate);
    const detach = () => {
      process.off('SIGINT', interrupt);
      process.off('SIGTERM', terminate);
    };
    child.once('error', (error) => {detach(); reject(error);});
    child.once('close', (code, signal) => {
      detach();
      done(code ?? (signal === 'SIGINT' ? 130 : signal === 'SIGTERM' ? 143 : 1));
    });
  });
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'list') {
    if (args.length) throw Error('Uso: npm run project:list');
    const projects = discover(root);
    if (!projects.length) console.log('No hay producciones activas.');
    for (const p of projects) console.log(p.name + ' | ' + p.sha + ' | ' + (p.ready ? 'lista' : 'sin registro'));
    return;
  }
  if (command === 'finish') {
    if (args.length !== 3 || args[2] !== '--confirm-delivery') {
      throw Error('Uso: npm run project:finish -- marca/proyecto SHA_COMPLETO --confirm-delivery');
    }
    console.log('Producción retirada: ' + finish(root, args[0], args[1], true));
    console.log('Reabre Studio para actualizar el catálogo. Los renders de out/ no se borran.');
    return;
  }
  if (!commands.has(command)) throw Error('Comando de Studio desconocido.');
  const branch = git(root, ['rev-parse', '--abbrev-ref', 'HEAD']).trim();
  // Development branches retain the original live, local engine workflow.
  if (branch !== 'main' && !production(branch, '')) {
    process.exitCode = await runCli(root, [command, 'src/index.ts', ...args]);
    return;
  }
  if (args.some((arg) => arg === '--public-dir' || arg.startsWith('--public-dir='))) {
    throw Error('El catálogo activo administra --public-dir.');
  }
  const view = snapshot(root, {branch, select: process.env.MOTIONSTUDIO_PROJECT || ''});
  try {
    console.log('Producciones activas: ' + (view.projects.map((p) => p.name + '@' + p.sha.slice(0, 8)).join(', ') || 'ninguna'));
    process.exitCode = await runCli(root, [command, view.entry, ...args, '--public-dir=' + view.publicDir]);
  } finally {
    view.cleanup();
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main().catch((error) => {console.error(error.message); process.exitCode = 1;});
}
