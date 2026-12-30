/**
 * Makes the 1200x630 preview pictures shown when a link is shared on WhatsApp, X or Google.
 * Run `npm run build`, then `npm run cards`, then commit public/og. Needs Microsoft Edge or
 * Chrome (set BROWSER to its path if it is somewhere else). Existing pictures are kept;
 * delete one to remake it.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const browser = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));
if (!browser) throw new Error('No browser found. Set BROWSER to the path of Edge or Chrome.');

const home = readFileSync('dist/index.html', 'utf8');
const vessel = home.match(/<svg class="amrit amrit--loop"[\s\S]*?<\/svg>/)[0];
const config = readFileSync('src/config.ts', 'utf8');
const setting = (key) => config.match(new RegExp(`${key}: '([^']+)'`))[1];

const page = (title, line, isSite) => `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;1,9..144,400&family=JetBrains+Mono:wght@500&display=block">
<style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; background: #0B0B0C; color: #EDEBE6; font-family: Fraunces, Georgia, serif; }
  .frame { position: absolute; inset: 28px; border: 1px solid #36363B; padding: 48px 56px; display: flex; flex-direction: column; justify-content: space-between; }
  .label { font: 500 21px 'JetBrains Mono', monospace; letter-spacing: .12em; text-transform: uppercase; color: #D4A843; }
  h1 { font-weight: 400; font-size: ${isSite ? 118 : title.length > 48 ? 66 : 84}px; line-height: 1.06; letter-spacing: -.02em; max-width: 780px; }
  p { font-style: italic; font-size: 32px; line-height: 1.35; color: #B5B2AB; max-width: 760px; margin-top: 26px; }
  .by { font-size: 28px; color: #EDEBE6; }
  svg.amrit { position: absolute; right: 64px; top: 84px; height: 420px; width: auto; overflow: visible; }
  .amrit-ring, .amrit-bloom, .amrit-trail { opacity: 0; }
</style>
<div class="frame"><div class="label">${isSite ? 'Politics · Public money · Media' : setting('name')}</div>
<div><h1>${title}</h1><p>${line}</p></div>
<div class="by">${setting('author')}</div></div>${vessel}`;

const jobs = [['site', setting('name'), setting('tagline'), true]];
for (const slug of readdirSync('dist/drops')) {
  const html = readFileSync(`dist/drops/${slug}/index.html`, 'utf8');
  const meta = (p) => html.match(new RegExp(`<meta property="${p}" content="([^"]*)"`))[1];
  // One sentence reads better at thumbnail size
  jobs.push([slug, meta('og:title'), meta('og:description').split(/(?<=\.)\s/)[0], false]);
}

const dir = mkdtempSync(join(tmpdir(), 'cards-'));
try {
  for (const [slug, ...args] of jobs) {
    const out = resolve(`public/og/${slug}.png`);
    if (existsSync(out)) continue;
    const file = join(dir, `${slug}.html`);
    writeFileSync(file, page(...args));
    execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(dir, 'profile')}`,
      '--window-size=1200,630', '--virtual-time-budget=8000', `--screenshot=${out}`, pathToFileURL(file).href], { stdio: 'ignore' });
    console.log(`public/og/${slug}.png`);
  }
} finally {
  try { rmSync(dir, { recursive: true, force: true }); } catch { /* the browser may still hold a file */ }
}
