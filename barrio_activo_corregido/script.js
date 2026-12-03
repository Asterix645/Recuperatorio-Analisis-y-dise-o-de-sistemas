const seed=[ 
{id:1,person:"Equipo Los Pinos",contact:"Marco Rojas",phone:"",facility:"Cancha de fútbol de salón 1",date:"2026-12-04",start:"18:00",end:"19:00",receipt:"CMP-104",paymentStatus:"Verificado",status:"Confirmada",notes:"",code:"BA-001",entryAt:"",exitAt:""},
{id:2,person:"Escuela Deportiva Central",contact:"Ana Flores",phone:"",facility:"Cancha múltiple",date:"2026-12-04",start:"15:00",end:"16:00",receipt:"",paymentStatus:"Pendiente",status:"Pendiente",notes:"Verificar comprobante",code:"BA-002",entryAt:"",exitAt:""},
{id:3,person:"Asociación Vida Activa",contact:"Lucía Pérez",phone:"",facility:"Salón de actividades físicas",date:"2026-12-05",start:"09:00",end:"10:00",receipt:"CMP-105",paymentStatus:"Verificado",status:"En uso",notes:"",code:"BA-003",entryAt:"09:08",exitAt:""},
{id:4,person:"Club Juvenil",contact:"Diego Lima",phone:"",facility:"Cancha de fútbol de salón 2",date:"2026-12-06",start:"17:00",end:"18:00",receipt:"CMP-106",paymentStatus:"Verificado",status:"Finalizada",notes:"",code:"BA-004",entryAt:"17:02",exitAt:"17:58"}
];
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
let reservations=read("ba-reservations",null)||seed;
reservations.forEach(r=>{if(r.status==="Reprogramada")r.status="Confirmada";});
let notices=read("ba-notices",[]);
let usageHistory=read("ba-usage-history",reservations.filter(r=>r.status==="Finalizada"&&r.entryAt).map(r=>({...r,playedAt:r.date})));
const save=()=>{localStorage.setItem("ba-reservations",JSON.stringify(reservations));localStorage.setItem("ba-notices",JSON.stringify(notices));localStorage.setItem("ba-usage-history",JSON.stringify(usageHistory));};
const $=id=>document.getElementById(id);

