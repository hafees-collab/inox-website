import {firebaseConfig as C} from './firebase-config.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getFirestore,doc,getDoc,getDocs,collection,query,where,addDoc} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
const $=(s,r=document)=>[...r.querySelectorAll(s)],page=document.body.dataset.page;
const show=()=>document.documentElement.classList.remove('ld');
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const MAT={wooden:'Wooden Door',steel:'Steel Door',frp:'FRP Door',pvc:'PVC Door'};
let db;
try{if(!C.apiKey.startsWith('PASTE'))db=getFirestore(initializeApp(C))}catch(e){}

async function load(){
  const [s,t,im,pr]=await Promise.all([
    getDoc(doc(db,'site','settings')),getDoc(doc(db,'site','texts')),
    getDocs(query(collection(db,'images'),where('p','==',page))),getDocs(collection(db,'products'))]);
  const S=s.data()||{},T=t.data()||{},P=pr.docs.map(d=>d.data()).sort((a,b)=>b.t-a.t);
  // owner-edited texts and photos
  $('[data-e]').forEach(e=>{if(T[e.dataset.e]!=null)e.textContent=T[e.dataset.e]});
  im.forEach(d=>{const i=document.querySelector('[data-i="'+d.id+'"]');if(i)i.src=d.data().d});
  // doors: replace the sample cards once the owner has added doors (or saved settings)
  const first=document.querySelector('#doors-grid article,#featured-doors article'),grid=first&&first.parentElement;
  if(grid&&(P.length||s.exists())){
    const tpl=first.cloneNode(true);grid.innerHTML='';
    (page=='h'?P.slice(0,6):P).forEach(p=>{
      const a=tpl.cloneNode(true),img=a.querySelector('img'),l=a.querySelector('footer a'),lab=a.querySelector('header span');
      a.dataset.material=p.m;img.src=p.i;img.alt=p.n;
      a.querySelector('h2,h3').textContent=p.n;a.querySelector('header p').textContent=p.d||'';
      if(lab)lab.textContent=MAT[p.m]||'';
      l.href=l.href.replace(/text=.*/,'text='+encodeURIComponent('Hello inox, I would like to enquire about the '+p.n+'.'));
      grid.append(a)});
    if(!P.length)grid.innerHTML='<p class="font-body text-body-lg">New doors coming soon.</p>';
    const c=document.getElementById('product-count'),n=P.length;
    if(c)c.textContent='Showing '+n+(n==1?' door':' doors');
  }
  // shop details
  const ph=(S.phone||'').replace(/\D/g,''),wa=(S.whatsapp||'').replace(/\D/g,'');
  if(ph)$('a[href^="tel:"]').forEach(a=>{a.href='tel:+'+ph;a.textContent=S.phone});
  if(wa){$('a[href*="wa.me/"]').forEach(a=>a.href=a.href.replace(/wa\.me\/\d+/,'wa.me/'+wa));
    $('[data-b="wl"]').forEach(a=>a.textContent=S.whatsapp+' (WhatsApp)')}
  if(S.address){$('[data-b="address"]').forEach(e=>e.innerHTML=esc(S.address).replace(/\n/g,e.closest('footer')?'<br>':', '));
    $('[data-b="map"]').forEach(a=>a.href='https://maps.google.com/?q='+encodeURIComponent(S.address.replace(/\n/g,', ')))}
  if(S.hours)$('[data-b="hours"]').forEach(e=>e.innerHTML=esc(S.hours).replace(/\n/g,'<br>'));
  const m=new URLSearchParams(location.search).get('m'),b=m&&document.querySelector('[data-filter="'+m+'"]');
  if(b)b.click();
}

// enquiry form: saved for the owner (shown in the owner panel)
const f=document.getElementById('enquiry-form');
if(f)f.addEventListener('submit',async e=>{
  e.preventDefault();const d=Object.fromEntries(new FormData(f)),ok=document.getElementById('form-confirmation');
  try{if(db)await addDoc(collection(db,'enquiries'),{name:d.name,phone:d.phone,material:d.material||'',city:d.city||'',message:d.message,t:Date.now()});
    ok.classList.remove('hidden');f.reset()}
  catch(x){ok.querySelector('p').textContent='Sorry, this could not be sent. Please use the WhatsApp button instead.';ok.classList.remove('hidden')}
});
db?load().catch(console.error).finally(show):show();
