// Pesagem Folly no site: imita o window.claude.use('db') do app antigo, guardando tudo no Supabase (com PIN).
(function(){
var SB='https://wdolrryhorrhkjjttqdv.supabase.co',KEY='sb_publishable_VTQI62QROEpWNXeBOtUUWA_vY7n91us';
var PIN='';try{PIN=localStorage.getItem('follyPin')||''}catch(e){}if(PIN&&PIN.indexOf('\n')<0)PIN='';
// já entrou pelo Acesso interno (frutasfolly.com.br/interno.html): usa o mesmo login
{try{var ses=JSON.parse(localStorage.getItem('fcSes')||'null');if(ses&&ses.nome&&ses.pin&&((ses.perm||[]).indexOf('pesagem')>=0||(ses.perm||[]).indexOf('caixas')>=0||(ses.perm||[]).indexOf('so_caixas')>=0)){PIN=ses.nome+'\n'+ses.pin;localStorage.setItem('follyPin',PIN)}else if(ses&&ses.pin&&ses.perm){PIN='';localStorage.removeItem('follyPin')}}catch(e){}}
// volta para o app único (Acesso interno)
{var poeVolta=function(){var h=document.querySelector('header');if(!h||document.getElementById('voltaInt'))return;var a=document.createElement('a');a.id='voltaInt';a.href='/interno.html';a.textContent='←';a.setAttribute('aria-label','Voltar ao Acesso interno');a.style.cssText='color:#fff;text-decoration:none;font-size:26px;padding:6px 8px';h.insertBefore(a,h.firstChild)};if(document.body)poeVolta();document.addEventListener('DOMContentLoaded',poeVolta)}
window.follyUsuario=function(){return PIN.split('\n')[0]};
function rpc(fn,args){return fetch(SB+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify(Object.assign({p_pin:PIN},args||{}))})
 .then(function(r){return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){}if(!r.ok){var m=(j&&(j.message||j.hint))||('erro '+r.status);if(/senha errada/.test(m))pedePin(true);var er=new Error(m);er.code=r.status;throw er}return j})})}
window.sbRpc=rpc;

// ---------- tela do PIN ----------
var pinOk=null,pinRes=null;var pinPronto=new Promise(function(r){pinRes=r});
function pedePin(errado){try{localStorage.removeItem('follyPin')}catch(e){}PIN='';mostraPin(errado)}
function mostraPin(errado){
 var o=document.getElementById('pinTela');
 if(!o){o=document.createElement('div');o.id='pinTela';
  o.innerHTML='<form style="background:#fff;color:#111;border-radius:18px;padding:22px;width:min(92vw,360px);display:grid;gap:12px;font-family:system-ui,sans-serif">'+
  '<b style="font-size:22px">Pesagem Folly</b><label style="display:grid;gap:4px;font-size:16px">Nome<input id="pinNome" autocomplete="username" autocapitalize="words" style="font-size:24px;padding:10px 12px;border:2px solid #f26b1d;border-radius:12px"></label><span style="font-size:16px">Senha</span>'+
  '<input id="pinIn" type="password" inputmode="numeric" autocomplete="current-password" style="font-size:28px;padding:10px 12px;border:2px solid #f26b1d;border-radius:12px">'+
  '<span id="pinMsg" style="color:#c0262d;font-weight:700;min-height:20px"></span>'+
  '<button style="background:#f26b1d;color:#fff;font-size:22px;font-weight:800;border:0;border-radius:12px;min-height:60px">ENTRAR</button></form>';
  o.style.cssText='position:fixed;inset:0;background:#000c;display:grid;place-items:center;z-index:9999';
  document.body.appendChild(o);
  o.querySelector('form').onsubmit=function(e){e.preventDefault();var nm=document.getElementById('pinNome').value.trim(),sh=document.getElementById('pinIn').value.trim();if(!nm||!sh)return;var v=nm+'\n'+sh;
   PIN=v;fetch(SB+'/rest/v1/rpc/pes_login',{method:'POST',headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({p_pin:v})})
   .then(function(r){return r.json()}).then(function(ok){if(ok===true){try{localStorage.setItem('follyPin',v)}catch(x){}o.remove();pinRes();todos.forEach(function(c){carga(c,true)})}else{document.getElementById('pinMsg').textContent='Nome ou senha errados'}})
   .catch(function(){document.getElementById('pinMsg').textContent='Sem internet. Tente de novo.'})}}
 document.getElementById('pinMsg').textContent=errado?'Acesso não liberado ou senha trocada. Entre de novo.':'';
 setTimeout(function(){var i=document.getElementById('pinNome');if(i)i.focus()},50)}
function iniciaPin(){if(PIN)pinRes();else mostraPin(false)}
if(document.body)iniciaPin();else document.addEventListener('DOMContentLoaded',iniciaPin);

