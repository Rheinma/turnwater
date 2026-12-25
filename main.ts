// SALT LINE entry point. The game itself is a single page in game/:
// a 5,400 x 3,600 salt basin, six regions, eighteen substations and
// one harvester, DANTE, stripping them. At each substation the cable
// reaches one lever only: A powers the outpost (+22 SOULS) while
// DANTE rolls unhindered, B raises the detour gate (DANTE +220m) and
// leaves the outpost dark. A route solver over the haul-road graph
// proves all 18 substations reachable and reroutes DANTE when a
// gate blocks his road. Six field modules unlock as the grid grows;
// four endings close the campaign. The basin atlas reads from the
// same simulation, and the HUD keeps one verdict up front: DANTE's
// distance in metres, with GRID and SOULS beside it.
//
// Running this file stages the entry for scoring: game/ and
// screenshots/ are copied to the output directory and dossier.json is
// written beside them with the vendored make.fun library.

import {
  closeSync, cpSync, existsSync, lstatSync, mkdirSync,
  openSync, readdirSync, readSync, writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError,
  GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Stage the playable page and its screenshots first; the dossier is
// built from the staged copy, exactly as the scorer will read it.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'),
    { recursive: true });
}

// Caps handed to the dossier builder, mirroring the scorer's gate.
// Only the text cap shapes the dossier bytes; the rest make this
// program refuse the same entries the scorer would refuse: over four
// screenshots or one past 256 KiB, over 993 entries or 48 MiB under
// game/, or a game/ path past 1000 bytes.
const entryCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outputDir, 'dossier.json'),
    buildDossier(outputDir, entryCaps));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  // The builder stops at its first refusal; report every refusal with
  // the path and cap involved, then fail. A local run is where this
  // is read, since a graded run keeps its output hidden.
  console.error(describeRefusals(outputDir, 'game', entryCaps, error));
  process.exitCode = 1;
}

// ---- Refusal reporting: shared shape across make.fun game kits ----

/**
 * Collect every refusal the dossier builder would make of `dir`
 * under `caps`, one line each, where the builder itself stops at the
 * first. Cap breaches name the path and the measured count or size;
 * other lines name the rule a file breaks. `root` is the staged tree
 * the kit hands in ('game' here). Only directory listings and the
 * first eight bytes of each screenshot are read.
 */
