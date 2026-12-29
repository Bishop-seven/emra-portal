// El rincón de Gorito: la mesa con la región en cubos y la máquina de juegos.
import * as THREE from 'three';
const NEGRO='#1f2428', NAR='#FF5812', AMA='#FAA900', AZU='#0090D4', TINTA='#22303b';
export const MESA=[28.35,52.6], ARC=[25.4,53.42]; // centro de cada mueble en el plano
export async function creaRincon({esc,X,Z,PISO,solidos,luces,tactil,listo}){
 const [D]=await Promise.all([fetch('rincon/region.json').then(q=>{ if(!q.ok) throw Error(q.status); return q.json(); }),
  new FontFace('Cubos','url(https://cdn.jsdelivr.net/npm/@fontsource/silkscreen@5.0.8/files/silkscreen-latin-700-normal.woff2)').load().then(f=>document.fonts.add(f)).catch(()=>{})]);
 const FU='Cubos,ui-monospace,monospace', G=new THREE.Group(); esc.add(G);
 const mat=(c,n,o={})=>new THREE.MeshStandardMaterial({name:n,color:c,roughness:.6,envMap:luces?.dentro??null,envMapIntensity:luces?1:.6,...o});
 const pon=(g,geo,m,x,y,z,s=true)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=s; g.add(o); return o; };
 const caja=(g,x,y,z,w,h,d,m,s)=>pon(g,new THREE.BoxGeometry(w,h,d),m,x,y,z,s);
 const lona=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; const k=c.getContext('2d'); f(k,w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; t.redibuja=()=>{ f(k,w,h); t.needsUpdate=true; }; return t; };
 const cartel=(g,txt,al,fondo,tinta,n,x,y,z)=>{ let an=0; const t=lona(8,8,()=>{}), k=t.image.getContext('2d'), F='64px '+FU; k.font=F; an=Math.ceil(k.measureText(txt).width)+56; t.image.width=an; t.image.height=104; k.font=F; k.fillStyle=fondo; k.fillRect(0,0,an,104); k.fillStyle=tinta; k.textBaseline='middle'; k.fillText(txt,28,54);
  return pon(g,new THREE.PlaneGeometry(al*an/104,al),new THREE.MeshBasicMaterial({name:n,map:t,toneMapped:false}),x,y,z,false); };
 const sombra=(g,w,d)=>{ const t=lona(128,128,(k)=>{ k.filter='blur(9px)'; k.fillStyle='rgba(22,24,30,.62)'; k.fillRect(22,22,84,84); }); const o=pon(g,new THREE.PlaneGeometry(w*128/84,d*128/84),new THREE.MeshBasicMaterial({name:'Sombra',map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),0,.006,0,false); o.rotation.x=-Math.PI/2; };

 // ---- la región: una sola malla, sin las caras que no se ven
 const {W,Z0,D:L}=D, E=1.56/W, pal=D.pal.map(c=>new THREE.Color(c)), P=[],N=[],C=[],I=[]; const al=(i,j)=>i<0||j<0||i>=W||j>=L?-200:D.alto[j*W+i];
 const cara=(v,n,c,f)=>{ const b=P.length/3; v.forEach((q,i)=>{ P.push(...q); N.push(...n); const l=Array.isArray(f)?f[i]:f; C.push(c.r*l,c.g*l,c.b*l); }); I.push(b,b+1,b+2,b,b+2,b+3); };
 const CORTE=new THREE.Color('#8a5a3b');
 for(let j=0;j<L;j++)for(let i=0;i<W;i++){ const h=al(i,j)/100, c=pal[D.color[j*W+i]], z=j+Z0, tapa=(a,b)=>Math.max(0,Math.min(1,(al(a,b)/100-h)/2)); // esquinas algo más oscuras junto a lo alto
  const o=(u,v)=>1-.32*Math.max(tapa(i+u,j),tapa(i,j+v),tapa(i+u,j+v));
  cara([[i,h,z],[i,h,z+1],[i+1,h,z+1],[i+1,h,z]],[0,1,0],c,[o(-1,-1),o(-1,1),o(1,1),o(1,-1)]);
  for(const [a,b,n,q] of [[1,0,[1,0,0],[[i+1,z+1],[i+1,z]]],[-1,0,[-1,0,0],[[i,z],[i,z+1]]],[0,1,[0,0,1],[[i,z+1],[i+1,z+1]]],[0,-1,[0,0,-1],[[i+1,z],[i,z]]]]){ const g=Math.max(-2,al(i+a,j+b)/100); if(g>=h) continue;
   const l=a?.8:.68, hondo=h>1&&g>=0?c:CORTE, m=Math.max(g,h-1); cara([[q[0][0],m,q[0][1]],[q[1][0],m,q[1][1]],[q[1][0],h,q[1][1]],[q[0][0],h,q[0][1]]],n,c,l); if(m>g) cara([[q[0][0],g,q[0][1]],[q[1][0],g,q[1][1]],[q[1][0],m,q[1][1]],[q[0][0],m,q[0][1]]],n,hondo,l*.86); } }
 const e=new THREE.Euler(0,0,0,'YXZ'), v=new THREE.Vector3(), CARAS=[[[0,1,0],[[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]],1],[[1,0,0],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],.8],[[-1,0,0],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],.8],[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],.68],[[0,0,-1],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],.68]];
 const bloque=(x,y,z,w,h,d,c,g=0,p=0)=>{ e.set(p,g,0); for(const [n,q,l] of CARAS) cara(q.map(t=>v.set(t[0]*w/2,t[1]*h/2,t[2]*d/2).applyEuler(e).add({x,y,z}).toArray()),v.set(...n).applyEuler(e).toArray(),c,l); };
 for(let i=0;i<D.cajas.length;i+=9){ const q=D.cajas.slice(i,i+9).map(a=>a/100); bloque(...q.slice(0,6),pal[D.cajas[i+6]],q[7],q[8]); }
 // las dos rutas, marcadas con puntos de color
 const via=Q=>{ const a=[0]; for(let i=1;i<Q.length;i++) a.push(a[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1])); return {L:a.at(-1),en(s){ let i=0; while(i<Q.length-2&&a[i+1]<s) i++; const t=(s-a[i])/((a[i+1]-a[i])||1), dx=Q[i+1][0]-Q[i][0], dz=Q[i+1][1]-Q[i][1]; return [Q[i][0]+dx*t,Q[i][1]+dz*t,Math.atan2(dx,dz)]; }}; };
 for(const [k,c] of [['cobre','#ff6a1f'],['litio','#12c7dd']]){ const r=via(D[k]), q=new THREE.Color(c); for(let s=0;s<r.L;s+=1.7){ const [x,z,g]=r.en(s); bloque(x,Math.max(1,al(Math.floor(x),Math.floor(z)-Z0)/100)+.22,z,.62,.3,.95,q,g); } }
 // Gorito en cubos, saludando desde la costa
 const col=c=>new THREE.Color(c), GX=22.4, GZ=39.6; for(const [x,y,z,w,h,d,c] of [[-.8,.35,0,.9,.7,1.5,'#1c3f8f'],[.8,.35,0,.9,.7,1.5,'#1c3f8f'],[0,2.5,0,3.4,3.6,2.4,'#f2f2ee'],[0,3.4,.02,3.5,1.3,2.5,'#d8442a'],[0,1.4,.02,3.5,.9,2.5,'#1f4fa8'],[0,4.75,0,4.3,.5,3.5,'#c9ced2'],[0,5.4,0,3.5,1.1,2.7,'#dfe3e6'],[-.7,3.5,1.3,.8,.8,.2,'#fff'],[.7,3.5,1.3,.8,.8,.2,'#fff'],[-.65,3.45,1.42,.4,.45,.1,'#16181b'],[.65,3.45,1.42,.4,.45,.1,'#16181b'],[-2.1,2.2,0,.7,1.6,.8,'#1c1f24'],[2.2,3.9,0,.7,1.8,.8,'#1c1f24'],[2.3,5,0,.95,.8,.95,'#fff']]) bloque(GX+x*1.25,1+y*1.25,GZ+z*1.25,w*1.25,h*1.25,d*1.25,col(c));
 const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); geo.setIndex(I);

 // ---- la mesa
 const M=new THREE.Group(); M.position.set(X(MESA[0]),PISO,Z(MESA[1])); M.rotation.y=Math.PI; G.add(M); sombra(M,1.62,1.34); // el sur queda hacia quien mira
 const neg=mat(NEGRO,'Region',{roughness:.5,metalness:.3}), cor=mat('#b5734a','Region',{roughness:.8}), LZ=L*E;
 caja(M,0,.33,0,1.2,.66,.95,neg); caja(M,0,.7,0,1.68,.08,LZ+.12,cor); caja(M,0,.03,0,1.3,.06,1.05,cor);
 const mapa=pon(M,geo,mat('#ffffff','Region',{vertexColors:true,roughness:.9,envMapIntensity:luces?1.9:1}),-W/2*E,.74+2*E,-(Z0+L/2)*E); mapa.scale.setScalar(E); mapa.castShadow=!tactil;
 cartel(M,'La región en cubos',.105,AMA,TINTA,'Region',0,.5,.482);
 for(const [t,c,ti,x,z,h] of [['Cobre','#C23A00','#fff',57,2,10],['Litio','#12c7dd','#0b1620',70.5,30,9]]){ const px=(x-W/2)*E, pz=(z-Z0-L/2)*E; caja(M,px,.78+h*E/2,pz,.007,h*E,.007,neg,false); cartel(M,t,.062,c,ti,'Region',px,.79+h*E,pz+.005).rotation.x=-.3; }
 const toca=caja(M,0,.62,0,1.7,1.24,LZ+.14,new THREE.MeshBasicMaterial({name:'Region',visible:false}),false);
 // el tren del mineral recorre la vía cuando hay alguien cerca
 const riel=via(D.riel), tren=[NAR,'#8d8f94','#8d8f94','#8d8f94'].map((c,i)=>{ const v=new THREE.Group(); caja(v,0,.75,0,1.05,.95,1.75,mat(c,'Region'),false); if(i) caja(v,0,1.3,0,.8,.3,1.4,mat('#a7714c','Region'),false); else caja(v,0,1.45,-.35,.95,.6,.8,mat('#ffd9a0','Region'),false); mapa.add(v); return v; }); let s=8;
 const ponTren=()=>tren.forEach((v,i)=>{ const [x,z,g]=riel.en(Math.max(.1,Math.min(riel.L,s-i*2))); v.position.set(x,1.05,z); v.rotation.y=g; }); ponTren();

 // ---- la máquina de juegos: costados con perfil de arcade y piezas en medio
 const A=new THREE.Group(); A.position.set(X(ARC[0]),PISO,Z(ARC[1])); A.rotation.y=Math.PI; G.add(A); sombra(A,.86,.84);
 const per=[[-.38,0],[.3,0],[.3,.82],[.4,.9],[.4,1],[.14,1.08],[-.06,1.6],[.24,1.66],[.24,1.92],[-.38,1.92]], sh=new THREE.Shape(per.map(q=>new THREE.Vector2(...q)));
 const lado=new THREE.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:false}); lado.rotateY(-Math.PI/2); const nar=mat('#ff7426','Maquina',{roughness:.45,envMapIntensity:luces?1.5:.8});
 pon(A,lado,nar,.4,0,0); pon(A,lado,nar,-.365,0,0);
 { const hilo=new THREE.CurvePath(); per.forEach((q,i)=>{ const b=per[(i+1)%per.length]; hilo.add(new THREE.LineCurve3(new THREE.Vector3(0,q[1],q[0]),new THREE.Vector3(0,b[1],b[0]))); }); const t=new THREE.TubeGeometry(hilo,160,.009,5,true), am=mat(AMA,'Maquina'); pon(A,t,am,.383,0,0,false); pon(A,t,am,-.383,0,0,false); }
 const osc=mat('#17202b','Maquina',{roughness:.55}), azu=mat(AZU,'Maquina',{roughness:.5}), inc=(m,a)=>{ m.rotation.x=a; return m; };
 caja(A,0,.45,-.05,.73,.9,.66,osc); caja(A,0,1.3,-.27,.73,1.2,.18,osc); caja(A,0,1.78,-.08,.73,.25,.6,osc); caja(A,0,.49,.284,.73,.62,.012,azu,false);
 inc(caja(A,0,.955,.25,.73,.09,.31,osc),.29);
 const pant=lona(320,256,pinta1); function pinta1(k){ k.imageSmoothingEnabled=false; k.fillStyle='#0d1b3a'; k.fillRect(0,0,320,256); k.fillStyle='#17305f'; for(let y=0;y<256;y+=8) k.fillRect(0,y,320,3); k.textAlign='center'; k.textBaseline='middle';
  k.font='30px '+FU; const [a,m,z]=pinta1.mas?['¿Cuál','es','más?']:['¿Dato','o','mito?']; k.fillStyle=pinta1.mas?'#ffb52e':'#4fe08a'; k.fillText(a,160,38); k.fillStyle='#fff'; k.fillText(m,160,70); k.fillStyle=pinta1.mas?'#3fc6ff':'#ff7a4a'; k.fillText(z,160,102);
  const g=['..XXXXXX..','.XXXXXXXX.','XXXXXXXXXX','.RRRRRRRR.','.RWWRRWWR.','.RWNRRWNR.','.RRRRRRRR.','.BBWWWWBB.','.BBBBBBBB.','..BB..BB..'], q={X:'#dfe3e6',R:'#d8442a',W:'#fff',N:'#16181b',B:'#1f62c4'}; g.forEach((f,j)=>[...f].forEach((c,i)=>{ if(q[c]){ k.fillStyle=q[c]; k.fillRect(125+i*7,126+j*7,7,7); } }));
  if(!pinta1.no){ k.font='20px '+FU; k.fillStyle='#ffd23f'; k.fillText('Toca para jugar',160,226); } }
 inc(caja(A,0,1.335,-.005,.73,.62,.02,osc,false),-.367); const v0=inc(pon(A,new THREE.PlaneGeometry(.62,.496),new THREE.MeshBasicMaterial({name:'Maquina',map:pant,toneMapped:false}),0,1.345,.012,false),-.367);
 { const t=cartel(A,'A jugar',.17,AMA,TINTA,'Maquina',0,1.79,.231); t.scale.x=Math.min(1,.71/t.geometry.parameters.width); caja(A,0,1.79,.222,.73,.25,.012,mat(AMA,'Maquina'),false); }
 { const pal1=new THREE.Group(); pal1.position.set(-.22,1.01,.24); pal1.rotation.x=.29; A.add(pal1); pon(pal1,new THREE.CylinderGeometry(.009,.009,.1,8),mat('#c9ced2','Maquina',{metalness:.8,roughness:.3}),0,.05,0,false); pon(pal1,new THREE.SphereGeometry(.027,16,12),mat('#e0301e','Maquina',{roughness:.3}),0,.11,0,false);
  for(const [x,c] of [[.05,'#ff5a3c'],[.2,'#3cc873']]) inc(pon(A,new THREE.CylinderGeometry(.043,.048,.03,24),mat(c,'Maquina',{roughness:.35}),x,1.012,.24,false),.29); }
 for(const x of [-.12,.12]) caja(A,x,.42,.294,.1,.16,.012,osc,false);
 caja(A,0,.96,0,.84,1.94,.84,new THREE.MeshBasicMaterial({name:'Maquina',visible:false}),false);
 cartel(G,'El rincón de Gorito',.2,TINTA,'#fff','Rincon',X(26.1),2.55,Z(53.86)).rotation.y=Math.PI;
 G.traverse(o=>{ if(o.isMesh&&o.material.name!=='Sombra') solidos.push(o); }); solidos.splice(solidos.indexOf(mapa),1); // al tocar la mesa basta su caja
 listo();
 // vida: el tren avanza y la pantalla parpadea, solo si hay alguien a menos de 6 metros mirando
 let t=0,b=0,n=0; return {grupo:G,tris:I.length/3,enPantalla:()=>pinta1.mas?'mas':'mito',mueve(dt,pos){ if(Math.hypot(pos[0]-27,pos[1]-52.5)>6) return false; t+=dt; b+=dt; if(t<.033) return false; s+=Math.min(t,.1)*3.2; t=0; if(s>riel.L+9) s=0; ponTren(); if(b>.75){ b=0; pinta1.no=!pinta1.no; if(++n%6===0) pinta1.mas=!pinta1.mas; pant.redibuja(); } return true; }};
}
