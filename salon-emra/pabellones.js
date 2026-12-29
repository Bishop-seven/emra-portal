// Pabellones OE3, OE4, OE5 y parada exterior OE2. Textos: resumen propio de las fichas de la EMRA (mineria/emra-tablero-fichas.js, corte 22-nov-2026)
// y de las iniciativas de mediano plazo. Solo iniciativas con «Sello EMRA», «Alianza estratégica» o ya publicadas; sin nombres de empresas privadas.
// Fuera a propósito: las marcadas «Por revisar en comité», las metas corporativas y las de la 3.ª sesión 2026, aún sin aprobar.
// Cada fila: [nombre, detalle, fecha de la ficha].
import * as THREE from 'three';
export const PAB=[
 {oe:2,n:'Minería sustentable',lugar:'Objetivo 2 · Minería sustentable',txt:'Camino a Huanchaca, tres formas de cuidar la región: el agua, los residuos y el patrimonio. Elige por dónde partir.',c:[35.5,34.3],aire:true,color:'#70AD57',temas:[
  {k:'agua',n:'Agua de mar',sub:'Usar menos agua continental en la minería',maq:'El agua de mar entra a una planta que le saca la sal y sube por una cañería hasta las faenas del desierto.',g:[
   ['En construcción',[['Nueva planta de tratamiento de aguas para reúso, Antofagasta','Su primera piedra se puso en noviembre de 2025. También aporta al objetivo 1.','noviembre 2025']]],
   ['Informada por la empresa',[['Planta desalinizadora en Tocopilla','Se ubicará en Caleta Viuda, al sur de la ciudad. Su primera fase es de 630 litros por segundo.','mayo 2025']]]]},
  {k:'limpia',n:'Industria limpia',sub:'Reciclaje, energía limpia y una nueva fundición',maq:'Un patio que recicla neumáticos y metales, y una locomotora que funciona con hidrógeno verde.',g:[
   ['En marcha',[['Locomotora a hidrógeno verde','Se inauguró en noviembre de 2024.','septiembre 2025']]],
   ['Al 2035',[['Centro de Revalorización Industrial, Tocopilla','Iniciativa de mediano plazo.'],['Nueva Fundición Región Antofagasta','Iniciativa regional de mediano plazo.']]]]},
  {k:'patrimonio',n:'Patrimonio y naturaleza',sub:'Geoglifos y fauna',maq:'Un cerro con geoglifos, un mirador y una laguna con flamencos.',g:[
   ['En marcha',[['Centro de la Biodiversidad, Calama','Se inauguró en octubre de 2024 con el regreso de 10 ranitas del Loa.','abril 2025'],['Campamento Chuquicamata','Se recuperaron fachadas de su Zona Típica y se puso en valor el Teatro Variedades.','abril 2025']]],
   ['En diseño',[['Parque de Geoglifos Chug-Chug','Mejora de miradores y turismo comunitario junto a dos comunidades.','abril 2025']]]]}]},
 {oe:3,n:'Empresas regionales',lugar:'Pabellón OE3 · Empresas regionales',txt:'Dónde instalarse, cómo moverse y con quién hacer negocios. Elige por dónde partir.',c:[11,60],color:'#FF5812',temas:[
  {k:'zonas',n:'Zonas industriales',sub:'Terrenos con servicios para que las empresas se instalen',maq:'Naves, calles y servicios compartidos para empresas de distintos tamaños.',g:[
   ['Con una etapa terminada',[['Zona logística La Negra, Antofagasta','Su primera etapa de urbanización se inauguró en agosto de 2025. Las siguientes obras están en licitación.','mayo 2026']]],
   ['Por licitar',[['Macrourbanización del sector La Negra','El estudio de prefactibilidad fue aprobado por el Consejo Regional.','mayo 2026']]],
   ['Al 2035',[['Red de Zonas Industriales de Primer Nivel','Iniciativa regional de mediano plazo.']]]]},
  {k:'corredor',n:'Corredor Bioceánico',sub:'Servicios para los camiones que cruzan la cordillera',maq:'Un área de servicio junto a la ruta: descanso, combustible y comida para quienes manejan.',g:[
   ['En evaluación',[['Zona de descanso de Mejillones','Ya tiene terreno. Se responden observaciones al proyecto.','mayo 2026']]],
   ['En preparación',[['Zona de descanso de San Pedro de Atacama','Falta la solicitud del terreno.','mayo 2026'],['Zonas de descanso de Calama y Ollagüe','Sin avances por ahora.','mayo 2026']]],
   ['Al 2035',[['Áreas de servicio Corredor Bioceánico Capricornio','Iniciativa regional de mediano plazo.']]]]},
  {k:'empresas',n:'Empresas y proveedores',sub:'Apoyo, negocios y vitrina para las empresas de la región',maq:'Una feria donde empresas de la región muestran lo que hacen y se reúnen con compradores.',g:[
   ['En ejecución',[['Programa Emprende, Crece y Gremios/Cooperativas','Cuenta con $2.000 millones del Gobierno Regional.','mayo 2026'],['Mes de la Minería','Su rueda de negocios de 2024 sumó más de 1.000 reuniones.','julio 2025'],['Exponor','Feria minera internacional en Antofagasta, con la meta de reunir más de 1.200 empresas.','julio 2025']]],
   ['En preparación',[['Fortalecer la participación de las empresas regionales','Alianza estratégica de corto plazo.','mayo 2026']]]]}]},
 {oe:4,n:'Institucionalidad',lugar:'Pabellón OE4 · Institucionalidad',txt:'Decidir en conjunto, apoyar a la pequeña minería y planificar la infraestructura. Elige por dónde partir.',c:[53,36],color:'#0090D4',temas:[
  {k:'acuerdos',n:'Acuerdos y seguimiento',sub:'Decidir en conjunto y hacer seguimiento a los plazos',maq:'Personas de distintos sectores conversan y deciden juntas, con los avances a la vista.',g:[
   ['En marcha',[['Seguimiento de plazos legales de iniciativas mineras','Avance de 39,85% en un total de 133 trámites.','octubre 2025'],['Consejos Gremiales','Reuniones sobre pymes, sustentabilidad y género, entre otros temas.','julio 2025'],['Plan de reforzamiento de servicios críticos','Alianza público-privada de corto plazo.','mayo 2026']]]]},
  {k:'pequena',n:'Pequeña minería',sub:'Plantas de chancado para Taltal y Tocopilla',maq:'La pequeña minería lleva su mineral a una planta que lo tritura en dos etapas.',g:[
   ['En marcha',[['Chancadores de Taltal','El de mandíbula está operativo. El de cono tenía previsto partir en julio de 2026.','junio 2026'],['Chancadores de Tocopilla','El de mandíbula está operativo. Se licita la instalación del de cono.','junio 2026']]]]},
  {k:'puerto',n:'Puerto de Tocopilla',sub:'Un estudio para mejorar la red portuaria',maq:'Un puerto con grúas, contenedores y un molo que protege del oleaje.',g:[
   ['En licitación',[['Estudio de prefactibilidad del puerto de Tocopilla','Se recibieron 8 ofertas. Es parte del Corredor Bioceánico.','mayo 2026']]]]}]},
 {oe:5,n:'Conocimiento',lugar:'Pabellón OE5 · Conocimiento',txt:'Aprender, investigar e innovar en la región. Elige por dónde partir.',c:[53,60],color:'#00BCB6',temas:[
  {k:'formacion',n:'Formación y talento',sub:'Programación, robótica y oficios de la minería',maq:'Un taller con brazos robóticos, computadores y un simulador de camión.',g:[
   ['En ejecución',[['Programa Código Futuro','Habilidades digitales para estudiantes de liceos técnicos. En 2026 suma a Tocopilla.','abril 2026'],['Programa Infancia Digital','Programación y robótica para 624 estudiantes de educación básica.','abril 2026'],['Formación de Capital Humano Avanzado','21 iniciativas aprobadas en 2024 y 2025, con 163 becas.','junio 2026']]],
   ['En preparación',[['Ruta Formativa Laboral Regional','En reuniones técnicas para armar la ruta.','junio 2026']]]]},
  {k:'litio',n:'Litio e investigación',sub:'Institutos para estudiar los salares y las tecnologías limpias',maq:'Un laboratorio con pozas de prueba y una batería abierta, para ver sus celdas.',g:[
   ['En marcha',[['Instituto Nacional de Litio y Salares','Ya funciona y ejecuta un convenio con CORFO.','agosto 2025']]],
   ['En instalación',[['Instituto de Tecnologías Limpias, Antofagasta','Firmó su contrato con CORFO y habilitaba sus oficinas.','julio 2025']]]]},
  {k:'distrito',n:'Distrito tecnológico',sub:'Un lugar para que ciencia y empresas trabajen juntas',maq:'Laboratorios, una cúpula de ensayo, techo solar y un dron.',g:[
   ['Al 2035',[['Distrito Tecnológico Regional','Iniciativa regional de mediano plazo.']]]]}]}];
