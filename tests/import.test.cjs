// Node 20+ regression tests. No packages required.
const fs=require("node:fs"),assert=require("node:assert/strict"),path=require("node:path");
const root=path.resolve(__dirname,'..');
const importSkirt=Function(fs.readFileSync(path.join(root,'src/import.js'),'utf8')+';return importSkirt')();
async function test(name,bytes,axis='auto',expected='y',n=80000){
 const obj=await importSkirt(new File([bytes],name),axis);
 console.log(name,obj.count,obj.axis);
 assert.equal(obj.axis,expected);assert.equal(obj.count,n);
 assert.equal(obj.nodes.length,97*65*3);
 assert(obj.nodes.every(Number.isFinite));assert(obj.pointUV.every(v=>v>=0&&v<=1));
 assert.equal(obj.pointUV.length,Math.min(n,30000)*2);
 for(let j=0;j<=64;j++)for(let k=0;k<3;k++)assert.equal(obj.nodes[3*97*j+k],obj.nodes[3*(97*j+96)+k]);
 return obj;
}
(async()=>{
 for(const name of ['pencil','denim','pleats','maxi']){
   const g=await test(name+'.ply',fs.readFileSync(path.join(root,'data',name+'.ply')));
   assert(g.credit.includes('creativecommons.org'));
 }
 const points=[];
 for(let i=0;i<96;i++)for(let j=0;j<65;j++){
    const th=i*Math.PI/48;points.push([(.21+.001*j)*Math.cos(th),.30-.00938*j,(.15+.0018*j)*Math.sin(th)]);
 }
 const n=points.length,xyz=points.map(p=>p.join(' ')).join('\n');
 await test('test.xyz',xyz,'auto','y',n);
 await test('test.obj',points.map(p=>'v '+p.join(' ')).join('\n')+'\nf 1 2 3','y','y',n);
 await test('test.csv','idx,z,y,x\n'+points.map(([x,y,z],i)=>[i,z,y,x].join(',')).join('\n'),'auto','y',n);
 await test('test.txt',points.map(([x,y,z])=>[x,z,y].join(' ')).join('\r\n'),'auto','z',n);
 await test('switch.xyz',points.map(([x,y,z])=>[y,z,x].join(' ')).join('\n'),'auto','x',n);
 await test('test.ply','ply\nformat ascii 1.0\nelement vertex '+n+'\nproperty float x\nproperty float y\nproperty float z\nend_header\n'+xyz,'auto','y',n);
 const npy=Buffer.alloc(128+n*12);
 npy.write('\x93NUMPY\x01\x00',0,'latin1');npy.writeUInt16LE(118,8);
 npy.write(("{'descr': '<f4', 'fortran_order': False, 'shape': ("+n+", 3), }").padEnd(117,' ')+'\n',10);
 points.flat().forEach((q,i)=>npy.writeFloatLE(q,128+i*4));
 await test('test.npy',npy,'auto','y',n);
 await assert.rejects(()=>importSkirt(new File(['a,b,c'], 'bad.csv')));
 await assert.rejects(()=>importSkirt(new File(['1 2 3\n'.repeat(300)],'bad.txt')));
 await assert.rejects(()=>importSkirt(new File([npy.subarray(0,250)],'short.npy')));
 console.log('Import tests OK.');
})().catch(e=>{console.error(e);process.exitCode=1});
