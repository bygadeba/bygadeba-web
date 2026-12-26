{
const HEAD="<!DOCTYPE html>\n<html lang=\"es\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>Cat\u00e1logo ByGadeba</title>\n<meta name=\"claude:search\" content=\"Cat\u00e1logo web de pendientes y collares hechos a mano, con una secci\u00f3n de c\u00f3mo hacer un pedido. Galer\u00eda de piezas sobre fondo blanco que se filtra por tipo, ocasión y metal, con vista ampliada y un modo edici\u00f3n para la due\u00f1a. Estilo lookbook minimalista con tipograf\u00eda serif.\">\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n<link href=\"https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&display=swap\" rel=\"stylesheet\">\n";
const DATA=JSON.parse(document.getElementById('data').textContent);
let D=structuredClone(DATA); // borrador de edición
const TIPO=[['largos','Largos'],['aros','Aros'],['cortos','Cortos'],['collares','Collares'],['pulseras','Pulseras'],['conjuntos','Conjuntos']];
const CATP={largos:'/pendientes-largos',aros:'/pendientes-de-aro',cortos:'/pendientes-cortos',collares:'/collares',pulseras:'/pulseras',conjuntos:'/conjuntos'};
const SING={largos:'Pendientes largos',aros:'Pendientes de aro',cortos:'Pendientes cortos',collares:'Collar',pulseras:'Pulsera',conjuntos:'Conjunto'};
const pieceTitle=p=>{const t=p.tags||[];const c=t.includes('conjuntos')?'conjuntos':(t.find(x=>SING[x])||'largos');return p.name+' · '+SING[c]+(p.sub?' '+p.sub.toLowerCase():'')+' | ByGadeba'};
const pathTipo=()=>Object.keys(CATP).find(k=>CATP[k]==location.pathname.replace(/\/+$/,''))||'';
const OCC=[['diario','Diario'],['fiesta','Fiesta'],['verano','Verano'],['invitada','Invitada']];
const TL=Object.fromEntries([...TIPO,...OCC]);
const MET=[['','Todos'],['d','Dorado'],['p','Plateado']];
const ML={d:'Dorado',p:'Plateado',b:'Dorado o plateado'};
const ST={ok:'Disponible',nostock:'Sin stock',sold:'Vendida',off:'Oculta'};
const eur=v=>(Math.round(v*100)/100).toLocaleString('es-ES',{minimumFractionDigits:Number.isInteger(+v)?0:2,maximumFractionDigits:2})+' €';
const hasP=p=>typeof p.price=='number'&&p.price>0;
const canBuy=p=>p.status=='ok';
const NOSTOCK='Ahora mismo no tengo material para esta pieza, pero puede volver a estar disponible en unos días. Escríbeme y te aviso.';
const IG='https://www.instagram.com/bygadeba/', DM='https://ig.me/m/bygadeba', MAIL='bygadeba@gmail.com';const GA=(typeof D!=='undefined'&&/^(G|GTM)-[A-Z0-9]{4,}$/.test(D.gaId||''))?D.gaId:'';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeImg=u=>typeof u=='string'&&(/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(u)||/^imagenes\/[a-z0-9\-\/]+\.(webp|png|jpg)$/.test(u))?u:'';
const STATIC=typeof window.claude=='undefined';
const $=id=>document.getElementById(id);
const imgsOf=p=>[p.img,...(Array.isArray(p.img2)?p.img2:[p.img2])].filter(x=>safeImg(x));
const img2First=p=>Array.isArray(p.img2)?p.img2[0]:p.img2;
let urlBeforeDlg=null;let tipo='',occ='',met='',list=[],cur=0,editing=false,dirty=0,editIdx=-1,pendingImg=null,pendingImg2=[],curImg=0;
let artifactNS=null,assetsNS=null;

/* ---------- estructura ---------- */
document.getElementById('app').innerHTML=`
<div class="topbar">Hecho a mano en España</div>
<header><div class="wrap">
  <a class="logo" href="/" aria-label="ByGadeba, inicio"><img src="${safeImg(D.logo)}" alt="ByGadeba"></a>
  <nav><span class="links" id="navlinks"><a href="/#catalogo">Catálogo</a><a href="/encargos" id="navEnc" hidden>Encargos con historia</a><a href="/como-funciona">Cómo funciona</a></span><button id="burger" class="burger" aria-label="Abrir menú" aria-expanded="false"><span></span><span></span><span></span></button><button id="cartBtn" class="cartb" aria-label="Mi pedido">Mi pedido <span id="cartN">0</span></button><button id="editBtn" hidden>Editar</button></nav>
</div></header>
<section class="intro wrap"><h1 id="h1"></h1><h2 id="h2"></h2></section>
<section class="looks" id="looks" aria-label="Piezas puestas"></section>
<section id="catalogo"><div class="wrap">
  <h2 class="sec">Catálogo</h2>
  <div class="cats" id="chipsT" role="group" aria-label="Tipo de pieza"></div>
  <div class="fbar"><label class="fsel"><span>Ocasión</span><select id="selO" aria-label="Ocasión"></select></label><label class="fsel"><span>Metal</span><select id="selM" aria-label="Metal"></select></label><p class="count" id="count"></p></div>
  <div class="grid" id="grid"></div>
</div></section>
<section id="encargos" hidden><div class="wrap">
  <h2 class="sec">Encargos con historia</h2>
  <p class="lead">Piezas únicas hechas a partir de pedacitos de vuestras historias.</p>
  <div class="enc" id="encList"></div>
  <p class="encinv">¿Tienes algo guardado con historia? <a href="${DM}">Cuéntamela</a></p>
  <p class="pgback"><a href="/#catalogo">← Volver al catálogo</a></p>
</div></section>
<section id="como-funciona"><div class="wrap">
  <h2 class="sec" id="howTitle"></h2><p class="lead" id="howLead"></p>
  <div class="opts" id="opts"></div>
  <p class="pgback"><a href="/#catalogo">← Volver al catálogo</a></p>
</div></section>
<section id="instagram"><div class="wrap">
  <h2 class="sec">Sígueme en Instagram</h2>
  <div class="igcard">
    <div class="ighead">
      <a class="igav" href="${IG}"><img src="${safeImg(D.logo)}" alt=""></a>
      <div class="igtxt"><b>@bygadeba</b><span>Pendientes hechos a mano</span><span class="igmut">Novedades, procesos de taller y cómo quedan puestos</span></div>
      <a class="igbtn" href="${IG}">Ver perfil</a>
    </div>
    <div class="iggrid" id="iggrid"></div>
  </div>
</div></section>
<footer><div class="wrap"><h2>Hecho a mano en España</h2><a href="${IG}">Conócenos</a>
  <nav class="flegal" id="flegal"></nav></div></footer>
<div id="ckb" class="ckb" role="dialog" aria-label="Cookies" hidden><p>Uso cookies de analítica de Google para saber cuánta gente visita la web y qué piezas gustan más. Solo se activan si las aceptas. <a href="#info" data-info="4">Más información</a></p><div class="ckbtns"><button type="button" id="ckNo">Rechazar</button><button type="button" id="ckYes">Aceptar</button></div></div>
<dialog id="idlg"><div class="form legal">
  <button class="btn x" id="iclose" aria-label="Cerrar">✕</button>
  <h3>Información</h3>
  <div class="ltabs" id="ltabs"></div>
  <div id="lbody"></div>
</div></dialog>

<dialog id="dlg"><button class="btn x" id="close" aria-label="Cerrar">✕</button>
  <div class="lb"><div class="gal"><div class="ph"><img id="dimg" alt=""></div><div class="thumbs" id="dthumbs"></div></div>
  <div class="info"><h3 id="dname"></h3><p id="dsub" class="dsub"></p><p id="dprice" class="dprice"></p><p id="dsep" class="dsep" hidden></p><p id="dmat" class="dmat"></p><p id="dstock" class="dstock" hidden></p><p id="dtags"></p><p id="ddesc"></p><p class="note">Hecho a mano: cada pieza es única y puede variar ligeramente respecto a la foto, sobre todo las perlas.</p>
  <div class="addbox" id="addbox"><div id="dmetal" class="seg"></div><button class="btn main" id="addCart">Añadir a mi pedido</button><p class="note" id="addok" hidden></p></div>
  <div class="nav"><button class="btn" id="prev">← Anterior</button><button class="btn" id="next">Siguiente →</button></div></div></div>
</dialog>

<dialog id="cdlg"><div class="form">
  <button class="btn x" id="cclose" aria-label="Cerrar">✕</button>
  <h3>Mi pedido</h3>
  <div id="citems"></div>
  <div class="ctot" id="ctot" hidden></div>
  <div id="cform">
    <label>Tu nombre<input type="text" id="cname" autocomplete="name"></label>
    <fieldset class="when"><legend>¿Lo necesitas antes de alguna fecha especial?</legend>
      <div class="seg" id="cwhen"><button type="button" data-w="fecha">Sí</button><button type="button" data-w="no">No</button></div>
      <input type="date" id="cdate" hidden>
      <p class="wmsg" id="wmsg" hidden></p>
      <p class="note">Cada pieza la hago a mano, así me organizo para que te llegue a tiempo. Necesito al menos 7 días para prepararla.</p></fieldset>
    <label>¿Algo que quieras contarme? (opcional)<textarea id="cnote" placeholder="Si es un regalo, una ocasión especial…"></textarea></label>
    <div class="steps">
      <p class="st"><b>Enviar por Instagram</b><br>Instagram no permite escribir el mensaje por ti. Al pulsar el botón se copia solo: en el chat, mantén pulsado y elige <b>Pegar</b>.</p>
      <label>Tu mensaje<textarea id="cmsg" readonly></textarea></label>
      <div class="row"><a class="btn main" id="sendIG" href="https://ig.me/m/bygadeba">Copiar y abrir Instagram</a><button class="btn" id="copyTxt">Solo copiar</button></div>
      <p class="note">Al enviar tu pedido aceptas las <a href="#info" data-info="1">condiciones de venta</a>.</p>
      <p class="st"><b>O por email</b><br>Se abre Gmail con el mensaje ya escrito a bygadeba@gmail.com.</p>
      <div class="row"><a class="btn" id="sendMail" href="#">Enviar por email</a></div>
    </div>
  </div>
</div></dialog>
<dialog id="sdlg"><div class="form">
  <button class="btn x" id="sclose" aria-label="Cerrar">✕</button>
  <h3>Carrito compartido</h3>
  <div id="sitems"></div>
  <div class="row end"><span class="sp"></span><button class="btn" id="sadd">Copiar a mi pedido</button><button class="btn main" id="sok">Ver catálogo</button></div>
</div></dialog>
<div id="ebar" hidden><div class="wrap">
  <span class="msg" id="emsg"></span>
  <button class="btn" id="addBtn">+ Añadir pieza</button>
  <button class="btn" id="txtBtn">Textos</button>
  <button class="btn" id="undoBtn">Descartar cambios</button>
  <button class="btn main" id="saveBtn">Guardar y publicar</button>
</div></div>

<dialog id="pdlg"><form class="form" id="pform" method="dialog">
  <h3 id="ptitle">Editar pieza</h3>
  <div class="pform">
    <div class="pic"><div id="ppic"></div>
      <span class="btn filebtn">Cambiar foto<input type="file" id="pfile" accept="image/*"></span>
      <p class="note">Mejor con fondo blanco o sin fondo.</p>
      <p class="wlab">Fotos puestas</p>
      <div id="ppic2" class="wlist"></div>
      <span class="btn filebtn">Añadir fotos puestas<input type="file" id="pfile2" accept="image/*" multiple></span>
      <p class="note">Opcional: puedes añadir varias. La primera sale al pasar el ratón; todas salen en el detalle. Usa ← → para cambiar el orden.</p></div>
    <div style="display:grid;gap:14px">
      <label>Nombre (ciudad)<input type="text" id="pname" required></label>
      <label>Subtítulo (en minúscula bajo el nombre)<input type="text" id="psub" placeholder="p. ej. gota roja"></label>
      <label>Descripción<textarea id="pdesc"></textarea></label>
      <fieldset id="ptipo"><legend>Tipo</legend></fieldset>
      <fieldset id="pocc"><legend>Ocasión</legend></fieldset>
      <fieldset id="pmetal"><legend>Metal</legend>
        <label><input type="radio" name="pm" value="d"> Dorado</label><label><input type="radio" name="pm" value="p"> Plateado</label><label><input type="radio" name="pm" value="b"> Dorado o plateado (se hace en los dos)</label></fieldset>
      <label>Precio (€)<input type="number" id="pprice" min="0" step="0.5" inputmode="decimal" placeholder="p. ej. 8 (vacío = sin precio)"></label>
      <label>Estado<select id="pstatus"><option value="ok">Disponible</option><option value="nostock">Sin stock ahora (se puede pedir, tardo más)</option><option value="sold">Vendida (se ve con etiqueta)</option><option value="off">Oculta (solo la ves tú)</option></select></label>
    </div>
  </div>
  <div class="row end">
    <button type="button" class="btn warn" id="pdel">Eliminar</button>
    <button type="button" class="btn" id="pup" title="Mover antes">← Mover</button>
    <button type="button" class="btn" id="pdown" title="Mover después">Mover →</button>
    <span class="sp"></span>
    <button type="button" class="btn" id="pcancel">Cancelar</button>
    <button type="submit" class="btn main" id="pok">Aplicar</button>
  </div>
</form></dialog>

<dialog id="tdlg"><form class="form" id="tform" method="dialog">
  <h3>Textos de la web</h3>
  <label>Título (H1)<input type="text" id="t_h1"></label>
  <label>Subtítulo (H2)<input type="text" id="t_h2"></label>
  <label>Título de "Cómo funciona"<input type="text" id="t_howTitle"></label>
  <label>Frase bajo el título<input type="text" id="t_howLead"></label>
  <div id="topts" style="display:grid;gap:14px"></div>
  <div class="row end"><span class="sp"></span><button type="button" class="btn" id="tcancel">Cancelar</button><button type="submit" class="btn main">Aplicar</button></div>
</form></dialog>
<div id="toast" hidden></div>`;

/* ---------- vista pública ---------- */
const desc=p=>[...p.tags.map(t=>TL[t]).filter(Boolean),p.metal=='b'?'':(ML[p.metal]||'Dorado')].filter(Boolean).join(' · ');
const metalLine=p=>p.metal=='b'?'Disponible en dorado y plateado':'';
function renderTexts(){
  $('h1').textContent=D.h1;$('h2').textContent=D.h2;$('howTitle').textContent=D.howTitle;$('howLead').textContent=D.howLead;
  $('opts').innerHTML=D.opts.map(o=>`<div class="opt"><span class="n">${esc(o.label)}</span><h3>${esc(o.title)}</h3><p class="big">${esc(o.big)}</p><p>${esc(o.text)}</p><a href="${DM}">Escribir a @bygadeba</a></div>`).join('');
}
$('chipsT').innerHTML=[['','Ver todo'],...TIPO].map(([k,l])=>{const f=safeImg((D.tipoFotos||{})[k]);return `<button data-t="${k}"><span class="ci${f&&f.includes('pulsera-')?' prod':''}">${f?`<img loading="lazy" src="${esc(f)}" alt="">`:''}</span><span class="cl">${l}</span></button>`}).join('');
$('selO').innerHTML=[['','Todas'],...OCC].map(([k,l])=>`<option value="${k}">${l}</option>`).join('');
$('selM').innerHTML=MET.map(([k,l])=>`<option value="${k}">${l}</option>`).join('');
function renderEnc(){const E=(D.encargos||[]).filter(x=>safeImg(x.img));$('encargos').hidden=$('navEnc').hidden=!E.length;$('encList').innerHTML=E.map(x=>`<article><img loading="lazy" src="${esc(safeImg(x.img))}" alt="${esc(x.title)}"><div><h3>${esc(x.title)}</h3>${String(x.text||'').split(/\n\s*\n/).map(t=>`<p>${esc(t)}</p>`).join('')}</div></article>`).join('')}
function renderLooks(){if(!$('looks'))return;const L=(D.looks||[]).filter(x=>safeImg(x.img)&&D.pieces.some(p=>p.id==x.id&&p.status!='off'));$('looks').hidden=!L.length;$('looks').innerHTML=`<div class="lk">${L.map(x=>{const p=D.pieces.find(q=>q.id==x.id);return `<button data-look="${esc(x.id)}"><img loading="lazy" src="${esc(safeImg(x.img))}" alt="${esc(p.name+(p.sub?', '+p.sub.toLowerCase():''))} (puesto)"><span>${esc(p.name)}</span></button>`}).join('')}</div>`}
if($('looks'))$('looks').onclick=e=>{const b=e.target.closest('[data-look]');if(!b)return;let k=list.findIndex(x=>x.p.id==b.dataset.look);if(k<0){tipo='';occ='';met='';render();k=list.findIndex(x=>x.p.id==b.dataset.look)}if(k<0)return;show(k);const lk=(D.looks||[]).find(x=>x.id==b.dataset.look);const j=imgsOf(list[k].p).indexOf(lk&&lk.img);setImg(j>0?j:1);dlg.showModal()};
function render(){
  list=D.pieces.map((p,i)=>({p,i})).filter(({p})=>(editing||p.status!='off')&&(!tipo||p.tags.includes(tipo))&&(!occ||p.tags.includes(occ))&&(!met||p.metal==met||p.metal=='b'));if(!editing)list=groupFam(list);
  document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==tipo));
  $('selO').value=occ;$('selM').value=met;$('selO').classList.toggle('on',!!occ);$('selM').classList.toggle('on',!!met);
  $('count').textContent=list.length+(list.length==1?' pieza':' piezas');
  renderLooks();renderEnc();$('grid').innerHTML=list.length?list.map(({p},k)=>`<div class="card ${p.status=='sold'?'sold':''} ${p.status=='off'?'off':''}"><div class="ph" data-k="${k}">${p.status!='ok'?`<span class="badge ${p.status}">${ST[p.status]}</span>`:''}<div class="trk">${imgsOf(p).map((u,j)=>`<img loading="lazy" class="${j?'worn':''}" src="${esc(safeImg(u))}" alt="${esc(p.name+(p.sub?', '+p.sub.toLowerCase():''))}${j?' (puesto)':''}">`).join('')}</div>${imgsOf(p).length>1?`<div class="dots">${imgsOf(p).map((_,j)=>`<i class="${j?'':'on'}"></i>`).join('')}</div><button class="arr prev" aria-label="Foto anterior">‹</button><button class="arr next" aria-label="Foto siguiente">›</button>`:''}</div><button class="open" data-k="${k}"><h3>${esc(p.name)}</h3>${p.sub?`<small class="sub">${esc(p.sub.toLowerCase())}</small>`:''}${hasP(p)?`<span class="price">${eur(p.price)}${p.sep>p.price?` <em class="sep">· por separado ${eur(p.sep)}</em>`:''}</span>`:''}<small>${esc(desc(p))}</small></button>${(canBuy(p)||p.status=='nostock')&&!editing?`<button class="qadd${canBuy(p)?'':' dis'}" data-a="${k}" aria-label="Añadir ${esc(p.name)} a mi pedido" title="Añadir a mi pedido"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 11.5v5M9.5 14h5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>`:''}</div>`).join(''):'<p class="empty">No hay piezas en esta categoría ahora mismo.</p>';
}
function fromHash(){const h=location.hash.slice(1);const pt=pathTipo();if(pt&&!TIPO.some(c=>c[0]==h)&&!OCC.some(c=>c[0]==h)&&!h.startsWith('pedido--')){tipo=pt;render();return}if(pt&&OCC.some(c=>c[0]==h)){tipo=pt;occ=h;render();return}if(h.startsWith('pedido--')){if(!$('grid').children.length)render();return}if(TIPO.some(c=>c[0]==h)){tipo=h;occ='';render()}else if(OCC.some(c=>c[0]==h)){occ=h;tipo='';render()}else render()}
function setHash(){const base=(tipo&&CATP[tipo])||(document.body.dataset.view?location.pathname:'/');const p=(location.pathname.startsWith('/pieza/')?'/':base)+location.search+(occ?'#'+occ:'');history.replaceState(null,'',p);document.title=tipo?TIPO.find(c=>c[0]==tipo)[1]+' hechos a mano | ByGadeba':'ByGadeba · Pendientes y joyas hechos a mano en España'}
$('chipsT').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;tipo=b.dataset.t;setHash();render()};
$('selO').onchange=e=>{occ=e.target.value;setHash();render()};
$('selM').onchange=e=>{met=e.target.value;render()};
const dlg=$('dlg');
let selMetal='d';
function setImg(i){const p=list[cur].p;const ims=imgsOf(p);curImg=Math.min(i,ims.length-1);$('dimg').src=safeImg(ims[curImg]);$('dimg').alt=p.name+(curImg?' puesto':'');$('dimg').classList.toggle('worn',curImg>0);$('dthumbs').innerHTML=ims.length>1?ims.map((u,j)=>`<button data-im="${j}" aria-pressed="${j==curImg}" aria-label="${j?'Puesto':'Detalle'}"><img src="${esc(safeImg(u))}" alt=""${j?' class="worn"':''}><span>${j?(ims.length>2?'Puesto '+j:'Puesto'):'Detalle'}</span></button>`).join(''):''}
$('dthumbs').onclick=e=>{const b=e.target.closest('[data-im]');if(b)setImg(+b.dataset.im)};
const famKey=p=>p.name.toLowerCase().replace(/^(collar|conjunto|pulsera)\s+/,'').replace(/\s+(rojo|roja|turquesa|lila|rosa|verde|azul|coral|plata|dorado|plateado)$/,'').trim();
const colKey=p=>(p.name.toLowerCase().match(/\s(rojo|roja|turquesa|lila|rosa|verde|azul|coral|plata)$/)||[,''])[1];
function groupFam(L){const out=[],seen=new Set();L.forEach(x=>{const k=famKey(x.p);if(seen.has(k))return;seen.add(k);const F=L.filter(y=>famKey(y.p)==k),cs=[];F.forEach(y=>{if(!cs.includes(colKey(y.p)))cs.push(colKey(y.p))});cs.forEach(c=>F.forEach(y=>{if(colKey(y.p)==c)out.push(y)}))});return out}
function matLine(p){const t=(p.desc||'').toLowerCase(),M=[];const add=(re,l)=>{if(re.test(t)&&!M.includes(l))M.push(l)};add(/acero/,'Acero inoxidable');add(/perla/,'perlas');add(/n[áa]car|nacarad/,'nácar');add(/concha/,'concha natural');add(/vidrio|cristalit/,'vidrio');add(/resina/,'resina');add(/piedr/,'piedra');add(/lentejuela/,'lentejuelas');M.push('hecho a mano');const s=M.join(' · ');return s.charAt(0).toUpperCase()+s.slice(1)}
function show(k){cur=(k+list.length)%list.length;const p=list[cur].p;if(!editing){if(urlBeforeDlg===null)urlBeforeDlg=location.pathname+location.search+location.hash;history.replaceState(null,'','/pieza/'+p.id);document.title=pieceTitle(p)}setImg(0);$('dname').textContent=p.name;$('dsub').textContent=(p.sub||'').toLowerCase();$('dtags').textContent=desc(p)+(p.status=='sold'?' · Vendida':'')+(metalLine(p)?'. '+metalLine(p):'');$('ddesc').textContent=p.desc;$('dprice').textContent=hasP(p)?eur(p.price):'';$('dsep').hidden=!(p.sep>p.price);$('dsep').textContent=p.sep>p.price?'Por separado, '+eur(p.sep):'';$('dmat').textContent=matLine(p);$('dstock').hidden=p.status!='nostock';$('dstock').textContent=NOSTOCK;drawAdd(p)}
$('grid').onclick=e=>{const a=e.target.closest('.qadd');if(a){quickAdd(+a.dataset.a,a);return}const ar=e.target.closest('.arr');if(ar){const t=ar.parentNode.querySelector('.trk');t.scrollBy({left:(ar.classList.contains('next')?1:-1)*t.clientWidth,behavior:'smooth'});return}const c=e.target.closest('.open,.ph');if(!c)return;const k=+c.dataset.k;if(editing)openPiece(list[k].i);else{show(k);dlg.showModal()}};
$('prev').onclick=()=>show(cur-1);$('next').onclick=()=>show(cur+1);$('close').onclick=()=>dlg.close();
dlg.onclick=e=>{if(e.target==dlg)dlg.close()};
dlg.addEventListener('keydown',e=>{if(e.key=='ArrowLeft')show(cur-1);if(e.key=='ArrowRight')show(cur+1)});
window.addEventListener('hashchange',fromHash);
const PAGES=['encargos','como-funciona'];
function route(){const h=location.hash.slice(1),pp=location.pathname.replace(/^\/|\/$/g,''),v=PAGES.includes(pp)?pp:PAGES.includes(h)?h:'';const was=document.body.dataset.view||'';document.body.dataset.view=v;
  document.querySelectorAll('#navlinks a').forEach(a=>a.classList.toggle('cur',a.getAttribute('href')==(v?'/'+v:'/#catalogo')));if(v)document.title=v=='encargos'?'Encargos con historia: joyas personalizadas hechas a mano | ByGadeba':'Cómo hacer un pedido | ByGadeba';
  if(v)window.scrollTo({top:0,behavior:'instant'});
  else if(was){const t=h&&document.getElementById(h);requestAnimationFrame(()=>t?t.scrollIntoView({behavior:'instant'}):window.scrollTo({top:0,behavior:'instant'}))}}
