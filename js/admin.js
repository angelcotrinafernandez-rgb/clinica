/* =================================================================
   CLÍNICA DENTAL PRO v2 — panel de la clínica
   ================================================================= */
function subP(p,b){
  document.querySelectorAll('.subnav button').forEach(x=>x.classList.remove('active'));
  if(b)b.classList.add('active');
  document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active'));
  const map={dash:'pDash',citas:'pCitas',pac:'pPac',doc:'pDoc',serv:'pServ',bloq:'pBloq',conta:'pConta',qr:'pQR'};
  const el=document.getElementById(map[p]);if(el)el.classList.add('active');
  if(p==='dash')renderDash();
  if(p==='pac')rPac();
  if(p==='doc')rDoc();
  if(p==='serv')rServ();
  if(p==='bloq')rBloq();
  if(p==='conta')rConta();
  if(p==='qr')setTimeout(gQ,150);
  if(p==='citas'){rT();if(document.getElementById('vC').classList.contains('active'))renderCal()}
}

function uS(){
  const r=R();
  const el=id=>document.getElementById(id);
  if(el('sT'))el('sT').textContent=r.length;
  if(el('sPre'))el('sPre').textContent=r.filter(x=>x.estado==='pre-agendada').length;
  if(el('sP'))el('sP').textContent=r.filter(x=>x.estado==='pendiente').length;
  if(el('sC'))el('sC').textContent=r.filter(x=>x.estado==='confirmada').length;
  if(el('sX'))el('sX').textContent=r.filter(x=>x.estado==='cancelada').length;
}
function lSF(){
  const r=R(),s=[...new Set(r.map(x=>x.servicio).filter(Boolean))].sort(),el=document.getElementById('fV');
  if(!el)return;
  const cur=el.value;
  el.innerHTML='<option value="">Servicios</option>'+s.map(x=>'<option>'+esc(x)+'</option>').join('');
  if(s.includes(cur))el.value=cur;
}
function sF(e){const f=document.getElementById('fE');if(f)f.value=e;gT('t',document.querySelector('.tab'));rT()}
function rT(){
  const q=(document.getElementById('fS').value||'').toLowerCase().trim();
  const e=document.getElementById('fE').value;
  const s=document.getElementById('fV').value;
  const dSel=document.getElementById('fDoc')?document.getElementById('fDoc').value:'';
  let r=R();
  if(q)r=r.filter(x=>(x.nombre||'').toLowerCase().includes(q)||(x.telefono||'').includes(q)||(x.servicio||'').toLowerCase().includes(q));
  if(e)r=r.filter(x=>x.estado===e);
  if(s)r=r.filter(x=>x.servicio===s);
  if(dSel)r=r.filter(x=>x.doctorId===dSel);
  r.sort((a,b)=>new Date(b.creada||0)-new Date(a.creada||0));
  const tb=document.getElementById('tB');
  if(!r.length){tb.innerHTML='<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--muted)">📭 Sin citas</td></tr>';}
  else{
    const docs=RDOC();
    tb.innerHTML=r.map(x=>{
      const tel=(x.telefono||'').replace(/\s/g,'');
      const doc=docs.find(d=>(d.id||d._docId)===x.doctorId);
      const docHtml=doc?'<span class="doc-tag" style="background:'+doc.color+'"></span>'+esc(doc.nombre):'—';
      return '<tr><td><strong>'+esc(formatoFecha(x.fecha)||'-')+'</strong><br><small style="color:var(--muted)">'+esc(x.hora||'')+'</small></td>'
        +'<td><a style="color:var(--primary-dark);cursor:pointer;font-weight:600" onclick="vFicha(\''+esc(tel)+'\')">'+esc(x.nombre||'-')+'</a><br><small style="color:var(--muted)">'+esc(x.email||'')+'</small></td>'
        +'<td><a href="tel:'+tel+'" style="color:var(--primary)">'+esc(x.telefono||'-')+'</a></td>'
        +'<td>'+esc(x.servicio||'-')+'</td>'
        +'<td>'+docHtml+'</td>'
        +'<td><span class="bg bg-'+estadoClase(x.estado)+'">'+esc(estadoLabel(x.estado))+'</span></td>'
        +'<td><div class="ac">'
        +'<button class="ba ba-o" onclick="cS(\''+(x._docId||x.id)+'\',\'confirmada\')" title="Confirmar">✓</button>'
        +'<button class="ba ba-x" onclick="cS(\''+(x._docId||x.id)+'\',\'cancelada\')" title="Cancelar">✕</button>'
        +'<button class="ba ba-e" onclick="eC2(\''+(x._docId||x.id)+'\')" title="Editar">✏️</button>'
        +'<button class="ba ba-w" onclick="sW(\''+(x._docId||x.id)+'\')" title="WhatsApp">💬</button>'
        +'<button class="ba ba-e" onclick="oNFacDesdeCita(\'"+(x._docId||x.id)+"\')" title="Crear factura">🧾</button>'
        +'<button class="ba ba-d" onclick="dC(\''+(x._docId||x.id)+'\')" title="Eliminar">🗑</button>'
        +'</div></td></tr>';
    }).join('');
  }
  uS();lSF();
}
async function cS(id,e){await actualizarCita(id,{estado:e});toast('Estado actualizado')}
async function dC(id){if(!confirm('¿Eliminar esta cita?'))return;await borrarCita(id);toast('Eliminada')}
function sW(id){
  const c=C(),r=R().find(x=>x.id===id||x._docId===id);if(!r)return;
  const doc=r.doctorId?RDOC().find(d=>d.id===r.doctorId||d._docId===r.doctorId):null;
  const m=c.msg.replace(/{nombre}/g,r.nombre||'').replace(/{clinica}/g,c.nombre).replace(/{fecha}/g,formatoFecha(r.fecha)||'(pendiente)').replace(/{hora}/g,r.hora||'(pendiente)').replace(/{servicio}/g,r.servicio||'')+(doc?'\n👨‍⚕️ '+doc.nombre:'');
  const tel=telWa(r.telefono);
  window.open('https://wa.me/'+tel+'?text='+encodeURIComponent(m),'_blank','noopener');
}
function oN(){
  document.getElementById('oCiT').textContent='➕ Nueva cita';
  document.getElementById('eId').value='';
  document.getElementById('ciF').reset();
  const fM=document.getElementById('fM');fM.min='';fM.value=hoyLocal();
  oV('oCi');
}
function eC2(id){
  const r=R().find(x=>x.id===id||x._docId===id);if(!r)return;
  document.getElementById('oCiT').textContent='✏️ Editar cita';
  document.getElementById('eId').value=id;
  const f=document.getElementById('ciF');
  f.nombre.value=r.nombre||'';f.telefono.value=r.telefono||'';f.email.value=r.email||'';
  f.servicio.value=r.servicio||'';f.estado.value=r.estado||'pendiente';
  f.fecha.value=r.fecha||'';f.hora.value=r.hora||'';
  f.primeraVisita.value=r.primeraVisita||'Sí';f.comentarios.value=r.comentarios||'';
  f.doctorId.value=r.doctorId||'';
  document.getElementById('fM').min='';
  oV('oCi');
}
async function sCi(){
  const f=document.getElementById('ciF');
  if(!f.checkValidity()){f.reportValidity();return}
  const d=Object.fromEntries(new FormData(f)),eid=document.getElementById('eId').value;
  if(d.estado!=='cancelada'&&hayConflicto(d.fecha,d.hora,eid||null,d.doctorId||null)){
    if(!confirm('⚠️ Ya hay otra cita a esa hora. ¿Guardar igualmente?'))return;
  }
  if(eid){
    await actualizarCita(eid,d);
    toast('✅ Actualizada');
  } else {
    d.id=uid('c');d.creada=new Date().toISOString();d.origen='admin';
    await guardarCita(d);
    toast('✅ Guardada');
  }
  await upsertPaciente({nombre:d.nombre,telefono:d.telefono,email:d.email});
  cO('oCi');rT();renderCal();
}