// ---------- cache das coleções ----------
var cache={},carregado={},ouv={},docOuv={},todos=[],desde=null,LS='follyDb:';
function col(c){if(!cache[c]){cache[c]=new Map();try{var x=JSON.parse(localStorage.getItem(LS+c)||'null');if(x)Object.keys(x).forEach(function(k){cache[c].set(k,x[k])})}catch(e){}}return cache[c]}
var salvaTm={};function guardaLocal(c){clearTimeout(salvaTm[c]);salvaTm[c]=setTimeout(function(){var o={};col(c).forEach(function(v,k){o[k]=v});try{localStorage.setItem(LS+c,JSON.stringify(o))}catch(e){}},800)}
function snapCol(c,filtro){var docs=[];col(c).forEach(function(v,k){if(!filtro||filtro(v))docs.push(mkDoc(k,v))});return {docs:docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false},forEach:function(f){docs.forEach(f)}}}
function mkDoc(id,v){return {id:id,exists:v!==undefined,data:function(){return v===undefined?undefined:JSON.parse(JSON.stringify(v))}}}
function avisa(c){(ouv[c]||[]).forEach(function(o){try{o.cb(snapCol(c,o.f))}catch(e){console.error(e)}});
 Object.keys(docOuv).forEach(function(p){var i=p.indexOf('/');if(p.slice(0,i)!==c)return;var v=col(c).get(p.slice(i+1));docOuv[p].forEach(function(cb){try{cb(mkDoc(p.slice(i+1),v))}catch(e){}})})}
function aplica(linhas){var mud={};(linhas||[]).forEach(function(r){var m=col(r.col);if(r.apagado)m.delete(r.id);else m.set(r.id,r.data);mud[r.col]=1;if(!desde||r.atualizado>desde)desde=r.atualizado});Object.keys(mud).forEach(function(c){guardaLocal(c);avisa(c)});return mud}
function carga(c,forca){if(carregado[c]&&!forca)return carregado[c];
 carregado[c]=pinPronto.then(function(){return rpc('pes_ler',{p_cols:[c],p_desde:null})}).then(function(l){var m=col(c),vivos=new Set();(l||[]).forEach(function(r){if(!r.apagado)vivos.add(r.id)});m.forEach(function(v,k){if(!vivos.has(k))m.delete(k)});aplica(l);if(!desde)desde=new Date(Date.now()-600000).toISOString();guardaLocal(c);avisa(c)}).catch(function(e){carregado[c]=null;throw e});
 if(todos.indexOf(c)<0)todos.push(c);return carregado[c]}
function poll(){if(!PIN||!todos.length||!desde)return;var d=new Date(Date.parse(desde)-3000).toISOString();rpc('pes_ler',{p_cols:todos,p_desde:d}).then(function(l){var novos=(l||[]).filter(function(r){var v=col(r.col).get(r.id);return r.apagado?v!==undefined:JSON.stringify(v)!==JSON.stringify(r.data)});aplica(novos);if(l&&l.length){var mx=l[l.length-1].atualizado;if(mx>desde)desde=mx}}).catch(function(){})}
setInterval(poll,4000);document.addEventListener('visibilitychange',function(){if(!document.hidden)poll()});
function grava(c,id,v,apagar){var m=col(c);if(apagar)m.delete(id);else m.set(id,JSON.parse(JSON.stringify(v)));guardaLocal(c);avisa(c);
 return pinPronto.then(function(){return rpc('pes_gravar',{p_col:c,p_id:String(id),p_data:apagar?null:v,p_apagar:!!apagar})})}
function ref(path){var i=path.indexOf('/'),c=path.slice(0,i),id=path.slice(i+1);
 return {id:id,get:function(){return carga(c).catch(function(){}).then(function(){return mkDoc(id,col(c).get(id))})},
  set:function(v){return grava(c,id,v,false)},update:function(v){return grava(c,id,Object.assign({},col(c).get(id)||{},v),false)},delete:function(){return grava(c,id,null,true)},
  onSnapshot:function(cb,err){(docOuv[path]=docOuv[path]||[]).push(cb);if(col(c).size)setTimeout(function(){cb(mkDoc(id,col(c).get(id)))},0);carga(c).catch(function(e){if(err)err(e)});return function(){docOuv[path]=docOuv[path].filter(function(x){return x!==cb})}}}}
function colRef(c,f){var q={where:function(campo,op,val){var g=function(v){var x=v&&v[campo];return op==='>='?x>=val:op==='<='?x<=val:op==='>'?x>val:op==='<'?x<val:op==='!='?x!==val:x===val};return colRef(c,f?function(v){return f(v)&&g(v)}:g)},
  doc:function(id){return ref(c+'/'+id)},get:function(){return carga(c).catch(function(){}).then(function(){return snapCol(c,f)})},
  onSnapshot:function(cb,err){var o={cb:cb,f:f};(ouv[c]=ouv[c]||[]).push(o);if(col(c).size)setTimeout(function(){cb(snapCol(c,f))},0);carga(c).catch(function(e){if(err)err(e)});return function(){ouv[c]=ouv[c].filter(function(x){return x!==o})}}};return q}