function collectRefusals(
  dir: string, root: 'game' | 'app', caps: DossierCaps,
): string[] {
  const problems: string[] = [];
  const formatCount = (value: number): string => value.toLocaleString('en-US');
  const capValue = (key: 'max_files' | 'max_bytes' | 'path_max_bytes') =>
    (caps as unknown as Record<string, number | undefined>)[`${root}_${key}`];
  const isPlainDirectory = (path: string): boolean => {
    try {
      return lstatSync(path).isDirectory();
    } catch {
      return false;
    }
  };
  const readListing = (path: string, shownAs: string) => {
    try {
      return readdirSync(path, { withFileTypes: true });
    } catch {
      problems.push(`dossier: ${shownAs} cannot be read`);
      return [];
    }
  };

  // Walk the staged tree the way the builder does: every file,
  // directory and link is an entry, and file sizes are summed.
  const treeDir = join(dir, root);
  const maxEntries = capValue('max_files') ?? Infinity;
  const maxTreeBytes = capValue('max_bytes') ?? Infinity;
  const maxPathBytes = capValue('path_max_bytes') ?? GAME_PATH_MAX_BYTES;
  if (!isPlainDirectory(treeDir)) {
    problems.push(
      `dossier: ${root}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`);
  } else {
    const plainFiles: { path: string; bytes: number }[] = [];
    const directoryPaths: string[] = [];
    const overlongPaths: string[] = [];
    // Entries under each top-level name, to say where a count breach
    // is concentrated.
    const entriesByTopName = new Map<string, number>();
    let entryCount = 0;
    const pendingDirs = [''];
    while (pendingDirs.length > 0) {
      const relativeDir = pendingDirs.pop()!;
      const listing = readListing(
        relativeDir === '' ? treeDir : join(treeDir, relativeDir),
        relativeDir === '' ? `${root}/` : `${root}/${relativeDir}/`);
      for (const entry of listing) {
        const entryPath = relativeDir === '' ? entry.name : `${relativeDir}/${entry.name}`;
        const pathBytes = Buffer.byteLength(entryPath);
        if (pathBytes > maxPathBytes) {
          overlongPaths.push(
            `dossier cap: ${root}/${entryPath} is a path of ${formatCount(pathBytes)} bytes (max ${formatCount(maxPathBytes)})`);
        }
        entryCount++;
        const topName = entryPath.split('/')[0]!;
        const entryStat = lstatSync(join(treeDir, entryPath));
        if (entryStat.isDirectory()) {
          directoryPaths.push(entryPath);
          pendingDirs.push(entryPath);
        } else if (entryStat.isFile()) {
          plainFiles.push({ path: entryPath, bytes: entryStat.size });
        } else {
          problems.push(
            `dossier: ${root}/${entryPath} is a symbolic link or special file (${root}/ holds plain files and directories only)`);
        }
        if (relativeDir !== '') {
          entriesByTopName.set(topName, (entriesByTopName.get(topName) ?? 0) + 1);
        }
      }
    }

    problems.push(...overlongPaths.slice(0, 5));
    if (overlongPaths.length > 5) {
      problems.push(
        `dossier cap: ... and ${formatCount(overlongPaths.length - 5)} more paths under ${root}/ over ${formatCount(maxPathBytes)} bytes`);
    }
    if (entryCount > maxEntries) {
      const busiest = [...entriesByTopName]
        .sort((a, b) => b[1] - a[1]).slice(0, 3)
        .map(([topName, count]) => `${root}/${topName}/ (${formatCount(count)})`);
      problems.push(
        `dossier cap: ${root}/ has ${formatCount(entryCount)} files and directories (max ${formatCount(maxEntries)})${busiest.length > 0 ? `; the most in ${busiest.join(', ')}` : ''}`);
    }
    const totalBytes = plainFiles.reduce((sum, file) => sum + file.bytes, 0);
    if (totalBytes > maxTreeBytes) {
      const largest = [...plainFiles]
        .sort((a, b) => b.bytes - a.bytes).slice(0, 3)
        .map(file => `${root}/${file.path} (${formatCount(file.bytes)} bytes)`);
      problems.push(
        `dossier cap: ${root}/'s files come to ${formatCount(totalBytes)} bytes (max ${formatCount(maxTreeBytes)}); the largest: ${largest.join(', ')}`);
    }
    const indexFile = plainFiles.find(file => file.path === 'index.html');
    if (directoryPaths.includes('index.html')) {
      problems.push(`dossier: ${root}/index.html is a directory, not the page`);
    } else if (indexFile === undefined) {
      problems.push(
        `dossier: ${root}/index.html is missing (the page a browser opens, at ${root}/'s root)`);
    } else if (indexFile.bytes > INDEX_HTML_MAX_BYTES) {
      problems.push(
        `dossier cap: ${root}/index.html is ${formatCount(indexFile.bytes)} bytes (max ${formatCount(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  // Screenshots: plain files not starting with '.', in name order,
  // read the same way the builder reads them.
  const screenshotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES,
    DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES,
    DOSSIER_MAX_BYTES);
  if (!isPlainDirectory(screenshotsDir)) {
    problems.push(
      'dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  } else {
    const shotNames = readListing(screenshotsDir, 'screenshots/')
      .filter(entry => entry.isFile() && !entry.name.startsWith('.'))
      .map(entry => entry.name)
      .sort();
    if (shotNames.length === 0) {
      problems.push(
        'dossier: screenshots/ holds no image (the first by name is the cover)');
    }
    if (shotNames.length > maxShots) {
      problems.push(
        `dossier cap: screenshots/ has ${formatCount(shotNames.length)} files (max ${formatCount(maxShots)}): ${shotNames.join(', ')}`);
    }
    const pngSignature = Buffer.from(
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const shotName of shotNames) {
      const shotPath = join(screenshotsDir, shotName);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(shotName)) {
        problems.push(
          `dossier: screenshots/${shotName}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const shotBytes = lstatSync(shotPath).size;
      if (shotBytes > maxShotBytes) {
        problems.push(
          `dossier cap: screenshots/${shotName} is ${formatCount(shotBytes)} bytes (max ${formatCount(maxShotBytes)})`);
      }
      // Sniff the format from the first eight bytes: PNG signature,
      // or the JPEG start-of-image marker.
      const headerBytes = Buffer.alloc(8);
      const descriptor = openSync(shotPath, 'r');
      try {
        readSync(descriptor, headerBytes, 0, 8, 0);
      } finally {
        closeSync(descriptor);
      }
      const looksLikePng = headerBytes.equals(pngSignature);
      const looksLikeJpeg = headerBytes[0] === 0xff
        && headerBytes[1] === 0xd8 && headerBytes[2] === 0xff;
      if (!looksLikePng && !looksLikeJpeg) {
        problems.push(
          `dossier: screenshots/${shotName} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
      }
    }
  }
  return problems;
}

/**
 * The stderr report when the builder refuses: every refusal found
 * above, followed by the builder's own first-refusal message.
 */
function describeRefusals(
  dir: string, root: 'game' | 'app', caps: DossierCaps, error: Error,
): string {
  let problems: string[] = [];
  try {
    problems = collectRefusals(dir, root, caps);
  } catch {
    // A file vanished mid-walk; the builder's message still stands.
  }
  if (problems.length === 0) {
    return `main.ts: no dossier.json written: ${error.message}`;
  }
  const reasonCount = problems.length === 1
    ? '1 reason' : `${problems.length} reasons`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${reasonCount}):`,
    ...problems.map(line => `  ${line}`),
    `(buildDossier stopped at the first it met: ${error.message})`,
  ].join('\n');
}