/* ==================== PACIENTES ==================== */
function rPac(){
  const q=(document.getElementById('pacS').value||'').toLowerCase();
  let lista=RCLI();
  if(q)lista=lista.filter(p=>(p.nombre||'').toLowerCase().includes(q)||(p.telefono||'').includes(q)||(p.nif||'').toLowerCase().includes(q)||(p.email||'').toLowerCase().includes(q));
  lista.sort((a,b)=>(a.nombre||'').localeCompare(b.nombre||''));
  const tb=document.getElementById('pacB');
  if(!lista.length){tb.innerHTML='<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--muted)">📭 Sin pacientes</td></tr>';return}
  tb.innerHTML=lista.map(p=>{
    return '<tr><td><strong>'+esc(p.nombre)+'</strong></td>'
      +'<td><a href="tel:'+esc(p.telefono)+'">'+esc(p.telefono)+'</a></td>'
      +'<td>'+esc(p.email||'—')+'</td>'
      +'<td>'+esc(p.nif||'—')+'</td>'
      +'<td>'+esc(p.visitas||0)+'</td>'
      +'<td>'+esc(formatoFecha(p.ultimaVisita)||'—')+'</td>'
      +'<td><div class="ac"><button class="ba ba-e" onclick="vFicha(\''+esc(p.telefono)+'\')">📋</button><button class="ba ba-d" onclick="dPac(\''+esc(p._docId||p.id)+'\')">🗑</button></div></td></tr>';
  }).join('');
}
function oNPac(){
  document.getElementById('oNPacT').textContent='➕ Nuevo paciente';
  document.getElementById('pacId').value='';
  document.getElementById('pacF').reset();
  oV('oNPac2');
}
async function sPac(){
  const f=document.getElementById('pacF');
  if(!f.checkValidity()){f.reportValidity();return}
  const d=Object.fromEntries(new FormData(f));
  const id=document.getElementById('pacId').value;
  if(fbReady){
    const docId=id||uid('p');
    d._docId=docId;
    if(!id){d.id=docId;d.visitas=0;d.creado=hoyLocal()}
    await fbSet('pacientes',docId,d);
  } else {
    const lista=RCLI();
    if(id){const i=lista.findIndex(x=>x.id===id);if(i>=0)lista[i]={...lista[i],...d}}
    else{d.id=uid('p');d.visitas=0;d.creado=hoyLocal();lista.push(d)}
    SRCLI(lista);
  }
  toast(id?'✅ Paciente actualizado':'✅ Paciente creado');
  cO('oNPac2');rPac();
}
async function dPac(id){
  if(!confirm('¿Eliminar este paciente?'))return;
  if(fbReady){try{await fbDel('pacientes',id)}catch(e){fbError(e)}}
  SRCLI(RCLI().filter(x=>x.id!==id&&x._docId!==id));
  rPac();toast('Eliminado');
}
function vFicha(tel){
  const t=(tel||'').replace(/\s/g,'');
  const p=RCLI().find(x=>(x.telefono||'').replace(/\s/g,'')===t);
  const citas=R().filter(x=>(x.telefono||'').replace(/\s/g,'')===t).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||''));
  const ini=p?(p.nombre||'??').split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase():'??';
  const nombre=p?p.nombre:(citas[0]?.nombre||'Desconocido');
  const docs=RDOC();
  let html='<div class="ficha-h"><div class="ficha-av">'+esc(ini)+'</div><div><h2 style="font-size:1.3rem">'+esc(nombre)+'</h2><p style="opacity:.9">📞 '+esc(t)+(p&&p.email?' · '+esc(p.email):'')+'</p></div></div>';
  html+='<div class="ficha-tabs"><button class="active" onclick="fichaTab(\'datos\',this)">📋 Datos</button><button onclick="fichaTab(\'hist\',this)">📅 Historial ('+citas.length+')</button><button onclick="fichaTab(\'notas\',this)">📝 Notas</button></div>';
  html+='<div class="ficha-panel active" id="fpDatos">';
  if(p){
    html+='<div class="cg2"><div class="fi"><label>Nombre</label><input value="'+esc(p.nombre)+'" readonly></div><div class="fi"><label>Teléfono</label><input value="'+esc(p.telefono)+'" readonly></div><div class="fi"><label>Email</label><input value="'+esc(p.email||'')+'" readonly></div><div class="fi"><label>NIF</label><input value="'+esc(p.nif||'')+'" readonly></div><div class="fi full"><label>Dirección</label><input value="'+esc(p.direccion||'')+'" readonly></div><div class="fi"><label>Nacimiento</label><input value="'+esc(p.fechaNac||'')+'" readonly></div><div class="fi"><label>Género</label><input value="'+esc(p.genero||'')+'" readonly></div><div class="fi full"><label>Alergias ⚠️</label><input value="'+esc(p.alergias||'')+'" readonly style="background:#fee2e2"></div></div>';
    html+='<div style="margin-top:15px;display:flex;gap:8px;flex-wrap:wrap"><button class="bm bm-s" onclick="editarPac(\''+esc(p._docId||p.id)+'\')">✏️ Editar</button><button class="bm bm-c" onclick="nuevaCitaDesdeFicha(\''+esc(p.nombre).replace(/'/g,"\\'")+'\',\''+esc(p.telefono)+'\')">➕ Nueva cita</button></div>';
  } else {
    html+='<p style="color:var(--muted)">Este paciente aún no tiene ficha completa. <button class="bm bm-s" style="margin-left:10px" onclick="crearPacDesdeCita(\''+esc(t)+'\')">Crear ficha</button></p>';
  }
  html+='</div>';
  html+='<div class="ficha-panel" id="fpHist">';
  if(!citas.length)html+='<p style="text-align:center;color:var(--muted);padding:20px">📭 Sin citas registradas</p>';
  else citas.forEach(c=>{
    const doc=c.doctorId?docs.find(d=>(d.id||d._docId)===c.doctorId):null;
    html+='<div style="background:#f8fafc;padding:10px;border-radius:10px;margin-bottom:6px;border-left:4px solid '+colorEstado(c.estado)+'">'
      +'<div style="display:flex;justify-content:space-between"><strong>'+esc(formatoFecha(c.fecha)||'-')+' · '+esc(c.hora||'')+'</strong><span class="bg bg-'+estadoClase(c.estado)+'">'+esc(estadoLabel(c.estado))+'</span></div>'
      +'<div>🦷 '+esc(c.servicio)+'</div>'
      +(doc?'<small style="color:var(--muted)">'+esc(doc.nombre)+'</small>':'')
      +(c.comentarios?'<br><small style="color:var(--muted)">💬 '+esc(c.comentarios)+'</small>':'')
      +'</div>';
  });
  html+='</div>';
  html+='<div class="ficha-panel" id="fpNotas"><textarea style="width:100%;min-height:200px;padding:12px;border:2px solid var(--border);border-radius:10px;font-family:inherit" id="fichaNotas" placeholder="Notas clínicas, antecedentes, tratamientos...">'+esc(p?p.notas||'':'')+'</textarea><button class="bm bm-s" style="margin-top:10px" onclick="guardarNotasPac(\''+esc(p?p._docId||p.id:'')+'\')">💾 Guardar notas</button></div>';
  document.getElementById('pacFicha').innerHTML=html;
  oV('oPac');
}
function fichaTab(t,b){
  document.querySelectorAll('.ficha-tabs button').forEach(x=>x.classList.remove('active'));
  b.classList.add('active');
  document.querySelectorAll('.ficha-panel').forEach(x=>x.classList.remove('active'));
  document.getElementById('fp'+t.charAt(0).toUpperCase()+t.slice(1)).classList.add('active');
}
async function guardarNotasPac(id){
  if(!id){toast('Primero crea la ficha','err');return}
  const notas=document.getElementById('fichaNotas').value;
  if(fbReady)await fbSet('pacientes',id,{notas});
  else{const lista=RCLI();const i=lista.findIndex(x=>x.id===id);if(i>=0){lista[i].notas=notas;SRCLI(lista)}}
  toast('✅ Notas guardadas');
}
function editarPac(id){
  const p=RCLI().find(x=>x.id===id||x._docId===id);if(!p)return;
  document.getElementById('oNPacT').textContent='✏️ Editar paciente';
  document.getElementById('pacId').value=p._docId||p.id;
  const f=document.getElementById('pacF');
  f.nombre.value=p.nombre||'';f.telefono.value=p.telefono||'';f.email.value=p.email||'';
  f.nif.value=p.nif||'';f.direccion.value=p.direccion||'';f.fechaNac.value=p.fechaNac||'';
  f.genero.value=p.genero||'';f.alergias.value=p.alergias||'';f.notas.value=p.notas||'';
  cO('oPac');oV('oNPac2');
}
function crearPacDesdeCita(tel){
  const t=(tel||'').replace(/\s/g,'');
  const c=R().filter(x=>(x.telefono||'').replace(/\s/g,'')===t).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||''))[0];
  document.getElementById('oNPacT').textContent='➕ Nuevo paciente';
  document.getElementById('pacId').value='';
  const f=document.getElementById('pacF');
  f.reset();
  if(c){f.nombre.value=c.nombre||'';f.telefono.value=c.telefono||'';f.email.value=c.email||''}
  cO('oPac');oV('oNPac2');
}
function nuevaCitaDesdeFicha(nombre,tel){
  cO('oPac');oN();
  const f=document.getElementById('ciF');
  f.nombre.value=nombre;f.telefono.value=tel;
}

