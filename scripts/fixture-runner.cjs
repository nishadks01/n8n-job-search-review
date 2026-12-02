'use strict';
const fs=require('node:fs');const path=require('node:path');
const {processFeed}=require('../src/job-review.cjs');
const root=path.join(__dirname,'..');const local=path.join(root,'.local');
fs.mkdirSync(local,{recursive:true});
const stateFile=path.join(local,'state.json');
const previous=fs.existsSync(stateFile)?JSON.parse(fs.readFileSync(stateFile,'utf8')).seenKeys:[];
const config=require('../src/config.json');const feed=require('../fixtures/remotive.synthetic.json');
const report=processFeed(feed,config,previous);
// Offline demo only; single process. No file lock, not a production concurrent store.
fs.writeFileSync(path.join(local,'review.html'),report.reviewHtml);
fs.writeFileSync(path.join(local,'shortlist.json'),JSON.stringify(report,null,2)+'\n');
fs.writeFileSync(stateFile+'.tmp',JSON.stringify({seenKeys:report.nextSeenKeys},null,2)+'\n');
fs.renameSync(stateFile+'.tmp',stateFile);
console.log(JSON.stringify({synthetic:true,...report.stats,output:'.local/shortlist.json',state:'.local/state.json'}));
