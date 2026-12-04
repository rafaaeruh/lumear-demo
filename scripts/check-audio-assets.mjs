import {readdirSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const approved={
  "title": "4e296ec4d054f88d183f88b2a6721fdf0918c1b7",
  "village": "bf78ddf3b85b6648b4f0455ea5ce3b2897abf25a",
  "forest": "6ebedcc6ecdae00429a66f51841685837fd3e81a",
  "lake": "b1cc100900c3878d8c1e8aba64cfe92630c42c64",
  "study": "858e16b8b381304b9427b3252cc321e57a7768d1",
  "workshop": "20b9ed926bbb344708313c0bac50dc4900fb2563",
  "edy": "7e88ae5d7eacdf7bc3ff1a74ef9b21a34f5ed19d",
  "grove": "c8256010d8aa8a1130babeb114dac1839281ac64",
  "stone": "c5e9cd4ff949f01e349688e560ced7e81b19a49d",
  "ending": "44e5b43c83b2c1b93311621f4fec4df4b4115c23"
};
const files=readdirSync(new URL('../public/audio/',import.meta.url)).filter(n=>/\.mp3$/i.test(n)).sort();
assert.deepEqual(files,Object.keys(approved).map(k=>k+'.mp3').sort(),'Unexpected or missing soundtrack files in public/audio');
for(const name of files){const b=readFileSync(new URL('../public/audio/'+name,import.meta.url));const sha=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');assert.equal(sha,approved[name.slice(0,-4)],'Unapproved audio contents: '+name)}
console.log('PASS: all '+files.length+' soundtrack MP3 files match the approved inventory');