function localDateTime(){
 const now=new Date();
 const date=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
 const time=[String(now.getHours()).padStart(2,"0"),String(now.getMinutes()).padStart(2,"0")].join(":");
 return {date,time,now};
}
function isPastSlot(date,start){
 const current=localDateTime();
 return date<current.date||(date===current.date&&start<=current.time);
}
function updateDateMinimums(){
 const today=localDateTime().date;
 document.querySelectorAll('input[type="date"][name="date"]').forEach(input=>input.min=today);
}
const facilities=["Cancha de fútbol de salón 1","Cancha de fútbol de salón 2","Cancha múltiple","Salón de actividades físicas"];
const statusClass=s=>String(s||"").toLowerCase().replaceAll(" ","-");
function esc(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function badge(s){return `<span class="status ${statusClass(s)}">${esc(s)}</span>`}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.classList.remove("show"),2600)}
function showView(view){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===view));document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));const titles={dashboard:"Panel principal",reservations:"Gestión de reservas",upcoming:"Reservas pendientes",new:"Nueva solicitud",payments:"Control de pagos",usage:"Control de uso",notices:"Mantenimiento"};$("page-title").textContent=titles[view];render();}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));
function money(v){const n=Number(v);return Number.isFinite(n)&&n>0?n.toFixed(2):"—";}
function autoRemoveMissedReservations(){
 const current=localDateTime();
 const missed=reservations.filter(r=>["Confirmada","Pendiente"].includes(r.status)&&!r.entryAt&&(r.date<current.date||(r.date===current.date&&r.end<=current.time)));
 if(missed.length){
  reservations=reservations.filter(r=>!missed.some(m=>m.id===r.id));
  save();
 }
 return missed.length;
}
function renderMaintenanceHistory(){
 const list=$("notice-list");
 if(!list)return;
 list.innerHTML=notices.length?notices.slice().reverse().map(n=>`<div class="notice-item"><div><strong>${esc(n.type||"Mantenimiento")} · Instalación: ${esc(n.facility||"Sin especificar")}</strong><small>Fecha: ${esc(n.date||"—")} · Horario: ${esc(n.start||"—")}–${esc(n.end||"—")}<br>${esc(n.description||"")}</small></div><div class="action-group"><button class="mini" onclick="editNotice(${Number(n.id)})">Editar</button><button class="danger-mini" onclick="deleteNotice(${Number(n.id)})">Eliminar</button></div></div>`).join(""):`<div class="empty">Todavía no hay registros de mantenimiento o novedades.</div>`;
}
function render(){
 renderMaintenanceHistory();
 autoRemoveMissedReservations();
 $("stat-total").textContent=reservations.length;
 $("stat-pending").textContent=reservations.filter(r=>r.status==="Pendiente").length;
 $("stat-active").textContent=reservations.filter(r=>r.status==="En uso").length;
 $("stat-payments").textContent=reservations.filter(r=>r.paymentStatus==="Pendiente"||r.paymentStatus==="No presentado").length;
 const recent=[...reservations].slice(-5).reverse();
 $("recent-table").innerHTML=recent.length?recent.map(r=>`<tr><td><strong>${esc(r.person)}</strong><br><small>${esc(r.code)}</small></td><td>${esc(r.facility)}</td><td>${r.date}</td><td>${badge(r.status)}</td></tr>`).join(""):`<tr><td colspan="4" class="empty">No hay reservas registradas.</td></tr>`;
 const counts=facilities.map(f=>({name:f,count:reservations.filter(r=>r.facility===f&&!["Cancelada"].includes(r.status)).length}));
 const max=Math.max(1,...counts.map(x=>x.count));
 $("facility-summary").innerHTML=counts.map(x=>`<div class="facility-row"><strong>${esc(x.name)}</strong><span>${x.count}</span><div class="facility-track"><div class="facility-fill" style="width:${x.count/max*100}%"></div></div></div>`).join("");
 const q=($("search-reservations")?.value||"").toLowerCase(),f=$("filter-status")?.value||"",date=$("filter-date")?.value||"";
 const filtered=reservations.filter(r=>(r.person+" "+r.facility+" "+r.code).toLowerCase().includes(q)&&(!f||r.status===f)&&(!date||r.date===date));
 $("all-table").innerHTML=filtered.length?filtered.map(r=>`<tr><td><strong>${esc(r.person)}</strong><br><small>${esc(r.code)} · ${esc(r.contact)}</small></td><td>${esc(r.facility)}</td><td>${r.date}<br><small>${r.start}–${r.end}</small></td><td>${badge(r.status)}</td><td><div class="action-group">${r.status==="Pendiente"?`<button class="mini" onclick="changeStatus(${r.id},'Confirmada')">Autorizar</button><button class="mini" onclick="changeStatus(${r.id},'Cancelada')">Rechazar</button>`:""}${r.status==="Confirmada"?`<button class="mini" onclick="changeStatus(${r.id},'Cancelada')">Cancelar</button>`:""}<button class="mini" onclick="editReservation(${r.id})">Editar</button><button class="danger-mini" onclick="deleteReservation(${r.id})">Eliminar</button></div></td></tr>`).join(""):`<tr><td colspan="5" class="empty">No se encontraron reservas.</td></tr>`;
 const paymentRows=reservations.filter(r=>true);
 const payQ=($("payment-search")?.value||"").toLowerCase(),payF=$("payment-filter")?.value||"";
 const visiblePayments=paymentRows.filter(r=>(r.person+" "+r.code+" "+(r.receipt||"")).toLowerCase().includes(payQ)&&(!payF||(r.paymentStatus||"Pendiente")===payF));
 $("pay-pending").textContent=reservations.filter(r=>(r.paymentStatus||"Pendiente")==="Pendiente").length;
 $("pay-verified").textContent=reservations.filter(r=>r.paymentStatus==="Verificado").length;
 $("pay-missing").textContent=reservations.filter(r=>!r.receipt).length;
 $("payments-table").innerHTML=visiblePayments.length?visiblePayments.map(r=>`<tr><td><strong>${esc(r.person)}</strong><br><small>${esc(r.code)} · ${esc(r.contact)}</small></td><td>${r.date}<br><small>${esc(r.facility)}</small></td><td>${esc(r.receipt||"Sin comprobante")}</td><td>${money(r.amount)}</td><td>${badge(r.paymentStatus||"Pendiente")}</td><td><div class="action-group">${r.paymentStatus!=="Verificado"?`<button class="mini" onclick="verifyPayment(${r.id})">Verificar</button>`:`<span class="muted-legend">Revisado</span>`}<button class="mini" onclick="markPaymentMissing(${r.id})">No presentado</button><button class="mini" onclick="editPaymentAmount(${r.id})">Modificar importe</button></div></td></tr>`).join(""):`<tr><td colspan="6" class="empty">No hay pagos que coincidan con el filtro.</td></tr>`;
 const usable=reservations.filter(r=>["Confirmada","En uso"].includes(r.status));
 const currentForUpcoming=localDateTime();
 const upcoming=reservations.filter(r=>["Pendiente","Confirmada"].includes(r.status)&&(r.date>currentForUpcoming.date||(r.date===currentForUpcoming.date&&r.start>currentForUpcoming.time))).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
 $("upcoming-count").textContent=upcoming.length+" reservas";
 $("upcoming-table").innerHTML=upcoming.length?upcoming.map(r=>`<tr><td><strong>${esc(r.person)}</strong><br><small>${esc(r.code)}</small></td><td>${esc(r.facility)}</td><td>${r.date}</td><td>${r.start}–${r.end}</td><td>${badge(r.paymentStatus||"Pendiente")}</td><td>${badge(r.status)}</td></tr>`).join(""):`<tr><td colspan="6" class="empty">No hay reservas pendientes o confirmadas con horario futuro.</td></tr>`;
 $("usage-list").innerHTML=usable.length?usable.map(r=>`<div class="usage-item"><div><strong>${esc(r.person)} · ${esc(r.facility)}</strong><small>${esc(r.code)} · ${r.date} · Horario reservado: ${r.start}–${r.end}<br>Ingreso real: ${r.entryAt||"Sin registrar"} · Salida real: ${r.exitAt||"Sin registrar"}</small></div><div class="action-group">${r.status==="Confirmada"?`<button class="mini" ${r.date===localDateTime().date&&localDateTime().time>=r.start&&localDateTime().time<r.end?"":"disabled"} onclick="registerEntry(${r.id})">${r.date>localDateTime().date?"Disponible el día reservado":r.date<localDateTime().date?"Fecha vencida":r.start>localDateTime().time?"Disponible desde "+r.start:r.end<=localDateTime().time?"Horario finalizado":"Registrar ingreso"}</button>`:`<button class="mini" onclick="registerExit(${r.id})">Registrar salida</button>`}</div></div>`).join(""):`<div class="empty">No hay reservas confirmadas para controlar.</div>`;
 const historySorted=usageHistory.slice().sort((a,b)=>(b.date||"").localeCompare(a.date||""));
 $("usage-history-table").innerHTML=historySorted.length?historySorted.map(r=>`<tr><td><strong>${esc(r.person)}</strong><br><small>${esc(r.code)}</small></td><td>${esc(r.date||r.playedAt||"")}</td><td>${esc(r.facility)}</td><td>${esc(r.start)}–${esc(r.end)}</td><td>${esc(r.entryAt||"—")}</td><td>${esc(r.exitAt||"—")}</td></tr>`).join(""):`<tr><td colspan="6" class="empty">Todavía no hay usos finalizados registrados.</td></tr>`;
}
window.changeStatus=(id,status)=>{const r=reservations.find(x=>x.id===id);if(!r)return;r.status=status;save();render();toast("Estado actualizado: "+status);};
window.editPaymentAmount=id=>{const r=reservations.find(x=>x.id===id);if(!r)return;const value=prompt("Nuevo importe del pago (Bs):",r.amount||"");if(value===null)return;const amount=Number(value);if(value.trim()===""||!Number.isFinite(amount)||amount<0){toast("Ingresa un importe válido.");return;}r.amount=amount;save();render();toast("Importe actualizado.");};
window.verifyPayment=id=>{
 const r=reservations.find(x=>x.id===id);if(!r)return;
 if(!r.receipt){toast("Primero registra el número de comprobante.");return;}
 if(!Number(r.amount)||Number(r.amount)<=0){toast("Registra el importe pagado antes de verificar.");return;}
 r.paymentStatus="Verificado";r.paymentVerifiedAt=localDateTime().date+" "+localDateTime().time;save();render();toast("Pago verificado manualmente.");
};
window.markPaymentMissing=id=>{const r=reservations.find(x=>x.id===id);if(!r)return;r.paymentStatus="No presentado";save();render();toast("Pago marcado como no presentado.");};
window.exportUsageExcel=()=>{
 const rows=[["Equipo o solicitante","Código","Fecha de uso","Instalación","Inicio reservado","Fin reservado","Ingreso real","Salida real"]];
 usageHistory.forEach(r=>rows.push([r.person,r.code,r.date||r.playedAt,r.facility,r.start,r.end,r.entryAt,r.exitAt]));
 const csv="\uFEFF"+rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(";")).join("\r\n");
 const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="registro_uso_barrio_activo.csv";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
 toast("Registro descargado en formato compatible con Excel.");
};
window.registerEntry=id=>{
 const r=reservations.find(x=>x.id===id);if(!r)return;
 const current=localDateTime();
 if(r.date!==current.date){toast(r.date<current.date?"No se puede iniciar: la fecha de la reserva ya pasó.":"El ingreso solo se habilita el día reservado.");return;}
 if(current.time<r.start){toast("El ingreso estará disponible a partir de las "+r.start+".");return;}
 if(current.time>=r.end){toast("El horario reservado ya finalizó; no se puede registrar el ingreso.");return;}
 r.status="En uso";r.entryAt=current.time;save();render();toast("Ingreso registrado a las "+r.entryAt);
};
window.registerExit=id=>{
 const r=reservations.find(x=>x.id===id);if(!r)return;
 const current=localDateTime();r.status="Finalizada";r.exitAt=current.time;
 if(!usageHistory.some(x=>x.id===r.id))usageHistory.push({...r,playedAt:r.date});
 save();render();toast("Uso finalizado y añadido al historial.");
};

