/* =================================================================
   CLÍNICA DENTAL PRO v2 — app del paciente (instalable)
   ================================================================= */

/* ==================== ROUTING CLIENTE ==================== */
const VISTAS=['landing','qr'];
function go(v,btn){
  const ids={landing:'vL',qr:'vQ'};
  if(!ids[v])v='landing';
  document.querySelectorAll('.nav button').forEach(x=>x.classList.remove('active'));
  const b=btn||document.querySelector('.nav button[data-v="'+v+'"]');
  if(b)b.classList.add('active');
  document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));
  document.getElementById(ids[v]).classList.add('active');
  document.body.classList.toggle('kiosco',v==='qr');
  if(location.hash!=='#'+v)history.replaceState(null,'','#'+v);
  window.scrollTo(0,0);
  if(v==='qr'){
    const qF=document.getElementById('qFecha');if(qF)qF.min=hoyLocal();
    setTimeout(sugerirPrimerHueco,150);
  }
}
window.addEventListener('hashchange',()=>{
  const v=location.hash.replace('#','')||'landing';
  if(VISTAS.includes(v))go(v);
});

/* ==================== INSTALAR LA APP ==================== */
let deferredInstall=null;
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();deferredInstall=e;
  if(localStorage.getItem('clinica_no_instalar'))return;
  const bar=document.createElement('div');
  bar.id='install-bar';
  bar.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:200;background:#0f172a;color:#fff;padding:12px 14px;border-radius:14px;display:flex;gap:10px;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,.35);font-size:.9rem';
  bar.innerHTML='<span style="flex:1">📲 Instala la app para pedir cita más rápido</span>'
    +'<button id="btn-instalar" style="background:var(--primary);color:#fff;border:none;border-radius:10px;padding:9px 14px;font-weight:700;cursor:pointer">Instalar</button>'
    +'<button id="btn-no-instalar" style="background:none;border:none;color:#94a3b8;font-size:1.1rem;cursor:pointer" aria-label="Cerrar">✕</button>';
  document.body.appendChild(bar);
  document.getElementById('btn-no-instalar').onclick=()=>{localStorage.setItem('clinica_no_instalar','1');bar.remove()};
  document.getElementById('btn-instalar').onclick=async()=>{bar.remove();if(deferredInstall){deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null}};
});

document.getElementById('bF').addEventListener('submit',async e=>{
  e.preventDefault();
  const c=C();
  const d=Object.fromEntries(new FormData(e.target));
  const docSel=d.doctorId?RDOC().find(x=>(x.id||x._docId)===d.doctorId):null;
  if(hayConflicto(d.fecha,d.hora,null,d.doctorId||null)){
    if(!confirm('⚠️ Ya hay otra cita a esa hora'+(docSel?' con '+docSel.nombre:'')+'. ¿Enviar igualmente?'))return;
  }
  const n={id:uid('c'),...d,estado:'pre-agendada',origen:'landing',creada:new Date().toISOString()};
  await guardarCita(n);
  await upsertPaciente({nombre:d.nombre,telefono:d.telefono,email:d.email});
  const m=`¡Hola! Quiero reservar en *${c.nombre}*:\n\n👤 ${d.nombre}\n📞 ${d.telefono}\n${d.email?'📧 '+d.email+'\n':''}🦷 ${d.servicio}\n${docSel?'👨‍⚕️ '+docSel.nombre+'\n':''}📅 ${formatoFecha(d.fecha)} a las ${d.hora}\n${d.primeraVisita==='Sí'?'🆕 Primera visita\n':''}${d.comentarios?'💬 '+d.comentarios+'\n':''}\n*Ya está pre-agendada. Confírmame por favor.*`;
  window.open('https://wa.me/'+telWa(c.telefono)+'?text='+encodeURIComponent(m),'_blank','noopener');
  toast(fbReady?'✅ Cita guardada · Abriendo WhatsApp':'✅ Cita registrada · Abriendo WhatsApp');
  e.target.reset();
});