/* ==================== DOCTORES ==================== */
function rDoc(){
  const docs=RDOC();
  const el=document.getElementById('docList');
  if(!docs.length){el.innerHTML='<p style="text-align:center;padding:40px;color:var(--muted)">Sin doctores. Añade uno.</p>';return}
  el.innerHTML='<div class="kpi-grid">'+docs.map(d=>{
    const docId=d._docId||d.id;
    const citas=R().filter(c=>c.doctorId===docId&&c.estado!=='cancelada').length;
    return '<div class="kpi-card" style="border-top-color:'+d.color+'">'
      +'<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">'
      +'<div style="width:48px;height:48px;border-radius:50%;background:'+d.color+';color:white;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1.1rem">'+esc((d.nombre||'?').split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase())+'</div>'
      +'<div><strong style="font-size:1.05rem;color:var(--primary-dark)">'+esc(d.nombre)+'</strong><br><small style="color:var(--muted)">'+esc(d.especialidad||'—')+'</small></div>'
      +'</div>'
      +'<div style="font-size:.85rem;color:var(--muted)">Nº colegiado: '+esc(d.colegiado||'—')+'</div>'
      +'<div style="font-size:.85rem;color:var(--muted)">Email: '+esc(d.email||'—')+'</div>'
      +'<div style="margin-top:8px;font-weight:600;color:'+d.color+'">'+citas+' citas activas</div>'
      +'<div style="margin-top:12px;display:flex;gap:6px"><button class="ba ba-e" onclick="eDoc(\''+esc(docId)+'\')">✏️ Editar</button><button class="ba ba-d" onclick="dDoc(\''+esc(docId)+'\')">🗑 Eliminar</button></div>'
      +'</div>';
  }).join('')+'</div>';
}
function oNDoc(){
  document.getElementById('oDocT').textContent='➕ Nuevo doctor';
  document.getElementById('docId').value='';
  document.getElementById('docF').reset();
  document.querySelector('#docF input[name="color"]').value='#0ea5e9';
  oV('oDoc');
}
function eDoc(id){
  const d=RDOC().find(x=>x.id===id||x._docId===id);if(!d)return;
  document.getElementById('oDocT').textContent='✏️ Editar doctor';
  document.getElementById('docId').value=d._docId||d.id;
  const f=document.getElementById('docF');
  f.nombre.value=d.nombre||'';f.especialidad.value=d.especialidad||'';f.color.value=d.color||'#0ea5e9';f.colegiado.value=d.colegiado||'';f.email.value=d.email||'';
  oV('oDoc');
}
async function sDoc(){
  const f=document.getElementById('docF');
  if(!f.checkValidity()){f.reportValidity();return}
  const d=Object.fromEntries(new FormData(f));
  const id=document.getElementById('docId').value||uid('d');
  d.id=id;
  if(fbReady)await fbSet('doctores',id,d);
  else{const docs=RDOC();const i=docs.findIndex(x=>x.id===id);if(i>=0)docs[i]=d;else docs.push(d);SRDOC(docs)}
  toast('✅ Doctor guardado');
  cO('oDoc');rDoc();poblarSelects();
}
async function dDoc(id){if(!confirm('¿Eliminar este doctor?'))return;if(fbReady)await fbDel('doctores',id);else SRDOC(RDOC().filter(x=>x.id!==id));rDoc();poblarSelects();toast('Eliminado')}

