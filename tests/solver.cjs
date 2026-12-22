// Run from project folder with node tests/solver.cjs, or add --all for density extremes.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(require('node:path').join(__dirname,'..'));
const solve=vm.runInThisContext(fs.readFileSync('src/solver.js','utf8')+'\nsolveRD');
const examples=vm.runInNewContext(fs.readFileSync('src/inputs.js','utf8')+'\nSKIRTS');
for(let g=0;g<(process.argv.includes('--all')?examples.length:1);g++) {
  const {w,h,vent,nodes:payload}=examples[g];
  const nodes=new Float32Array(Uint8Array.from(Buffer.from(payload,'base64')).buffer);
  const seed=3071;
  for(const model of ['brussel','schnak','gray'])for(const density of process.argv.includes('--all')?[1,1.55,.65]:[1]){
    let t=performance.now(),progress=-1;
    const v=solve({nodes,w,h,vent,model,density,seed},f=>{assert(f>=progress);progress=f});
    const elapsed=Math.round(performance.now()-t);
    const {values,frames,times,field,tw,th,low,high}=v;
    assert.equal(progress,1);assert.equal(values.length,(w+1)*(h+1));
    assert.equal(frames.length,times.length);assert.equal(field.length,tw*th);
    assert.equal(v.fw,384);assert.equal(v.fh,256);
    for(let j=0;j<=Math.floor(h*vent);j++)assert.equal(values[j*(w+1)],values[j*(w+1)+w]);
    for(let i=0;i<frames.length;i++){
      const f=frames[i];assert.equal(f.length,v.fw*v.fh);assert(f.every(x=>x>=0&&x<=1));
      if(i)assert(times[i]>times[i-1])
    }
    const mean=values.reduce((s,z)=>s+z,0)/values.length;
    const std=Math.sqrt(values.reduce((s,z)=>s+(z-mean)**2,0)/values.length);
    console.log(g,model,density,elapsed+'ms',v.steps,low.toFixed(3),high.toFixed(3),mean.toFixed(3),std.toFixed(3));
    assert(std>.065);
    if(density===1&&g===0&&model==='brussel'){
      const opt={nodes,w,h,vent,model,density,seed};
      const coarse=solve({...opt,smoothMovie:false});
      assert.equal(coarse.fw,w+1);assert.equal(coarse.fh,h+1);
      assert(coarse.frames.every(f=>f.length===coarse.fw*coarse.fh && f.every(x=>x>=0&&x<=1)));
      assert.deepEqual(coarse.values,values);assert.deepEqual(coarse.field,field);
      const changed=solve({...opt,seed:seed+1});
      assert.notDeepEqual(changed.values,values);
      const wider=solve({...opt,nodes:nodes.map((z,i)=>i%3===0?z*1.21:z)});
      assert.notDeepEqual(wider.values,values);
    }
    if(process.argv.includes('--ascii')&&density===1&&g===0){
      for(let y=10;y<th;y+=36){
        let s='';for(let x=8;x<tw;x+=18)s+='@#xo:. '[Math.floor(field[tw*y+x]/256*7)];
        console.log(s);
      }
    }
  }
}