function actualizarHorasQR(){
  const fecha=document.getElementById('qFecha').value;
  const docId=document.getElementById('qDoctor').value||null;
  const sel=document.getElementById('qHora');
  sel.innerHTML='';
  if(!fecha){sel.innerHTML='<option value="">Primero elige una fecha</option>';sel.disabled=true;checkSlotQR();return}
  if(estaBloqueado(fecha,docId)){
    sel.innerHTML='<option value="">Día no disponible</option>';sel.disabled=true;
    document.getElementById('qAvail').innerHTML='<span style="color:var(--danger);font-weight:700">🚫 Ese día la clínica está cerrada. Elige otra fecha.</span>';
    return;
  }
  sel.disabled=false;
  const ocup=horasOcupadas(fecha,null,docId);
  const libres=HORAS_BASE.filter(h=>!ocup.includes(h));
  if(!libres.length){
    sel.innerHTML='<option value="">Sin huecos disponibles</option>';sel.disabled=true;
    document.getElementById('qAvail').innerHTML='<span style="color:var(--danger);font-weight:700">😔 Ese día está completo. Prueba otra fecha.</span>';
    return;
  }
  sel.innerHTML='<option value="">Selecciona hora...</option>';
  HORAS_BASE.forEach(h=>{
    const opt=document.createElement('option');
    opt.value=h;
    if(ocup.includes(h)){opt.disabled=true;opt.textContent=h+' — ocupado';}
    else opt.textContent=h;
    sel.appendChild(opt);
  });
  checkSlotQR();
}
function checkSlotQR(){
  const f=document.getElementById('qFecha').value;
  const h=document.getElementById('qHora').value;
  const docId=document.getElementById('qDoctor').value||null;
  const info=document.getElementById('qAvail');
  if(!f||!h){info.innerHTML='';return}
  if(hayConflicto(f,h,null,docId))info.innerHTML='<span style="color:var(--danger);font-weight:700">❌ Ese hueco se ha ocupado. Elige otro.</span>';
  else info.innerHTML='<span style="color:var(--success);font-weight:700">✅ Hueco disponible para reservar</span>';
}
function sugerirPrimerHueco(){
  const fI=document.getElementById('qFecha');
  if(!fI||fI.value)return;
  const docId=document.getElementById('qDoctor')?document.getElementById('qDoctor').value||null:null;
  const hoy=new Date();
  for(let i=0;i<60;i++){
    const f=new Date(hoy);f.setDate(f.getDate()+i);
    const fs=aFechaLocal(f);
    if(!diaCompleto(fs,docId)){
      fI.value=fs;fI.min=hoyLocal();
      actualizarHorasQR();
      const libres=horasLibres(fs,docId);
      if(libres.length){setTimeout(()=>{document.getElementById('qHora').value=libres[0];checkSlotQR();},60)}
      return;
    }
  }
}
async function sReservar(){
  const f=document.getElementById('qF');
  const d=Object.fromEntries(new FormData(f));
  if(!d.nombre||!d.telefono||!d.servicio||!d.fecha||!d.hora){alert('Rellena todos los campos obligatorios');return}
  const docSel=d.doctorId?RDOC().find(x=>(x.id||x._docId)===d.doctorId):null;
  if(hayConflicto(d.fecha,d.hora,null,d.doctorId||null)){
    mostrarResultadoQR('warn','Te llamaremos 📞','Ese hueco acaba de ocuparse. Te llamamos para buscarte otro.',{nombre:d.nombre,servicio:d.servicio,fecha:d.fecha,hora:'—',doc:docSel},d);
    return;
  }
  const n={id:uid('c'),nombre:d.nombre.trim(),telefono:d.telefono.trim(),email:'',servicio:d.servicio,fecha:d.fecha,hora:d.hora,doctorId:d.doctorId||'',comentarios:(d.comentarios||'').trim(),primeraVisita:'Sí',estado:'pre-agendada',origen:'qr',creada:new Date().toISOString()};
  try{
    await guardarCita(n);
    await upsertPaciente({nombre:n.nombre,telefono:n.telefono});
  }catch(err){
    console.error(err);
    alert('No se pudo guardar la reserva. Inténtalo de nuevo o pide cita por WhatsApp.');
    return;
  }
  mostrarResultadoQR('ok','¡Cita agendada!',fbReady?'Tu hueco está reservado. La clínica ya lo ve en su pantalla.':'Tu hueco está reservado. La clínica te confirmará en breve.',{nombre:n.nombre,servicio:n.servicio,fecha:n.fecha,hora:n.hora,doc:docSel},null);
  // WhatsApp desde el móvil del paciente al de la clínica (opción a)
  const c=C();
  const msgW=`¡Hola! Soy *${n.nombre}*, acabo de reservar cita en ${c.nombre}.\n\n🦷 ${n.servicio}\n📅 ${formatoFecha(n.fecha)} a las ${n.hora}\n📞 ${n.telefono}\n${n.comentarios?'💬 '+n.comentarios+'\n':''}\n*Confírmame por favor.*`;
  setTimeout(()=>{
    if(confirm('¿Quieres avisar también por WhatsApp para asegurar la confirmación?')){
      window.open('https://wa.me/'+telWa(c.telefono)+'?text='+encodeURIComponent(msgW),'_blank','noopener');
    }
  },600);
}
function mostrarResultadoQR(tipo,title,msg,info,dFallback){
  const icon=document.getElementById('qOkIcon');
  const tit=document.getElementById('qOkTitle');
  const m=document.getElementById('qOkMsg');
  const det=document.getElementById('qOkDetalle');
  const time=document.getElementById('qOkTime');
  if(tipo==='warn'){
    icon.classList.add('warn');icon.textContent='📞';
    tit.textContent=title;m.textContent=msg;
    time.textContent='⏱️ Te llamamos lo antes posible';
    let btnW='';
    if(dFallback){
      window._waFallbackData=dFallback;
      btnW='<button class="btn-go btn-go-wa" style="width:100%;margin-top:10px" onclick="abrirWaFallback()">💬 Enviar por WhatsApp</button>';
    }
    det.innerHTML=
      '<div>👤 <strong>'+esc(info.nombre)+'</strong></div>'+
      '<div style="margin-top:6px">🦷 '+esc(info.servicio)+'</div>'+
      '<div style="margin-top:6px">📅 '+esc(formatoFechaLarga(info.fecha))+(info.hora!=='—'?' · '+esc(info.hora):'')+'</div>'+
      (info.doc?'<div style="margin-top:6px">👨‍⚕️ '+esc(info.doc.nombre)+'</div>':'')+
      btnW;
  } else {
    icon.classList.remove('warn');icon.textContent='✓';
    tit.textContent=title;m.textContent=msg;
    time.textContent='⏱️ Confirmación en menos de 15 min';
    det.innerHTML=
      '<div>👤 <strong>'+esc(info.nombre)+'</strong></div>'+
      '<div style="margin-top:6px">🦷 '+esc(info.servicio)+'</div>'+
      '<div style="margin-top:6px">📅 <strong>'+esc(formatoFechaLarga(info.fecha))+' · '+esc(info.hora)+'</strong></div>'+
      (info.doc?'<div style="margin-top:6px">👨‍⚕️ '+esc(info.doc.nombre)+'</div>':'');
  }
  document.getElementById('qF').style.display='none';
  document.getElementById('qO').classList.add('show');
  window.scrollTo(0,0);
}
function abrirWaFallback(){
  const d=window._waFallbackData;if(!d)return;
  const c=C();
  const msgW=`¡Hola! Soy *${d.nombre}*, quiero cita en ${c.nombre}.\n🦷 ${d.servicio}\n📞 ${d.telefono}\n📅 ${formatoFecha(d.fecha)}\n*El hueco que intenté se ocupó. Llamadme.*`;
  window.open('https://wa.me/'+telWa(c.telefono)+'?text='+encodeURIComponent(msgW),'_blank','noopener');
}
function resetQ(){
  const f=document.getElementById('qF');
  f.reset();f.style.display='';
  const qH=document.getElementById('qHora');
  qH.innerHTML='<option value="">Primero elige una fecha</option>';
  qH.disabled=true;
  document.getElementById('qAvail').innerHTML='';
  document.getElementById('qO').classList.remove('show');
  document.getElementById('qOkIcon').classList.remove('warn');
  sugerirPrimerHueco();
}

/* ==================== INIT CLIENTE ==================== */
const fIinit=document.getElementById('fI');if(fIinit)fIinit.min=hoyLocal();
AC();
poblarSelects();
const v0=location.hash.replace('#','');
go(VISTAS.includes(v0)?v0:'landing');
