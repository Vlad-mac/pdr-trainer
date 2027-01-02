import * as T from './three.module.min.js';
// CPU rasterizer for the same three-dimensional mesh scene. No flat fallback illustrations.
export class Software3DRenderer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw Error('Canvas rendering unavailable');this.pixelRatio=1;}
 setPixelRatio(p){this.pixelRatio=Math.min(1.5,p)}
 setSize(w,h){this.canvas.width=Math.round(w*this.pixelRatio);this.canvas.height=Math.round(h*this.pixelRatio);}
 render(scene,camera){
  const ctx=this.ctx,W=this.canvas.width,H=this.canvas.height;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#172e45';ctx.fillRect(0,0,W,H);
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  let view=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),cam=camera.position,light=new T.Vector3(-.4,.84,.35).normalize(),faces=[];
  const p=new T.Vector3(),q=new T.Vector3(),r=new T.Vector3(),normal=new T.Vector3(),temp=new T.Vector3();
  function project(v){let t=v.clone().applyMatrix4(view);return [(t.x+1)*W/2,(1-t.y)*H/2,t.z]}
  scene.traverseVisible(o=>{
   if(!o.isMesh||!o.geometry||!o.material||Array.isArray(o.material))return;
   const g=o.geometry,mat=o.material,pos=g.attributes.position,idx=g.index;if(!pos)return;
   const world=[],screen=[];for(let i=0;i<pos.count;i++){const v=new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);world.push(v);screen.push(project(v));}
   if(mat.map&&mat.map.image&&mat.map.image.width&&g.type==='PlaneGeometry'){
    const image=mat.map.image;let p0=screen[0],p1=screen[1],p2=screen[2],p3=screen[3];if(p0&&p1&&p2&&p3)faces.push({layer:o.renderOrder||0,depth:(p0[2]+p1[2]+p2[2]+p3[2])/4-.0001,tex:image,points:[p0,p1,p2,p3]});return;
   }
   let len=idx?idx.count:pos.count;
   for(let k=0;k<len;k+=3){let a=idx?idx.getX(k):k,b=idx?idx.getX(k+1):k+1,c=idx?idx.getX(k+2):k+2;let A=screen[a],B=screen[b],C=screen[c];if(!A||!B||!C)continue;let cross=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if(mat.side!==T.DoubleSide&&cross>=0)continue;
    if(Math.max(A[0],B[0],C[0])<0||Math.min(A[0],B[0],C[0])>W||Math.max(A[1],B[1],C[1])<0||Math.min(A[1],B[1],C[1])>H)continue;
    normal.crossVectors(p.subVectors(world[b],world[a]),q.subVectors(world[c],world[a])).normalize();let lambert=mat.isMeshBasicMaterial?1:.68+.36*Math.max(0,normal.dot(light));let co=mat.color?mat.color.clone():new T.Color(0x999999);co.multiplyScalar(lambert);if(mat.emissive&&mat.emissiveIntensity)co.addScaledVector?.(mat.emissive,mat.emissiveIntensity*.4);const hex='#'+co.getHexString();
    faces.push({layer:o.renderOrder||0,depth:(A[2]+B[2]+C[2])/3,points:[A,B,C],color:hex,opacity:mat.transparent?mat.opacity:1});
   }
  });
  faces.sort((a,b)=>a.layer-b.layer||b.depth-a.depth);for(const f of faces){if(f.tex){let [p0,p1,p2]=f.points;let iw=f.tex.width,ih=f.tex.height;ctx.save();ctx.setTransform((p1[0]-p0[0])/iw,(p1[1]-p0[1])/iw,(p2[0]-p0[0])/ih,(p2[1]-p0[1])/ih,p0[0],p0[1]);ctx.drawImage(f.tex,0,0);ctx.restore();continue}
   const [a,b,c]=f.points;ctx.globalAlpha=f.opacity??1;ctx.fillStyle=f.color;ctx.strokeStyle=f.color;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath();ctx.fill();ctx.stroke();}
  ctx.globalAlpha=1;
 }
}