/* ==================== SERVICIOS ==================== */
function rServ(){
  const lista=RSERV();
  const tb=document.getElementById('servB');
  if(!lista.length){tb.innerHTML='<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--muted)">Sin servicios</td></tr>';return}
  tb.innerHTML=lista.map(s=>{
    const iva=Number(s.iva||0),base=Number(s.precio||0);
    const total=base*(1+iva/100);
    return '<tr><td><span class="doc-tag" style="background:'+(s.color||'#0ea5e9')+'"></span>'+esc(s.nombre)+'</td>'
      +'<td>'+esc(s.duracion||30)+' min</td>'
      +'<td>'+base.toFixed(2)+' €</td>'
      +'<td>'+iva+'%</td>'
      +'<td><strong>'+total.toFixed(2)+' €</strong></td>'
      +'<td>'+(s.activo!==false?'✅':'❌')+'</td>'
      +'<td><div class="ac"><button class="ba ba-e" onclick="eServ(\''+esc(s.id||s._docId)+'\')">✏️</button><button class="ba ba-d" onclick="dServ(\''+esc(s.id||s._docId)+'\')">🗑</button></div></td></tr>';
  }).join('');
}
function oNServ(){
  document.getElementById('oServT').textContent='➕ Nuevo servicio';
  document.getElementById('servId').value='';
  document.getElementById('servF').reset();
  document.querySelector('#servF input[name="duracion"]').value=30;
  document.querySelector('#servF input[name="precio"]').value=0;
  oV('oServ');
}
function eServ(id){
  const s=RSERV().find(x=>x.id===id||x._docId===id);if(!s)return;
  document.getElementById('oServT').textContent='✏️ Editar servicio';
  document.getElementById('servId').value=s._docId||s.id;
  const f=document.getElementById('servF');
  f.nombre.value=s.nombre;f.duracion.value=s.duracion;f.precio.value=s.precio;f.iva.value=s.iva||0;f.color.value=s.color||'#0ea5e9';f.descripcion.value=s.descripcion||'';
  oV('oServ');
}
async function sServ(){
  const f=document.getElementById('servF');
  if(!f.checkValidity()){f.reportValidity();return}
  const d=Object.fromEntries(new FormData(f));
  d.duracion=Number(d.duracion);d.precio=Number(d.precio);d.iva=Number(d.iva);d.activo=true;
  const id=document.getElementById('servId').value||uid('s');
  d.id=id;
  if(fbReady)await fbSet('servicios',id,d);
  else{const lista=RSERV();const i=lista.findIndex(x=>x.id===id);if(i>=0)lista[i]=d;else lista.push(d);SRSERV(lista)}
  toast('✅ Servicio guardado');
  cO('oServ');rServ();poblarSelects();
}
async function dServ(id){if(!confirm('¿Eliminar este servicio?'))return;if(fbReady)await fbDel('servicios',id);else SRSERV(RSERV().filter(x=>x.id!==id));rServ();poblarSelects();toast('Eliminado')}

/* ==================== BLOQUEOS ==================== */
function rBloq(){
  const lista=RBLOQ();
  const docs=RDOC();
  const tb=document.getElementById('bloqB');
  if(!lista.length){tb.innerHTML='<tr><td colspan="5" style="text-align:center;padding:40px;color:var(--muted)">Sin bloqueos</td></tr>';return}
  tb.innerHTML=lista.map(b=>{
    const d=b.doctorId?docs.find(x=>(x.id||x._docId)===b.doctorId):null;
    return '<tr><td>'+esc(formatoFecha(b.fechaInicio))+'</td>'
      +'<td>'+esc(formatoFecha(b.fechaFin))+'</td>'
      +'<td>'+(d?esc(d.nombre):'Todos')+'</td>'
      +'<td>'+esc(b.motivo||'—')+'</td>'
      +'<td><button class="ba ba-d" onclick="dBloq(\''+esc(b.id||b._docId)+'\')">🗑</button></td></tr>';
  }).join('');
}
function oNBloq(){
  document.getElementById('bloqF').reset();
  document.getElementById('bloqFI').value=hoyLocal();
  document.getElementById('bloqFF').value=hoyLocal();
  document.getElementById('bloqFI').min='';
  document.getElementById('bloqFF').min='';
  oV('oBloq');
}
async function sBloq(){
  const f=document.getElementById('bloqF');
  if(!f.checkValidity()){f.reportValidity();return}
  const d=Object.fromEntries(new FormData(f));
  if(d.fechaFin<d.fechaInicio){alert('La fecha fin no puede ser anterior a la fecha inicio');return}
  const id=uid('b');d.id=id;
  if(fbReady)await fbSet('bloqueos',id,d);
  else{const lista=RBLOQ();lista.push(d);SRBLOQ(lista)}
  cO('oBloq');rBloq();toast('✅ Bloqueo añadido');
}
async function dBloq(id){if(!confirm('¿Eliminar este bloqueo?'))return;if(fbReady)await fbDel('bloqueos',id);else SRBLOQ(RBLOQ().filter(x=>x.id!==id));rBloq();toast('Eliminado')}

/* ==================== LOGIN ADMIN ==================== */
function doL(){
  const pass=document.getElementById('pI').value;
  const cfgPass=(fbData.config&&fbData.config.pass)||C().pass;
  if(pass===cfgPass){sessionStorage.setItem('auth','1');showP()}
  else document.getElementById('lE').style.display='block';
}
function doO(){sessionStorage.removeItem('auth');location.reload()}
function showP(){
  document.getElementById('lS').style.display='none';
  document.getElementById('pA').classList.add('active');
  rT();renderCal();renderDash();rPac();rDoc();rServ();rBloq();
}
if(sessionStorage.getItem('auth')==='1'){document.getElementById('lS').style.display='none'}

