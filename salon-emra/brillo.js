// Piso pulido con espejo y lámparas encendidas del salón. El espejo solo se usa en computador y solo dentro del salón.
import * as THREE from 'three';
const NIVEL=.08;
export const espejo={tE:{value:null},mE:{value:new THREE.Matrix4()},hayE:{value:0}};
// El piso mezcla el reflejo según el ángulo: de frente casi no se nota, a lo lejos brilla. Con varias muestras queda suave, como un pulido real
export function pulePiso(m){ const antes=m.onBeforeCompile, clave=m.customProgramCacheKey(); m.onBeforeCompile=(s,x)=>{ antes.call(m,s,x); Object.assign(s.uniforms,espejo);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tE; uniform mat4 mE; uniform float hayE;').replace('#include <opaque_fragment>',`
 if(hayE>.001&&vNor.y>.5){ vec4 pE=mE*vec4(vMun,1.); vec2 uE=pE.xy/pE.w; float cE=clamp(dot(normalize(vViewPosition),normalize(nA)),0.,1.), dE=length(vViewPosition);
  vec2 rE=(nT.xy)*.018/(1.+dE*.12); float hE=.0075/(1.+dE*.05); vec3 eE=vec3(0.); float wE=0.;
  for(int i=0;i<7;i++){ float k=float(i)-3., w=exp(-k*k*.16); eE+=textureLod(tE,uE+rE+vec2(k*hE*.32*(mod(float(i),2.)*2.-1.),k*hE),2.5+abs(k)*.3).rgb*w; wE+=w; } eE=min(eE/wE,vec3(3.));
  float fE=.045+.62*pow(1.-cE,3.2); fE*=1.15-.5*clamp(roughnessFactor,0.,1.); outgoingLight+=(eE*fE-reflectedLight.indirectSpecular*.85)*hayE; outgoingLight=max(outgoingLight,vec3(0.)); }
 #include <opaque_fragment>`); }; m.customProgramCacheKey=()=>clave+'+e'; m.needsUpdate=true; }
export function creaEspejo(r,esc){
 const rt=new THREE.WebGLRenderTarget(16,16,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}), ce=new THREE.PerspectiveCamera(), Y=new THREE.Vector3(0,1,0), a=new THREE.Vector3(), mira=new THREE.Vector3(), pl=new THREE.Plane(), q=new THREE.Vector4(), T=new THREE.Vector2(), cero=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
 const nada=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1); nada.needsUpdate=true;
 return {rt,refleja(cam){ const f0=cerca(cam.position,2.5); espejo.hayE.value=f0; if(!f0) return;
  r.getDrawingBufferSize(T).multiplyScalar(.5); const f=Math.min(1,900/T.x), w=T.x*f|0, h=T.y*f|0; if(rt.width!==w||rt.height!==h) rt.setSize(w,h);
  const p=cam.position; ce.position.set(p.x,2*NIVEL-p.y,p.z); cam.getWorldDirection(a); mira.set(p.x+a.x,2*NIVEL-(p.y+a.y),p.z+a.z); ce.up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(Y); ce.lookAt(mira); ce.near=cam.near; ce.far=cam.far; ce.updateMatrixWorld(); ce.projectionMatrix.copy(cam.projectionMatrix);
  espejo.mE.value.copy(cero).multiply(ce.projectionMatrix).multiply(ce.matrixWorldInverse);
  pl.setFromNormalAndCoplanarPoint(Y,a.set(0,NIVEL+.02,0)).applyMatrix4(ce.matrixWorldInverse); q.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant); const e=ce.projectionMatrix.elements; // corta lo que queda bajo el piso
  const vx=(Math.sign(q.x)+e[8])/e[0], vy=(Math.sign(q.y)+e[9])/e[5], k=(1+e[10])/e[14]; q.multiplyScalar(2/(q.x*vx+q.y*vy-q.z+q.w*k)); e[2]=q.x; e[6]=q.y; e[10]=q.z+1; e[14]=q.w; ce.projectionMatrixInverse.copy(ce.projectionMatrix).invert();
  const ant=r.getRenderTarget(), su=r.shadowMap.needsUpdate; r.shadowMap.needsUpdate=false; espejo.tE.value=nada; espejo.hayE.value=0; r.setRenderTarget(rt); r.clear(); r.render(esc,ce); r.setRenderTarget(ant); espejo.tE.value=rt.texture; espejo.hayE.value=f0; r.shadowMap.needsUpdate=su; }};
}
// Lámparas del salón y de los pabellones: tira encendida y su resplandor en el techo. Todas juntas cuestan tres dibujos
const PABS=[[11,36],[11,60],[53,36],[53,60]];
export function enciende(esc,X,Z){
 const tira=new THREE.MeshBasicMaterial({name:'Tira',color:new THREE.Color(5.2,4.5,3.6)}), c=document.createElement('canvas'); c.width=128; c.height=32; const k=c.getContext('2d'), I=k.createImageData(128,32);
 for(let j=0;j<32;j++)for(let i=0;i<128;i++){ const u=Math.max(0,Math.abs(i-63.5)/63.5-.8)/.2, v=Math.abs(j-15.5)/15.5, d=Math.min(1,Math.hypot(u,v)), a=255*(1-d)**2.4, o=(j*128+i)*4; I.data[o]=a; I.data[o+1]=a*.86; I.data[o+2]=a*.68; I.data[o+3]=255; } k.putImageData(I,0,0);
 const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; const halo=new THREE.MeshBasicMaterial({name:'Halo',map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5,fog:false});
 const S=[27.5,36.5].flatMap(x=>[45,51].map(y=>[x,y,4.25])), Q=PABS.flatMap(([x,y])=>[-2.2,2.2].map(d=>[x,y+d,3.45])), m4=new THREE.Matrix4(), giro=new THREE.Matrix4().makeRotationX(Math.PI/2);
 const pon=(g,m,L,baja,echa)=>{ const o=new THREE.InstancedMesh(g,m,L.length); L.forEach(([x,y,h],i)=>{ m4.makeTranslation(X(x),h-baja,Z(y)); if(echa) m4.multiply(giro); o.setMatrixAt(i,m4); }); esc.add(o); };
 pon(new THREE.PlaneGeometry(5.88,.11),tira,[...S,...Q],.092,true); pon(new THREE.PlaneGeometry(7.4,1.5),halo,[...S,...Q],.014,true); pon(new THREE.BoxGeometry(6,.08,.16),new THREE.MeshStandardMaterial({name:'Lampara',color:'#25282b',roughness:.4,metalness:.6}),Q,.045,false);
}
// Cuánto se nota el efecto: 1 dentro del salón o de un pabellón, y baja de a poco al salir
const fuera=(p,x0,x1,z0,z1,h)=>Math.max(x0-p.x,p.x-x1,z0-p.z,p.z-z1,p.y-h,0);
function cerca(p,m){ let d=fuera(p,-9,9,-6,6.4,4); for(const [x,y] of PABS) d=Math.min(d,fuera(p,x-38,x-26,y-54,y-42,3.4)); return Math.max(0,1-d/m); }
// Acabado: resplandor alrededor de lo muy claro, un poco más de contraste y bordes apenas más oscuros. Trabaja sobre la imagen ya terminada y se apaga de a poco al salir del salón
export function creaAcabado(r){
 const T=new THREE.Vector2(), cero=new THREE.Vector2(), op={type:THREE.HalfFloatType,depthBuffer:false}, a=new THREE.WebGLRenderTarget(16,16,op), b=new THREE.WebGLRenderTarget(16,16,{...op,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}), es=new THREE.Scene(), ca=new THREE.OrthographicCamera(-1,1,1,-1,0,1), cuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)); cuad.frustumCulled=false; es.add(cuad); let foto=null;
 const vs='varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', paso=(fs,un)=>new THREE.ShaderMaterial({uniforms:un,vertexShader:vs,fragmentShader:'varying vec2 u; uniform sampler2D t; uniform vec2 p; '+fs,depthTest:false,depthWrite:false,toneMapped:false});
 const claro=paso('void main(){ vec3 s=vec3(0.); for(int i=0;i<4;i++){ vec2 d=vec2(mod(float(i),2.)*2.-1.,float(i/2)*2.-1.); vec3 c=texture2D(t,u+d*p*.5).rgb; float l=max(c.r,max(c.g,c.b)); s+=c*smoothstep(.86,1.,min(l,dot(c,vec3(.3,.5,.2))+.08)); } gl_FragColor=vec4(s*.25,1.); }',{t:{value:null},p:{value:new THREE.Vector2()}});
 const borra=paso('uniform vec2 d; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-6;i<=6;i++){ float k=exp(-float(i*i)*.07); s+=texture2D(t,u+d*p*float(i)).rgb*k; w+=k; } gl_FragColor=vec4(s/w,1.); }',{t:{value:null},p:{value:new THREE.Vector2()},d:{value:new THREE.Vector2()}});
 const fin=paso('uniform sampler2D g; uniform float f; void main(){ vec3 c=texture2D(t,u).rgb, b=texture2D(g,u).rgb*.22+textureLod(g,u,2.5).rgb*.16; vec3 q=c+b*(1.-c); vec3 e=q*q*(3.-2.*q); q=mix(q,e,.16); vec2 v=(u-.5)*vec2(1.,.9); q*=1.-.3*smoothstep(.12,.62,dot(v,v)*1.6); gl_FragColor=vec4(mix(c,q,f),1.); }',{t:{value:null},p:{value:new THREE.Vector2()},g:{value:null},f:{value:1}});
 const pasa=(m,d)=>{ cuad.material=m; r.setRenderTarget(d); r.render(es,ca); };
 return cam=>{ const f=cerca(cam.position,3); if(f<=0) return;
  r.getDrawingBufferSize(T); if(!foto||foto.image.width!==T.x||foto.image.height!==T.y){ foto?.dispose(); foto=new THREE.FramebufferTexture(T.x,T.y); foto.minFilter=foto.magFilter=THREE.LinearFilter; const w=Math.max(1,T.x>>2), h=Math.max(1,T.y>>2); a.setSize(w,h); b.setSize(w,h); }
  const su=r.shadowMap.needsUpdate, au=r.info.autoReset; r.shadowMap.needsUpdate=false; r.info.autoReset=false; r.copyFramebufferToTexture(cero,foto);
  claro.uniforms.t.value=foto; claro.uniforms.p.value.set(2/T.x,2/T.y); pasa(claro,b);
  borra.uniforms.p.value.set(1/a.width,1/a.height); borra.uniforms.t.value=b.texture; borra.uniforms.d.value.set(1,0); pasa(borra,a); borra.uniforms.t.value=a.texture; borra.uniforms.d.value.set(0,1); pasa(borra,b);
  fin.uniforms.t.value=foto; fin.uniforms.g.value=b.texture; fin.uniforms.f.value=f; pasa(fin,null); r.shadowMap.needsUpdate=su; r.info.autoReset=au; };
}