// ---- ubicación en el plano (x a la derecha, y hacia abajo, en metros): cada tema mira al centro de su espacio
export const BASE=24; // número de la primera parada nueva; cada espacio ocupa 4: entrada y tres temas
for(const p of PAB){ const [cx,cy]=p.c, s=cx<32?1:-1, q=Math.sin(.84), w=Math.cos(.84), D=p.aire?[[w,-q],[1,0],[w,q]]:[[0,-1],[-s,0],[0,1]];
 p.temas.forEach((t,i)=>{ const [dx,dy]=D[i], en=(r,l=0)=>[cx+dx*r+dy*l,cy+dy*r-dx*l]; t.p=p; t.giro=Math.atan2(-dx,-dy); t.muro=en(p.aire?6.2:5.67); t.mesa=en(p.aire?4:3.5); const r=p.aire?1.1:i===1?.5:.7;
  t.pie=en(r); t.mira=en(5.6); t.corre=en(5.6,1.25); t.lejos=en(p.aire?-1:-1.3); });
 const n=cy<48?1:-1; p.pie=p.aire?[32.3,36.4]:[cx+3.4*s,cy+1.4*n]; p.ve=p.aire?[40.5,33.6]:[cx-2.5*s,cy-.4*n]; p.lejos=p.aire?[31.4,37.2]:[cx+4.6*s,cy+1.9*n]; }