window.addEventListener('hashchange',route);route();
/* Navegación con URLs reales (sin recargar la página) */
function goPath(href){const u=new URL(href,location.origin);history.pushState(null,'',u.pathname+u.search+u.hash);if(dlg.open)dlg.close();const pt=pathTipo();if(pt){tipo=pt;occ='';render()}else if(u.pathname=='/'&&!u.hash){tipo='';occ='';render()}route();if(u.hash&&!PAGES.includes(u.hash.slice(1))){const t=document.getElementById(u.hash.slice(1));if(t)t.scrollIntoView({behavior:'smooth'})}}
document.addEventListener('click',e=>{if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;const a=e.target.closest('a[href^="/"]');if(!a||a.target=='_blank'||a.hasAttribute('data-info'))return;const u=new URL(a.href);if(u.origin!=location.origin)return;if(/^\/(|encargos|como-funciona|pendientes-largos|pendientes-de-aro|pendientes-cortos|collares|pulseras|conjuntos)$/.test(u.pathname)){e.preventDefault();document.body.classList.remove('menu');goPath(a.href)}});
window.addEventListener('popstate',()=>{const pt=pathTipo();tipo=pt;if(!location.hash)occ='';render();route();const m=location.pathname.match(/^\/pieza\/([a-z0-9-]+)$/);if(m)openPieceUrl(m[1]);else if(dlg.open)dlg.close()});
/* Ficha de pieza con su propia URL: /pieza/<id> */
function openPieceUrl(id){let k=list.findIndex(x=>x.p.id==id);if(k<0){tipo='';occ='';met='';render();k=list.findIndex(x=>x.p.id==id)}if(k<0)return;show(k);if(!dlg.open)dlg.showModal()}
dlg.addEventListener('close',()=>{if(urlBeforeDlg!==null){history.replaceState(null,'',urlBeforeDlg);urlBeforeDlg=null;route()}});
{const m=location.pathname.match(/^\/pieza\/([a-z0-9-]+)$/);if(m){urlBeforeDlg='/';setTimeout(()=>openPieceUrl(m[1]),0)}}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href')==location.hash&&PAGES.includes(location.hash.slice(1)))window.scrollTo({top:0,behavior:'smooth'})});
$('grid').addEventListener('scroll',e=>{const t=e.target;if(!t.classList||!t.classList.contains('trk'))return;const i=Math.round(t.scrollLeft/t.clientWidth);t.parentNode.querySelectorAll('.dots i').forEach((d,j)=>d.classList.toggle('on',j==i))},true);
const setHH=()=>document.documentElement.style.setProperty('--hh',document.querySelector('header').getBoundingClientRect().bottom+'px');addEventListener('scroll',setHH,{passive:true});addEventListener('resize',setHH);
$('burger').onclick=()=>{setHH();const o=document.body.classList.toggle('menu');$('burger').setAttribute('aria-expanded',o)};
$('navlinks').onclick=e=>{if(e.target.closest('a'))document.body.classList.remove('menu')};
renderTexts();fromHash();
{const f=(D.feed||[]).filter(u=>safeImg(u));$('iggrid').innerHTML=f.length?f.map(u=>`<a href="${IG}" aria-label="Publicación de @bygadeba en Instagram"><img loading="lazy" class="worn" src="${esc(safeImg(u))}" alt="Publicación de @bygadeba"></a>`).join(''):''}
/* información legal */
{const L=D.legal||[];
 $('flegal').innerHTML=L.map((x,i)=>`<a href="#info" data-info="${i}">${esc(x.t)}</a>`).join('')+`${GA?`<a href="#" id="ckCfg">Cookies</a>`:''}<a href="mailto:bygadeba@gmail.com?subject=${encodeURIComponent('Desisto de mi pedido')}&body=${encodeURIComponent('Hola Ángela:\n\nTe comunico que desisto de mi contrato de venta de la siguiente pieza: \nPedido el (fecha): \nRecibido el (fecha): \nNombre: \nDirección: \n\nGracias.')}">Desistir del contrato</a>`;
 $('ltabs').innerHTML=L.map((x,i)=>`<button data-li="${i}">${esc(x.t)}</button>`).join('');
 const showL=i=>{$('ltabs').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j==i));$('lbody').innerHTML=(L[i]?.p||[]).map(t=>t.startsWith('## ')?`<h4>${esc(t.slice(3))}</h4>`:t.startsWith('- ')?`<p class="li">${esc(t.slice(2))}</p>`:`<p>${esc(t)}</p>`).join('');$('lbody').scrollTop=0};
 document.addEventListener('click',e=>{const a=e.target.closest('[data-info]');if(!a)return;e.preventDefault();document.body.classList.remove('menu');if(!$('idlg').open)$('idlg').showModal();showL(+a.dataset.info)});
 $('ltabs').onclick=e=>{const b=e.target.closest('[data-li]');if(b)showL(+b.dataset.li)};
 $('iclose').onclick=()=>$('idlg').close();$('idlg').onclick=e=>{if(e.target==$('idlg'))$('idlg').close()};}

