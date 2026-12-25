import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';

const root = 'dist';
const entries = [];
async function walk(dir) {
  for (const f of await readdir(dir,{withFileTypes:true})) {
    const file=join(dir,f.name);
    if(f.isDirectory()) await walk(file);
    else {
      const path=relative(root,file).split(sep).join('/');
      // Only static application assets, no source maps, uploads, reports or private artifacts.
      if(path==='index.html'||path.endsWith('/index.html')||
        /^assets\/[\w.-]+\.(js|css|woff2|png|jpg|jpeg|svg|webp|wasm)$/i.test(path)||
        /^(icons\/[\w.-]+\.png|favicon\.svg|legal\.css|manifest\.webmanifest|THIRD_PARTY_NOTICES\.txt)$/.test(path)) {
        const url=path==='index.html'?'/':path.endsWith('/index.html')?'/'+path.slice(0,-10):'/'+path;
        entries.push({url, file});
      }
    }
  }
}
await walk(root);
entries.sort((a,b)=>a.url.localeCompare(b.url));
const hash=createHash('sha256');
const template=await readFile('scripts/service-worker.template.js','utf8');
hash.update(template);
for(const {url,file} of entries)hash.update(url).update(await readFile(file));
const revision=hash.digest('hex').slice(0,24);
const code=template.replace('__PIXELTOOLS_REVISION_JSON__',JSON.stringify(revision)).replace('__PIXELTOOLS_PRECACHE_JSON__',JSON.stringify(entries.map(x=>x.url)));
await writeFile(join(root,'sw.js'),code);
console.log(`PixelTools offline shell: ${entries.length} files • revision ${revision}`);
