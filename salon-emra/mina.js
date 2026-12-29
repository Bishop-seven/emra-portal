// Mina de cobre a rajo abierto, a escala real: 1 unidad = 1 metro. La forma viene de mina.py (contorno real).
import * as THREE from 'three';
import {insiste} from './materiales.js';
import {creaCarga} from './carga.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export async function creaMina({gl,camion,pala,aviso,fino=true}){ // camion y pala: los mismos modelos del recorrido
 const esc=new THREE.Scene(), tl=new THREE.TextureLoader(), tx=(u,c)=>insiste(()=>tl.loadAsync(u)).then(t=>{ if(c) t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; });
 const [D,g,suelo,cielo,roca]=await Promise.all([insiste(()=>fetch('mina/mina.json').then(r=>{ if(!r.ok) throw Error('mina'); return r.json(); })),insiste(()=>gl.loadAsync('mina/rajo.glb')),tx('mina/suelo.webp',1),tx('luz/cielo.webp',1),tx('tx/roca-d.webp',1)]);
 roca.wrapS=roca.wrapT=THREE.RepeatWrapping; cielo.wrapS=THREE.RepeatWrapping; cielo.repeat.x=-1;
 esc.fog=new THREE.Fog('#c2ccd2',700,17000); esc.background=new THREE.Color('#c2ccd2');
 const S=V(...D.sol), sol=new THREE.DirectionalLight('#fff0da',3.1); sol.position.copy(S).multiplyScalar(100); esc.add(sol,new THREE.HemisphereLight('#d3e2f2','#a98a6c',1.15));
 { const m=new THREE.Mesh(new THREE.SphereGeometry(34000,64,32,0,Math.PI*2,0,Math.PI/2),new THREE.MeshBasicMaterial({map:cielo,side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false})); m.renderOrder=-2; m.position.y=-900; m.rotation.y=Math.atan2(S.x,S.z)-Math.atan2(-75,55); esc.add(m); }
 // la foto satelital da el color; aquí se suman la sombra calculada, las caras de los bancos y grano de roca de cerca
 const mat=new THREE.MeshStandardMaterial({name:'Rajo',map:suelo,roughness:1,metalness:0,flatShading:true});
 const zo={value:1}; // acercamiento de los binoculares
 mat.onBeforeCompile=s=>{ s.uniforms.ro={value:roca}; s.uniforms.zo=zo;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 color; varying vec3 vMun; varying vec2 vDat;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMun=(modelMatrix*vec4(position,1.)).xyz; vDat=color.xy;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D ro; uniform float zo; varying vec3 vMun; varying vec2 vDat;\nfloat ha2(vec2 p){ vec3 a=fract(p.xyx*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }\nfloat ru2(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(ha2(i),ha2(i+vec2(1,0)),f.x),mix(ha2(i+vec2(0,1)),ha2(i+vec2(1,1)),f.x),f.y); }').replace('#include <color_fragment>',`#include <color_fragment>
 vec3 nP=normalize(cross(dFdx(vMun),dFdy(vMun))); float pl=abs(nP.y), le=length(vViewPosition)*zo, de=smoothstep(-1.,-14.,vMun.y);
 vec3 fo=mix(diffuseColor.rgb,(texture2D(map,vMapUv+vec2(.006,.002),4.).rgb+texture2D(map,vMapUv+vec2(-.002,.006),4.).rgb+texture2D(map,vMapUv+vec2(-.006,-.002),4.).rgb+texture2D(map,vMapUv+vec2(.002,-.006),4.).rgb)*.17+texture2D(map,vMapUv,6.).rgb*.32,de); float gs=dot(fo,vec3(.333)); fo=mix(vec3(gs),fo,1.12)*.92;
 fo=mix(fo,vec3(.36,.25,.175),smoothstep(3700.,4500.,max(abs(vMun.x),abs(vMun.z))));
 fo=mix(fo,mix(vec3(dot(fo,vec3(.333))),fo,.42)*vec3(1.05,1.,.94),de);                     // la roca fresca es más gris que la superficie
 vec2 q=pl>.6?vMun.xz:vec2(abs(nP.x)>abs(nP.z)?vMun.z:vMun.x,vMun.y);
 float r3=texture2D(ro,q.yx/410.).g, md=.16, c1=1.-smoothstep(120.,800.,le), c2=1.-smoothstep(900.,5000.,le), ca=1.-smoothstep(.45,.75,pl), hb=fract(vMun.y/15.);
 float n1=ru2(q*.9)*.55+ru2(q*2.3+7.)*.3+ru2(q*5.7+3.)*.15, n2=ru2(q/14.)*.6+ru2(q/5.+9.)*.4;
 float k=mix(1.,.62+.76*n1,.8*c1)*mix(1.,.72+.56*n2,.7*c2)*mix(1.,.6+.4*r3/md,.35);
 vec2 qw=vec2(q.x+3.4*ru2(q/5.3+11.)+1.1*ru2(q/1.9),vMun.y+4.6*ru2(q.yx/6.1+4.)+q.x*.21); float gri=ru2(vec2(qw.x/1.7,qw.y/8.))*.62+ru2(vec2(qw.x/.8,qw.y/3.7)+17.)*.38, blo=ru2(vec2(qw.x/4.5+qw.y*.13,qw.y/3.2)+31.)*.6+ru2(qw/1.6+5.)*.4;           // cara del banco: grietas de la tronadura, bloques y derrame al pie
 float cara=mix(1.,.55+.55*smoothstep(.12,.6,gri),.75*c1)*mix(1.,.78+.44*blo,c1)*mix(.86,1.,smoothstep(1.,.86,hb)); cara=mix(cara,.94+.30*(n1-.5),smoothstep(.42,.12,hb+.18*(n2-.5))*c2);
 fo*=clamp(k,.45,1.6)*mix(1.06,.80*cara,ca*max(de,.3));
 fo=mix(fo,vec3(.50,.40,.30)*(.82+.36*n2)*(.9+.2*n1),vDat.x*.8*smoothstep(.6,.9,pl));                  // camino
 diffuseColor.rgb=fo*mix(vec3(.50,.55,.66),vec3(1.),vDat.y);`); };
 g.scene.traverse(o=>{ if(o.isMesh){ o.material=mat; o.frustumCulled=false; o.receiveShadow=true; if(!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); /* sin normales no recibe sombra */ } }); esc.add(g.scene);
 if(g.scene.getObjectByName('camino')) g.scene.getObjectByName('camino').renderOrder=1;
 const suelos=[]; g.scene.traverse(o=>{ if(o.isMesh) suelos.push(o); }); const ray=new THREE.Raycaster(); ray.far=5000;
 const cota=(x,z)=>{ ray.set(V(x,2000,z),V(0,-1,0)); return ray.intersectObjects(suelos,false)[0]?.point.y??0; };
 const col=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.7,...o}), caja=(G,m,w,h,d,x,y,z)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); b.position.set(x,y,z); G.add(b); return b; };
 // ---- mirador metálico que sale del borde
 const [mx,my,mz]=D.mirador, C=V(...D.centro), rumbo=Math.atan2(C.x-mx,C.z-mz), MI=new THREE.Group(); MI.position.set(mx,0,mz); MI.rotation.y=rumbo; // su eje z mira al rajo
 { const ac=col('#2b3238',{metalness:.3}), re=col('#59636b',{metalness:.3}), P=my-1.65-.0; const lar=9, an=7; for(let i=0;i<30;i++) caja(MI,re,an,.05,.24,0,P-.03,-lar/2+.15+i*.3);
   for(const x of [-an/2,an/2]){ caja(MI,ac,.22,.35,lar,x,P-.22,0); for(const z of [-4.2,-1.4]) caja(MI,ac,.25,P+6,.25,x,(P-6)/2-.2,z); const t=caja(MI,ac,.2,7.4,.2,x,P-2.6,.9); t.rotation.x=.82; }
   const bar=(x0,z0,x1,z1)=>{ const l=Math.hypot(x1-x0,z1-z0), a=Math.atan2(x1-x0,z1-z0); for(const [h,q] of [[1.1,.07],[.75,.025],[.45,.025],[.12,.09]]){ const b=caja(MI,ac,q,q,l,(x0+x1)/2,P+h,(z0+z1)/2); b.rotation.y=a; } const n=Math.round(l/1.8); for(let i=0;i<=n;i++) caja(MI,ac,.05,1.1,.05,x0+(x1-x0)*i/n,P+.55,z0+(z1-z0)*i/n); };
   bar(-3.45,-4.4,-3.45,4.4);  bar(3.45,4.4,3.45,-4.4); const vi=new THREE.MeshStandardMaterial({color:'#cfe6ee',transparent:true,opacity:.10,roughness:.1,depthWrite:false,side:THREE.DoubleSide}); caja(MI,vi,6.9,1.02,.02,0,P+.56,4.4); caja(MI,re,6.9,.035,.05,0,P+1.09,4.4); esc.add(MI); }
 const ojo=MI.localToWorld(V(0,my,2.9).setY(my)); MI.updateMatrixWorld(true); ojo.copy(V(0,my,3.75).applyMatrix4(MI.matrixWorld));
 // ---- camiones: bajan vacíos y suben cargados por el camino principal
 const E=D.eje.map(p=>V(...p)), LA=[0]; for(let i=1;i<E.length;i++) LA.push(LA[i-1]+E[i].distanceTo(E[i-1])); const LT=LA[LA.length-1];
 const en=(s,lado,p,d)=>{ s=Math.max(0,Math.min(LT-.1,s)); let i=1; while(LA[i]<s) i++; const k=(s-LA[i-1])/(LA[i]-LA[i-1]); d.subVectors(E[i],E[i-1]).normalize(); p.lerpVectors(E[i-1],E[i],k); p.x+=-d.z*lado; p.z+=d.x*lado; };
 const caras=[]; { const u=[], P=(w,h,d,x,y,z,c)=>u.push([w,h,d,x,y,z,new THREE.Color(c)]); P(6.6,1.6,13,0,2.6,0,'#4a3712'); P(7.6,3.4,9.2,0,5.0,-2.3,'#d8a01a'); P(7.8,.5,4,0,6.7,4.2,'#d8a01a'); P(3,2.2,2.4,-1.8,5.4,4.6,'#e3b233'); P(7.2,2.6,1.4,0,3.4,6.2,'#c08c14'); for(const [x,z] of [[-2.9,4.4],[2.9,4.4],[-2.6,-3.6],[2.6,-3.6]]) P(1.9,3.7,3.7,x,1.85,z,'#17181a');
   const pos=[],nor=[],cl=[],ix=[]; for(const [w,h,d,x,y,z,c] of u){ const b=new THREE.BoxGeometry(w,h,d), n=pos.length/3; for(let i=0;i<24;i++){ pos.push(b.attributes.position.getX(i)+x,b.attributes.position.getY(i)+y,b.attributes.position.getZ(i)+z); nor.push(b.attributes.normal.getX(i),b.attributes.normal.getY(i),b.attributes.normal.getZ(i)); cl.push(c.r,c.g,c.b); } for(let i=0;i<36;i++) ix.push(b.index.getX(i)+n); }
   const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); G.setAttribute('color',new THREE.Float32BufferAttribute(cl,3)); G.setIndex(ix); caras.push(G); }
 const NC=22, flota=new THREE.InstancedMesh(caras[0],new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}),NC); flota.frustumCulled=false; esc.add(flota);
 const s0=[...Array(NC)].map((_,i)=>({s:(i*.618%1)*LT,ba:i%2===0})), p=V(), d=V(), M4=new THREE.Matrix4(), q4=new THREE.Quaternion(), uno=V(1,1,1), cero=V(0,0,0), ej=V(0,0,1), arr=V(0,1,0), xx=V(), yy=V();
 // el camión protagonista es el modelo detallado: lo siguen los binoculares
 // sus materiales van aparte: en el recorrido el polvo se calcula con la altura del salón y aquí abajo las cubría enteras de café
 const lim=new Map(), limpio=m=>{ if(!lim.has(m)){ const n=m.clone(); n.envMap=esc.environment; n.envMapIntensity=.6; lim.set(m,n); } return lim.get(m); };
 const so=document.createElement('canvas'); so.width=so.height=128; { const k=so.getContext('2d'); k.shadowColor='rgba(20,18,16,.85)'; k.shadowBlur=22; k.shadowOffsetX=300; k.fillRect(30-300,26,68,76); } const mSo=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(so),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 const clon=(G,a=15,l=25)=>{ const c=new THREE.Group(); if(G) c.add(...G.children.map(o=>{ const n=o.clone(); n.traverse(q=>{ if(q.isMesh) q.material=limpio(q.material); }); return n; })); const p=new THREE.Mesh(new THREE.PlaneGeometry(a,l),mSo); p.rotation.x=-Math.PI/2; p.position.set(-1.5,.12,-1); p.renderOrder=2; c.add(p); return c; };
 const heroe=clon(camion); esc.add(heroe); const cerca=new THREE.Group(); esc.add(cerca); let sH=LT*.40;
 const orienta=(ba)=>{ if(!ba) d.negate(); xx.crossVectors(arr,d).normalize(); yy.crossVectors(d,xx); M4.makeBasis(xx,yy,d); };
 function mueve(dt){ s0.forEach((c,i)=>{ c.s+=(c.ba?9:-4.5)*dt; if(c.s>LT) c.s-=LT; if(c.s<0) c.s+=LT; en(c.s,c.ba?8:-7,p,d); orienta(c.ba); M4.setPosition(p); if(heroe.visible&&p.distanceToSquared(heroe.position)<4e4) M4.scale(cero); /* junto al camión detallado no va uno simple */ flota.setMatrixAt(i,M4); }); flota.instanceMatrix.needsUpdate=true;
  sH-=4.5*dt; if(sH<LT*.28) sH=LT*.5; en(sH,-11,p,d); orienta(false); heroe.quaternion.setFromRotationMatrix(M4); heroe.position.copy(p); }
 // ---- frente de carguío en el fondo: una pala y dos camiones esperando
 const haciaA=V(C.x-ojo.x,0,C.z-ojo.z).normalize(), fondo=V(C.x,0,C.z).addScaledVector(haciaA,95); fondo.y=cota(fondo.x,fondo.z);
 const carga=creaCarga({pala,camion,clon,limpio,cota,fondo,giro:Math.atan2(ojo.x-fondo.x,ojo.z-fondo.z)+1.9,camino:{en,LT}}); cerca.add(carga.G);
 // sombras de verdad solo alrededor de la pala
 sol.castShadow=true; sol.position.copy(fondo).addScaledVector(S.clone().normalize(),120); sol.target.position.copy(fondo); esc.add(sol.target); sol.shadow.mapSize.set(fino?2048:1024,fino?2048:1024); Object.assign(sol.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:260}); sol.shadow.bias=-.0006; sol.shadow.normalBias=.12;
 // ---- comparación: el Estadio Regional (contorno real) y un aerogenerador, a la misma escala
 const comp=new THREE.Group(), lugar=V(C.x,0,C.z).addScaledVector(haciaA,-60); lugar.y=cota(lugar.x,lugar.z)+1; comp.position.copy(lugar); comp.visible=false; esc.add(comp);
 { const f=(pts,k=1)=>{ const s=new THREE.Shape(); pts.forEach(([x,y],i)=>i?s.lineTo(x*k,-y*k):s.moveTo(x*k,-y*k)); return s; }, o=f(D.estadio), P=[], I=[], n=D.estadio.length, ani=[[1,0],[1,17],[.93,18],[.62,2.5]];
   ani.forEach(([k,h])=>D.estadio.forEach(([x,y])=>P.push(x*k,h,y*k))); for(let a=0;a<3;a++) for(let i=0;i<n;i++){ const j=(i+1)%n,b=a*n; I.push(b+i,b+n+i,b+j,b+j,b+n+i,b+n+j); }
   const G=new THREE.BufferGeometry(); G.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); G.setIndex(I); G.computeVertexNormals(); comp.add(new THREE.Mesh(G,col('#FF5812',{side:THREE.DoubleSide,flatShading:true})));
   for(const [s,c,h] of [[f(D.estadio,.64),'#a4502c',1.5],[f(D.cancha),'#3f9a45',2.5]]){ const m=new THREE.Mesh(new THREE.ShapeGeometry(s),col(c)); m.rotation.x=-Math.PI/2; m.position.y=h; comp.add(m); } }
 // ---- rótulos de tamaño fijo en pantalla
 const rot=[]; const rotulo=(t,p,alt,grupo)=>{ const c=document.createElement('canvas'), k=c.getContext('2d'), F='600 44px system-ui,sans-serif'; k.font=F; const w=Math.ceil(k.measureText(t).width)+44; c.width=w; c.height=150; k.font=F; k.fillStyle='#22303b'; k.beginPath(); k.roundRect(0,0,w,72,14); k.fill(); k.fillRect(w/2-2.5,70,5,72); k.beginPath(); k.arc(w/2,141,8,0,7); k.fill(); k.fillStyle='#fff'; k.textBaseline='middle'; k.fillText(t,22,38);
   const m=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,fog:false,toneMapped:false,sizeAttenuation:false}); m.map.colorSpace=THREE.SRGBColorSpace; const s=new THREE.Sprite(m); s.center.set(.5,.05); s.userData={w,h:150}; s.position.copy(p); s.renderOrder=9; s.userData.g=grupo; s.visible=false; esc.add(s); rot.push(s); return s; };
 const R={fondo:rotulo('Fondo: unos 600 m más abajo',V(C.x,C.y+4,C.z),0,'rajo'),camion:rotulo('Camión: 15 m de largo',V(),0,'camion'),pala:rotulo('Pala: 20 m de alto',fondo.clone().add(V(0,21,0)),0,'pala'),estadio:rotulo('Estadio Regional',lugar.clone().add(V(0,20,0)),0,'comp')};
 { const o=V().subVectors(C,ojo).setY(0).normalize(), z=ojo.clone().addScaledVector(o,D.cruce+12); R.lado=rotulo(`Al otro lado: ${(D.cruce/1000).toFixed(1).replace('.',',')} km`,z.setY(cota(z.x,z.z)+6),0,'rajo'); }
 const rotulos=(g,fov,alto)=>{ const e=2*Math.tan(fov/114.6)*.5*((alto<700?25:28)/alto)/72*2; for(const s of rot){ s.visible=g.includes(s.userData.g); s.scale.set(s.userData.w*e,s.userData.h*e,1); } comp.visible=g.includes('comp'); MI.visible=g.includes('rajo'); heroe.visible=g.includes('camion'); cerca.visible=g.includes('pala')||g.includes('carga'); };
 mueve(0); aviso?.();
 return {esc,ojo,carga,mueve,rotulos,zoom(f){ zo.value=f/66; },MI,rot,punto:{rajo:V().lerpVectors(ojo,C,.8).setY(-330),camion:heroe.position,pala:fondo.clone().add(V(-12,7,8)),comp:lugar},R,sigue(){ R.camion.position.copy(heroe.position).add(V(0,8,0)); },datos:D}; }