/* ---------- pedido ---------- */
let cart=[];try{cart=JSON.parse(localStorage.getItem('bgd-cart')||'[]')}catch(e){}
const saveCart=()=>{try{localStorage.setItem('bgd-cart',JSON.stringify(cart))}catch(e){};$('cartN').textContent=cart.reduce((s,c)=>s+c.q,0)};
const byId=id=>D.pieces.find(p=>p.id==id);
cart=cart.filter(c=>byId(c.id)&&canBuy(byId(c.id)));saveCart();
function drawAdd(p){
  const can=canBuy(p)||p.status=='nostock';$('addbox').hidden=!can;$('addok').hidden=true;$('addCart').classList.toggle('dis',p.status=='nostock');$('addCart').textContent=p.status=='nostock'?'Sin stock por ahora':'Añadir a mi pedido';
  selMetal=p.metal=='p'?'p':'d';
  $('dmetal').innerHTML=p.metal=='b'?['d','p'].map(m=>`<button data-sm="${m}" aria-pressed="${m==selMetal}">${m=='d'?'Dorado':'Plateado'}</button>`).join(''):'';
}
$('dmetal').onclick=e=>{const b=e.target.closest('[data-sm]');if(!b)return;selMetal=b.dataset.sm;$('dmetal').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b))};
$('addCart').onclick=()=>{
  const p=list[cur].p;if(!canBuy(p)){$('addok').textContent=NOSTOCK;$('addok').hidden=false;return}const c=cart.find(c=>c.id==p.id&&c.m==selMetal);
  if(c)c.q++;else cart.push({id:p.id,m:selMetal,q:1});saveCart();
  $('addok').textContent='Añadido. Lo tienes en "Mi pedido", arriba.';$('addok').hidden=false;
};
const SITE=location.origin+location.pathname;
const cartCode=()=>'pedido--'+cart.map(c=>c.id+'-'+c.m+c.q).join('--');
function quickAdd(k,btn){
  const p=list[k].p,m=p.metal=='p'?'p':'d';if(!canBuy(p)){toast(NOSTOCK);return}const c=cart.find(c=>c.id==p.id&&c.m==m);
  if(c)c.q++;else cart.push({id:p.id,m,q:1});saveCart();
  btn.classList.add('ok');setTimeout(()=>btn.classList.remove('ok'),1200);
  toast(p.metal=='b'?`${p.name} añadido en dorado. Puedes cambiarlo a plateado en "Mi pedido".`:`${p.name} añadido a tu pedido.`);
}
function orderText(){
  const n=$('cname').value.trim(),note=$('cnote').value.trim();
  const L=['¡Hola! Te envío mi carrito de ByGadeba:',''];
  cart.forEach(c=>{const p=byId(c.id);L.push(`• ${p.name} (${c.m=='p'?'plateado':'dorado'})${c.q>1?' × '+c.q:''}${hasP(p)?' · '+eur(p.price*c.q):''}${p.status=='nostock'?' (sin stock ahora)':''}`)});
  const t=cartTotal();if(t.sum)L.push('',`Total: ${eur(t.sum)}${t.missing?' + piezas sin precio':''} (sin envío)`);
  const w=whenText();if(when=='no')L.push('','No lo necesito para ninguna fecha especial.');else if(w)L.push('','Lo necesito para el '+w+'.');
  if(note)L.push('',note);
  if(n)L.push('',n);
  return L.join('\n');
}
function cartTotal(){let sum=0,missing=0;cart.forEach(c=>{const p=byId(c.id);if(hasP(p))sum+=p.price*c.q;else missing++});return{sum,missing}}
function drawCart(){
  $('cform').hidden=!cart.length;
  $('citems').innerHTML=cart.length?cart.map((c,i)=>{const p=byId(c.id);return `<div class="citem"><img src="${esc(safeImg(p.img))}" alt=""><div><b>${esc(p.name)}</b>${hasP(p)?`<small class="cpr">${eur(p.price*c.q)}${p.status=='nostock'?' · <span class="ns">sin stock ahora</span>':''}</small>`:(p.status=='nostock'?'<small class="cpr"><span class="ns">sin stock ahora</span></small>':'')}${p.metal=='b'?`<div class="seg sm">${['d','p'].map(m=>`<button data-cm="${i}" data-m2="${m}" aria-pressed="${c.m==m}">${m=='d'?'Dorado':'Plateado'}</button>`).join('')}</div>`:`<small>${c.m=='p'?'Plateado':'Dorado'}</small>`}</div><div class="qty"><button class="btn" data-q="${i}" data-d="-1" aria-label="Quitar uno">−</button><span>${c.q}</span><button class="btn" data-q="${i}" data-d="1" aria-label="Añadir uno">+</button></div></div>`}).join(''):'<p class="empty">Todavía no has añadido nada. Pulsa la bolsita de cualquier pieza del catálogo para añadirla.</p>';
  {const t=cartTotal();$('ctot').hidden=!cart.length||!t.sum;$('ctot').innerHTML=`<span>Total</span><b>${eur(t.sum)}${t.missing?' + piezas sin precio':''}</b><small>Envío aparte</small>`}
  updLinks();
}
function updLinks(){const t=orderText();$('cmsg').value=t;$('sendMail').href='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(MAIL)+'&su='+encodeURIComponent('Pedido ByGadeba')+'&body='+encodeURIComponent(t)}
$('citems').onclick=e=>{const mb=e.target.closest('[data-cm]');if(mb){const i=+mb.dataset.cm,c=cart[i],m=mb.dataset.m2;const o=cart.find((x,j)=>j!=i&&x.id==c.id&&x.m==m);if(o){o.q+=c.q;cart.splice(i,1)}else c.m=m;saveCart();drawCart();return}
  const b=e.target.closest('[data-q]');if(!b)return;const c=cart[+b.dataset.q];c.q+=+b.dataset.d;if(c.q<1)cart.splice(+b.dataset.q,1);saveCart();drawCart()};
['cname','cnote'].forEach(id=>$(id).oninput=updLinks);
let when='';
function whenText(){if(!when)return '';if(when=='no')return 'sin fecha especial';const v=$('cdate').value;if(!v||v<ymd(minDate()))return '';const [y,m,d]=v.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('es-ES',{day:'numeric',month:'long'})}
$('cwhen').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;when=when==b.dataset.w?'':b.dataset.w;$('cwhen').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.w==when));$('cdate').hidden=when!='fecha';$('wmsg').hidden=!when;$('wmsg').textContent=when=='no'?'¡Perfecto! En cuanto reciba tu pedido me pondré en contacto contigo para prepararlo y entregártelo lo antes posible.':when=='fecha'?'¡Genial! Elige la fecha y la tendré en cuenta para que te llegue a tiempo.':'';if(when=='fecha'){setDateLimits();$('cdate').focus()}updLinks()};
const ymd=t=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;
function minDate(){const t=new Date();t.setHours(0,0,0,0);t.setDate(t.getDate()+7);return t}
function setDateLimits(){const mn=minDate(),mx=new Date(mn);mx.setFullYear(mx.getFullYear()+1);$('cdate').min=ymd(mn);$('cdate').max=ymd(mx)}
function checkDate(){const v=$('cdate').value;if(!v)return;setDateLimits();if(v<$('cdate').min||v>$('cdate').max){$('cdate').value='';const mn=minDate();$('wmsg').hidden=false;$('wmsg').textContent='Necesito al menos 7 días para preparar tu pedido. Elige una fecha a partir del '+mn.toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})+'.'}else{$('wmsg').textContent='¡Genial! Elige la fecha y la tendré en cuenta para que te llegue a tiempo.'}}
$('cdate').onchange=$('cdate').onblur=()=>{checkDate();updLinks()};
async function copyOrder(){try{await navigator.clipboard.writeText(orderText());return true}catch(e){return false}}
$('sendIG').onclick=()=>{try{navigator.clipboard.writeText(orderText()).catch(()=>{})}catch(e){};toast('Mensaje copiado: en el chat mantén pulsado y elige Pegar.',8000)};
$('copyTxt').onclick=async()=>{if(await copyOrder()){$('copyTxt').textContent='✓ Copiado';setTimeout(()=>$('copyTxt').textContent='Solo copiar',2500)}else{$('cmsg').focus();$('cmsg').select();toast('Selecciona el texto del mensaje y cópialo a mano.')}};
$('cartBtn').onclick=()=>{drawCart();$('cdlg').showModal()};
$('cclose').onclick=()=>$('cdlg').close();
$('cdlg').onclick=e=>{if(e.target==$('cdlg'))$('cdlg').close()};
/* carrito compartido por enlace: #pedido--id-d1--id-p2 */
let shared=[];
function showShared(){
  const h=location.hash.slice(1);if(!h.startsWith('pedido--'))return;
  shared=h.slice(8).split('--').map(t=>{const m=t.match(/^(.+)-([dp])(\d+)$/);return m&&byId(m[1])&&canBuy(byId(m[1]))?{id:m[1],m:m[2],q:Math.min(99,+m[3]||1)}:null}).filter(Boolean);
  if(!shared.length)return;
  $('sitems').innerHTML=shared.map(c=>{const p=byId(c.id);return `<div class="citem"><img src="${esc(safeImg(p.img))}" alt=""><div><b>${esc(p.name)}</b><small>${c.m=='p'?'Plateado':'Dorado'}${p.status=='sold'?' · Vendida':''}</small></div><div class="qty"><span>× ${c.q}</span></div></div>`}).join('');
  $('sdlg').showModal();
}
$('sclose').onclick=$('sok').onclick=()=>{$('sdlg').close();history.replaceState(null,'',location.pathname+location.search)};
$('sadd').onclick=()=>{shared.forEach(s=>{const c=cart.find(c=>c.id==s.id&&c.m==s.m);if(c)c.q=Math.max(c.q,s.q);else cart.push({...s})});saveCart();$('sdlg').close();history.replaceState(null,'',location.pathname+location.search);toast('Añadido a tu pedido.')};
window.addEventListener('hashchange',showShared);
showShared();

