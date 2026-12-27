// Agua de las pozas, sombras de contacto y aire del desierto (bruma y polvo).
import * as THREE from 'three';
const SOL=new THREE.Vector3(-75,46,55).normalize();

// ==================== BRUMA: se junta en lo bajo, se tiñe hacia el sol y deja ver la distancia entre cerros
// Reemplaza la bruma simple de three en todos los materiales. Va antes de crear cualquier material.
const K=THREE.ShaderChunk;
K.fog_pars_vertex='#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogDir;\n#endif';
K.fog_vertex='#ifdef USE_FOG\n vFogDepth=-mvPosition.z; vFogDir=mvPosition.xyz*mat3(viewMatrix);\n#endif';
K.fog_pars_fragment='#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogDir;\n #ifdef FOG_EXP2\n uniform float fogDensity;\n #else\n uniform float fogNear, fogFar;\n #endif\n#endif';
K.fog_fragment=`#ifdef USE_FOG
 #ifdef FOG_EXP2
 float fogFactor=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth); vec3 fogC=fogColor;
 #else
 float fogFactor=smoothstep(fogNear,fogFar,vFogDepth); vec3 fogC=fogColor;
 if(fogFar<1500.){ // solo en el desierto del salón
  float fd=length(vFogDir), fh=max(0.,cameraPosition.y+vFogDir.y), fs=max(0.,dot(normalize(vFogDir.xz+1e-4),vec2(${(-75/Math.hypot(75,55)).toFixed(4)},${(55/Math.hypot(75,55)).toFixed(4)})));
  float alto=(1.-exp(-fh/26.))/max(fh/26.,.02); // promedio del polvo entre el suelo y esa altura
  fogFactor=1.-exp(-max(0.,fd-45.)*(.00065+.0018*alto)); fogFactor=min(fogFactor,.86);
  fogC=mix(fogColor,vec3(.93,.80,.63),.30*alto+.45*fs*fs*fs);
 }
 #endif
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogC,fogFactor);
#endif`;

// ==================== AGUA
// dos dibujos que se repiten sin costura: ondas (relieve) y luz en el fondo
function ondas(n=256){ const h=new Float32Array(n*n), W=[]; let s=7; const az=()=>(s=(s*16807)%2147483647)/2147483647;
 while(W.length<26){ const a=Math.round((az()-.5)*26), b=Math.round((az()-.5)*26), k=Math.hypot(a,b); if(k<3||k>13) continue; W.push([a,b,az()*6.283,1/k**1.15]); }
 for(let j=0;j<n;j++) for(let i=0;i<n;i++){ let v=0; for(const [a,b,f,m] of W) v+=m*Math.sin(6.28319*(a*i+b*j)/n+f); h[j*n+i]=v; }
 const D=new Uint8Array(n*n*4); for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const x=h[j*n+(i+1)%n]-h[j*n+(i+n-1)%n], y=h[((j+1)%n)*n+i]-h[((j+n-1)%n)*n+i], q=(j*n+i)*4; D[q]=128+Math.max(-127,Math.min(127,x*260)); D[q+1]=128+Math.max(-127,Math.min(127,y*260)); D[q+3]=255; }
 return tex(D,n); }
function fondo(n=256){ const D=new Uint8Array(n*n*4), T=6.28319; for(let j=0;j<n;j++) for(let i=0;i<n;i++){ const px=(i/n*T)%T-250, py=(j/n*T)%T-250; let a=px,b=py,c=1; const t=23.7; // patrón clásico de cáusticas que se repite
  for(let k=0;k<5;k++){ const u=t*(1-3.5/(k+1)), x=px+Math.cos(u-a)+Math.sin(u+b), y=py+Math.sin(u-b)+Math.cos(u+a); a=x; b=y; c+=1/Math.hypot(px/(Math.sin(a+u)/.005),py/(Math.cos(b+u)/.005)); }
  c=1.17-Math.pow(c/5,1.4); const v=Math.min(255,Math.pow(Math.abs(c),8)*255), q=(j*n+i)*4; D[q]=D[q+1]=D[q+2]=v; D[q+3]=255; } return tex(D,n); }
function tex(D,n){ const t=new THREE.DataTexture(D,n,n); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=8; t.needsUpdate=true; return t; }

