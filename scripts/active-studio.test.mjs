import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, symlinkSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {discover, finish, production, snapshot} from './active-studio.mjs';

const repo = fileURLToPath(new URL('../', import.meta.url));
const cache = join(repo, '.cache');
function git(cwd, ...args) {
  const r = spawnSync('git', args, {cwd, encoding: 'utf8'});
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
}
function put(root, path, data) {
  const file = join(root, path);
  mkdirSync(dirname(file), {recursive: true});
  writeFileSync(file, data);
}
function commit(root) {
  git(root, 'add', '.');
  git(root, 'commit', '-m', 'fixture');
}
function makeProject(root, brand, slug, id, media) {
  const source = 'src/brands/' + brand + '/projects/' + slug;
  put(root, source + '/register.tsx', [
    "import React from 'react';",
    "import {Composition, AbsoluteFill, staticFile} from 'remotion';",
    "const Frame = () => <AbsoluteFill style={{backgroundColor: 'black'}}>{staticFile(" +
      JSON.stringify('brands/' + brand + '/projects/' + slug + '/asset.bin') + ")}</AbsoluteFill>;",
    "export default function Project() {return <Composition id=" + JSON.stringify(id) +
      " component={Frame} durationInFrames={2} width={320} height={180} fps={30}/>;}",
  ].join('\n'));
  put(root, 'public/brands/' + brand + '/projects/' + slug + '/asset.bin', media);
}
function fixture(t) {
  mkdirSync(cache, {recursive: true});
  const dir = mkdtempSync(join(cache, 'active-studio-test-'));
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  const origin = join(dir, 'origin.git');
  const author = join(dir, 'author');
  const viewer = join(dir, 'viewer');
  git(dir, 'init', '--bare', '--initial-branch=main', origin);
  git(dir, 'init', '--initial-branch=main', author);
  git(author, 'config', 'user.name', 'Fixture');
  git(author, 'config', 'user.email', 'fixture@example.invalid');
  put(author, '.gitignore', '.cache/\n');
  put(author, 'src/index.ts', '// motor\n');
  put(author, 'public/shared/engine.txt', 'motor');
  commit(author);
  git(author, 'remote', 'add', 'origin', origin);
  git(author, 'push', 'origin', 'main');
  for (const [brand, slug, id, bytes] of [
    ['axl-rivera', 'video-a', 'AxlVideoA', Buffer.from([0, 255, 17])],
    ['stay-see', 'video-b', 'StayVideoB', Buffer.from([15, 0, 240])],
  ]) {
    const branch = 'production/' + brand + '/' + slug;
    git(author, 'switch', '-c', branch, 'main');
    makeProject(author, brand, slug, id, bytes);
    // A production branch may contain a branch-specific Root; it must not enter the aggregate.
    put(author, 'src/Root.tsx', '// no importar desde la rama');
    commit(author);
    git(author, 'push', 'origin', branch);
  }
  git(author, 'switch', '-c', 'production/axl-rivera/borrador', 'main');
  git(author, 'push', 'origin', 'production/axl-rivera/borrador');
  git(author, 'switch', '-c', 'feat/ignored', 'main');
  git(author, 'push', 'origin', 'feat/ignored');
  git(dir, 'clone', '--branch', 'main', origin, viewer);
  return {dir, origin, author, viewer};
}

test('contrato de nombres exacto', () => {
  assert.equal(production('production/axl-rivera/video-a', '123').entry,
    'src/brands/axl-rivera/projects/video-a/register.tsx');
  for (const name of ['main', 'feat/test', 'production/a/b/c', 'production/a/../b', 'production/A/B']) {
    assert.equal(production(name, ''), null);
  }
});

