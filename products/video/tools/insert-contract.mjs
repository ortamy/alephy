// Offline Remotion insert contract; no renderer is invoked.
// node tools/insert-contract.mjs --test
// node tools/insert-contract.mjs path/to/shot.json
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const ID=/^[a-z][a-z0-9-]{0,63}$/;
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&
  Object.keys(o).sort().join(',')===keys.slice().sort().join(',');
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
export function validate(spec){
  need(exact(spec,['schema','id','fps','width','height','durationInFrames','status','shots']), 'Unexpected spec keys');
  need(spec.schema==='alephy.insert.v1'&&typeof spec.id==='string'&&ID.test(spec.id),'Invalid identity');
  need([24,25,30,60].includes(spec.fps)&&[[1920,1080],[1080,1920],[2048,1152]].some(([w,h])=>spec.width===w&&spec.height===h),'Invalid output');
  need(Number.isInteger(spec.durationInFrames)&&spec.durationInFrames>0&&spec.durationInFrames<=spec.fps*15,'Invalid duration (<=15 seconds)');
  need(spec.status==='planned','Planning contract only; no generated/approved asset claim');
  need(Array.isArray(spec.shots)&&spec.shots.length>0&&spec.shots.length<=15,'Invalid shot list');
  let frame=0; const seen=new Set();
  for(const s of spec.shots){
    need(exact(s,['id','from','durationInFrames','label','classification','evidence','caption','captionBox']), 'Unexpected shot keys');
    need(typeof s.id==='string'&&ID.test(s.id)&&!seen.has(s.id),'Duplicate or invalid shot id'); seen.add(s.id);
    need(Number.isInteger(s.from)&&s.from===frame&&Number.isInteger(s.durationInFrames)&&s.durationInFrames>0,'Shot gap, overlap, or invalid duration');
    frame+=s.durationInFrames;
    need(['fact','interpretation','hypothesis','illustration'].includes(s.classification),'Classification required');
    need(typeof s.label==='string'&&s.label.trim().length>0&&s.label.length<=120,'Label required');
    need(Array.isArray(s.evidence)&&s.evidence.every(x=>typeof x==='string'&&x.trim().length>=5)&&
      (s.classification==='illustration'||s.evidence.length>0),'Evidence required for claim');
    need(typeof s.caption==='string'&&s.caption.length<=64,'Caption exceeds visual planning limit');
    if(s.caption){
      const b=s.captionBox;
      need(exact(b,['x','y','width','height','fontPx'])&&Object.values(b).every(Number.isInteger),'Caption geometry required');
      need(b.x>=spec.width*.05&&b.y>=spec.height*.05&&b.width>0&&b.height>0&&
        b.x+b.width<=spec.width*.95&&b.y+b.height<=spec.height*.95&&
        b.fontPx>=Math.ceil(spec.height*.035)&&b.height>=b.fontPx,'Caption outside safe region or too small');
      need(s.durationInFrames>=Math.ceil(spec.fps*Math.max(1,s.caption.length/20)),'Caption duration too short');
    }else need(s.captionBox===null,'Empty caption needs null box');
  }
  need(frame===spec.durationInFrames,'Shot total differs from composition');
  // These are Remotion frame-domain values, not an actual composition/render.
  return {id:spec.id,fps:spec.fps,width:spec.width,height:spec.height,durationInFrames:frame,
    shots:spec.shots.map(({id,from,durationInFrames})=>({id,from,durationInFrames})),review:'planned; visual and source review still required'};
}
export const example={schema:'alephy.insert.v1',id:'manuscript-study',fps:30,width:1920,height:1080,durationInFrames:90,status:'planned',
  shots:[{id:'opening',from:0,durationInFrames:90,label:'Illustrative manuscript close-up, no historical reconstruction claim',classification:'illustration',evidence:[],caption:'Illustration',captionBox:{x:120,y:840,width:800,height:100,fontPx:48}}]};
function selfTest(){
  assert.equal(validate(example).shots[0].durationInFrames,90);
  const fail=(mut,re)=>{const x=structuredClone(example);mut(x);assert.throws(()=>validate(x),re)};
  fail(x=>x.shots[0].from=1,/gap/);
  fail(x=>x.shots[0].durationInFrames=89,/total/);
  fail(x=>x.shots[0].classification='fact',/Evidence/);
  fail(x=>x.shots[0].captionBox.x=0,/safe region/);
  fail(x=>x.shots[0].captionBox.fontPx=10,/small/);
  fail(x=>{x.shots[0].durationInFrames=15;x.durationInFrames=15},/short/);
  fail(x=>x.status='approved',/Planning/);
  fail(x=>x.shots[0].childName='example',/Unexpected/);
  console.log('PASS: 9 checks; valid plan and 8 rejected failure scenarios. No render.');
}
const arg=process.argv[2]||'--test';
if(arg==='--test') selfTest();
else if(arg==='--example') console.log(JSON.stringify(example,null,2));
else console.log(JSON.stringify(validate(JSON.parse(readFileSync(arg,'utf8'))),null,2));
