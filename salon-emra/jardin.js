// Plantas nativas y rocas: unas pocas piezas modelo que se arman aquí en una sola malla por zona.
// De cerca se usa la versión detallada; de lejos, una más simple. Así hay más detalle sin dibujar más.
import * as THREE from 'three';
import {viste,insiste} from './materiales.js';
const CERCA=6.5;
function une(D,PZ,det){ // D: {pieza:[13 números por copia]}
  const L=[]; let nv=0,ni=0;
  for(const p in D) for(let i=0,d=D[p];i<d.length;i+=13){ const e=Math.max(d[i+7],d[i+8],d[i+9]), g=PZ[p.startsWith('roca')?p+'_'+(e<.12?'c':det&&e>.2?'a':'b'):p+'_'+(det?'a':'b')]; L.push([g,d,i]); nv+=g.attributes.position.count; ni+=g.index.count; }
  const P=new Float32Array(nv*3),N=new Int8Array(nv*3),U=new Float32Array(nv*2),C=new Uint8Array(nv*3),I=new Uint32Array(ni), m=new THREE.Matrix4(),q=new THREE.Quaternion(),a=new THREE.Vector3(),s=new THREE.Vector3(),n3=new THREE.Matrix3(),v=new THREE.Vector3(); let b=0,k=0;
  for(const [g,d,i] of L){ const A=g.attributes,n=A.position.count; m.compose(a.fromArray(d,i),q.fromArray(d,i+3),s.fromArray(d,i+7)); n3.getNormalMatrix(m);
    for(let j=0;j<n;j++){ v.fromBufferAttribute(A.position,j).applyMatrix4(m).toArray(P,(b+j)*3); v.fromBufferAttribute(A.normal,j).applyMatrix3(n3).normalize(); N[(b+j)*3]=v.x*127; N[(b+j)*3+1]=v.y*127; N[(b+j)*3+2]=v.z*127; U[(b+j)*2]=A.uv.getX(j); U[(b+j)*2+1]=A.uv.getY(j);
      for(let c=0;c<3;c++) C[(b+j)*3+c]=Math.min(255,A.color.getComponent(j,c)*d[i+10+c]*255); }
    for(let j=0;j<g.index.count;j++) I[k++]=g.index.getX(j)+b; b+=n; }
  const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.BufferAttribute(P,3)); G.setAttribute('normal',new THREE.BufferAttribute(N,3,true)); G.setAttribute('uv',new THREE.BufferAttribute(U,2)); G.setAttribute('color',new THREE.BufferAttribute(C,3,true)); G.setIndex(new THREE.BufferAttribute(I,1)); G.computeBoundingSphere(); G.computeBoundingBox(); return G; }
export async function jardin(gl,esc,luces,aviso){
  const tx=(u,c)=>insiste(()=>new THREE.TextureLoader().loadAsync(u)).then(t=>{ t.flipY=false; t.wrapS=THREE.RepeatWrapping; t.anisotropy=8; if(c) t.colorSpace=THREE.SRGBColorSpace; return t; });
  const [g,{piezas:D,bases},d,n]=await Promise.all([insiste(()=>gl.loadAsync('jardin.glb')),insiste(()=>fetch('jardin.json').then(r=>{ if(!r.ok) throw Error('jardin'); return r.json(); })),tx('tx/cactus-d.webp',1),tx('tx/cactus-n.webp')]);
  const PZ={}; g.scene.traverse(o=>{ if(o.isMesh) PZ[o.name]=o.geometry; });
  const mc=new THREE.MeshStandardMaterial({name:'Cactus',map:d,normalMap:n,vertexColors:true,roughness:.85,side:THREE.DoubleSide,envMapIntensity:luces?.8:.45}), mr=new THREE.MeshStandardMaterial({name:'Roca',vertexColors:true,roughness:.92,envMapIntensity:luces?.8:.45}); if(luces) viste(mr,'Roca'); mr.color.setRGB(.56,.47,.38);
  // donde está el salar o la estación del tren no hay rocas ni plantas
  const salar=(x,z)=>{ if(x>-5&&x<90&&z>62.5&&z<82) return true; const a=x+38, b=z-64; return x<-2.8&&z>34.3&&Math.hypot(a/(a>0?34:74),b/(b<0?30:48))<.97; };
  for(const z in D) for(const p in D[z]){ const d=D[z][p], q=[]; for(let i=0;i<d.length;i+=13) if(!salar(d[i],d[i+2])) for(let k=0;k<13;k++) q.push(d[i+k]); D[z][p]=q; }
  const Z=[];
  for(const z in D){ const pl={},ro={}; for(const p in D[z]) (p.startsWith('roca')?ro:pl)[p]=D[z][p];
    for(const [X,m] of [[pl,mc],[ro,mr]]) if(Object.keys(X).length){ const lejos=une(X,PZ,false), o=new THREE.Mesh(lejos,m); o.castShadow=o.receiveShadow=true; o.matrixAutoUpdate=false; esc.add(o); Z.push({o,X,lejos,cerca:null,caja:lejos.boundingBox,det:z!=='este'&&z!=='oeste'}); } }
  // sombra suave donde cada planta o roca toca el suelo
  { const c=document.createElement('canvas'); c.width=c.height=64; const k=c.getContext('2d'),q=k.createRadialGradient(32,32,4,32,32,32); for(const [a,o] of [[0,.55],[.5,.6],[.72,.84],[1,1]]) q.addColorStop(a,`rgb(${255*o},${250*o+5*o*o},${243*o+12*o*o})`); k.fillStyle=q; k.fillRect(0,0,64,64);
    const B=[]; { const q=Object.values(bases).flat(); for(let i=0;i<q.length;i+=5) if(!salar(q[i],q[i+2])) B.push(...q.slice(i,i+5)); } const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:Object.assign(new THREE.CanvasTexture(c),{colorSpace:THREE.SRGBColorSpace}),transparent:true,blending:THREE.MultiplyBlending,depthWrite:false,toneMapped:false,fog:false}),B.length/5), M=new THREE.Matrix4(); for(let i=0;i<m.count;i++) m.setMatrixAt(i,M.makeScale(B[i*5+3],1,B[i*5+3]).setPosition(B[i*5],B[i*5+1],B[i*5+2])); m.renderOrder=-1; esc.add(m); }
  aviso(); return p=>{ for(const z of Z) if(z.det){ const c=z.caja.distanceToPoint(p)<CERCA; if(c&&!z.cerca) z.cerca=une(z.X,PZ,true); z.o.geometry=c?z.cerca:z.lejos; } }; }
