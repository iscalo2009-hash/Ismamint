"use strict";
const assert=require("node:assert/strict"),engine=require("./engine.js");
let tested=0,exact=0;
for(const variant of engine.variants){
 const n=variant==="giant"?3:16;
 for(let i=0;i<n;i++){
  const targetRank=i%4+1,p=engine.generate({variant,seed:"test-"+i,targetRank}),m=engine.model(variant,p.regions),s=engine.solve(p.board,m),a=engine.analyze(p.board,m);
  assert.equal(s.aborted,false);assert.equal(s.count,1);assert.deepEqual(s.solution,p.solution);assert.equal(a.complete,true);assert.equal(a.rank,p.rank);assert.ok(p.rank<=targetRank);assert.ok(p.clues<m.len);
  tested++;if(p.exactDifficulty)exact++;
 }
}
const p=engine.generate({variant:"classic",seed:"repro",targetRank:2});
assert.deepEqual(p,engine.generate({variant:"classic",seed:"repro",targetRank:2}));
console.log({tested,exact});