test('catálogo múltiple, aislamiento, actualización, filtro y retirada sin cambiar main', (t) => {
  const {viewer, author} = fixture(t);
  const warnings = [];
  const first = snapshot(viewer, {warn: (message) => warnings.push(message)});
  t.after(first.cleanup);
  assert.equal(first.projects.length, 2);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /borrador/);
  assert.deepEqual(discover(viewer, {fetch: false}).map((p) => p.ready), [false, true, true]);
  const entry = readFileSync(first.entry, 'utf8');
  assert.match(entry, /Axl-Rivera/);
  assert.match(entry, /Stay-See/);
  assert.match(entry, /video-a\/register/);
  assert.match(entry, /video-b\/register/);
  assert.equal(existsSync(join(first.directory, 'src/Root.tsx')), false);
  assert.deepEqual(readFileSync(join(first.publicDir, 'brands/axl-rivera/projects/video-a/asset.bin')), Buffer.from([0, 255, 17]));
  assert.equal(readFileSync(join(first.publicDir, 'shared/engine.txt'), 'utf8'), 'motor');

  git(author, 'switch', 'production/axl-rivera/video-a');
  makeProject(author, 'axl-rivera', 'video-a', 'AxlVideoA', Buffer.from([42]));
  commit(author);
  git(author, 'push', 'origin', 'production/axl-rivera/video-a');
  git(author, 'push', 'origin', '--delete', 'production/stay-see/video-b');
  const second = snapshot(viewer, {warn: () => {}});
  t.after(second.cleanup);
  assert.equal(second.projects.length, 1);
  assert.notEqual(second.projects[0].sha, first.projects[0].sha);
  assert.deepEqual(readFileSync(join(second.publicDir, 'brands/axl-rivera/projects/video-a/asset.bin')), Buffer.from([42]));
  assert.equal(existsSync(join(second.publicDir, 'brands/stay-see/projects/video-b/asset.bin')), false);
  // A running preview retains its immutable revision until restarted.
  assert.equal(existsSync(join(first.publicDir, 'brands/stay-see/projects/video-b/asset.bin')), true);
  assert.throws(() => snapshot(viewer, {select: 'stay-see/video-b'}), /No existe/);
  const filtered = snapshot(viewer, {select: 'axl-rivera/video-a'});
  t.after(filtered.cleanup);
  assert.equal(filtered.projects.length, 1);
  assert.equal(git(viewer, 'branch', '--show-current'), 'main');
  assert.equal(git(viewer, 'status', '--porcelain'), '');
  first.cleanup();
  assert.equal(existsSync(first.directory), false);
});

test('rechaza symlinks y conserva los cambios de trabajo', (t) => {
  const {viewer, author} = fixture(t);
  git(author, 'switch', 'production/axl-rivera/video-a');
  symlinkSync('/tmp/no-leer', join(author, 'src/brands/axl-rivera/projects/video-a/link.ts'));
  commit(author);
  git(author, 'push', 'origin', 'production/axl-rivera/video-a');
  put(viewer, 'src/index.ts', '// edición local sin commit');
  assert.throws(() => snapshot(viewer, {warn: () => {}}), /modo Git no permitido/);
  assert.equal(readFileSync(join(viewer, 'src/index.ts'), 'utf8'), '// edición local sin commit');
  assert.equal(git(viewer, 'branch', '--show-current'), 'main');
});

test('Remotion enumera composiciones de dos ramas reales', {skip: process.env.MOTIONSTUDIO_ACTIVE_RENDER !== '1'}, (t) => {
  const {viewer} = fixture(t);
  const view = snapshot(viewer, {warn: () => {}});
  t.after(view.cleanup);
  const cli = join(repo, 'node_modules/@remotion/cli/remotion-cli.js');
  const result = spawnSync(process.execPath,
    [cli, 'compositions', view.entry, '--public-dir=' + view.publicDir],
    {cwd: repo, encoding: 'utf8', timeout: 180000, maxBuffer: 16 * 1024 * 1024});
  assert.equal(result.status, 0, String(result.stderr) + String(result.stdout));
  assert.match(result.stdout, /AxlVideoA/);
  assert.match(result.stdout, /StayVideoB/);
});

test('cierre autorizado por SHA exacto sin alterar otras ramas ni entregas', (t) => {
  const {viewer, author} = fixture(t);
  const project = discover(viewer).find((p) => p.project === 'video-a');
  put(viewer, 'out/final.mp4', Buffer.from([25, 50]));
  assert.throws(() => finish(viewer, 'axl-rivera/video-a', project.sha, false), /Confirma/);
  assert.throws(() => finish(viewer, 'axl-rivera/video-a', '0'.repeat(40), true), /cambió/);
  git(author, 'switch', 'production/axl-rivera/video-a');
  makeProject(author, 'axl-rivera', 'video-a', 'AxlVideoA', Buffer.from([99]));
  commit(author);
  git(author, 'push', 'origin', 'production/axl-rivera/video-a');
  assert.throws(() => finish(viewer, 'axl-rivera/video-a', project.sha, true), /cambió/);
  const latest = discover(viewer).find((p) => p.project === 'video-a');
  assert.equal(finish(viewer, 'axl-rivera/video-a', latest.sha, true), latest.name);
  assert.equal(discover(viewer).some((p) => p.name === latest.name), false);
  assert.equal(discover(viewer).some((p) => p.project === 'video-b'), true);
  assert.deepEqual(readFileSync(join(viewer, 'out/final.mp4')), Buffer.from([25, 50]));
  assert.equal(git(viewer, 'branch', '--show-current'), 'main');
});

test('Studio vacío en main sin ninguna rama de producción', (t) => {
  const {viewer, author} = fixture(t);
  for (const p of discover(viewer)) git(author, 'push', 'origin', '--delete', p.name);
  const view = snapshot(viewer);
  t.after(view.cleanup);
  assert.deepEqual(view.projects, []);
  assert.doesNotMatch(readFileSync(view.entry, 'utf8'), /<Folder name=/);
  assert.equal(git(viewer, 'branch', '--show-current'), 'main');
});