var db={collection:function(c){return colRef(c)},doc:function(p){return ref(p)}};

// ---------- salvar arquivo (imagem das caixas, PDF) ----------
var downloads={save:function(o){var b=o.data instanceof Blob?o.data:new Blob([o.data]);var f=new File([b],o.filename||'arquivo',{type:b.type||'application/octet-stream'});
 if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f]}).catch(function(e){if(e&&e.name==='AbortError'){var x=new Error('cancelado');x.code='declined';throw x}baixa()});return Promise.resolve(baixa());
 function baixa(){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=o.filename||'arquivo';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000)}}};

// ---------- tablet: traz os dados que estavam guardados no app antigo (1ª vez) ----------
var ehTablet=/FollyPesagem/.test(navigator.userAgent)||/[?&]importar=1/.test(location.search);
var jaMig=false;try{jaMig=!!localStorage.getItem('follyMigrado')}catch(e){}
if(ehTablet&&!jaMig)pinPronto.then(function(){return rpc('pes_ler',{p_cols:['migracao'],p_desde:null})}).then(function(l){
 var t=(l||[]).filter(function(r){return r.data&&r.data.ls&&(r.data.tablet||/[?&]importar=1/.test(location.search))}).sort(function(a,b){return String(a.data.em).localeCompare(String(b.data.em))}).pop();
 try{localStorage.setItem('follyMigrado',t?t.id:'nada')}catch(e){}if(!t)return;
 Object.keys(t.data.ls).forEach(function(k){if(k==='follyPin'||k==='follyMigrado'||/^follyDb:/.test(k))return;try{localStorage.setItem(k,t.data.ls[k])}catch(e){}});
 var pals={};try{pals=JSON.parse(t.data.ls.pesPals||'{}')||{}}catch(e){}
 return carga('pallets').catch(function(){}).then(function(){var ps=Object.keys(pals).map(function(c){var p=pals[c],d=col('pallets').get(c);if(d&&(d.mod||0)>=(p.mod||0))return null;return rpc('pes_gravar',{p_col:'pallets',p_id:c,p_data:p,p_apagar:false}).catch(function(){})});return Promise.all(ps)}).then(function(){location.reload()})}).catch(function(){});
// no site ninguém abre os ajustes (taras, balança, impressora, funcionários)
(function(){var st=document.createElement('style');st.id='semCfg';st.textContent='#bCfg{display:none!important}';(document.head||document.documentElement).appendChild(st);
 document.addEventListener('click',function(e){if(document.getElementById('semCfg')&&e.target.closest&&e.target.closest('#bCfg')){e.stopImmediatePropagation();e.preventDefault()}},true)})();
// perfil "caixas": só as abas CAIXAS e INVENTÁRIO; perfil "so_caixas": só CAIXAS
var stPerf=null;function aplicaPerfil(pf){try{localStorage.setItem('follyPerfil',pf||'')}catch(e){}
 if(pf==='caixas'||pf==='so_caixas'){if(stPerf&&stPerf.dataset.pf!==pf){stPerf.remove();stPerf=null}if(!stPerf){stPerf=document.createElement('style');stPerf.dataset.pf=pf;stPerf.textContent=(pf==='so_caixas'?'header .tab:not(#tCx)':'header .tab:not(#tCx):not(#tCam)')+',.passos{display:none!important}';(document.head||document.documentElement).appendChild(stPerf)}
  var vai=function(){var b=document.getElementById('tCx');if(b)b.click()};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(vai,50)});else setTimeout(vai,50)}
 else if(stPerf){stPerf.remove();stPerf=null}
 var sc=document.getElementById('semCfg');if(pf==='admin'){if(sc)sc.remove()}else if(!sc&&document.head){sc=document.createElement('style');sc.id='semCfg';sc.textContent='#bCfg{display:none!important}';document.head.appendChild(sc)}}
try{aplicaPerfil(localStorage.getItem('follyPerfil')||'')}catch(e){}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('header .tab');if(t&&t.id!=='tCx'&&(t.id!=='tCam'||stPerf&&stPerf.dataset.pf==='so_caixas')&&stPerf){e.stopImmediatePropagation();e.preventDefault()}},true);
pinPronto.then(function(){return rpc('pes_perfil',{})}).then(function(pf){aplicaPerfil(pf)}).catch(function(){});
window.claude={site:true,use:function(n){return n==='db'?Promise.resolve(db):n==='downloads'?Promise.resolve(downloads):Promise.resolve(null)}};
})();