/* ==================== CALENDARIO ==================== */
let calMes=new Date().getMonth(),calYear=new Date().getFullYear();
function gT(v,b){
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  b.classList.add('active');
  document.querySelectorAll('.vt').forEach(x=>x.classList.remove('active'));
  document.getElementById(v==='t'?'vT':'vC').classList.add('active');
  if(v==='c')renderCal();
}
function cambiarMes(d){calMes+=d;if(calMes>11){calMes=0;calYear++}if(calMes<0){calMes=11;calYear--}renderCal()}
function irHoy(){const n=new Date();calMes=n.getMonth();calYear=n.getFullYear();renderCal()}
function renderCal(){
  const elT=document.getElementById('cT');if(!elT)return;
  const ms=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  elT.textContent=ms[calMes]+' '+calYear;
  const f=new Date(calYear,calMes,1),l=new Date(calYear,calMes+1,0);
  let ps=f.getDay();ps=ps===0?6:ps-1;
  const r=R(),cpd={};
  r.forEach(x=>{if(x.fecha){if(!cpd[x.fecha])cpd[x.fecha]=[];cpd[x.fecha].push(x)}});
  const bloq=RBLOQ();
  const td=hoyLocal();
  const tc=Math.ceil((ps+l.getDate())/7)*7;
  let h='';
  const pm=new Date(calYear,calMes,0).getDate();
  for(let i=ps-1;i>=0;i--)h+='<div class="cy om"><div class="dn">'+(pm-i)+'</div></div>';
  for(let d=1;d<=l.getDate();d++){
    const fs=calYear+'-'+String(calMes+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
    const is=fs===td,ci=cpd[fs]||[];
    const bl=bloq.some(b=>fs>=b.fechaInicio&&fs<=b.fechaFin);
    let ev='';
    ci.slice(0,3).forEach(c=>{
      ev+='<div class="cv '+estadoClase(c.estado)+'" onclick="event.stopPropagation();vD(\''+fs+'\')" title="'+esc((c.hora||'')+' '+c.nombre)+'">'+esc(c.hora||'')+' '+esc((c.nombre||'').split(' ')[0])+'</div>';
    });
    if(ci.length>3)ev+='<div style="font-size:.65rem;color:var(--primary);font-weight:600;margin-top:2px">+'+(ci.length-3)+'</div>';
    h+='<div class="cy'+(is?' td':'')+(bl?' bloq':'')+'" onclick="vD(\''+fs+'\')"><div class="dn">'+d+'</div>'+ev+'</div>';
  }
  const rem=tc-(ps+l.getDate());
  for(let d=1;d<=rem;d++)h+='<div class="cy om"><div class="dn">'+d+'</div></div>';
  document.getElementById('cB').innerHTML=h;
}
function vD(f){
  const r=R().filter(x=>x.fecha===f).sort((a,b)=>(a.hora||'').localeCompare(b.hora||''));
  const docs=RDOC();
  const bloq=RBLOQ().filter(b=>f>=b.fechaInicio&&f<=b.fechaFin);
  const fo=formatoFechaLarga(f);
  let h='<div style="background:linear-gradient(135deg,var(--primary),var(--primary-dark));color:white;padding:18px;border-radius:14px;margin:-25px -25px 15px"><h3 style="font-size:1.2rem">'+esc(fo)+'</h3><p style="opacity:.9">'+r.length+' cita(s) · '+horasLibres(f,null).length+' hueco(s) libre(s)</p></div>';
  if(bloq.length)h+='<div class="ch2" style="background:#fef3c7;border-color:var(--warning)">🚫 '+bloq.map(b=>esc(b.motivo||'Bloqueado')).join(', ')+'</div>';
  if(!r.length)h+='<div style="text-align:center;padding:40px;color:var(--muted)">📭 Sin citas</div>';
  else r.forEach(c=>{
    const doc=c.doctorId?docs.find(d=>(d.id||d._docId)===c.doctorId):null;
    h+='<div style="background:#f8fafc;padding:10px;border-radius:10px;margin-bottom:6px;border-left:4px solid '+colorEstado(c.estado)+'">'
      +'<div style="display:flex;justify-content:space-between;margin-bottom:5px"><strong style="color:var(--primary-dark)">🕐 '+esc(c.hora||'-')+'</strong>'
      +'<span class="bg bg-'+estadoClase(c.estado)+'">'+esc(estadoLabel(c.estado))+'</span></div>'
      +'<strong>'+esc(c.nombre||'-')+'</strong>'
      +(doc?' <small style="color:'+doc.color+';font-weight:600">· '+esc(doc.nombre)+'</small>':'')
      +'<br><small style="color:var(--muted)">🦷 '+esc(c.servicio||'-')+' · 📞 '+esc(c.telefono||'-')+'</small>'
      +'<div style="margin-top:6px;display:flex;gap:4px">'
      +'<button class="ba ba-e" onclick="eC2(\''+(c._docId||c.id)+'\');cO(\'oD\')">✏️</button>'
      +'<button class="ba ba-w" onclick="sW(\''+(c._docId||c.id)+'\')">💬</button></div></div>';
  });
  document.getElementById('dB').innerHTML=h;
  oV('oD');
}

/* ==================== CONFIG ==================== */
function oC(){
  const c=fbData.config?{...DEF,...fbData.config}:C();
  document.getElementById('cN').value=c.nombre;
  document.getElementById('cE').value=c.eslogan||'';
  document.getElementById('cT2').value=c.telefono;
  document.getElementById('cTV').value=c.telVis||'';
  document.getElementById('cEm').value=c.email||'';
  document.getElementById('cDi').value=c.dir||'';
  document.getElementById('cRaz').value=c.razonSocial||'';
  document.getElementById('cCif').value=c.cif||'';
  document.getElementById('cSer').value=c.serie||'A';
  document.getElementById('cIva').value=c.ivaDef||0;
  document.getElementById('cH1').value=c.h1||'';
  document.getElementById('cH2').value=c.h2||'';
  document.getElementById('cP').value=c.pass;
  document.getElementById('cM').value=c.msg;
  document.getElementById('cCur').innerHTML=
    '<div class="cr"><span>Nombre:</span><strong>'+esc(c.nombre)+'</strong></div>'
    +'<div class="cr"><span>Teléfono:</span><strong>'+esc(c.telVis||c.telefono)+'</strong></div>'
    +'<div class="cr"><span>Razón social:</span><strong>'+esc(c.razonSocial||'—')+'</strong></div>'
    +'<div class="cr"><span>NIF/CIF:</span><strong>'+esc(c.cif||'—')+'</strong></div>';
  oV('oC2');
}
async function sC(){
  const prev=fbData.config?{...fbData.config}:C();
  const n={
    ...prev,
    nombre:document.getElementById('cN').value.trim(),
    eslogan:document.getElementById('cE').value.trim(),
    telefono:document.getElementById('cT2').value.trim().replace(/[\s\+\-]/g,''),
    telVis:document.getElementById('cTV').value.trim(),
    email:document.getElementById('cEm').value.trim(),
    dir:document.getElementById('cDi').value.trim(),
    razonSocial:document.getElementById('cRaz').value.trim(),
    cif:document.getElementById('cCif').value.trim(),
    serie:document.getElementById('cSer').value.trim()||'A',
    ivaDef:Number(document.getElementById('cIva').value||0),
    h1:document.getElementById('cH1').value.trim(),
    h2:document.getElementById('cH2').value.trim(),
    pass:document.getElementById('cP').value.trim()||'admin123',
    msg:document.getElementById('cM').value.trim()
  };
  if(!n.telefono||n.telefono.length<9){alert('⚠️ Teléfono inválido (mínimo 9 dígitos con código de país)');return}
  if(fbReady)await fbSet('config','global',n);
  else SC(n);
  AC();cO('oC2');toast('✅ Configuración guardada');
  if(document.getElementById('vG').classList.contains('active'))setTimeout(gQ,150);
}
async function rC(){if(!confirm('¿Restaurar valores por defecto?'))return;if(fbReady)await fbSet('config','global',DEF);else SC({...DEF});AC();cO('oC2');toast('🔄 Restaurado')}

/* ==================== GENERADOR QR ==================== */
function getBaseUrl(){
  let u=location.origin+location.pathname;
  u=u.replace(/admin\.html?$/i,'index.html');
  if(!/index\.html?$/i.test(u)){
    u=u.replace(/\/[^\/]*\.html?$/i,'/');
    if(!u.endsWith('/'))u+='/';
    u+='index.html';
  }
  return u;
}
function gQ(){
  let u=document.getElementById('gU').value.trim()||getBaseUrl();
  const v=document.getElementById('gV').value||'1';
  const url=u.split('#')[0]+(u.includes('?')?'&':'?')+'v='+v+'#qr';
  document.getElementById('gP').textContent=url;
  if(typeof QRCode==='undefined'){toast('⏳ Cargando generador QR...','inf');setTimeout(gQ,400);return}
  const tmp=document.createElement('div');
  tmp.style.cssText='position:absolute;left:-9999px;top:-9999px;width:500px;height:500px;';
  document.body.appendChild(tmp);
  try{
    new QRCode(tmp,{text:url,width:500,height:500,colorDark:'#0369a1',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});
  }catch(err){console.error('Error QR:',err);toast('❌ Error generando QR','err');tmp.remove();return}
  const canvas=tmp.querySelector('canvas');
  if(canvas){
    const dataUrl=canvas.toDataURL('image/png');
    document.querySelectorAll('.qI').forEach(i=>{i.src=dataUrl;i.dataset.ready='1'});
  }
  tmp.remove();
  AC();
  toast('✅ QR regenerado (v'+v+')');
}
function pT(id){
  const el=document.getElementById(id),w=window.open('','_blank');
  const s=Array.from(document.querySelectorAll('style')).map(x=>x.outerHTML).join('');
  w.document.write('<!DOCTYPE html><html><head><meta charset="UTF-8">'+s+'<style>body{margin:0;background:white}@page{margin:0}.nav,.subnav,.qth,.qw>h2,.qw>p,.qc,.qi2{display:none!important}</style></head><body><div style="display:flex;align-items:center;justify-content:center;min-height:100vh">'+el.outerHTML+'</div></body></html>');
  w.document.close();setTimeout(()=>{w.focus();w.print()},500);
}
function dP(id){
  const el=document.getElementById(id);
  if(typeof html2canvas==='undefined'){
    toast('⏳ Cargando...','inf');
    const s=document.createElement('script');
    s.src='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    s.onload=()=>dP(id);document.head.appendChild(s);return;
  }
  const imgs=el.querySelectorAll('img');
  if(!Array.from(imgs).every(i=>i.complete&&i.naturalWidth>0)){toast('⏳ Esperando imágenes...','inf');setTimeout(()=>dP(id),400);return}
  toast('⏳ Generando...','inf');
  html2canvas(el,{scale:2,backgroundColor:'#fff',useCORS:true,allowTaint:true,imageTimeout:5000})
    .then(c=>{const a=document.createElement('a');a.download='qr-'+id+'.png';a.href=c.toDataURL('image/png');a.click();toast('📥 Descargado')})
    .catch(()=>toast('❌ Error al exportar','err'));
}

/* ==================== DASHBOARD ==================== */
function renderDash(){
  const citas=R(),pacs=RCLI(),servs=RSERV();
  const hoy=hoyLocal(),mes=hoy.slice(0,7);
  const citasHoy=citas.filter(c=>c.fecha===hoy);
  const confirmadas=citas.filter(c=>c.fecha&&c.fecha.startsWith(mes)&&c.estado==='confirmada');
  let ingresos=0;
  confirmadas.forEach(c=>{
    const s=servs.find(x=>x.nombre===c.servicio);
    if(s)ingresos+=Number(s.precio||0)*(1+Number(s.iva||0)/100);
  });
  const pacNuevos=pacs.filter(p=>p.creado&&p.creado.startsWith(mes)).length;
  const dias=[];
  for(let i=6;i>=0;i--){
    const d=new Date();d.setDate(d.getDate()-i);
    const f=aFechaLocal(d);
    const ocup=horasOcupadas(f).length;
    const total=HORAS_BASE.length;
    dias.push({fecha:f,ocup:ocup,total:total,pct:total?ocup/total*100:0});
  }
  const ocupMedia=dias.reduce((a,x)=>a+x.pct,0)/7;
  const pendientes=citas.filter(c=>c.estado==='pre-agendada'||c.estado==='pendiente').length;
  const grid=document.getElementById('kpiGrid');
  if(grid)grid.innerHTML=
    '<div class="kpi-card"><div class="kpi-label">📅 Citas hoy</div><div class="kpi-value">'+citasHoy.length+'</div><div class="kpi-sub">'+citasHoy.filter(c=>c.estado==='confirmada').length+' confirmadas</div></div>'
    +'<div class="kpi-card green"><div class="kpi-label">💶 Ingresos mes</div><div class="kpi-value">'+ingresos.toFixed(0)+' €</div><div class="kpi-sub">'+confirmadas.length+' confirmadas</div></div>'
    +'<div class="kpi-card gold"><div class="kpi-label">📊 Ocupación 7 días</div><div class="kpi-value">'+ocupMedia.toFixed(0)+'%</div><div class="bar"><div class="bar-fill" style="width:'+Math.min(100,ocupMedia)+'%"></div></div></div>'
    +'<div class="kpi-card purple"><div class="kpi-label">👥 Pacientes nuevos</div><div class="kpi-value">'+pacNuevos+'</div><div class="kpi-sub">Total: '+pacs.length+'</div></div>'
    +'<div class="kpi-card'+(pendientes?' d':'')+'"><div class="kpi-label">⏳ Pendientes</div><div class="kpi-value">'+pendientes+'</div></div>';
  const cs=document.getElementById('chartServ');
  if(cs){
    const porServ={};
    citas.filter(c=>c.fecha&&c.fecha.startsWith(mes)&&c.estado!=='cancelada').forEach(c=>{porServ[c.servicio]=(porServ[c.servicio]||0)+1});
    const top=Object.entries(porServ).sort((x,y)=>y[1]-x[1]).slice(0,6);
    const max=top.length?top[0][1]:1;
    cs.innerHTML=top.length?top.map(function(t){
      const n=t[0],k=t[1];
      const s=servs.find(x=>x.nombre===n);const col=s&&s.color?s.color:'var(--primary)';
      return '<div style="display:flex;align-items:center;gap:12px;margin-bottom:8px"><div style="width:150px;font-size:.85rem;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(n)+'</div><div style="flex:1;background:#e2e8f0;height:22px;border-radius:11px;overflow:hidden"><div style="height:100%;width:'+(k/max*100)+'%;background:'+col+';border-radius:11px"></div></div><div style="width:40px;text-align:right;font-weight:700;color:var(--primary-dark)">'+k+'</div></div>';
    }).join(''):'<p style="color:var(--muted);text-align:center;padding:12px">Sin citas este mes</p>';
  }
  const co=document.getElementById('chartOcup');
  if(co)co.innerHTML=dias.map(d=>{
    const pct=Math.min(100,d.pct);
    const dia=new Date(d.fecha+'T00:00:00').toLocaleDateString('es-ES',{weekday:'short',day:'numeric'});
    return '<div style="display:flex;align-items:center;gap:12px;margin-bottom:8px"><div style="width:90px;font-size:.85rem;color:var(--muted);text-transform:capitalize">'+dia+'</div><div style="flex:1;background:#e2e8f0;height:22px;border-radius:11px;overflow:hidden"><div style="height:100%;width:'+pct+'%;background:linear-gradient(90deg,var(--primary),var(--primary-dark));border-radius:11px"></div></div><div style="width:60px;text-align:right;font-weight:700;color:var(--primary-dark)">'+d.ocup+'/'+d.total+'</div></div>';
  }).join('');
}

/* ==================== NOTIFICACIONES ==================== */
let bigCitaActual=null,bigSoundIv=null,bigQueue=[];

function bAlarm(){
  try{
    const x=new(window.AudioContext||window.webkitAudioContext)();
    const seq=[880,660,880,660,1100];
    seq.forEach((f,i)=>{
      setTimeout(()=>{
        const o=x.createOscillator(),g=x.createGain();
        o.connect(g);g.connect(x.destination);
        o.type='sine';o.frequency.value=f;
        g.gain.setValueAtTime(.25,x.currentTime);
        g.gain.exponentialRampToValueAtTime(.01,x.currentTime+.18);
        o.start();o.stop(x.currentTime+.2);
      },i*180);
    });
  }catch(e){}
}

function procesarColaBig(){
  if(bigCitaActual)return;
  if(!bigQueue.length)return;
  const c=bigQueue.shift();
  mostrarBigNotif(c);
}

function mostrarBigNotif(c){
  if(!document.getElementById('bigNotif'))return;
  bigCitaActual=c;
  const docs=RDOC();
  const doc=c.doctorId?docs.find(d=>(d.id||d._docId)===c.doctorId):null;
  document.getElementById('bnNombre').textContent=c.nombre||'—';
  document.getElementById('bnTel').innerHTML='<a href="tel:'+esc(c.telefono||'')+'">📞 '+esc(c.telefono||'')+'</a>';
  document.getElementById('bnServicio').textContent='🦷 '+(c.servicio||'')+(doc?' · '+doc.nombre:'');
  document.getElementById('bnFecha').textContent='📅 '+formatoFechaLarga(c.fecha)+' · '+(c.hora||'');
  const t=document.getElementById('bnTitle'),s=document.getElementById('bnSub');
  if(t)t.textContent='¡NUEVA SOLICITUD DE CITA!'+(bigQueue.length?' (+'+bigQueue.length+')':'');
  if(s)s.textContent=c.origen==='qr'?'Reservada desde el QR':'Solicitada desde la web';
  document.getElementById('bigNotif').classList.add('active');
  if(bigSoundIv)clearInterval(bigSoundIv);
  bAlarm();
  let n=1;
  bigSoundIv=setInterval(()=>{if(++n>=6){clearInterval(bigSoundIv);bigSoundIv=null;return}bAlarm()},2200);
  const bN=document.getElementById('bN');if(bN)bN.classList.add('h');
}

function cerrarBigNotif(){
  document.getElementById('bigNotif').classList.remove('active');
  if(bigSoundIv){clearInterval(bigSoundIv);bigSoundIv=null}
  bigCitaActual=null;
  setTimeout(procesarColaBig,400);
}
async function bigConfirmar(){
  if(!bigCitaActual)return;
  const id=bigCitaActual._docId||bigCitaActual.id;
  await actualizarCita(id,{estado:'confirmada'});
  toast('✅ Cita confirmada');
  cerrarBigNotif();
}
async function bigRechazar(){
  if(!bigCitaActual)return;
  if(!confirm('¿Rechazar esta solicitud? El hueco quedará libre.'))return;
  const id=bigCitaActual._docId||bigCitaActual.id;
  await actualizarCita(id,{estado:'cancelada'});
  toast('❌ Rechazada');
  cerrarBigNotif();
}
function bigLlamar(){
  if(!bigCitaActual)return;
  window.location.href='tel:'+bigCitaActual.telefono;
}

/* ==================== BACKUP ==================== */
function oBk(){oV('oBk')}
function exportBk(){
  const datos={
    _v:1,_ts:new Date().toISOString(),
    cfg:fbData.config||C(),citas:R(),clientes:RCLI(),
    doctores:RDOC(),servicios:RSERV(),bloqueos:RBLOQ(),facturas:RFAC()
  };
  const b=new Blob([JSON.stringify(datos,null,2)],{type:'application/json'});
  const u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download='clinica-backup-'+hoyLocal()+'.json';a.click();
  URL.revokeObjectURL(u);
  toast('📥 Backup descargado');
}
function importBk(e){
  const f=e.target.files[0];if(!f)return;
  if(!confirm('⚠️ Esto SOBRESCRIBIRÁ todos los datos actuales. ¿Continuar?'))return;
  const reader=new FileReader();
  reader.onload=async ev=>{
    try{
      const d=JSON.parse(ev.target.result);
      if(fbReady){
        if(d.citas)for(const c of d.citas)await fbSet('citas',c.id||uid('c'),c);
        if(d.clientes)for(const p of d.clientes)await fbSet('pacientes',p.id||uid('p'),p);
        if(d.doctores)for(const x of d.doctores)await fbSet('doctores',x.id||uid('d'),x);
        if(d.servicios)for(const x of d.servicios)await fbSet('servicios',x.id||uid('s'),x);
        if(d.bloqueos)for(const x of d.bloqueos)await fbSet('bloqueos',x.id||uid('b'),x);
        if(d.facturas)for(const x of d.facturas)await fbSet('facturas',x.id||uid('f'),x);
        if(d.cfg)await fbSet('config','global',d.cfg);
      }else{
        if(d.citas)SR(d.citas);if(d.clientes)SRCLI(d.clientes);if(d.doctores)SRDOC(d.doctores);
        if(d.servicios)SRSERV(d.servicios);if(d.bloqueos)SRBLOQ(d.bloqueos);if(d.facturas)SRFAC(d.facturas);
        if(d.cfg)SC(d.cfg);
        rT();renderCal();renderDash();rPac();rDoc();rServ();rBloq();rConta();AC();poblarSelects();
      }
      toast('✅ Backup restaurado');
    }catch(err){console.error(err);toast('❌ Archivo inválido','err')}
  };
  reader.readAsText(f);
}

/* ==================== CSV ==================== */
function eC(){
  const r=R();if(!r.length){alert('Sin datos');return}
  const docs=RDOC();
  const h=['Fecha','Hora','Nombre','Teléfono','Email','Servicio','Doctor','Estado','Origen','Comentarios'];
  const rows=r.map(x=>{
    const doc=x.doctorId?docs.find(d=>(d.id||d._docId)===x.doctorId):null;
    return [x.fecha||'',x.hora||'',x.nombre||'',x.telefono||'',x.email||'',x.servicio||'',doc?doc.nombre:'',x.estado||'',x.origen||'',(x.comentarios||'').replace(/"/g,'""')];
  });
  const csv=[h,...rows].map(r=>r.map(c=>'"'+(c==null?'':String(c))+'"').join(';')).join('\n');
  const b=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});
  const u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download='citas_'+hoyLocal()+'.csv';a.click();URL.revokeObjectURL(u);
  toast('📥 CSV exportado');
}

/* ==================== MODAL CERRAR ==================== */
document.querySelectorAll('.ov').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)m.classList.remove('active')}));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    document.querySelectorAll('.ov.active').forEach(m=>m.classList.remove('active'));
    const bn=document.getElementById('bigNotif');
    if(bn&&bn.classList.contains('active'))cerrarBigNotif();
  }
});

