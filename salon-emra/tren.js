// Viaje en tren: la estación junto al salón (con un tren que llega y se va) y el viaje en 360 por dentro.
import * as THREE from 'three';
import {insiste,viste} from './materiales.js';
const PARA=46, TUNEL=141, YV=127, Z0=.70; // centro del tren detenido, centro escondido en el túnel, eje de la vía y alto del andén
export async function creaEstacion({gl,esc,solidos,letrero,luces,quieto}){
 const [g,D]=await Promise.all([insiste(()=>gl.loadAsync('maquinas/tren.glb')),insiste(()=>fetch('maquinas/tren.json').then(r=>{ if(!r.ok) throw Error('tren'); return r.json(); }))]);
 const N=n=>g.scene.getObjectByName(n), T=new THREE.Group(), A=N('hojaA'), B=N('hojaB'), M={};
 g.scene.traverse(o=>{ if(!o.isMesh) return; const m=M[o.material.name]??=o.material; o.material=m; m.envMapIntensity=luces?(/^Tren/.test(m.name)?1:.8):.5; if(/^Tren/.test(m.name)) m.side=THREE.DoubleSide; const fijo=/^(Est|Via)/.test(m.name); o.castShadow=fijo&&m.name!=='Est vidrio'; o.receiveShadow=true; solidos.push(o); });
 for(const [n,o] of [['Tren vidrio',.74],['Est vidrio',.28]]) Object.assign(M[n],{transparent:true,opacity:o,depthWrite:false});
 if(luces) for(const [n,t] of [['Est hormigon','Hormigon'],['Est acero','Acero_corten'],['Est madera','Madera'],['Via tunel','Hormigon'],['Via balasto','Grava']]) viste(M[n],t);
 M['Tren luz'].emissive.set('#fff4dc'); M['Tren luz'].emissiveIntensity=.8;
 T.add(N('tren'),A,B); esc.add(T,N('via'),N('estacion'));
 const rie=x=>{ const R=D.riel, i=Math.max(0,Math.min(R.length-2,Math.floor((x-R[0][0])/4))), k=(x-R[i][0])/4; return R[i][1]+(R[i+1][1]-R[i][1])*Math.max(0,Math.min(1,k)); };
 const pega=(t,al,f,c,x,y,z,ry,rx=0,padre=esc,n='Estacion letrero')=>{ const l=letrero(t,al,f,c); l.material.name=n; l.position.set(x,y,z); l.rotation.set(rx,ry,0,'YXZ'); padre.add(l); if(padre===esc) solidos.push(l); return l; };
 for(const s of [1,-1]) pega('Mejillones',.17,'#0b0d0f','#ffb347',s*(4.95+9.10),2.60,0,s*Math.PI/2,-.33,T,'Tren letrero');
 // tótem y letrero del techo, a los dos lados
 for(const s of [1,-1]){ const l=letrero('Viaje en tren',.26,'#8a4526','#ffffff'); l.material.name='Estacion letrero'; l.rotation.set(0,s*Math.PI/2,Math.PI/2); l.position.set(36.06-32+s*.07,Z0+1.45,122.15-48); esc.add(l); solidos.push(l); }
 pega('Antofagasta  –  Mejillones',.30,'#22303b','#ffffff',45-32,Z0+2.72,121.98-48,0); pega('Antofagasta  –  Mejillones',.30,'#22303b','#ffffff',45-32,Z0+2.72,121.70-48,Math.PI);
 // sombra del tren sobre el andén: se mueve con él
 const som=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:'varying float x; void main(){vec4 w=modelMatrix*vec4(position,1.); x=w.x; gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float x; void main(){ if(x<-2.5||x>30.5) discard; gl_FragColor=vec4(.105,.135,.19,.46); }'}));
 som.geometry.setAttribute('position',new THREE.Float32BufferAttribute([-14.6,0,77.66, 14.7,0,77.66, 19.5,0,74.65, -9.8,0,74.65],3)); som.geometry.setIndex([0,1,2,0,2,3]); som.position.y=Z0+.013; som.frustumCulled=false; esc.add(som);
 const bajo=new THREE.Mesh(new THREE.PlaneGeometry(28.6,2.5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#14100c',transparent:true,opacity:.6,depthWrite:false})); bajo.position.y=-.10; T.add(bajo);
 // ciclo: [estado, segundos]
 const CI=[['dentro',12],['llega',13],['abre',1.1],['espera',24],['cierra',1.1],['sale',13]]; let k=quieto?3:0, t=0, par=0; const vista=new THREE.Frustum(), mV=new THREE.Matrix4(), caja=new THREE.Box3(new THREE.Vector3(-5,0,74),new THREE.Vector3(90,9,82));
 const suave=q=>q*q*(3-2*q);
 function pon(){ const e=CI[k][0], u=Math.min(1,t/CI[k][1]), x=e==='dentro'?TUNEL:e==='llega'?PARA+(TUNEL-PARA)*(1-u)**2:e==='sale'?PARA+(TUNEL-PARA)*u*u:PARA, a=e==='abre'?suave(u):e==='cierra'?1-suave(u):e==='espera'?1:0;
  const y0=rie(x-9), y1=rie(x+9); T.position.set(x-32,(y0+y1)/2,YV-48); T.rotation.z=Math.atan2(y1-y0,18); T.visible=e!=='dentro'; A.position.x=-.62*a; B.position.x=.62*a; som.position.x=x-32; som.visible=x<PARA+34; }
 pon();
 return {get estado(){ return CI[k][0]; }, pon,
  llama(){ if(quieto) return; const e=CI[k][0]; if(e==='dentro'){ k=1; t=2.2; } else if(e==='espera') t=Math.min(t,6); else if(e==='cierra'){ k=2; t=0; } else if(e==='sale'){ t<4?(k=1,t=13-t):0; } pon(); },
  // devuelve si hay que volver a dibujar
  mueve(dt,cam,lento){ if(quieto) return false; t+=dt; let cambio=false; if(t>=CI[k][1]){ t-=CI[k][1]; k=(k+1)%CI.length; cambio=true; } const e=CI[k][0]; if(!cambio&&(e==='dentro'||e==='espera')) return false; par+=dt; if(!cambio&&par<lento) return false; par=0; pon();
   return cam.position.distanceTo(T.position)<190&&vista.setFromProjectionMatrix(mV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).intersectsBox(caja); } }; }

// ---- por dentro: la foto 360 con las ventanas recortadas. Afuera, el suelo y los postes pasan según la velocidad
export async function creaViaje(aviso){
 const tl=new THREE.TextureLoader(), tx=(u,c,mip)=>insiste(()=>tl.loadAsync(u)).then(t=>{ if(c) t.colorSpace=THREE.SRGBColorSpace; if(mip){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; } else { t.generateMipmaps=false; t.minFilter=THREE.LinearFilter; t.wrapS=THREE.RepeatWrapping; } return t; });
 const [ciudad,desierto,ven,suelo,roca]=await Promise.all([tx('tren/ciudad.webp',1),tx('tren/desierto.webp',1),tx('tren/ventanas.webp'),tx('tren/suelo.webp',1),tx('tx/roca-d.webp',1,1)]);
 const F=[ciudad,desierto,null], U={a:{value:ciudad},b:{value:desierto},k:{value:0},ven:{value:ven},sue:{value:suelo},ro:{value:roca},s:{value:0},v:{value:0},fuera:{value:0}};
 const esc=new THREE.Scene(), mat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 w; void main(){ w=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
 fragmentShader:`uniform sampler2D a,b,ven,sue,ro; uniform float k,s,v,fuera; varying vec3 w;
 float poste(vec3 d,float L,float sp,float r,float H,float fase){ float t=L/max(abs(d.z),1e-4), x=d.x*t-s+(d.z>0.?fase:fase+sp*.37), y=2.7+d.y*t, q=abs(fract(x/sp+.5)-.5)*sp, bl=r+v*.0022, aa=t*.0016+.004; return (1.-smoothstep(bl-aa,bl+aa,q))*step(0.,y)*step(y,H)*step(abs(d.x*t),L*7.)*mix(1.,.62,min(1.,v*.05)); }
 float az(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
 // piedras y matas sueltas sobre la arena: una por celda, con su lado claro y su sombra
 float piedras(vec2 p,float c,float dist){ vec2 q=floor(p/c), f=p/c-q; float a=az(mod(q,512.)), b=az(mod(q+71.3,512.)), r=(.05+.13*b*b)*step(.45,a); vec2 u=f-vec2(.3+.4*b,.3+.4*fract(a*17.)); u.x/=1.6; float e=.05+dist*.0025/c; float so=1.-smoothstep(r-e,r+e,length(u-vec2(.05,.0))), cl=1.-smoothstep(r*.6-e,r*.6+e,length(u+vec2(r*.35,0.))); return 1.-.5*so*step(.01,r)+.30*cl*step(.01,r); }
 void main(){ vec3 d=normalize(w); vec2 uv=vec2(fract(atan(d.z,d.x)/6.2831853),.5+asin(d.y)/3.14159265); vec3 c=texture2D(a,uv).rgb;
  if(k>0.){ vec3 f=texture2D(b,uv).rgb; float m=texture2D(ven,uv).r*fuera, dist=2.7/max(-d.y,.0005); vec2 p=d.xz*dist; p.x-=s;
   float n1=texture2D(ro,vec2(p.x/26.,p.y/7.)).g/.30, n2=texture2D(ro,p.yx/47.).g/.30, n3=texture2D(ro,vec2(p.x/310.,p.y/170.)).g/.30;
   float n4=texture2D(ro,p/3.1).g/.30, br=mix(1.,n1,1.-smoothstep(20.,120.,dist))*mix(1.,.3+.7*n4,(1.-smoothstep(5.,22.,dist))*(1.-min(1.,v*.02)))*mix(1.,n2,1.-smoothstep(90.,300.,dist))*n3; br*=mix(1.,piedras(p,2.6,dist),1.-smoothstep(18.,45.,dist))*mix(1.,piedras(p.yx+9.,9.,dist),1.-smoothstep(60.,150.,dist));
   vec3 g=texture2D(sue,uv).rgb; g=mix(vec3(dot(g,vec3(.33))),g,.82)*mix(.78,.95,smoothstep(8.,60.,dist))*clamp(mix(1.,br,.78),.38,1.4); float mz=m*step(d.y,0.)*(1.-smoothstep(38.,240.,dist)); f=mix(f,g,mz);
   f=mix(f,vec3(.10,.065,.045),m*poste(d,17.,5.,.045,1.25,0.)); { float t=17./max(abs(d.z),1e-4), y=2.7+d.y*t, a=t*.0016+.004, l=0.; for(int i=0;i<3;i++) l=max(l,1.-smoothstep(.008,.008+a,abs(y-.45-.33*float(i)))); f=mix(f,vec3(.12,.085,.06),m*l*.45*step(abs(d.x*t),90.)); } f=mix(f,vec3(.055,.06,.07),m*poste(d,5.2,42.,.13,8.,0.));
   c=mix(c,f,k); }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`});
 const esf=new THREE.Mesh(new THREE.SphereGeometry(50,64,32),mat); esf.frustumCulled=false; esc.add(esf);
 const anden=tx('tren/anden.webp',1).then(t=>{ F[2]=t; return t; }); anden.catch(()=>{});
 let meta=0, vel=0, kk=0, reloj=0; aviso?.();
 return {esc,anden,
  // 0 ciudad, 1 desierto en marcha, 2 andén
  parada(i,ya){ if(i===2){ U.a.value=F[2]; U.k.value=kk=0; U.fuera.value=0; vel=0; meta=2; return; } if(meta===2||ya){ U.a.value=F[0]; kk=i; vel=i?20:0; } meta=i; U.fuera.value=1; U.k.value=kk; U.v.value=vel; },
  mueve(dt,quieto){ if(meta===2) return false; const a=kk; if(quieto){ kk=meta; U.k.value=kk; return a!==kk; } kk=meta?Math.min(1,kk+dt/1.6):Math.max(0,kk-dt/1.2); vel+=((meta?21:0)-vel)*Math.min(1,dt*.7); if(!meta&&kk===0) vel=0; U.s.value=(U.s.value+vel*dt)%(26*47*310); U.v.value=vel; U.k.value=kk; reloj+=dt; return vel>.05||a!==kk; },
  vaiven(){ const q=vel/21; return meta===2?[0,0]:[(Math.sin(reloj*2.3)*.0011+Math.sin(reloj*5.9)*.0005)*q,(Math.sin(reloj*7.1)*.0008+Math.sin(reloj*3.1)*.0010)*q]; },
  get vel(){ return vel; }, U}; }