window.editReservation=id=>{
 const r=reservations.find(x=>x.id===id);if(!r)return;
 const form=$("edit-form");
 Object.entries({id:r.id,person:r.person,contact:r.contact,phone:r.phone||"",facility:r.facility,date:r.date,start:r.start,end:r.end,receipt:r.receipt||"",amount:r.amount||"",paymentStatus:r.paymentStatus||"Pendiente",notes:r.notes||""}).forEach(([k,v])=>{if(form.elements[k])form.elements[k].value=v;});
 $("edit-modal").hidden=false;
};
window.closeEditModal=()=>{$("edit-modal").hidden=true;};
window.deleteReservation=id=>{
 const r=reservations.find(x=>x.id===id);if(!r)return;
 if(!confirm(`¿Eliminar la reserva ${r.code} de "${r.person}"? Esta acción no se puede deshacer.`))return;
 reservations=reservations.filter(x=>x.id!==id);save();render();toast("Reserva eliminada.");
};
$("edit-form").addEventListener("submit",e=>{
 e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const id=Number(d.id);
 if(d.end<=d.start){toast("La hora de finalización debe ser posterior al inicio.");return;}
 if(isPastSlot(d.date,d.start)){toast("No se puede guardar una reserva en una fecha u horario que ya pasó.");return;}
 const conflict=reservations.some(r=>r.id!==id&&r.facility===d.facility&&r.date===d.date&&!["Cancelada","Finalizada"].includes(r.status)&&d.start<r.end&&d.end>r.start);
 if(conflict){toast("No se guardó: existe otra reserva en ese horario.");return;}if(notices.some(n=>n.facility===d.facility&&n.date===d.date&&n.start&&n.end&&d.start<n.end&&d.end>n.start)){toast("No se puede reservar: la instalación tiene mantenimiento en ese horario.");return;}
 const current=reservations.find(r=>r.id===id);if(!current)return;
 Object.assign(current,{person:d.person,contact:d.contact,phone:d.phone,facility:d.facility,date:d.date,start:d.start,end:d.end,receipt:d.receipt,amount:d.amount,paymentStatus:d.paymentStatus,notes:d.notes});
 save();closeEditModal();render();toast("Reserva actualizada correctamente.");
});
$("edit-modal").addEventListener("click",e=>{if(e.target.id==="edit-modal")closeEditModal();});

