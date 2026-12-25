/**
 * Build the accessible release-candidate site separately from the existing
 * production Pages project. No credentials or deployment operations here.
 * The RC must not compete with the original beta in search results.
 */
import { execFileSync } from 'node:child_process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
execFileSync(npm, ['run','build'], {stdio:'inherit'});
const origin = 'https://pixeltools-release.pages.dev';
const oldOrigin = 'https://pixeltools-9xe.pages.dev';
async function update(dir) {
  for(const item of await readdir(dir,{withFileTypes:true})){
    const file=path.join(dir,item.name);
    if(item.isDirectory()) await update(file);
    else if(/\.(html|xml|txt)$/.test(item.name)){
      let body=(await readFile(file,'utf8')).replaceAll(oldOrigin,origin);
      if(item.name.endsWith('.html')) body=body.replace(/<meta\s+name=["']robots["'][^>]*>/gi,'').replace(/<head>/i,'<head>\n<meta name="robots" content="noindex, follow">');
      await writeFile(file,body);
    }
  }
}
await update('dist');
const headers=await readFile('dist/_headers','utf8');
await writeFile('dist/_headers',headers.replace(/^\/\*\n/,'/*\n  X-Robots-Tag: noindex, follow\n'));

// Include original and third-party copyright notices alongside the browser bundle.
const libraries = ['react','react-dom','scheduler','lucide-react','exifr','loose-envify','js-tokens'];
let notices = 'PixelTools and bundled open-source dependencies\n\n' + await readFile('LICENSE','utf8');
for (const library of libraries) {
  const dir = path.join('node_modules', library);
  const {name,version} = JSON.parse(await readFile(path.join(dir,'package.json'),'utf8'));
  const license = (await readdir(dir)).find(f => /^LICEN[CS]E(?:\.|$)/i.test(f));
  if (!license) throw new Error('Missing copyright notice for ' + library);
  notices += '\n\n--- ' + name + ' ' + version + ' ---\n' + await readFile(path.join(dir,license),'utf8');
}
await writeFile('dist/THIRD_PARTY_NOTICES.txt',notices);
await writeFile('dist/README-LOCAL.txt', [
 'PixelTools 1.0.0-rc.3 — browser toolkit release candidate',
 'This is the same static browser build used by the accessible RC website, not an APK or executable installer.',
 'Extract all files in this archive into one folder.',
 'Run a local HTTP server from that folder (Python 3: python -m http.server 8080 --bind 127.0.0.1).',
 'Open http://127.0.0.1:8080/ in a modern browser. Internet is not needed to process local images.',
 'Do not open index.html directly via file://; browser JavaScript modules require HTTP.',
 'Browser-local JPG/PNG/WebP support varies. The 18 tools include non-AI solid-color removal and enlargement.',
 'The privacy and terms documents are release-candidate drafts; physical-device QA and legal review remain open.',
 'For copyright notices, see THIRD_PARTY_NOTICES.txt.',
 'Source repository: https://github.com/Hard-Worker-Dev/PixelTools'
].join('\n')+'\n');