/* ==================== CONTABILIDAD (FACTURAS) ==================== */
function estadoFacLabel(e){return e==='cobrada'?'COBRADA':e==='anulada'?'ANULADA':'EMITIDA'}
function estadoFacClase(e){return e==='cobrada'?'c':e==='anulada'?'x':'p'}
async function guardarFactura(f){
  const id=f.id||uid('f');
  f._docId=id;
  if(fbReady){try{await fbSet('facturas',id,f);return id}catch(e){fbError(e)}}
  const r=RFAC();r.push(f);SRFAC(r);return id;
}
async function actualizarFactura(id,cambios){
  if(fbReady){try{const {db,doc,updateDoc}=window.FB;await updateDoc(doc(db,'facturas',id),cambios);return}catch(e){fbError(e)}}
  const r=RFAC();const i=r.findIndex(x=>x.id===id||x._docId===id);
  if(i>=0){r[i]={...r[i],...cambios};SRFAC(r)}
}
async function borrarFactura(id){
  if(fbReady){try{await fbDel('facturas',id);return}catch(e){fbError(e)}}
  SRFAC(RFAC().filter(x=>x.id!==id&&x._docId!==id))
}
function rConta(){
  const lista=RFAC().slice().sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')||(b.numero||'').localeCompare(a.numero||''));
  const mes=hoyLocal().slice(0,7);
  const activas=lista.filter(f=>f.estado!=='anulada');
  const facMes=activas.filter(f=>(f.fecha||'').startsWith(mes));
  const totMes=facMes.reduce((a,f)=>a+Number(f.total||0),0);
  const cobrado=activas.filter(f=>f.estado==='cobrada').reduce((a,f)=>a+Number(f.total||0),0);
  const pendiente=activas.filter(f=>f.estado==='emitida').reduce((a,f)=>a+Number(f.total||0),0);
  const k=document.getElementById('contaKpi');
  if(k)k.innerHTML=
    '<div class="sc s"><div class="sn">'+totMes.toFixed(2)+' €</div><div class="sl">Facturado este mes ('+facMes.length+')</div></div>'
    +'<div class="sc"><div class="sn">'+cobrado.toFixed(2)+' €</div><div class="sl">Cobrado (total)</div></div>'
    +'<div class="sc w"><div class="sn">'+pendiente.toFixed(2)+' €</div><div class="sl">Pendiente de cobro</div></div>';
  const tb=document.getElementById('facB');
  if(!tb)return;
  if(!lista.length){tb.innerHTML='<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--muted)">📭 Sin facturas</td></tr>';return}
  tb.innerHTML=lista.map(f=>{
    return '<tr><td><strong>'+esc(f.numero||'-')+'</strong><br><small style="color:var(--muted)">'+esc(formatoFecha(f.fecha)||'')+'</small></td>'
      +'<td>'+esc(f.pacienteNombre||'-')+'<br><small style="color:var(--muted)">'+esc(f.pacienteTel||'')+'</small></td>'
      +'<td>'+esc(f.concepto||'-')+'</td>'
      +'<td>'+Number(f.base||0).toFixed(2)+' €</td>'
      +'<td>'+Number(f.iva||0)+'%</td>'
      +'<td><strong>'+Number(f.total||0).toFixed(2)+' €</strong></td>'
      +'<td><span class="bg bg-'+estadoFacClase(f.estado)+'">'+estadoFacLabel(f.estado)+'</span></td>'
      +'<td><div class="ac">'
      +(f.estado==='emitida'?'<button class="ba ba-o" onclick="cobrarFac(\''+(f._docId||f.id)+'\')" title="Marcar cobrada">💶</button>':'')
      +(f.estado!=='anulada'?'<button class="ba ba-x" onclick="anularFac(\''+(f._docId||f.id)+'\')" title="Anular">🚫</button>':'')
      +'<button class="ba ba-d" onclick="dFac(\''+(f._docId||f.id)+'\')" title="Eliminar">🗑</button>'
      +'</div></td></tr>';
  }).join('');
}
function oNFac(prefill){
  document.getElementById('oFacT').textContent='🧾 Nueva factura';
  document.getElementById('facIdEdit').value='';
  const f=document.getElementById('facF');f.reset();
  f.fecha.value=hoyLocal();
  if(prefill){
    if(prefill.pacienteNombre)f.pacienteNombre.value=prefill.pacienteNombre;
    if(prefill.pacienteTel)f.pacienteTel.value=prefill.pacienteTel;
    if(prefill.concepto)f.concepto.value=prefill.concepto;
    if(prefill.citaId)f.citaId.value=prefill.citaId;
    const s=RSERV().find(x=>x.nombre===prefill.concepto);
    if(s){f.base.value=Number(s.precio||0);f.iva.value=String(s.iva||0)}
  }
  if(!f.base.value)f.base.value='0';
  oV('oFac');
}
function oNFacDesdeCita(citaId){
  const c=R().find(x=>x.id===citaId||x._docId===citaId);
  if(!c){oNFac();return}
  oNFac({pacienteNombre:c.nombre,pacienteTel:c.telefono,concepto:c.servicio,citaId:citaId});
}
function facCalc(){
  const f=document.getElementById('facF');
  const base=Number(f.base.value||0),iva=Number(f.iva.value||0);
  document.getElementById('facTotal').textContent=(base*(1+iva/100)).toFixed(2)+' €';
}
async function sFac(){
  const f=document.getElementById('facF');
  if(!f.checkValidity()){f.reportValidity();return}
  const d=Object.fromEntries(new FormData(f));
  const idEdit=document.getElementById('facIdEdit').value;
  const base=Number(d.base||0),iva=Number(d.iva||0);
  const c=fbData.config?{...DEF,...fbData.config}:C();
  if(idEdit){
    await actualizarFactura(idEdit,{pacienteNombre:d.pacienteNombre,pacienteTel:d.pacienteTel,concepto:d.concepto,base:base,iva:iva,total:base*(1+iva/100),fecha:d.fecha,estado:d.estado});
    toast('✅ Factura actualizada');
  }else{
    const year=(d.fecha||hoyLocal()).slice(0,4);
    const seq=Number(c.contador||0)+1;
    const numero=(c.serie||'A')+'-'+year+'-'+String(seq).padStart(4,'0');
    const nueva={id:uid('f'),numero:numero,fecha:d.fecha,pacienteNombre:d.pacienteNombre,pacienteTel:d.pacienteTel||'',concepto:d.concepto,base:base,iva:iva,total:base*(1+iva/100),estado:d.estado||'emitida',citaId:d.citaId||'',creada:new Date().toISOString()};
    await guardarFactura(nueva);
    const nuevaCfg={...c,contador:seq};
    if(fbReady){try{await fbSet('config','global',nuevaCfg)}catch(e){fbError(e);SC(nuevaCfg)}}
    else SC(nuevaCfg);
    toast('✅ Factura '+numero+' creada');
  }
  cO('oFac');rConta();
}
async function cobrarFac(id){await actualizarFactura(id,{estado:'cobrada'});rConta();toast('💶 Cobrada')}
async function anularFac(id){if(!confirm('¿Anular esta factura?'))return;await actualizarFactura(id,{estado:'anulada'});rConta();toast('🚫 Anulada')}
async function dFac(id){if(!confirm('¿Eliminar esta factura?'))return;await borrarFactura(id);rConta();toast('Eliminada')}

