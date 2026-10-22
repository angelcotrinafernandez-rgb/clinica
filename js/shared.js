/* =================================================================
   CLÍNICA DENTAL PRO v2 — compartido (cliente y panel)
   ================================================================= */

/* ==================== CONFIGURACIÓN INICIAL ==================== */
const DEF={
  nombre:'Clínica Dental',eslogan:'Tu clínica de confianza',
  telefono:'34643371837',telVis:'+34 643 371 837',
  email:'info@clinica.com',dir:'Calle Ejemplo 123, Ciudad',
  razonSocial:'Clínica Dental SL',cif:'B12345678',serie:'A',ivaDef:0,
  h1:'Lun-Vie: 9:00-20:00',h2:'Sáb: 10:00-14:00',pass:'admin123',
  msg:'Hola {nombre} 👋\n\nTe contactamos de {clinica} 🦷\n\n📅 {fecha} a las {hora}\n🦷 {servicio}\n\n¿Te viene bien?'
};
const HORAS_BASE=['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30','16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30'];
const DOCTORES_DEF=[
  {id:'d1',nombre:'Dr. García',especialidad:'Odontología general',color:'#0ea5e9',colegiado:'280012345',email:''},
  {id:'d2',nombre:'Dra. Ruiz',especialidad:'Ortodoncia',color:'#8b5cf6',colegiado:'280067890',email:''}
];
const SERVICIOS_DEF=[
  {id:'s1',nombre:'Primera visita gratuita',duracion:30,precio:0,iva:0,color:'#10b981',activo:true,descripcion:'Revisión inicial'},
  {id:'s2',nombre:'Limpieza dental',duracion:30,precio:60,iva:0,color:'#0ea5e9',activo:true,descripcion:''},
  {id:'s3',nombre:'Implantes dentales',duracion:60,precio:900,iva:0,color:'#f59e0b',activo:true,descripcion:'Por implante'},
  {id:'s4',nombre:'Ortodoncia invisible',duracion:60,precio:2500,iva:0,color:'#8b5cf6',activo:true,descripcion:'Tratamiento completo'},
  {id:'s5',nombre:'Blanqueamiento',duracion:60,precio:250,iva:21,color:'#ec4899',activo:true,descripcion:''},
  {id:'s6',nombre:'Estética dental',duracion:45,precio:180,iva:21,color:'#06b6d4',activo:true,descripcion:''},
  {id:'s7',nombre:'Odontopediatría',duracion:30,precio:50,iva:0,color:'#22c55e',activo:true,descripcion:''},
  {id:'s8',nombre:'Endodoncia',duracion:60,precio:220,iva:0,color:'#ef4444',activo:true,descripcion:''},
  {id:'s9',nombre:'Urgencia',duracion:30,precio:80,iva:0,color:'#dc2626',activo:true,descripcion:''}
];