export const LUGARES=PAB.flatMap(p=>[[p.n,...p.pie,...p.ve,1.5],...p.temas.map(t=>[t.n,...t.pie,...t.mira,.75])]);
export const LEJOS2=Object.fromEntries(PAB.flatMap((p,i)=>[[BASE+4*i,p.lejos],...p.temas.map((t,j)=>[BASE+4*i+1+j,t.lejos])]));
export const tema=i=>i>=BASE&&(i-BASE)%4?PAB[(i-BASE)/4|0]?.temas[(i-BASE)%4-1]:null; // el tema de una parada, si lo es
export const paradaDe=k=>{ for(const [i,p] of PAB.entries()){ const j=p.temas.findIndex(t=>t.k===k); if(j>=0) return BASE+4*i+1+j; } return -1; };
// obstáculos para caminar: cuadros chicos a lo largo de cada mesa (y de los paneles al aire libre)
export const TOPES=PAB.flatMap(p=>p.temas.flatMap(t=>{ const c=Math.cos(t.giro), s=Math.sin(t.giro), L=[], pon=([x,y],u,v)=>L.push([x+u*c+v*s-.15,y-u*s+v*c-.15,.3,.3]);
 for(let u=-1.1;u<=1.11;u+=.275) for(const v of [-.55,-.18,.18,.55]) pon(t.mesa,u,v); if(p.aire) for(let u=-2.55;u<=2.56;u+=.3) pon(t.muro,u,0); return L; }));
