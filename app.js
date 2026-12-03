const KEY='confirma-entrega-sessions-v1';
const URLS={
  '99Food':'https://food-b-h5.99app.com/pt-BR/v2/confirmation-entrega',
  'iFood':'https://confirmacao-entrega-propria.ifood.com.br/'
};
let sessions=load(); let active=0;
const $=s=>document.querySelector(s);
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}}
function save(){localStorage.setItem(KEY,JSON.stringify(sessions));}
function add(platform){sessions.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),platform});active=sessions.length-1;save();render()}
function remove(i){if(sessions.length===1){alert('Mantenha pelo menos uma entrega aberta.');return} sessions.splice(i,1);active=Math.min(active,sessions.length-1);save();render()}
function openPortal(platform){const url=URLS[platform];const tab=window.open(url,'_blank');if(!tab||tab.closed)window.location.assign(url)}
function render(){
  $('#count').textContent=sessions.length?`(${sessions.length})`:'';
  const box=$('#sessions');box.innerHTML='';
  sessions.forEach((s,i)=>{const el=document.createElement('div');el.className=`session ${s.platform==='iFood'?'ifood':'food99'} ${i===active?'active':''}`;
    const main=document.createElement('button');main.className='session-main';main.textContent=`${i+1} · ${s.platform}`;main.onclick=()=>{active=i;render()};
    const open=document.createElement('button');open.className='session-open';open.textContent='Abrir';open.onclick=()=>openPortal(s.platform);
    const close=document.createElement('button');close.className='session-close';close.textContent='×';close.setAttribute('aria-label','Fechar entrega');close.onclick=()=>remove(i);
    el.append(main,open,close);box.append(el)});
}
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>add(b.dataset.add));
$('#maps').onclick=()=>{const q=$('#address').value.trim();if(!q){$('#address').focus();return}location.href=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`};
$('#voice').onclick=()=>{
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition){alert('Seu navegador não oferece ditado por voz nesta página. Use o microfone do teclado.');return}
  const r=new Recognition();r.lang='pt-BR';r.interimResults=false;r.maxAlternatives=1;
  $('#voice').textContent='●';r.onresult=e=>{$('#address').value=e.results[0][0].transcript};
  r.onerror=()=>alert('Não consegui ouvir. Verifique a permissão do microfone e tente novamente.');
  r.onend=()=>{$('#voice').textContent='🎙'};r.start();
};
$('#help').onclick=()=>$('#help-dialog').showModal();$('#close-help').onclick=()=>$('#help-dialog').close();
const PIX_KEY='319.642.458-85';
$('#donate').onclick=()=>$('#donation-dialog').showModal();
$('#close-donation').onclick=()=>$('#donation-dialog').close();
$('#copy-pix').onclick=async()=>{try{await navigator.clipboard.writeText(PIX_KEY)}catch{const t=document.createElement('textarea');t.value=PIX_KEY;document.body.append(t);t.select();document.execCommand('copy');t.remove()}$('#copy-pix').textContent='Chave Pix copiada!';setTimeout(()=>$('#copy-pix').textContent='Copiar chave Pix',1800)};
if(!sessions.length)add('99Food');else render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{});
