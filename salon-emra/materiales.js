// Texturas reales, luz calculada en Blender, cielo y reflejos del salón.
import * as THREE from 'three';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
const C=new THREE.TextureLoader();
// archivo, color promedio (lineal), tamaño en metros, cuánto se nota el color, cuánto se nota el relieve
const T={hormigon:[.2716,.242,.1633],piso:[.2034,.1706,.1143],madera:[.4118,.2547,.1616],corten:[.1291,.0399,.0114],arena:[.331,.1761,.0846],piedra:[.2568,.1838,.1113],cuero:[.0811,.0233,.0029],roca:[.3556,.3005,.2433]};
const M={Hormigon:['hormigon',2.7,1,.9],Piso_pulido:['piso',3.4,.22,.12],Piso:['piso',4.6,.32,.4,'losas'],Madera:['madera',1.8,1,.6,'tabla'],Acero_corten:['corten',2.2,.55,.8],Arena:['arena',2.6,.85,1,'lejos'],Grava:['arena',1.1,1.1,1.4],Tierra_ruinas:['arena',1.7,1,1.2],Piedra:['piedra',3.6,.85,1.2,'vieja'],Cuero:['cuero',.5,.8,.8],Roca:['roca',.9,1,1]};
for(const k of ['salud','educacion','agua']) M['OE1_'+k]=['madera',1.8,.7,.6,'tabla'];
const G={}; // texturas y reflejos ya cargados
// si una descarga se corta, se intenta de nuevo antes de rendirse
export const insiste=async(f,n=4)=>{ for(let i=1;;i++) try{ return await f(); }catch(e){ if(i>=n) throw e; await new Promise(k=>setTimeout(k,350*i)); } };
const una=(u,srgb,rep=true)=>insiste(()=>C.loadAsync(u)).then(t=>{ if(srgb) t.colorSpace=THREE.SRGBColorSpace; if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;} else {t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;} return t; });
export async function carga(pm,esc,tactil){
  const hdr=u=>insiste(()=>new RGBELoader().loadAsync(u)).then(t=>{const e=pm.fromEquirectangular(t).texture; t.dispose(); return e;});
  await Promise.all([...Object.keys(T).flatMap(k=>[una(`tx/${k}-d.webp`,1).then(t=>{(G[k]??={}).d=t;}),una(`tx/${k}-n.webp`).then(t=>{(G[k]??={}).n=t;})]),
    una(tactil?'luz/salon-m.webp':'luz/salon.webp',0,false).then(t=>{t.flipY=false;G.salon=t;}),una('luz/plaza.webp',0,false).then(t=>{t.flipY=false;G.plaza=t;}),una(tactil?'luz/pabellon-m.webp':'luz/pabellon.webp',0,false).then(t=>{t.flipY=false;G.lzPab=t;}),hdr('luz/pabellon.hdr').then(t=>{G.pabellon=t;}),
    hdr('luz/dentro.hdr').then(t=>{G.dentro=t;}),hdr('luz/fuera.hdr').then(t=>{G.fuera=t;}),
    una('luz/cielo.webp',1,false).then(t=>{ t.wrapS=THREE.RepeatWrapping; t.repeat.x=-1; const m=new THREE.Mesh(new THREE.SphereGeometry(1350,64,32,0,Math.PI*2,0,Math.PI/2),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false})); m.renderOrder=-2; m.position.y=-20; esc.add(m); })]);
  esc.environment=G.fuera; return G;
}
// La reflexión se corrige según las paredes del salón, para que el piso refleje cada cosa en su lugar
const CAJA=THREE.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );',`reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
 { vec3 a=vec3(-9.,.08,-6.), b=vec3(9.,4.25,6.); if(all(greaterThan(vMun,a-.02))&&all(lessThan(vMun,b+.02))){ vec3 q=(mix(a,b,step(0.,reflectVec))-vMun)/(reflectVec+1e-5); reflectVec=vMun+reflectVec*min(q.x,min(q.y,q.z))-vec3(.6,1.7,2.6); } }`);
// Los cuatro pabellones son iguales y simétricos: comparten una sola toma de reflejos, dada vuelta según el lado
const CAJAP=THREE.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );',`reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
 { vec3 s=vec3(vMun.x<0.?1.:-1.,1.,vMun.z<0.?1.:-1.), p=vMun*s-vec3(-21.,1.78,-12.), m=vec3(5.76,1.72,5.76); if(all(lessThan(abs(p),m+.02))){ vec3 d=reflectVec*s, q=(mix(-m,m,step(0.,d))-p)/(d+1e-5); reflectVec=p+d*min(q.x,min(q.y,q.z)); } }`);
export function viste(m,n,luz){
  const d=M[n], t=d&&G[d[0]], L=luz&&G[luz==='pabellon'?'lzPab':luz]; if(!t&&!L) return false;
  const [arch,tam,f,rel,modo]=d??[];
  if(luz==='salon') m.envMap=G.dentro; if(luz==='pabellon') m.envMap=G.pabellon;
  m.onBeforeCompile=s=>{
    if(t) Object.assign(s.uniforms,{txD:{value:t.d},txN:{value:t.n}}); if(L) Object.assign(s.uniforms,{txL:{value:L}});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vMun,vNor;${L?' attribute vec2 uv1x; varying vec2 vLuz;':''}`).replace('uv1x','uvLuz').replace('#include <begin_vertex>',`#include <begin_vertex>\nvMun=(modelMatrix*vec4(position,1.)).xyz; vNor=mat3(modelMatrix)*normal;${L?' vLuz=uvLuz;':''}`);
    let F=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vMun,vNor;${t?'uniform sampler2D txD,txN;':''}${L?'uniform sampler2D txL; varying vec2 vLuz;':''}`);
    if(t) F=F.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 nM=normalize(vNor), aN=abs(nM), eT, eB; vec2 qT;
 if(aN.y>=max(aN.x,aN.z)*.95){ qT=vec2(vMun.x,-vMun.z); eT=vec3(1,0,0); eB=vec3(0,0,-1); } else if(aN.x>aN.z){ qT=vec2(vMun.z,vMun.y); eT=vec3(0,0,1); eB=vec3(0,1,0); } else { qT=vec2(vMun.x,vMun.y); eT=vec3(1,0,0); eB=vec3(0,1,0); }
 vec2 uT=qT/${tam.toFixed(2)}; vec3 cT=texture2D(txD,uT).rgb;
 ${modo==='lejos'?'float lj=smoothstep(12.,70.,length(vViewPosition)); vec3 cG=texture2D(txD,qT.yx/21.).rgb; cT=mix(cT,vec3('+T[arch]+'),lj*.6); cT*=mix(vec3(1),cG/vec3('+T[arch]+'),.75);':''}
 vec3 kT=mix(vec3(1.),cT/vec3(${T[arch]}),${f.toFixed(2)});
 ${modo==='vieja'?'kT*=mix(vec3(1),texture2D(txD,qT.yx/23.+.3).rgb/vec3('+T[arch]+'),.45);':''}
 ${modo==='losas'?'{ vec2 g=abs(fract(qT/2.4)-.5)*2.4, w=fwidth(qT)*1.2+.006; vec2 j=1.-smoothstep(vec2(.0),w,1.2-g); kT*=1.-.38*max(j.x,j.y)*clamp(.012/max(w.x,w.y)+.15,0.,1.); vec2 c=floor(qT/2.4); kT*=.95+.1*fract(sin(dot(c,vec2(12.9,78.2)))*43758.5); }':''}
 ${modo==='tabla'?'if(aN.y<.5){ float y=fract(qT.y/.7), w=fwidth(qT.y/.7)+.006; kT*=1.-.6*(1.-smoothstep(0.,w,min(y,1.-y))); kT*=.93+.14*fract(sin(floor(qT.y/.7)*91.7)*437.5); }':''}
 diffuseColor.rgb*=kT;`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 nT=texture2D(txN,uT).xyz*2.-1.; nT.xy*=${rel.toFixed(2)}${modo==='lejos'?'*(1.-lj)':''}; vec3 nA=normal; normal=normalize(normal+(viewMatrix*vec4(eT*nT.x+eB*nT.y,0.)).xyz);`)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor*(1.45-.45*dot(kT,vec3(.3333))),.05,1.);`);
    // la luz ya viene calculada: estas superficies no gastan en luces ni sombras en vivo
    if(L) F=F.replace('#include <lights_fragment_begin>','#undef RE_Direct\n#include <lights_fragment_begin>').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 { vec3 lz=texture2D(txL,vLuz).rgb; lz*=lz*4.; float l0=dot(lz,vec3(.3333));
 ${t?'lz*=max(.4,1.+dot(normal-nA,normalize((viewMatrix*vec4(-.75,.75,.55,0.)).xyz))*.9);':''}
 reflectedLight.directDiffuse=lz*material.diffuseColor; reflectedLight.indirectDiffuse=vec3(0.);
 reflectedLight.indirectSpecular*=clamp(l0*2.2+.12,0.,1.); }`);
    if(luz==='salon') F=F.replace('#include <envmap_physical_pars_fragment>',CAJA);
    if(luz==='pabellon') F=F.replace('#include <envmap_physical_pars_fragment>',CAJAP);
    s.fragmentShader=F;
  }; m.customProgramCacheKey=()=>'v'+n+(luz??''); return true;
}
// Vidrio: refleja el cielo y el desierto ya cargados (no calcula espejos). Desde fuera brilla más; desde dentro queda despejado para ver hacia afuera
export function vidrio(m){ m.transparent=true; m.depthWrite=false; m.opacity=1; m.metalness=1; m.roughness=.02; m.color.set('#e2eff3'); m.side=THREE.FrontSide;
  m.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMV; varying vec3 vNV;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMV=(modelMatrix*vec4(position,1.)).xyz; vNV=mat3(modelMatrix)*normal;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vMV; varying vec3 vNV;
float enCaja(vec2 p,vec4 c){ return step(c.x,p.x)*step(p.x,c.z)*step(c.y,p.y)*step(p.y,c.w); }`)
   .replace('#include <opaque_fragment>',`#include <opaque_fragment>
 vec2 oj=cameraPosition.xz, ab=abs(oj);
 float dentro=cameraPosition.y<4.3?max(enCaja(oj,vec4(-9.,-6.,9.,6.15)),step(11.9,ab.x)*step(ab.x,24.1)*step(ab.y,17.)*step(4.5,ab.y)):0.;
 dentro=max(dentro,enCaja(vMV.xz,vec4(2.8,-4.1,6.4,-3.7))); // el mapa siempre se lee
 float f=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),4.);
 vec3 nn=normalize(vNV); float lado=dot(vMV-cameraPosition*.45,vec3(-nn.z,0.,nn.x)), q=fract((lado+vMV.y*.62)/5.2); // franjas de brillo que se corren al caminar
 float fr=smoothstep(.10,.16,q)*(1.-smoothstep(.34,.40,q))+.7*smoothstep(.45,.48,q)*(1.-smoothstep(.52,.55,q)); fr*=smoothstep(.2,3.6,vMV.y);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.30,.50,.74),(1.-dentro)*(1.-f)*.6*smoothstep(1.,4.,vMV.y))+fr*mix(.34,.16,dentro); // arriba se refleja el cielo
 gl_FragColor.a=clamp(mix(.27,.07,dentro)+mix(.63,.6,dentro)*f+fr*mix(.17,.07,dentro),0.,.92);`); }; m.customProgramCacheKey=()=>'vid2'; }