/* ==================== HELPERS ==================== */
function C(){try{return{...DEF,...JSON.parse(localStorage.getItem('cfg')||'{}')}}catch(e){return{...DEF}}}
function SC(c){localStorage.setItem('cfg',JSON.stringify(c))}
function hoyLocal(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function aFechaLocal(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function formatoFecha(f){if(!f)return '';const p=f.split('-');return p[2]+'/'+p[1]+'/'+p[0]}
function formatoFechaLarga(f){try{return new Date(f+'T00:00:00').toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'})}catch(e){return f}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(m,t=''){const e=document.getElementById('toast');e.textContent=m;e.className='toast show'+(t?' '+t:'');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('show'),3000)}
function cO(id){document.getElementById(id).classList.remove('active')}
function oV(id){document.getElementById(id).classList.add('active')}
function uid(p){return (p||'x')+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function estadoClase(e){return e==='pre-agendada'?'pre':e==='confirmada'?'c':e==='cancelada'?'x':'p'}
function estadoLabel(e){if(e==='pre-agendada')return 'PRE-AGENDADA';return (e||'').toUpperCase()}
function colorEstado(e){return e==='confirmada'?'var(--success)':e==='cancelada'?'var(--danger)':e==='pre-agendada'?'var(--pre)':'var(--warning)'}
/* ==================== FIREBASE HELPERS ==================== */
let fbReady=false;
let fbData={citas:[],pacientes:[],doctores:[],servicios:[],bloqueos:[],facturas:[],config:null};
let fbAvisadoError=false;
function pAActiva(){const p=document.getElementById('pA');return !!(p&&p.classList.contains('active'))}
function fbError(e){console.warn('Firestore:',e);if(!fbAvisadoError){fbAvisadoError=true;if(typeof toast==='function')toast('⚠️ Sin conexión con la nube. Los cambios se guardan solo en este dispositivo.','err')}}

window.addEventListener('fb-ready',()=>{
  fbReady=true;
  console.log('✅ Firebase listo. Activando sincronización en tiempo real...');
  iniciarEscuchasFirestore();
  subirDatosLocalesSiHay();
});

function fs(path,opts){
  return window.FB;
}

async function fbGetAll(col){
  const {db,collection,getDocs}=window.FB;
  const snap=await getDocs(collection(db,col));
  const out=[];
  snap.forEach(d=>out.push({_docId:d.id,...d.data()}));
  return out;
}
async function fbSet(col,id,data){
  const {db,doc,setDoc}=window.FB;
  await setDoc(doc(db,col,id),data,{merge:true});
}
async function fbDel(col,id){
  const {db,doc,deleteDoc}=window.FB;
  await deleteDoc(doc(db,col,id));
}

/* ==================== ESCUCHAS EN TIEMPO REAL ==================== */
function iniciarEscuchasFirestore(){
  if(!window.FB)return;
  const {db,collection,onSnapshot}=window.FB;
  // Citas
  onSnapshot(collection(db,'citas'),snap=>{
    fbData.citas=[];
    snap.forEach(d=>fbData.citas.push({_docId:d.id,...d.data()}));
    if(pAActiva()){
      rT();renderCal();
      if(document.querySelector('.panel.active')?.id==='pDash')renderDash();
    }
    detectarNuevasCitas(fbData.citas);
  },fbError);
  // Pacientes
  onSnapshot(collection(db,'pacientes'),snap=>{
    fbData.pacientes=[];
    snap.forEach(d=>fbData.pacientes.push({_docId:d.id,...d.data()}));
    if(pAActiva()&&document.querySelector('.panel.active')?.id==='pPac')rPac();
  });
  // Doctores
  onSnapshot(collection(db,'doctores'),snap=>{
    fbData.doctores=[];
    snap.forEach(d=>fbData.doctores.push({_docId:d.id,...d.data()}));
    if(!fbData.doctores.length)seedColeccion('doctores',DOCTORES_DEF);
    if(pAActiva()){rDoc();poblarSelects()}
  },fbError);
  // Servicios
  onSnapshot(collection(db,'servicios'),snap=>{
    fbData.servicios=[];
    snap.forEach(d=>fbData.servicios.push({_docId:d.id,...d.data()}));
    if(!fbData.servicios.length)seedColeccion('servicios',SERVICIOS_DEF);
    if(pAActiva()){rServ();poblarSelects()}
  },fbError);
  // Bloqueos
  onSnapshot(collection(db,'bloqueos'),snap=>{
    fbData.bloqueos=[];
    snap.forEach(d=>fbData.bloqueos.push({_docId:d.id,...d.data()}));
    if(pAActiva())rBloq();
  },fbError);
  // Config
  onSnapshot(collection(db,'config'),snap=>{
    snap.forEach(d=>{if(d.id==='global')fbData.config=d.data()});
    AC();poblarSelects();
  },fbError);
  // Facturas (contabilidad)
  onSnapshot(collection(db,'facturas'),snap=>{
    fbData.facturas=[];
    snap.forEach(d=>fbData.facturas.push({_docId:d.id,...d.data()}));
    if(pAActiva()&&document.querySelector('.panel.active')&&document.querySelector('.panel.active').id==='pConta'&&typeof rConta==='function')rConta();
  },fbError);
}

async function seedColeccion(col,arr){
  for(const item of arr){await fbSet(col,item.id,item)}
}

/* Auto-migración: si hay datos en localStorage y Firestore está vacío, subirlos */
async function subirDatosLocalesSiHay(){
  try{
    const localCitas=JSON.parse(localStorage.getItem('cit')||'[]');
    const localPacs=JSON.parse(localStorage.getItem('clientes')||'[]');
    const localDocs=JSON.parse(localStorage.getItem('doctores')||'[]');
    const localServ=JSON.parse(localStorage.getItem('servicios')||'[]');
    const localBloq=JSON.parse(localStorage.getItem('bloqueos')||'[]');
    const localCfg=localStorage.getItem('cfg');
    if(localCitas.length&&!fbData.citas.length){
      console.log('📤 Migrando citas locales a Firebase...');
      for(const c of localCitas){await fbSet('citas',c.id||uid('c'),c)}
    }
    if(localPacs.length&&!fbData.pacientes.length){
      for(const p of localPacs){await fbSet('pacientes',p.id||uid('p'),p)}
    }
    if(localDocs.length&&!fbData.doctores.length){
      for(const d of localDocs){await fbSet('doctores',d.id||uid('d'),d)}
    }
    if(localServ.length&&!fbData.servicios.length){
      for(const s of localServ){await fbSet('servicios',s.id||uid('s'),s)}
    }
    if(localBloq.length&&!fbData.bloqueos.length){
      for(const b of localBloq){await fbSet('bloqueos',b.id||uid('b'),b)}
    }
    if(localCfg&&!fbData.config){
      await fbSet('config','global',JSON.parse(localCfg));
    }
  }catch(e){console.warn('Auto-migración falló:',e)}
}

/* ==================== DETECCIÓN DE NUEVAS CITAS ==================== */
let conocidas=new Set();
function detectarNuevasCitas(citas){
  if(!conocidas.size){
    citas.forEach(c=>conocidas.add(c._docId||c.id));
    return;
  }
  citas.forEach(c=>{
    const id=c._docId||c.id;
    if(!conocidas.has(id)&&c.estado==='pre-agendada'){
      conocidas.add(id);
      bigQueue.push(c);
      if(!bigCitaActual)procesarColaBig();
    } else {
      conocidas.add(id);
    }
  });
}
function lParse(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}}
function R(){return fbData.citas.length?fbData.citas:lParse('cit')}
function RCLI(){return fbData.pacientes.length?fbData.pacientes:lParse('clientes')}
function RDOC(){if(fbData.doctores.length)return fbData.doctores;const l=lParse('doctores');return l.length?l:DOCTORES_DEF}
function RSERV(){if(fbData.servicios.length)return fbData.servicios;const l=lParse('servicios');return l.length?l:SERVICIOS_DEF}
function RBLOQ(){return fbData.bloqueos.length?fbData.bloqueos:lParse('bloqueos')}
function RFAC(){return fbData.facturas&&fbData.facturas.length?fbData.facturas:lParse('facturas')}
function SRFAC(a){localStorage.setItem('facturas',JSON.stringify(a))}
function SR(a){localStorage.setItem('cit',JSON.stringify(a))}
function SRCLI(a){localStorage.setItem('clientes',JSON.stringify(a))}
function SRDOC(a){localStorage.setItem('doctores',JSON.stringify(a))}
function SRSERV(a){localStorage.setItem('servicios',JSON.stringify(a))}
function SRBLOQ(a){localStorage.setItem('bloqueos',JSON.stringify(a))}

async function guardarCita(c){
  if(fbReady){
    const id=c.id||uid('c');
    c._docId=id;
    try{await fbSet('citas',id,c);return id}
    catch(e){fbError(e);const r=R();r.push(c);SR(r);return c.id}
  } else {
    const r=R();r.push(c);SR(r);return c.id;
  }
}
async function actualizarCita(id,cambios){
  if(fbReady){
    try{
      const {db,doc,updateDoc}=window.FB;
      await updateDoc(doc(db,'citas',id),cambios);
      return;
    }catch(e){fbError(e)}
  }
  const r=R();const i=r.findIndex(x=>x.id===id||x._docId===id);
  if(i>=0){r[i]={...r[i],...cambios};SR(r)}
}
async function borrarCita(id){
  if(fbReady){try{await fbDel('citas',id);return}catch(e){fbError(e)}}
  SR(R().filter(x=>x.id!==id&&x._docId!==id))
}

/* ==================== GESTIÓN PACIENTES ==================== */
async function upsertPaciente(datos){
  const lista=RCLI();
  const tel=(datos.telefono||'').replace(/\s/g,'');
  let p=lista.find(x=>(x.telefono||'').replace(/\s/g,'')===tel);
  if(p){
    Object.keys(datos).forEach(k=>{if(datos[k]&&!p[k])p[k]=datos[k]});
    p.ultimaVisita=hoyLocal();
    p.visitas=(p.visitas||0)+1;
    if(fbReady&&p._docId){try{await fbSet('pacientes',p._docId,p)}catch(e){fbError(e);SRCLI(lista)}}
    else SRCLI(lista);
  } else {
    p={id:uid('p'),nombre:datos.nombre||'',telefono:datos.telefono||'',email:datos.email||'',nif:datos.nif||'',direccion:datos.direccion||'',fechaNac:datos.fechaNac||'',genero:datos.genero||'',alergias:datos.alergias||'',notas:datos.notas||'',visitas:1,creado:hoyLocal(),ultimaVisita:hoyLocal()};
    if(fbReady){p._docId=p.id;try{await fbSet('pacientes',p.id,p)}catch(e){fbError(e);lista.push(p);SRCLI(lista)}}
    else{lista.push(p);SRCLI(lista)}
  }
  return p;
}

/* ==================== DISPONIBILIDAD ==================== */
function horasOcupadas(fecha,exceptoId,doctorId){
  if(!fecha)return[];
  return R().filter(x=>{
    if(x.fecha!==fecha||x.estado==='cancelada')return false;
    if(exceptoId&&(x.id===exceptoId||x._docId===exceptoId))return false;
    if(doctorId&&x.doctorId&&x.doctorId!==doctorId)return false;
    return true;
  }).map(x=>x.hora).filter(Boolean);
}
function hayConflicto(fecha,hora,exceptoId,doctorId){
  if(!fecha||!hora)return false;
  return horasOcupadas(fecha,exceptoId,doctorId).includes(hora);
}
function horasLibres(fecha,doctorId){
  const ocup=horasOcupadas(fecha,null,doctorId);
  return HORAS_BASE.filter(h=>!ocup.includes(h));
}
function estaBloqueado(fecha,doctorId){
  const bloq=RBLOQ();
  return bloq.some(b=>{
    if(doctorId&&b.doctorId&&b.doctorId!==doctorId)return false;
    return fecha>=b.fechaInicio&&fecha<=b.fechaFin;
  });
}
function diaCompleto(fecha,doctorId){
  if(estaBloqueado(fecha,doctorId))return true;
  return horasLibres(fecha,doctorId).length===0;
}

/* ==================== TELÉFONO WHATSAPP ==================== */
function telWa(t){
  let d=String(t||'').replace(/\D/g,'');
  if(d.startsWith('00'))d=d.slice(2);
  if(d.length===9&&/^[67]/.test(d))d='34'+d;
  return d;
}

/* ==================== APLICAR CONFIG ==================== */
function AC(){
  const c=fbData.config?{...DEF,...fbData.config}:C();
  document.querySelectorAll('.dN').forEach(e=>e.textContent=c.nombre);
  document.querySelectorAll('.dTV').forEach(e=>e.textContent='📞 '+c.telVis);
  document.querySelectorAll('.dT').forEach(e=>{e.textContent=c.telVis;e.href='tel:+'+c.telefono});
  document.querySelectorAll('.dD,.dDT').forEach(e=>e.textContent=(e.classList.contains('dD')?'📍 ':'')+c.dir);
  document.querySelectorAll('.dH1').forEach(e=>e.textContent=c.h1);
  document.querySelectorAll('.dH2').forEach(e=>e.textContent=c.h2);
  const w=document.getElementById('hWA');
  if(w)w.href='https://wa.me/'+c.telefono+'?text=Hola,%20quiero%20informaci%C3%B3n';
  document.title=c.nombre+' · Citas online';
  const p=c.nombre.split(' ');
  document.querySelectorAll('.n1').forEach(e=>e.textContent=p[0]||c.nombre);
  document.querySelectorAll('.n2').forEach(e=>e.textContent=p.slice(1).join(' ')||'');
}

/* ==================== POBLAR SELECTS ==================== */
function poblarSelects(){
  const servs=RSERV().filter(s=>s.activo!==false);
  const docs=RDOC();
  const optServs=servs.map(s=>'<option value="'+esc(s.nombre)+'">'+esc(s.nombre)+' ('+s.duracion+'min · '+s.precio+'€)</option>').join('');
  ['bServicio','qServicio','ciServ'].forEach(id=>{
    const el=document.getElementById(id);if(!el)return;
    const first=el.querySelector('option[value=""]');
    el.innerHTML=(first?first.outerHTML:'<option value="">Selecciona...</option>')+optServs;
  });
  ['bDoctor','qDoctor','ciDoc'].forEach(id=>{
    const el=document.getElementById(id);if(!el)return;
    el.innerHTML='<option value="">'+(id==='ciDoc'?'Sin asignar':'Sin preferencia')+'</option>'+docs.map(d=>'<option value="'+esc(d.id||d._docId)+'">'+esc(d.nombre)+'</option>').join('');
  });
  const el=document.getElementById('bloqDoc');
  if(el)el.innerHTML='<option value="">Todos</option>'+docs.map(d=>'<option value="'+esc(d.id||d._docId)+'">'+esc(d.nombre)+'</option>').join('');
  const fv=document.getElementById('fV');
  if(fv){
    const cur=fv.value;
    fv.innerHTML='<option value="">Servicios</option>'+servs.map(s=>'<option>'+esc(s.nombre)+'</option>').join('');
    if(cur)fv.value=cur;
  }
  const fd=document.getElementById('fDoc');
  if(fd){
    const cur=fd.value;
    fd.innerHTML='<option value="">Doctores</option>'+docs.map(d=>'<option value="'+esc(d.id||d._docId)+'">'+esc(d.nombre)+'</option>').join('');
    if(cur)fd.value=cur;
  }
  ['bHora','ciHora'].forEach(id=>{
    const el=document.getElementById(id);if(!el||el.dataset.pop)return;
    const first=el.querySelector('option[value=""]');
    el.innerHTML=(first?first.outerHTML:'<option value="">Hora...</option>')+HORAS_BASE.map(h=>'<option>'+h+'</option>').join('');
    el.dataset.pop='1';
  });
}

/* ==================== ROUTING ==================== */