/* ---------- modo edición ---------- */
function toast(t,ms=3500){const el=$('toast');el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>el.hidden=true,ms)}
function mark(){dirty++;updBar();render();renderTexts()}
function updBar(){$('emsg').textContent=dirty?`Modo edición · ${dirty} ${dirty==1?'cambio':'cambios'} sin publicar`:'Modo edición · pulsa una pieza para editarla';$('saveBtn').disabled=!dirty;$('undoBtn').disabled=!dirty}
function setEditing(on){editing=on;document.body.classList.toggle('editing',on);$('ebar').hidden=!on;$('editBtn').textContent=on?'Salir de edición':'Editar';updBar();render()}
$('editBtn').onclick=()=>{if(editing&&dirty&&!window.__leave){toast('Tienes cambios sin publicar: guárdalos o descártalos antes de salir.');return}setEditing(!editing)};
$('undoBtn').onclick=()=>{D=structuredClone(DATA);dirty=0;updBar();render();renderTexts();toast('Cambios descartados')};

$('ptipo').insertAdjacentHTML('beforeend',TIPO.map(([k,l])=>`<label><input type="checkbox" value="${k}"> ${l}</label>`).join(''));
$('pocc').insertAdjacentHTML('beforeend',OCC.map(([k,l])=>`<label><input type="checkbox" value="${k}"> ${l}</label>`).join(''));
function picPreview(src){$('ppic').innerHTML=src?`<img src="${esc(src)}" alt="">`:'Sin foto todavía'}
function picPreview2(){const W=pendingImg2;$('ppic2').innerHTML=W.length?W.map((src,j)=>`<figure><img src="${esc(src)}" alt=""><span class="wn">${j+1}</span><div class="wb">${j?`<button type="button" data-wm="${j}" aria-label="Mover antes">←</button>`:''}${j<W.length-1?`<button type="button" data-wm="${j+1}" aria-label="Mover después">→</button>`:''}<button type="button" data-wd="${j}" aria-label="Quitar foto">×</button></div></figure>`).join(''):'<p class="wempty">Sin fotos puestas</p>'}
function openPiece(i){
  editIdx=i;pendingImg=null;const p=i>=0?D.pieces[i]:{name:'',desc:'',tags:[],metal:'d',status:'ok',img:''};
  $('ptitle').textContent=i>=0?'Editar pieza':'Nueva pieza';
  $('pname').value=p.name;$('psub').value=p.sub||'';$('pdesc').value=p.desc;$('pstatus').value=p.status;$('pprice').value=hasP(p)?p.price:'';
  document.querySelectorAll('#ptipo input,#pocc input').forEach(c=>c.checked=p.tags.includes(c.value));
  $('pmetal').querySelectorAll('input').forEach(r=>r.checked=r.value==p.metal);
  picPreview(safeImg(p.img));$('pfile').value='';pendingImg2=imgsOf(p).slice(1);picPreview2();$('pfile2').value='';
  $('pdel').hidden=$('pup').hidden=$('pdown').hidden=i<0;
  $('pdlg').showModal();
}
$('addBtn').onclick=()=>openPiece(-1);
$('pcancel').onclick=()=>$('pdlg').close();

