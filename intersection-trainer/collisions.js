// Educational counterfactual: if the yielding driver proceeds while priority traffic also moves,
// find a concrete geometric conflict. Never fabricate collision when there is no crossing path.
export function candidatePairs(s,selected){
 const pairs=[];
 if(s.kind==='order'){
  const rank=new Map(selected.map((id,i)=>[id,i]));
  for(let i=0;i<s.answer.length;i++)for(let j=i+1;j<s.answer.length;j++){
   const mustGoFirst=s.answer[i],mustYield=s.answer[j];
   if(rank.get(mustYield)<rank.get(mustGoFirst))pairs.push([mustYield,mustGoFirst]);
  }
 }else{
  const wrong=selected.filter(id=>!s.answer.includes(id));
  for(const id of wrong)for(const allowed of s.answer)pairs.push([id,allowed]);
  for(let i=0;i<wrong.length;i++)for(let j=i+1;j<wrong.length;j++)pairs.push([wrong[i],wrong[j]]);
 }
 return pairs;
}
const width=v=>v.type==='ped'?.62:v.type==='bike'?.65:v.type==='moto'?.86:v.type==='car'?2.05:2.5;
const vec=(p)=>[p.x,p.z];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const right=a=>[-a[1],a[0]];
function boxAt(item,p,t){
 const f=vec(p.getTangent(t)),pos=vec(p.getPoint(t));
 const n=Math.hypot(...f)||1;f[0]/=n;f[1]/=n;
 return{pos,f,r:right(f),halfL:item.group.userData.length/2,halfW:width(item.v)/2};
}
function intersects(a,b){
 const delta=[b.pos[0]-a.pos[0],b.pos[1]-a.pos[1]];
 for(const axis of [a.f,a.r,b.f,b.r]){
  const ap=a.halfL*Math.abs(dot(a.f,axis))+a.halfW*Math.abs(dot(a.r,axis));
  const bp=b.halfL*Math.abs(dot(b.f,axis))+b.halfW*Math.abs(dot(b.r,axis));
  if(Math.abs(dot(delta,axis))>ap+bp)return false;
 }
 return true;
}
export function planContact(a,b,pa,pb){
 // First find candidate crossing/merging points in the intersection and its immediate exit.
 // Only consider paths within the scene; vehicles in different lanes do not collide by default.
 const sa=[],sb=[];
 for(let t=0;t<=1.0001;t+=.0125){
  let p=pa.getPoint(Math.min(1,t)),q=pb.getPoint(Math.min(1,t));
  if(Math.abs(p.x)<=11.7&&Math.abs(p.z)<=11.7)sa.push({t:Math.min(1,t),p});
  if(Math.abs(q.x)<=11.7&&Math.abs(q.z)<=11.7)sb.push({t:Math.min(1,t),p:q});
 }
 let chosen=null;
 for(const x of sa)for(const y of sb){
  const gap=Math.hypot(x.p.x-y.p.x,x.p.z-y.p.z);
  if(gap>.82)continue;
  const score=x.t+y.t+gap*.08;
  if(!chosen||score<chosen.score)chosen={ta:x.t,tb:y.t,score};
 }
 if(!chosen)return null;
 // Use oriented actual vehicle footprints to stop at first contact, not at their centers.
 let hit=null;
 for(let step=0;step<=160;step++){
  const q=step/160,aa=boxAt(a,pa,chosen.ta*q),bb=boxAt(b,pb,chosen.tb*q);
  if(intersects(aa,bb)){
   const safe=Math.max(0,(step-.35)/160),aa2=boxAt(a,pa,chosen.ta*safe),bb2=boxAt(b,pb,chosen.tb*safe);
   hit={ta:chosen.ta*safe,tb:chosen.tb*safe,x:(aa2.pos[0]+bb2.pos[0])/2,z:(aa2.pos[1]+bb2.pos[1])/2};
   break;
  }
 }
 return hit;
}
