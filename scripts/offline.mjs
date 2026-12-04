// Assemble an optional self-contained copy of the actual Vite production build.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const dir='dist';let html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
let scriptHashes=[];
html=html.replace(/<script\b[^>]*?src="([^"]+)"[^>]*><\/script>/g,(_,ref)=>{
 const js=fs.readFileSync(path.join(dir,ref),'utf8').replace(/<\/script/gi,'<\\/script');
 scriptHashes.push(`'sha256-${createHash('sha256').update(js).digest('base64')}'`);
 return `<script type="module">${js}</script>`;
}).replace(/<link\b(?=[^>]*rel="stylesheet")[^>]*href="([^"]+)"[^>]*>/g,(_,ref)=>`<style>${fs.readFileSync(path.join(dir,ref),'utf8')}</style>`);
if (!scriptHashes.length || !html.includes('<style>')) throw Error('Expected bundled JS and CSS.');
html=html.replace(/script-src (?:'self'|&#39;self&#39;)/,`script-src ${scriptHashes.join(' ')}`);
// Keep runtime notices with both standalone delivery formats; no live network lookups.
const packages=['react','react-dom','scheduler','lucide-react','tailwindcss'];
const notices=packages.map(name=>`${name}\n${fs.readFileSync(path.join('node_modules',name,'LICENSE'),'utf8')}`).join('\n\n');
fs.writeFileSync(path.join(dir,'THIRD-PARTY-NOTICES.txt'),notices);
fs.writeFileSync('Talent-Compass-offline.html',html.replace('</html>',()=>`<!--\n${notices.replace(/--/g,'—')}\n-->\n</html>`));
