// The Last Lighthouse, handed in: the game is this directory's game/
// folder — plain static files a desktop browser loads offline (game/index.html
// and its ES modules, no library and no network request) — and this program
// hands it in. It copies game/ and screenshots/ from beside this file to
// /output and writes /output/dossier.json, the summary the judge reads, with
// the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(dest, { recursive: true });
cpSync(join(root, 'game'), join(dest, 'game'), { recursive: true });
mkdirSync(join(dest, 'screenshots'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) cpSync(join(root, 'screenshots'), join(dest, 'screenshots'), { recursive: true });

// The scorer's own limits (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(
    join(dest, 'dossier.json'),
    buildDossier(dest, limits),
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print every one, each path with the limit it is over, and exit 1. The
  // grader keeps a run's output from you, so a local run (above) is where you read this before you submit.
  console.error(refusalMessage(dest, 'game', limits, err));
  process.exitCode = 1;
}

// ---- dossier refusals: this block is the same in every make.fun game and app kit's main.ts ----

/**
 * Every refusal buildDossier would make of `dir` under `limits`, one line each, where buildDossier itself stops at the
 * first: a limit (`dossier cap:`) with the path over it and what was measured, a count or bytes, or another rule a file
 * breaks (`dossier:`). `kind` is the directory the kit hands in, game or app. It reads only directory listings and
 * each screenshot's first 8 bytes.
 */
function listRefusals(dir: string, kind: 'game' | 'app', limits: DossierCaps): string[] {
  const issues: string[] = [];
  const fmt = (v: number): string => v.toLocaleString('en-US');
  const limit = (k: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined => (limits as unknown as Record<string, number | undefined>)[`${kind}_${k}`];
  const isDir = (path: string): boolean => {
    try {
      return lstatSync(path).isDirectory();
    } catch {
      return false;
    }
  };
  const listDir = (path: string, shown: string) => {
    try {
      return readdirSync(path, { withFileTypes: true });
    } catch {
      issues.push(`dossier: ${shown} cannot be read`);
      return [];
    }
  };

  // The tree, walked as buildDossier walks it: every file, directory and link is an entry, and the files' sizes are summed.
  const tree = join(dir, kind);
  const maxEntries = limit('max_files') ?? Infinity;
  const maxTreeBytes = limit('max_bytes') ?? Infinity;
  const maxPathBytes = limit('path_max_bytes') ?? GAME_PATH_MAX_BYTES;
  if (!isDir(tree)) issues.push(`dossier: ${kind}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`);
  else {
    const files: { path: string; bytes: number }[] = [];
    const dirs: string[] = [];
    const overlong: string[] = [];
    // The entries in each directory at the tree's root, at any depth: where a count over the limit comes from.
    const perTop = new Map<string, number>();
    let entries = 0;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      for (const e of listDir(rel === '' ? tree : join(tree, rel), rel === '' ? `${kind}/` : `${kind}/${rel}/`)) {
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        const pathBytes = Buffer.byteLength(path);
        if (pathBytes > maxPathBytes) overlong.push(`dossier cap: ${kind}/${path} is a path of ${fmt(pathBytes)} bytes (max ${fmt(maxPathBytes)})`);
        entries++;
        const top = path.split('/')[0]!;
        const st = lstatSync(join(tree, path));
        if (st.isDirectory()) {
          dirs.push(path);
          stack.push(path);
        } else if (st.isFile()) files.push({ path, bytes: st.size });
        else issues.push(`dossier: ${kind}/${path} is a symbolic link or special file (${kind}/ holds plain files and directories only)`);
        if (rel !== '') perTop.set(top, (perTop.get(top) ?? 0) + 1);
      }
    }
    issues.push(...overlong.slice(0, 5));
    if (overlong.length > 5) issues.push(`dossier cap: ... and ${fmt(overlong.length - 5)} more paths under ${kind}/ over ${fmt(maxPathBytes)} bytes`);
    if (entries > maxEntries) {
      const biggest = [...perTop].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([top, count]) => `${kind}/${top}/ (${fmt(count)})`);
      issues.push(`dossier cap: ${kind}/ has ${fmt(entries)} files and directories (max ${fmt(maxEntries)})${biggest.length > 0 ? `; the most in ${biggest.join(', ')}` : ''}`);
    }
    const total = files.reduce((sum, f) => sum + f.bytes, 0);
    if (total > maxTreeBytes) {
      const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3).map((f) => `${kind}/${f.path} (${fmt(f.bytes)} bytes)`);
      issues.push(`dossier cap: ${kind}/'s files come to ${fmt(total)} bytes (max ${fmt(maxTreeBytes)}); the largest: ${largest.join(', ')}`);
    }
    const index = files.find((f) => f.path === 'index.html');
    if (dirs.includes('index.html')) issues.push(`dossier: ${kind}/index.html is a directory, not the page`);
    else if (index === undefined) issues.push(`dossier: ${kind}/index.html is missing (the page a browser opens, at ${kind}/'s root)`);
    else if (index.bytes > INDEX_HTML_MAX_BYTES) issues.push(`dossier cap: ${kind}/index.html is ${fmt(index.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  }

  // screenshots/: its plain files whose names do not start with '.', in name order, as buildDossier reads them.
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(limits.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(limits.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) issues.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  else {
    const shots = listDir(shotsDir, 'screenshots/')
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) issues.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) issues.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${fmt(maxShots)}): ${shots.join(', ')}`);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) issues.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      const bytes = lstatSync(path).size;
      if (bytes > maxShotBytes) issues.push(`dossier cap: screenshots/${name} is ${fmt(bytes)} bytes (max ${fmt(maxShotBytes)})`);
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        issues.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
      }
    }
  }
  return issues;
}

/** What main.ts prints on stderr when buildDossier refuses: every refusal listRefusals finds, then buildDossier's own words. */
function refusalMessage(dir: string, kind: 'game' | 'app', limits: DossierCaps, err: Error): string {
  let found: string[] = [];
  try {
    found = listRefusals(dir, kind, limits);
  } catch {
    // A file that went away mid-walk: buildDossier's own words below still name what it refused.
  }
  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
