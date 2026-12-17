import {readFile,access} from 'node:fs/promises';
import assert from 'node:assert/strict';
const paths=['index.html','about/index.html','topics/ai/index.html','topics/ops/index.html','topics/life/index.html','rss.xml'];
for (const p of paths){
 const s=await readFile('dist/'+p,'utf8');
 assert(s.trim().length>80,p);
 assert(!s.includes('systemctl 显示正常'), 'Draft leaked in '+p);
}
await assert.rejects(access('dist/blog/first-ops-draft/index.html'),{code:'ENOENT'});
console.log('PASS: homepage, about, three topics, RSS, and draft exclusion');
