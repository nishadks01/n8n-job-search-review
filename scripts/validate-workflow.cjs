'use strict';
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const root=path.join(__dirname,'..');const wf=require('../workflow/remote-role-review.json');
assert.equal(wf.active,false);assert.equal(wf.nodes.length,6);
const names=new Set(wf.nodes.map(n=>n.name));assert.equal(names.size,wf.nodes.length);
assert.equal(new Set(wf.nodes.map(n=>n.id)).size,wf.nodes.length);
for(const [from,outputs] of Object.entries(wf.connections)) {
 assert(names.has(from));for(const branch of outputs.main)for(const edge of branch)assert(names.has(edge.node));
}
for(const n of wf.nodes){assert(!n.credentials);if(n.type==='n8n-nodes-base.code')new Function(n.parameters.jsCode);}
const schedule=wf.nodes.find(n=>n.type==='n8n-nodes-base.scheduleTrigger');assert(schedule.disabled);assert(!wf.connections[schedule.name]);
for(const outputs of Object.values(wf.connections))for(const branch of outputs.main)for(const edge of branch)assert.notEqual(edge.node,schedule.name);
const http=wf.nodes.find(n=>n.type==='n8n-nodes-base.httpRequest');assert.equal(http.parameters.authentication,'none');assert.equal(http.retryOnFail,false);assert.equal(http.parameters.options.response.response.responseFormat,'json');
assert.equal(http.parameters.url,'https://remotive.com/api/remote-jobs');
assert.deepEqual(wf.pinData,{});assert(!('staticData' in wf));
const raw=JSON.stringify(wf);assert(!/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(raw));
assert(!/"(?:apiKey|accessToken|password|credentials)"\s*:/.test(raw));
// Verify generated source is current without silently modifying the checked-in export.
const cp=require('node:child_process');
const before=fs.readFileSync(path.join(root,'workflow/remote-role-review.json'),'utf8');
cp.execFileSync(process.execPath,[path.join(__dirname,'build-workflow.cjs')]);
assert.equal(fs.readFileSync(path.join(root,'workflow/remote-role-review.json'),'utf8'),before);
console.log('PASS: JSON syntax, node/edge structure, inactive/disconnected schedule, Code syntax, source parity, credential/email guards. Not an n8n import/execution test.');