/* foto: se ajusta a 4:5 con fondo blanco y se sube */
async function prepImage(file){
  const bmp=await createImageBitmap(file);
  const W=720,H=900,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,W,H);
  const s=Math.min(W*.92/bmp.width,H*.92/bmp.height);const w=bmp.width*s,h=bmp.height*s;
  x.drawImage(bmp,(W-w)/2,(H-h)/2,w,h);
  return await new Promise(r=>c.toBlob(r,'image/webp',.82));
}
$('pfile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  $('ppic').textContent='Preparando foto…';$('pok').disabled=true;
  try{const blob=await prepImage(f);pendingImg=await new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(blob)});picPreview(pendingImg)}
  catch(err){picPreview(editIdx>=0?safeImg(D.pieces[editIdx].img):'');toast('No se ha podido subir la foto: '+(err?.message||'inténtalo otra vez'))}
  finally{$('pok').disabled=false}
};
async function prepWorn(file){
  const bmp=await createImageBitmap(file);
  const W=720,H=900,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const s=Math.max(W/bmp.width,H/bmp.height);const w=bmp.width*s,h=bmp.height*s;
  x.drawImage(bmp,(W-w)/2,(H-h)/2,w,h);
  return await new Promise(r=>c.toBlob(r,'image/webp',.85));
}
$('pfile2').onchange=async e=>{
  const fs=[...e.target.files];if(!fs.length)return;
  $('pok').disabled=true;toast('Preparando '+(fs.length>1?fs.length+' fotos':'la foto')+'…');
  for(const f of fs){try{const blob=await prepWorn(f);pendingImg2.push(await new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(blob)}));picPreview2()}
  catch(err){toast('No se ha podido preparar una foto: '+(err?.message||'inténtalo otra vez'))}}
  $('pfile2').value='';$('pok').disabled=false;
};
$('ppic2').onclick=e=>{const d=e.target.closest('[data-wd]'),m=e.target.closest('[data-wm]');
  if(d){pendingImg2.splice(+d.dataset.wd,1);picPreview2()}
  else if(m){const j=+m.dataset.wm;[pendingImg2[j-1],pendingImg2[j]]=[pendingImg2[j],pendingImg2[j-1]];picPreview2()}};