const NIVEL=.17; // altura del agua en las seis pozas
export function creaAgua({r,esc,pozas,sal,tactil,luces}){
 const L=tactil?384:768, rt=new THREE.WebGLRenderTarget(L,L,{type:THREE.HalfFloatType,samples:tactil?0:2}), ce=new THREE.PerspectiveCamera(), mT=new THREE.Matrix4();
 ce.layers.set(1); esc.traverse(o=>{ if(o.isLight) o.layers.enable(1); });
 const U={espejo:{value:rt.texture},mT:{value:mT},tO:{value:ondas()},tF:{value:fondo()},tS:{value:sal},tm:{value:0},hay:{value:0}};
 const m=new THREE.MeshStandardMaterial({name:'Poza',vertexColors:true,roughness:.6,metalness:0,envMapIntensity:luces?.8:.45});
 m.onBeforeCompile=s=>{ Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 mT; varying vec3 vAg; varying vec4 vEs;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 wA=modelMatrix*vec4(position,1.); vAg=wA.xyz; vEs=mT*wA;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   uniform sampler2D espejo,tO,tF,tS; uniform float tm,hay; varying vec3 vAg; varying vec4 vEs;`)
  .replace('#include <color_fragment>',`
   vec3 vA=normalize(cameraPosition-vAg); float dA=length(cameraPosition-vAg);
   vec2 o1=texture2D(tO,vAg.xz/5.3+vec2(.013,.009)*tm).xy-.502, o2=texture2D(tO,vAg.zx/2.1+vec2(-.021,.017)*tm).xy-.502, oA=(o1+o2*.7)*.20;
   { vec2 c=vAg.xz-vec2(-16.5,56.75); float q=length(c); oA+=c/max(q,.05)*sin(q*13.-tm*7.)*.10*exp(-q*1.1)*smoothstep(.0,.15,q); } // anillos donde cae el chorro
   vec3 nA=normalize(vec3(-oA.x,1.,-oA.y));
   vec3 rA=refract(-vA,nA,.75); float orilla=smoothstep(.10,.62,min(vColor.r,min(vColor.g,vColor.b))); float hondo=mix(.55,.16,orilla); vec2 pF=vAg.xz+rA.xz/max(.25,-rA.y)*hondo; // punto del fondo que se ve a través del agua
   float sF=texture2D(tS,pF/4.).g, gF=texture2D(tS,pF.yx/13.).g; 
   float ca=min(texture2D(tF,pF/2.3+vec2(.018,.011)*tm).r,texture2D(tF,pF/2.0-vec2(.013,.019)*tm+.37).r);
   vec3 tinte=vColor*vColor*1.05; tinte=mix(tinte,vColor,.35+.4*orilla);
   diffuseColor.rgb=tinte*(.62+.36*smoothstep(.55,.98,sF)*(.6+.5*gF))*(.92+ca*mix(1.7,2.8,orilla)/(1.+dA*.03));`)
  .replace('#include <opaque_fragment>',`
   { float cA=max(0.,dot(nA,vA)), fA=.02+.98*pow(1.-cA,5.); fA=min(fA*1.15,.92);
     vec2 uE=vEs.xy/vEs.w+vec2(oA.x,oA.y)*(.55/(1.+dA*.06)); vec3 rE=mix(vec3(.50,.66,.82),texture2D(espejo,clamp(uE,.002,.998)).rgb,hay);
     vec3 hA=normalize(vA+vec3(${SOL.toArray().map(v=>v.toFixed(4)).join()})); float br=pow(max(0.,dot(normalize(vec3(nA.x*1.6,nA.y,nA.z*1.6)),hA)),900.);
     outgoingLight=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*(1.-fA)+rE*fA+vec3(1.,.9,.74)*br*3.2*smoothstep(.02,.2,reflectedLight.directDiffuse.g); }
   #include <opaque_fragment>`); };
 m.customProgramCacheKey=()=>'agua'; for(const o of pozas) o.material=m;
 // solo entra al espejo lo que se ve reflejado: cielo, cerros, sal, barandas, letreros y aerogeneradores
 const RE=/^(Arena|Salar pieza|Mirador salar|aerogenerador|fila|camion|pala)$/;
 function marca(){ esc.traverse(o=>{ if(o.isMesh&&(RE.test(o.material.name)||o.name==='Pozas'||/^Cerro|^Monton/.test(o.name)||o.geometry.type==='SphereGeometry'&&o.material.side===THREE.BackSide)) o.layers.enable(1); }); }
 const caja=new THREE.Box3(new THREE.Vector3(-43,0,39),new THREE.Vector3(-12,.4,59)), fr=new THREE.Frustum(), mV=new THREE.Matrix4(), ul=new THREE.Matrix4(), pl=new THREE.Plane(), q=new THREE.Vector4(), n=new THREE.Vector3(), Y=new THREE.Vector3(0,1,0), ab=new THREE.Vector3(), mira=new THREE.Vector3(), cero=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
 let sucio=true, par=0;
 const seVe=cam=>{ cam.updateMatrixWorld(); fr.setFromProjectionMatrix(mV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)); return fr.intersectsBox(caja); };
 return {U,marca(){ marca(); sucio=true; },
  // el espejo se rehace solo cuando cambia la vista, no por cada onda
  refleja(cam){ if(!seVe(cam)||caja.distanceToPoint(cam.position)>45) { U.hay.value=0; return; } U.hay.value=1; if(!sucio&&ul.equals(cam.matrixWorld)) return; ul.copy(cam.matrixWorld); sucio=false;
   const p=cam.position; ce.position.set(p.x,2*NIVEL-p.y,p.z); cam.getWorldDirection(ab); mira.set(p.x+ab.x,2*NIVEL-(p.y+ab.y),p.z+ab.z); ce.up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(Y); ce.lookAt(mira); ce.near=cam.near; ce.far=cam.far; ce.updateMatrixWorld(); ce.projectionMatrix.copy(cam.projectionMatrix);
   mT.copy(cero).multiply(ce.projectionMatrix).multiply(ce.matrixWorldInverse);
   pl.setFromNormalAndCoplanarPoint(Y,ab.set(0,NIVEL-.01,0)).applyMatrix4(ce.matrixWorldInverse); q.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant); const e=ce.projectionMatrix.elements; // corta lo que queda bajo el agua
   const vx=(Math.sign(q.x)+e[8])/e[0], vy=(Math.sign(q.y)+e[9])/e[5], w=(1+e[10])/e[14]; q.multiplyScalar(2/(q.x*vx+q.y*vy-q.z+q.w*w)); e[2]=q.x; e[6]=q.y; e[10]=q.z+1; e[14]=q.w; ce.projectionMatrixInverse.copy(ce.projectionMatrix).invert();
   const ant=r.getRenderTarget(), su=r.shadowMap.needsUpdate; r.shadowMap.needsUpdate=false; r.setRenderTarget(rt); r.clear(); r.render(esc,ce); r.setRenderTarget(ant); r.shadowMap.needsUpdate=su; },
  mueve(dt,cam){ par+=dt; if(par<(tactil?.05:.033)) return false; const d=par; par=0; if(caja.distanceToPoint(cam.position)>30||!seVe(cam)) return false; U.tm.value+=Math.min(d,.1); return true; } }; }