/* ==================== EXPORTAR EXCEL ==================== */
function eX(){
  if(typeof XLSX==='undefined'){toast('⏳ Cargando Excel...','inf');setTimeout(eX,500);return}
  const docs=RDOC();
  const wb=XLSX.utils.book_new();
  const citas=R().map(x=>{
    const doc=x.doctorId?docs.find(d=>(d.id||d._docId)===x.doctorId):null;
    return {Fecha:x.fecha||'',Hora:x.hora||'',Nombre:x.nombre||'',Teléfono:x.telefono||'',Email:x.email||'',Servicio:x.servicio||'',Doctor:doc?doc.nombre:'',Estado:x.estado||'',Origen:x.origen||'',Comentarios:x.comentarios||''};
  });
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(citas.length?citas:[{Fecha:'',Hora:'',Nombre:'(sin citas)'}]),'Citas');
  const pacs=RCLI().map(p=>({Nombre:p.nombre||'',Teléfono:p.telefono||'',Email:p.email||'',NIF:p.nif||'',Dirección:p.direccion||'',Nacimiento:p.fechaNac||'',Género:p.genero||'',Alergias:p.alergias||'',Visitas:p.visitas||0,'Última visita':p.ultimaVisita||'',Notas:p.notas||''}));
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(pacs.length?pacs:[{Nombre:'(sin pacientes)'}]),'Pacientes');
  const facs=RFAC().map(f=>({Número:f.numero||'',Fecha:f.fecha||'',Paciente:f.pacienteNombre||'',Teléfono:f.pacienteTel||'',Concepto:f.concepto||'',Base:Number(f.base||0),'IVA %':Number(f.iva||0),Total:Number(f.total||0),Estado:f.estado||''}));
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(facs.length?facs:[{Número:'(sin facturas)'}]),'Facturas');
  const servs=RSERV().map(s=>({Servicio:s.nombre||'','Duración (min)':s.duracion||0,'Precio base':Number(s.precio||0),'IVA %':Number(s.iva||0),Total:Number(s.precio||0)*(1+Number(s.iva||0)/100),Activo:s.activo!==false?'Sí':'No'}));
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(servs),'Servicios');
  XLSX.writeFile(wb,'clinica_'+hoyLocal()+'.xlsx');
  toast('📥 Excel exportado');
}

/* ==================== INIT ADMIN ==================== */
AC();
poblarSelects();
if(sessionStorage.getItem('auth')==='1')showP();