// ---- armado
export async function arma(p,{gl,esc,X,Z,PISO,solidos,carga,luces,listo}){
 const AL=1.95, AN=5.2, mad=new THREE.MeshStandardMaterial({name:'Mueble pab',color:'#bba58f',roughness:.75,map:carga.load('tx/madera-d.webp',t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;listo();})}), osc=new THREE.MeshStandardMaterial({name:'Marco pab',color:'#22303b',roughness:.7});
 const cm=document.createElement('canvas'); cm.width=280; cm.height=192; { const q=cm.getContext('2d'); q.shadowColor='rgba(22,26,32,.62)'; q.shadowBlur=36; q.shadowOffsetX=600; q.fillRect(44-600,44,192,104); } const mancha=new THREE.CanvasTexture(cm); // sombra suave bajo cada mueble
 const env=(m,k)=>{ if(luces){ if(!p.aire) m.envMap=luces.pabellon; m.envMapIntensity=p.aire?.8:k; } else m.envMapIntensity=.45; }; env(mad,1); env(osc,.6);
 await Promise.all(p.temas.map(async t=>{ const G=new THREE.Group(), H=new THREE.Group(); esc.add(G,H);
  const c=document.createElement('canvas'); c.width=1600; c.height=600; const k=c.getContext('2d'), F=(q,w)=>{k.font=w+' '+q+'px system-ui,sans-serif';}, parte=(s,q,w,an)=>{ F(q,w); const L=[]; let l=''; for(const x of s.split(' ')){ if(l&&k.measureText(l+' '+x).width>an){L.push(l);l=x;} else l=l?l+' '+x:x; } L.push(l); return L; };
  k.fillStyle=p.color; k.fillRect(0,0,1600,600); k.fillStyle='#16222c'; let q=100, T=parte(t.n,q,700,505); while(T.length>2||T.some(l=>k.measureText(l).width>505)) T=parte(t.n,q-=4,700,505);
  let y=70+q; F(q,700); for(const l of T){ k.fillText(l,48,y); y+=q*1.08; } y+=20; for(const l of parte(t.sub,44,500,500)){ k.fillText(l,48,y); y+=56; }
  const tx=new THREE.CanvasTexture(c); tx.colorSpace=THREE.SRGBColorSpace; tx.anisotropy=8; const im=new Image(); im.onload=()=>{ k.drawImage(im,600,0,1000,600); tx.needsUpdate=true; listo(); }; im.src='pab/'+t.k+'.jpg';
  const muro=new THREE.Mesh(new THREE.PlaneGeometry(AN,AL),new THREE.MeshBasicMaterial({map:tx,toneMapped:false,name:'Pab '+t.k})), marco=new THREE.Mesh(new THREE.BoxGeometry(AN+.08,AL+.08,.05),osc); muro.position.z=.03; G.add(marco,muro); G.position.set(X(t.muro[0]),2.2,Z(t.muro[1])); G.rotation.y=t.giro; solidos.push(muro);
  if(p.aire){ G.position.y=PISO+1.75; const ox=new THREE.MeshStandardMaterial({name:'Marco pab',color:'#8a4526',roughness:.85}); env(ox,.6); marco.castShadow=true; solidos.push(marco);
   for(const u of [-1.9,1.9]){ const b=new THREE.Mesh(new THREE.BoxGeometry(.16,2.95,.14),ox); b.position.set(u,-1.75+1.475,-.1); b.castShadow=b.receiveShadow=true; G.add(b); }
   const a=new THREE.Mesh(new THREE.BoxGeometry(AN+.5,.09,.8),ox); a.position.set(0,1.22,.12); a.castShadow=a.receiveShadow=true; G.add(a); }
  // mueble con zócalo retirado
  const caja=(w,h,d,y,m)=>{ const g=new THREE.BoxGeometry(w,h,d), u=g.attributes.uv, n=g.attributes.normal; for(let i=0;i<u.count;i++) if(Math.abs(n.getY(i))<.5) u.setXY(i,u.getY(i)*.45,u.getX(i)*(Math.abs(n.getX(i))>.5?.7:1.3)); const o=new THREE.Mesh(g,m); o.position.y=y; o.castShadow=o.receiveShadow=true; H.add(o); solidos.push(o); return o; };
  caja(2.5,.74,1.4,.53,mad); caja(2.38,.16,1.28,.08,osc); const lomo=caja(2.52,.03,1.42,.886,osc); lomo.receiveShadow=true;
  if(p.aire||!luces){ const o=new THREE.Mesh(new THREE.PlaneGeometry(3.5,2.4),new THREE.MeshBasicMaterial({map:mancha,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})); o.rotation.x=-Math.PI/2; o.position.y=.012; H.add(o); }
  H.position.set(X(t.mesa[0]),PISO,Z(t.mesa[1])); H.rotation.y=t.giro;
  const g=await new Promise((ok,no)=>gl.load('pab/'+t.k+'.glb',ok,undefined,no)), ao=carga.load('pab/'+t.k+'-ao.webp',listo); ao.flipY=false;
  g.scene.traverse(o=>{ if(!o.isMesh) return; const m=o.material; m.name='Pab '+t.k; m.aoMap=ao; env(m,1.15); o.castShadow=o.receiveShadow=true; solidos.push(o); }); g.scene.position.y=.951; H.add(g.scene); }));
}