// ==================== SOMBRAS DE CONTACTO: qué tan cerca del suelo está cada cosa, visto desde abajo y difuminado
const ZC={x0:-14,x1:90,z0:16,z1:84};
export const contacto={tC:{value:null}};
export function pisaContacto(m){ const antes=m.onBeforeCompile, clave=m.customProgramCacheKey(); m.onBeforeCompile=(s,x)=>{ antes.call(m,s,x); Object.assign(s.uniforms,contacto);
  if(!s.vertexShader.includes('vMunC')) s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vMunC;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMunC=(modelMatrix*vec4(position,1.)).xz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vMunC; uniform sampler2D tC;').replace('#include <opaque_fragment>',`{ vec2 uC=(vMunC-vec2(${ZC.x0}.,${ZC.z0}.))/vec2(${ZC.x1-ZC.x0}.,${ZC.z1-ZC.z0}.); float cC=uC.x>0.&&uC.y>0.&&uC.x<1.&&uC.y<1.?texture2D(tC,uC).r:0.; outgoingLight*=mix(vec3(1.),vec3(.16,.17,.21),cC); }\n#include <opaque_fragment>`); };
 m.customProgramCacheKey=()=>clave+'+c'; m.needsUpdate=true; }
export function creaContacto(r,esc,tactil){
 const an=ZC.x1-ZC.x0, al=ZC.z1-ZC.z0, W=tactil?1024:1536, H=Math.round(W*al/an), op={type:THREE.HalfFloatType,format:THREE.RGBAFormat,depthBuffer:true}, A=new THREE.WebGLRenderTarget(W,H,op), B=new THREE.WebGLRenderTarget(W,H,{...op,depthBuffer:false}), C=new THREE.WebGLRenderTarget(W,H,{...op,depthBuffer:false}), F=new THREE.WebGLRenderTarget(W,H,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
 const c=new THREE.OrthographicCamera(-an/2,an/2,al/2,-al/2,0,3.2); c.position.set((ZC.x0+ZC.x1)/2,-.5,(ZC.z0+ZC.z1)/2); c.up.set(0,0,1); c.lookAt(c.position.x,10,c.position.z); c.layers.set(2);
 const prof=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying float h;\n#include <common>\n#include <skinning_pars_vertex>\nvoid main(){\n#include <skinbase_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\n vec4 w=modelMatrix*vec4(transformed,1.); h=w.y; gl_Position=projectionMatrix*viewMatrix*w; }',fragmentShader:'varying float h; void main(){ gl_FragColor=vec4(pow(clamp(1.-(h-.05)/2.8,0.,1.),1.4),0.,0.,1.); }'});
 const plano=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},u:{value:null},d:{value:new THREE.Vector2()},modo:{value:0}},vertexShader:'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader:'varying vec2 v; uniform sampler2D t,u; uniform vec2 d; uniform float modo; void main(){ if(modo>.5){ gl_FragColor=vec4(clamp(max(texture2D(t,v).r*.8,pow(texture2D(u,v).r,.72)*.92),0.,1.),0.,0.,1.); return; } float s=0.,p=0.; for(int i=-8;i<=8;i++){ float g=exp(-float(i*i)/24.); s+=texture2D(t,v+d*float(i)).r*g; p+=g; } gl_FragColor=vec4(s/p,0.,0.,1.); }'})); plano.frustumCulled=false;
 const e2=new THREE.Scene(), c2=new THREE.Camera(); e2.add(plano); const U=plano.material.uniforms, pasa=(t,o,x,y)=>{ U.modo.value=0; U.t.value=t.texture; U.d.value.set(x/W*W/an,y/H*H/al); r.setRenderTarget(o); r.render(e2,c2); };
 const NO=/Hormigon|Piso|Arena|^Sal$|Poza|Cactus|Roca|^Tren|Vidrio|letrero|fila/, b3=new THREE.Box3(), zona=new THREE.Box3(new THREE.Vector3(ZC.x0,-2,ZC.z0),new THREE.Vector3(ZC.x1,1,ZC.z1));
 const D=new THREE.WebGLRenderTarget(W,H,{...op,depthBuffer:false});
 return ()=>{ esc.updateMatrixWorld(); esc.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)) return; const si=(o.castShadow||o.material.name==='aerogenerador')&&!NO.test(o.material.name)&&!/^(S_|P_)/.test(o.name)&&b3.setFromObject(o).intersectsBox(zona); si?o.layers.enable(2):o.layers.disable(2); });
  const fondo=esc.background, su=r.shadowMap.needsUpdate, cc=r.getClearColor(new THREE.Color()), ca=r.getClearAlpha(), ant=r.getRenderTarget(); esc.background=null; esc.overrideMaterial=prof; r.shadowMap.needsUpdate=false; r.setClearColor(0,1);
  U.u.value=null; r.setRenderTarget(A); r.clear(); r.render(esc,c); esc.overrideMaterial=null; esc.background=fondo;
  pasa(A,B,.05,0); pasa(B,C,0,.05); pasa(C,B,.14,0); pasa(B,D,0,.14); pasa(D,B,.32,0); pasa(B,D,0,.32); // difuminado fino y difuminado ancho
  U.modo.value=1; U.t.value=C.texture; U.u.value=D.texture; r.setRenderTarget(F); r.render(e2,c2);
  r.setRenderTarget(ant); r.setClearColor(cc,ca); r.shadowMap.needsUpdate=su; contacto.tC.value=F.texture; }; }

