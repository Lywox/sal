import fs from 'node:fs';
import assert from 'node:assert/strict';
const {nodes,connections}=JSON.parse(fs.readFileSync(process.argv[2]??'source.json'));
const find=n=>nodes.find(a=>a.name===n);
const reachable=new Set();
function walk(name){
 assert(find(name),name);
 if(reachable.has(name))return;
 reachable.add(name);
 connections[name]?.main.flat().forEach(x=>walk(x.node));
}
walk('Telegram');
for(const n of nodes)if(!n.type.endsWith('stickyNote'))assert(reachable.has(n.name));
const ctx={};
function run(n,p){
 const result=Function('$json','$',find(n).parameters.jsCode)(p,k=>({first:()=>({json:ctx[k]})}));
 return ctx[n]=result[0]?.json;
}
const p=run('Input',{update_id:1,message:{date:100,chat:{id:2},from:{id:3,language_code:'az'},text:'  test  '}});
assert.equal(p.original,'  test  ');
const punctuation=run('Input',{update_id:2,message:{date:100,chat:{id:2},from:{id:3,language_code:'az'},text:'???'}});
assert.equal(punctuation.route,'empty');
assert.equal(run('No text',punctuation).reason,'unclear');

run('Request',{data:p});
for(const n of ['Gemma 4','Strict prompt']){
 const body=Function('$','return ('+find(n).parameters.jsonBody.slice(3,-2)+')')(k=>({first:()=>({json:ctx[k]})}));
 assert.equal(body.messages[1].content,p.original);
}
for(const [category,lang,confidence,expected] of [['technical','az',.8,'technical'],['general','ru',.7,'general'],['billing','en',1,'billing'],['billing','en',.5,'fallback'],['unknown','ru',1,'fallback'],['other','az',1,'fallback']]){
 const out=run('Validate',{message:{content:JSON.stringify({category,lang,confidence})}});
 assert.equal(out.category,expected);
 assert.equal(out.decision,category==='other'?'retry':'done');
}
assert.equal(run('Validate',{message:{content:'not json'}}).decision,'retry');
assert.equal(run('Final check',{}).category,'fallback');
assert.equal(run('Validate',{error:'timeout'}).reason,'unavailable');
assert.equal(run('No text',{...p,original:''}).reason,'empty');
assert.equal(run('Receipt',{data:null}),undefined);
assert.equal(run('Receipt',{error:'db'}).reason,'offline');
run('Receipt',{data:{...p,id:42}});
for(const [data,re] of [[{error:'timeout'},/ala bilmədik/],[{rates:{USD:1.082},base:'EUR',date:'2026-12-11'},/1.082 USD/]]){
 assert.match(run('Localize',run('Billing',data)).text,re);
}
assert.match(run('Localize',run('Commands',{...p,route:'history',history:'<a>'})).text,/&lt;a&gt;/);
assert.match(run('Localize',run('General',{...p,lang:'ru'})).text,/Спасибо/);
assert.equal(run('Admin enabled',p),undefined);
assert.equal(run('Admin enabled',{...p,admin:'123'}).admin,'123');
console.log('Passed. Connected nodes:',reachable.size);
