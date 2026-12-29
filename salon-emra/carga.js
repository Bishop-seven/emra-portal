// Carga del camión en el fondo de la mina: la pala gira, sube el balde y suelta rocas con física; con tres paladas el camión parte.
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), AR=V(0,1,0);
const FISICA='https://cdn.jsdelivr.net/npm/cannon-es@0.20.0/dist/cannon-es.js'; // se baja recién al entrar a la mina
const suave=(a,b,t)=>{ t=Math.max(0,Math.min(1,(t-a)/(b-a))); return t*t*(3-2*t); };
const N=135, POR=N/3, GIRO=1.75, SUBE=.80, DUR=7.6; // rocas, rocas por palada, giro de la pala, alza del balde, segundos por palada
const EJE=[-.5,3.2], PIV=[-5.33,10.8]; // centro de giro de la pala (x,z) y bisagra del brazo (z,y), medidos en el modelo

// la pala viene en una sola pieza: se reparten sus triángulos entre orugas (0), cuerpo (1) y balde (2); los cables se rehacen (-1)
function parte(geo){ const P=geo.attributes.position, I=geo.index, L=[[],[],[]], n=I.count;
 for(let t=0;t<n;t+=3){ const a=I.getX(t),b=I.getX(t+1),c=I.getX(t+2), x=(P.getX(a)+P.getX(b)+P.getX(c))/3, y=(P.getY(a)+P.getY(b)+P.getY(c))/3, z=(P.getZ(a)+P.getZ(b)+P.getZ(c))/3;
  const pluma=9.7+(-8-z)*1.163; let k;
  if(z<-7.4&&y<pluma){ if(z<-14.1&&y>7.4) k=-1; else if(z>-10.3&&y>3.4&&y<8.1-(-7.8-z)*.857) k=-1; else k=y<.42&&z>-10.6?0:2; }
  else k=y>3.3||z>12||x>4.9&&z>4.2?1:0; // también el contrapeso y la escalera
  if(k>=0) L[k].push(a,b,c); }
 return L.map(ix=>{ const g=new THREE.BufferGeometry(); for(const q in geo.attributes) g.setAttribute(q,geo.attributes[q]); g.setIndex(new THREE.BufferAttribute(new Uint32Array(ix),1)); return g; }); }