// polvo pegado en la parte baja de las máquinas, más en lo que mira hacia arriba, y menos luz cerca del suelo
export function empolva(m,alto=3){ m.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPo=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPo;').replace('#include <color_fragment>',`#include <color_fragment>
  { float y=vPo.y+.35*sin(vPo.x*1.9+vPo.z*.7)*sin(vPo.z*2.3-vPo.x*.6)+.12*sin(vPo.x*7.1+vPo.y*5.)*sin(vPo.z*6.3); vec3 nP=normalize(cross(dFdx(vPo),dFdy(vPo))); float p=(1.-smoothstep(.1,${alto.toFixed(1)},y))*.62+.20*smoothstep(.5,.95,abs(nP.y))*(1.-smoothstep(3.,9.,vPo.y)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.27,.155),min(p,.7)); }`)
  .replace('#include <opaque_fragment>','outgoingLight*=mix(.55,1.,smoothstep(-.05,1.1,vPo.y));\n#include <opaque_fragment>'); }; m.customProgramCacheKey=()=>'polvo'+alto; }

// ==================== POLVO: motas cerca y velos bajos que arrastra el viento
export function creaPolvo(esc,tactil){
 const N=tactil?70:170, V=tactil?10:22, U={tm:{value:0},alto:{value:800}}, viento='vec2(.8,-.6)';
 const g=new THREE.BufferGeometry(), P=new Float32Array(N*3), S=new Float32Array(N); for(let i=0;i<N;i++){ P.set([Math.random()*24,Math.random(),Math.random()*24],i*3); S[i]=Math.random(); } g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('s',new THREE.BufferAttribute(S,1));
 const motas=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`attribute float s; uniform float tm,alto; varying float a; void main(){ vec3 p=position; p.xz+=${viento}*tm*(.5+s*.9); p.xz+=.3*sin(vec2(1.,1.3)*tm*.6+s*40.); vec2 o=cameraPosition.xz-12.; p.xz=o+mod(p.xz-o,24.); p.y=.1+3.4*fract(p.y+.03*sin(tm*.4+s*30.)); vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; float d=-m.z; gl_PointSize=clamp(alto*(.006+.008*s)/max(d,.1),1.,7.); a=smoothstep(.8,2.2,d)*(1.-smoothstep(8.,12.,d))*(.22+.3*s); }`,
  fragmentShader:'varying float a; void main(){ float q=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(1.,.93,.80,min(1.,a*1.5)*(1.-smoothstep(.2,1.,q))); }'})); motas.frustumCulled=false; motas.renderOrder=5;
 const c=document.createElement('canvas'); c.width=256; c.height=128; const k=c.getContext('2d'); for(let i=0;i<70;i++){ const u=Math.random(), x=128+(u-.5)*190, y=84+(Math.random()-.5)*50*(1-Math.abs(u-.5)*1.5), t=14+Math.random()*26, q=k.createRadialGradient(x,y,0,x,y,t); q.addColorStop(0,'rgba(255,255,255,.09)'); q.addColorStop(1,'rgba(255,255,255,0)'); k.fillStyle=q; k.fillRect(0,0,256,128); }
 const velo=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({uniforms:{...U,t:{value:new THREE.CanvasTexture(c)}},transparent:true,depthWrite:false,vertexShader:`uniform float tm; varying vec2 v; varying float a; void main(){ v=uv; vec4 w=instanceMatrix*vec4(0.,0.,0.,1.); float s=fract(w.x*.137+w.z*.071), L=260.; vec2 p=w.xz+${viento}*tm*(2.2+2.*s), o=cameraPosition.xz-L*.5; p=o+mod(p-o,L); float d=distance(p,cameraPosition.xz); vec2 h=normalize(cameraPosition.zx-p.yx)*vec2(1.,-1.); float T=22.+26.*s; vec3 q=vec3(p.x,.2,p.y)+vec3(h.x,0.,h.y)*position.x*T+vec3(0.,1.,0.)*(position.y+.42)*T*.20; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); a=smoothstep(22.,45.,d)*(1.-smoothstep(105.,130.,d))*(.65+.35*sin(tm*.13+s*40.)); }`,
  fragmentShader:'uniform sampler2D t; varying vec2 v; varying float a; void main(){ gl_FragColor=vec4(1.,.92,.80,min(.6,texture2D(t,v).a*a*2.1)); }'}),V); const M=new THREE.Matrix4(); for(let i=0;i<V;i++) velo.setMatrixAt(i,M.makeTranslation(Math.random()*260,0,Math.random()*260)); velo.frustumCulled=false; velo.renderOrder=4;
 esc.add(motas,velo); return {motas,velo,U,ve(si){ motas.visible=velo.visible=si; }}; }