$('pform').onsubmit=e=>{
  e.preventDefault();
  const name=$('pname').value.trim();if(!name){$('pname').focus();return}
  const tags=[...document.querySelectorAll('#ptipo input:checked,#pocc input:checked')].map(c=>c.value);
  const metal=$('pmetal').querySelector('input:checked')?.value||'d';
  if(editIdx<0&&!pendingImg){toast('Añade una foto para la pieza nueva.');return}
  const base=editIdx>=0?D.pieces[editIdx]:{id:'p'+Date.now().toString(36)};
  const p={...base,name,sub:$('psub').value.trim(),desc:$('pdesc').value.trim(),tags,metal,status:$('pstatus').value,img:pendingImg||base.img};{const v=parseFloat(($('pprice').value||'').replace(',','.'));if(v>0)p.price=v;else delete p.price}
  if(pendingImg2.length>1)p.img2=[...pendingImg2];else if(pendingImg2.length)p.img2=pendingImg2[0];else delete p.img2;
  if(editIdx>=0)D.pieces[editIdx]=p;else D.pieces.unshift(p);
  $('pdlg').close();mark();
};
function move(d){const j=editIdx+d;if(j<0||j>=D.pieces.length)return;const a=D.pieces;[a[editIdx],a[j]]=[a[j],a[editIdx]];editIdx=j;mark();toast('Pieza movida '+(d<0?'antes':'después'),1500)}
$('pup').onclick=()=>move(-1);$('pdown').onclick=()=>move(1);
$('pdel').onclick=()=>{
  if($('pdel').dataset.sure!='1'){$('pdel').dataset.sure='1';$('pdel').textContent='¿Seguro? Pulsa otra vez';setTimeout(()=>{$('pdel').dataset.sure='';$('pdel').textContent='Eliminar'},4000);return}
  $('pdel').dataset.sure='';$('pdel').textContent='Eliminar';
  D.pieces.splice(editIdx,1);$('pdlg').close();mark();toast('Pieza eliminada. Si te equivocas, pulsa "Descartar cambios".');
};