export function creaCarga({pala,camion,clon,limpio,cota,fondo,giro,camino}){
 const G=new THREE.Group(), P=new THREE.Group(); P.position.copy(fondo).setY(cota(fondo.x,fondo.z)); P.rotation.y=giro; G.add(P); P.updateMatrixWorld(true);
 const mundo=(x,z)=>{ const p=P.localToWorld(V(x,0,z)); return p.setY(cota(p.x,p.z)); }, som=o=>{ o.castShadow=o.receiveShadow=true; return o; };
 // ---- pala
 const U=new THREE.Group(), B=new THREE.Group(), cab=[], acero=new THREE.MeshStandardMaterial({color:'#1d2023',roughness:.6,metalness:.4}); U.position.set(EJE[0],0,EJE[1]); B.position.set(0,PIV[1],PIV[0]-EJE[1]); U.add(B); P.add(U);
 pala?.traverse(o=>{ if(!o.isMesh) return; const g=parte(o.geometry), m=limpio(o.material); m.side=THREE.DoubleSide; const M=g.map(q=>som(new THREE.Mesh(q,m))); P.add(M[0]); M[1].position.set(-EJE[0],0,-EJE[1]); U.add(M[1]); M[2].position.set(-EJE[0],-PIV[1],-PIV[0]); B.add(M[2]); });
 for(const x of [-.45,.45]){ const c=som(new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1,6),acero)); U.add(c); cab.push([c,x]); }
 const alto=V(), bajo=V(), eje=V(); // cables: de la polea de la pluma al balde
 function pose(gi,su){ U.rotation.y=gi; B.rotation.x=su; B.updateMatrix(); for(const [c,x] of cab){ alto.set(x,18.6,-16.7-EJE[1]); bajo.set(x,7.4-PIV[1],-15.1-PIV[0]).applyMatrix4(B.matrix); eje.subVectors(alto,bajo); c.scale.y=eje.length(); c.position.addVectors(alto,bajo).multiplyScalar(.5); c.quaternion.setFromUnitVectors(AR,eje.normalize()); } }
 // ---- mineral ya tronado, frente al balde
 const co=new THREE.Color(), gris=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true});
 const azar=(()=>{ let s=7; return ()=>(s=(s*16807)%2147483647)/2147483647; })();
 const perfil=k=>8.2*Math.max(0,1.06-Math.sqrt(k*k+.06))/.82; // alto del montón según la distancia al centro
 { const na=84,nr=26,pos=[],cl=[],ix=[]; for(let r=0;r<=nr;r++) for(let a=0;a<na;a++){ const k=r/nr, an=(a+(azar()-.5)*.8)/na*Math.PI*2, w=1+.10*Math.sin(an*3+1)+.07*Math.sin(an*5), j=k+(r&&r<nr?(azar()-.5)*.03:0), x=6+Math.cos(an)*17*j*w, z=-25.5+Math.sin(an)*11.5*j*w, h=k<1?perfil(k)*(1+.10*Math.sin(x*.45)*Math.cos(z*.4))+(azar()-.5)*.75:-.6; pos.push(x,h,z); co.set('#7a7167').multiplyScalar(.62+azar()*.5); cl.push(co.r,co.g,co.b); }
   for(let r=0;r<nr;r++) for(let a=0;a<na;a++){ const b=(a+1)%na,i=r*na; ix.push(i+a,i+b,i+na+a,i+b,i+na+b,i+na+a); }
   const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3)); g.setIndex(ix); g.computeVertexNormals(); P.add(som(new THREE.Mesh(g,gris))); }
 const gR=new THREE.IcosahedronGeometry(1,1); { const p=gR.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i), k=1.06+.17*Math.sin(x*5.1+y*3.7)+.13*Math.sin(z*6.3-x*2.9); p.setXYZ(i,x*k,y*k*.88,z*k); } gR.computeVertexNormals(); }
 const mR=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.95,flatShading:true}), TONOS=['#877e73','#776f66','#918676','#6d6760','#827665','#6f7f76'], M4=new THREE.Matrix4(), q4=new THREE.Quaternion(), e3=V();
 const tinte=(I,i)=>I.setColorAt(i,co.set(TONOS[azar()<.05?5:azar()*5|0]).multiplyScalar(.8+azar()*.4));
 { const n=90, I=som(new THREE.InstancedMesh(gR,mR,n)); for(let i=0;i<n;i++){ const an=azar()*Math.PI*2, k=.72+azar()*.42, r=.25+azar()*azar()*1.0; q4.setFromAxisAngle(e3.set(azar(),azar(),azar()).normalize(),azar()*6); I.setMatrixAt(i,M4.compose(V(6+Math.cos(an)*17*k,Math.max(0,perfil(k))+r*.4,-25.5+Math.sin(an)*11.5*k),q4,V(r,r,r))); tinte(I,i); } I.frustumCulled=false; P.add(I); }
 // ---- camión que se carga y otro que espera
 const R=19.7, dx=-Math.sin(GIRO), dz=-Math.cos(GIRO), suelta=[EJE[0]+dx*R,EJE[1]+dz*R], fx=-Math.cos(GIRO), fz=Math.sin(GIRO); // hacia dónde apunta el camión
 const T=clon(camion), casa=mundo(suelta[0]+fx*2.5,suelta[1]+fz*2.5), rumbo=giro+Math.atan2(fx,fz); G.add(T);
 { const t=clon(camion); t.position.copy(mundo(-66,30)); t.rotation.y=giro+2.3; G.add(t); }
 const RO=som(new THREE.InstancedMesh(gR,mR,N)); for(let i=0;i<N;i++) tinte(RO,i); RO.frustumCulled=false; T.add(RO); const nada=new THREE.Matrix4().makeScale(0,0,0);
 // ---- polvo
 const cp=document.createElement('canvas'); cp.width=cp.height=64; { const k=cp.getContext('2d'), g=k.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(196,180,158,.75)'); g.addColorStop(1,'rgba(196,180,158,0)'); k.fillStyle=g; k.fillRect(0,0,64,64); }
 const tp=new THREE.CanvasTexture(cp), humo=[...Array(16)].map(()=>{ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tp,transparent:true,depthWrite:false,opacity:0})); s.visible=false; s.userData={v:1,d:V()}; G.add(s); return s; }); let iH=0;
 const nube=(p,t)=>{ const s=humo[iH++%humo.length]; s.position.copy(p); s.scale.setScalar(t); s.userData.v=0; s.userData.t=t; s.userData.d.set((Math.random()-.5)*2,.5+Math.random()*.7,(Math.random()-.5)*2); s.visible=true; };
 // ---- salida: rodea la pala, llega al camino y sube
 const ruta=[]; let largo=0; { const {en,LT}=camino, p=V(), d=V(), q=V(), dd=V(); en(LT,-11,p,d); const c=new THREE.CatmullRomCurve3([casa.clone(),mundo(suelta[0]+fx*34,suelta[1]+fz*34),mundo(suelta[0]+fx*52+dx*42,suelta[1]+fz*52+dz*42),p.clone().addScaledVector(d,45),p.clone()],false,'centripetal'); largo=c.getLength(); for(let i=0;i<=60;i++){ const a=c.getPointAt(i/60); a.y=i===60?p.y:cota(a.x,a.z); if(i) a.y=ruta[i-1].y+Math.max(-1.2,Math.min(1.2,a.y-ruta[i-1].y)); ruta.push(a); } }
 const a3=V(), b3=V(), xx=V(), yy=V(), zz=V();
 function lugar(s,p){ if(s>=largo){ camino.en(camino.LT-(s-largo),-11,p,b3); return; } const k=s/largo*60, i=Math.min(59,Math.floor(k)); p.lerpVectors(ruta[i],ruta[i+1],k-i); }
 const ubica=s=>{ lugar(s,T.position); lugar(s+9,a3); zz.subVectors(a3,T.position).normalize(); xx.crossVectors(AR,zz).normalize(); yy.crossVectors(zz,xx); T.quaternion.setFromRotationMatrix(M4.makeBasis(xx,yy,zz)); };
 // ---- física: solo las rocas se mueven; la tolva son cinco planos medidos en el modelo, en las coordenadas del camión
 let C=null, w=null, cu=[]; const lista=import(FISICA).then(m=>{ C=m; w=new C.World({gravity:new C.Vec3(0,-9.8,0),allowSleep:true}); w.solver.iterations=12; w.defaultContactMaterial.friction=.75; w.defaultContactMaterial.restitution=.06;
   const pl=(p,n)=>{ const b=new C.Body({mass:0,shape:new C.Plane()}); b.position.set(...p); const v=new C.Vec3(...n); v.normalize(); b.quaternion.setFromVectors(new C.Vec3(0,0,1),v); w.addBody(b); };
   pl([0,3.6,.9],[0,1,.24]); pl([0,3.6,1],[0,1,-2.1]); pl([0,6.4,2.2],[0,.25,-1]); /* sobre la visera no se amontona */ pl([3.15,5,0],[-1,.12,0]); pl([-3.15,5,0],[1,.12,0]); pl([0,5.6,-7],[0,.9,1]);
   for(let i=0;i<N;i++){ const r=.36+Math.pow(Math.random(),1.6)*.30, b=new C.Body({mass:r*r*r*10,shape:new C.Sphere(r),angularDamping:.75,linearDamping:.05}); b.sleepSpeedLimit=.35; b.sleepTimeLimit=.35; b.r=r; cu.push(b); } });
 lista.catch(()=>{});
 let estado='lista', t=0, n=0, fuera=0, sal=0, vel=0, fin=null, polv=0;
 const pinta=()=>{ for(let i=0;i<N;i++){ const b=cu[i]; RO.setMatrixAt(i,b&&i<fuera?M4.compose(e3.copy(b.position),q4.copy(b.quaternion),yy.setScalar(b.r)):nada); } RO.instanceMatrix.needsUpdate=true; };
 function reinicia(){ cu.slice(0,fuera).forEach(b=>w.removeBody(b)); estado='lista'; t=n=fuera=sal=vel=0; fin=null; T.position.copy(casa); T.rotation.set(0,rumbo,0); T.visible=true; humo.forEach(s=>s.visible=false); pose(0,0); pinta(); }
 function sueltaRoca(){ const b=cu[fuera++]; B.updateWorldMatrix(true,false); T.updateWorldMatrix(true,false); a3.set((Math.random()-.5)*2.8,-10.1+Math.random()*1.2,-8.1+(Math.random()-.5)*2.4).applyMatrix4(B.matrixWorld); T.worldToLocal(a3); b.position.set(a3.x,Math.max(7,a3.y),Math.min(.2,a3.z)); b.velocity.set((Math.random()-.5)*1.2,-2.5,(Math.random()-.5)*1.2); b.angularVelocity.set(Math.random()*4-2,Math.random()*4-2,Math.random()*4-2); b.wakeUp(); w.addBody(b); }
 function paso(dt){ dt=Math.min(dt,.05); let vivo=false;
  if(estado==='palada'){ vivo=true; t+=dt; pose(GIRO*(suave(.9,3.4,t)-suave(5,7.4,t)),SUBE*(suave(0,1.9,t)-suave(5.5,DUR,t)));
   const debe=(n-1)*POR+Math.min(POR,Math.max(0,Math.ceil((t-3.45)/1.1*POR))); while(fuera<debe) sueltaRoca(); if(t>3.6&&t<5.2&&(polv-=dt)<0){ polv=.16; nube(T.localToWorld(V((Math.random()-.5)*4,6.4,-2+(Math.random()-.5)*4)),2.5); }
   if(t>=DUR){ estado=n===3?'llena':'lista'; const f=fin; fin=null; f?.(n); } }
  if(estado==='sale'){ vivo=true; vel=Math.min(9,vel+1.6*dt); sal+=vel*dt; if(sal>largo+camino.LT-60) { estado='lejos'; } else ubica(sal); if(sal<140&&(polv-=dt)<0){ polv=.3; nube(T.localToWorld(V((Math.random()-.5)*6,1,-6)),3); } }
  if(w&&fuera&&estado!=='sale'&&cu.slice(0,fuera).some(b=>b.sleepState!==C.Body.SLEEPING)){ vivo=true; w.step(1/60,dt,3); for(const b of cu){ const v=b.velocity; if(v.y>1.2) v.y=1.2; v.x=Math.max(-3,Math.min(3,v.x)); v.z=Math.max(-3,Math.min(3,v.z)); } /* sin saltos al chocar */ pinta(); }
  for(const s of humo) if(s.visible){ vivo=true; const u=s.userData; u.v+=dt/2.2; if(u.v>=1){ s.visible=false; continue; } s.position.addScaledVector(u.d,dt); s.scale.setScalar(u.t*(1+u.v*2.4)); s.material.opacity=.5*Math.sin(Math.PI*Math.min(1,u.v*1.15+.05))*(1-u.v*.4); }
  return vivo; }
 const caja=new THREE.Box3(), base=V(); T.position.copy(casa); T.rotation.y=rumbo; pose(0,0); pinta();
 return {G,lista,paso,reinicia,get estado(){return estado},get n(){return n},rocas:()=>cu.slice(0,fuera).map(b=>b.position),
  get camion(){return T.position},palada(cb){ if(estado!=='lista'||!w||n>2) return false; n++; t=0; estado='palada'; fin=cb; return true; },
  parte(){ if(estado!=='llena') return false; estado='sale'; vel=0; return true; },
  adelanta(s){ for(let i=0;i<s*60;i++) paso(1/60); },
  tocada:ray=>[P,T].some(o=>ray.intersectsBox(caja.setFromObject(o===P?U:o))),
  ojo(alta){ const k=alta?1.55:1; return base.copy(mundo(suelta[0]+dx*19*k-fx*11*k,suelta[1]+dz*19*k-fz*11*k)).add(V(0,alta?17:12.5,0)); },
  mira:alta=>P.localToWorld(V(suelta[0]*(alta?.92:.66)+fx*(alta?2:0),0,suelta[1]*(alta?.92:.66)+fz*(alta?2:0))).setY(P.position.y+6)}; }
