import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const db=new PGlite();
await db.exec(fs.readFileSync('schema.sql','utf8'));
const ticket={user:42,chat:23,original:"ödəniş, 'test' $1",category:'billing',lang:'az',reason:'ok',time:new Date().toISOString(),route:'classify'};
const call=async(f,p)=>(await db.query('SELECT '+f+'($1::jsonb) AS data',[JSON.stringify({...ticket,...p})])).rows[0].data;
for(let update=1;update<=6;update++){
 const t=await call('record_ticket',{update});
 assert.equal(t.id,2*update-1);
 assert.equal(await call('record_ticket',{update}),null);
}
assert.equal((await db.query('SELECT original_message FROM tickets LIMIT 1')).rows[0].original_message,ticket.original);
const history=(await call('intake',{route:'history'})).history;
assert.equal(history.split('\n').length,5);
assert(history.startsWith('#11 · billing'));
assert.equal((await call('intake',{route:'history',user:1})).history,'');
assert.equal((await call('intake',{route:'history',chat:1})).history,'');
for(let k=0;k<3;k++)assert.equal((await call('intake',{})).route,'classify');
assert.equal((await call('intake',{})).route,'limit');
await db.exec("UPDATE arrivals SET received=now()-interval '61 seconds'");
assert.equal((await call('intake',{})).route,'classify');
await db.close();
console.log('Database tests passed');