/* textos */
const OF=[['label','Etiqueta'],['title','Pregunta'],['big','Frase destacada'],['text','Texto']];
$('txtBtn').onclick=()=>{
  ['h1','h2','howTitle','howLead'].forEach(k=>$('t_'+k).value=D[k]);
  $('topts').innerHTML=D.opts.map((o,i)=>`<fieldset style="display:grid;gap:10px"><legend>Opción ${i+1}</legend>${OF.map(([k,l])=>`<label style="color:var(--soft)">${l}<input type="text" data-o="${i}" data-k="${k}" value="${esc(o[k])}"></label>`).join('')}</fieldset>`).join('');
  $('tdlg').showModal();
};
$('tcancel').onclick=()=>$('tdlg').close();
$('tform').onsubmit=e=>{
  e.preventDefault();
  ['h1','h2','howTitle','howLead'].forEach(k=>D[k]=$('t_'+k).value.trim());
  $('topts').querySelectorAll('input').forEach(inp=>D.opts[+inp.dataset.o][inp.dataset.k]=inp.value.trim());
  $('tdlg').close();mark();
};

/* publicar: se reescribe index.html con los datos nuevos */
function buildDoc(data){
  const json=JSON.stringify(data).replace(/</g,'\\u003c');
  const css=document.getElementById('css').textContent;
  const code=document.getElementById('code').textContent;
  return HEAD+'<style id="css">'+css+'</style>\n</head>\n<body>\n<div id="app"></div>\n<script type="application/json" id="data">'+json+'<\/script>\n<script id="code">'+code+'<\/script>\n</body>\n</html>\n';
}
if(STATIC)$('saveBtn').textContent='Descargar catalogo.json';
function downloadData(){
  const blob=new Blob([JSON.stringify(D,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='catalogo.json';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  toast('Descargado. Sustituye datos/catalogo.json por este archivo y vuelve a desplegar la web.',9000);
}
$('saveBtn').onclick=async()=>{
  if(STATIC){downloadData();return}
  if(!artifactNS){toast('No se puede publicar desde aquí.');return}
  $('saveBtn').disabled=true;$('emsg').textContent='Publicando…';
  try{await artifactNS.publish(buildDoc(D));window.__leave=true;toast('Publicado. La web se recarga con los cambios.')}
  catch(err){
    const c=err?.code||err?.name||'';
    toast(c=='conflict'?'La web se había cambiado en otro sitio; se recarga con la última versión.':'No se ha podido publicar: '+(err?.message||'inténtalo otra vez'),6000);
    updBar();
  }
};

/* solo quien puede editar ve el botón */
if(STATIC){const k=decodeURIComponent((location.search||'').slice(1).split('&')[0]||'');if(k&&window.crypto&&crypto.subtle)crypto.subtle.digest('SHA-256',new TextEncoder().encode(k)).then(b=>{const x=[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('');if(x==='0db232aecba34c6bb26c86bb24d644d0ac779f88c3f3dc503127e5daa6185493')$('editBtn').hidden=false}).catch(()=>{})}
(async()=>{if(STATIC)return;
  try{
    const u=await claude.use('user');
    const can=(await u?.canEdit())??false;
    if(!can)return;
    artifactNS=await claude.use('artifact');
    if(artifactNS)$('editBtn').hidden=false;
  }catch(e){}
})();
// Ordenador: al pasar el ratón por la foto se ve la foto puesta
if(window.matchMedia('(hover:hover) and (pointer:fine)').matches){
  const go=(ph,i)=>{const t=ph&&ph.querySelector('.trk');if(t&&t.children.length>1)t.scrollTo({left:i*t.clientWidth,behavior:'instant'})};
  $('grid').addEventListener('mouseover',e=>{const ph=e.target.closest('.ph');if(ph&&!ph.contains(e.relatedTarget)&&!e.target.closest('.arr'))go(ph,1)});
  $('grid').addEventListener('mouseout',e=>{const ph=e.target.closest('.ph');if(ph&&!ph.contains(e.relatedTarget))go(ph,0)});
}
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;let u;try{u=new URL(a.href,location.href)}catch(_){return}if(/^https?:$/.test(u.protocol)&&u.host!=location.host){a.target='_blank';a.rel='noopener'}},true);
document.querySelectorAll('a[href^="http"]').forEach(a=>{if(new URL(a.href).host!=location.host){a.target='_blank';a.rel='noopener'}});
/* Google Analytics con consentimiento */
function loadGA(){if(!GA||window.gtag)return;window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});gtag('js',new Date());const sc=document.createElement('script');sc.async=true;if(GA.startsWith('GTM-')){dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});sc.src='https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(GA)}else{gtag('config',GA);sc.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(GA)}document.head.appendChild(sc)}
function ckGet(){try{return localStorage.getItem('bgd-cookies')}catch(e){return null}}
function ckSet(v){try{localStorage.setItem('bgd-cookies',v)}catch(e){}}
if(GA){const c=ckGet();if(c=='si')loadGA();else if(c!='no')$('ckb').hidden=false;
 $('ckYes').onclick=()=>{ckSet('si');$('ckb').hidden=true;loadGA()};
 $('ckNo').onclick=()=>{const was=ckGet()=='si';ckSet('no');$('ckb').hidden=true;if(was){document.cookie.split(';').forEach(k=>{const n=k.split('=')[0].trim();if(/^_ga/.test(n))['',location.hostname,'.'+location.hostname.replace(/^www\./,'')].forEach(d=>document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'+(d?';domain='+d:''))});location.reload()}};
 document.addEventListener('click',e=>{if(e.target.closest('#ckCfg')){e.preventDefault();$('ckb').hidden=false}})}
/* Eventos de Analytics (solo si se aceptaron las cookies) */
const track=(n,p)=>{try{if(window.gtag)gtag('event',n,p||{})}catch(e){}};
const itemOf=p=>({item_id:p.id,item_name:p.name,price:p.price,item_category:(p.tags||[])[0]||''});
const cartItems=()=>cart.map(c=>{const p=byId(c.id);return p?{...itemOf(p),quantity:c.q,item_variant:c.m=='p'?'plateado':'dorado'}:null}).filter(Boolean);
const cartValue=()=>cart.reduce((t,c)=>{const p=byId(c.id);return t+(p&&p.price?p.price*c.q:0)},0);
document.addEventListener('click',e=>{
  const t=e.target;
  if(t.closest('#addCart')){const p=list[cur]&&list[cur].p;if(p&&canBuy(p))track('add_to_cart',{currency:'EUR',value:p.price,items:[itemOf(p)]})}
  else if(t.closest('.qadd')){const k=+t.closest('.qadd').dataset.a,p=list[k]&&list[k].p;if(p&&canBuy(p))track('add_to_cart',{currency:'EUR',value:p.price,items:[itemOf(p)]})}
  else if(t.closest('#cartBtn'))track('view_cart',{currency:'EUR',value:cartValue(),items:cartItems()});
  else if(t.closest('#sendIG')||t.closest('#sendMail'))track('generate_lead',{currency:'EUR',value:cartValue(),method:t.closest('#sendIG')?'instagram':'email',items:cartItems()});
  else if(t.closest('.card .open,.card .ph'))setTimeout(()=>{const p=list[cur]&&list[cur].p;if(p&&$('dlg').open)track('view_item',{currency:'EUR',value:p.price,items:[itemOf(p)]})},0);
  else if(t.closest('[data-look]'))setTimeout(()=>{const p=list[cur]&&list[cur].p;if(p)track('view_item',{currency:'EUR',value:p.price,items:[itemOf(p)]})},0);
  else{const a=t.closest('a[href]');if(a&&/instagram\.com|ig\.me/.test(a.href))track('click_instagram',{link_url:a.href})}
},true);
}