$("reservation-form").addEventListener("submit",e=>{
 e.preventDefault();const d=Object.fromEntries(new FormData(e.target));
 if(d.end<=d.start){toast("La hora de finalización debe ser posterior al inicio.");return;}
 if(isPastSlot(d.date,d.start)){toast("No se puede reservar una fecha u horario que ya pasó.");return;}
 const conflict=reservations.some(r=>r.facility===d.facility&&r.date===d.date&&!["Cancelada","Finalizada"].includes(r.status)&&d.start<r.end&&d.end>r.start);
 if(conflict){toast("Conflicto: ya existe una reserva en ese horario.");return;}if(notices.some(n=>n.facility===d.facility&&n.date===d.date&&n.start&&n.end&&d.start<n.end&&d.end>n.start)){toast("No se puede reservar: la instalación tiene mantenimiento en ese horario.");return;}
 const id=Date.now(),number=String(reservations.length+1).padStart(3,"0");
 reservations.push({...d,amount:d.amount||"",id,status:"Pendiente",code:"BA-"+number,entryAt:"",exitAt:""});
 save();e.target.reset();showView("reservations");toast("Solicitud "+("BA-"+number)+" registrada como pendiente.");
});
window.editNotice=id=>{const n=notices.find(x=>x.id===id);if(!n)return;const facility=prompt("Instalación:",n.facility);if(facility===null)return;const date=prompt("Fecha (AAAA-MM-DD):",n.date||"");if(date===null)return;const start=prompt("Hora de inicio (HH:MM):",n.start||"");if(start===null)return;const end=prompt("Hora de fin (HH:MM):",n.end||"");if(end===null)return;const type=prompt("Tipo:",n.type||"Mantenimiento");if(type===null)return;const description=prompt("Descripción:",n.description||"");if(description===null)return;if(!facility.trim()||!date||!start||!end||end<=start||!description.trim()){toast("Completa los datos y verifica el horario.");return;}Object.assign(n,{facility,date,start,end,type,description});save();renderMaintenanceHistory();render();toast("Registro de mantenimiento actualizado.");};
window.deleteNotice=id=>{if(!confirm("¿Eliminar este registro de mantenimiento?"))return;notices=notices.filter(n=>n.id!==id);save();renderMaintenanceHistory();render();toast("Registro eliminado.");};
$("notice-form").addEventListener("submit",e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));if(d.end<=d.start){toast("La hora de fin debe ser posterior al inicio.");return;}notices.push({...d,id:Date.now()});save();e.target.reset();renderMaintenanceHistory();render();toast("Mantenimiento registrado correctamente.");});
["search-reservations","filter-status","filter-date","payment-search","payment-filter"].forEach(id=>$(id).addEventListener(id==="search-reservations"?"input":"change",render));
$("today").textContent=new Date().toLocaleDateString("es-BO",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
updateDateMinimums();
autoRemoveMissedReservations();
render();
setInterval(()=>{updateDateMinimums();render();},30000);
