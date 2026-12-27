/* Yhteiset apurit asiakkaan sivulle ja hallintaan */
const SB_URL='https://nriwmrcemhnhvubceuxi.supabase.co',SB_KEY='sb_publishable_yCy9v00ywFiIWTREogWG1g_eCu0lSZ1'; // julkinen avain, oikeudet rajataan tietokannassa
const db=supabase.createClient(SB_URL,SB_KEY);
const TZ='Europe/Helsinki';
const $=(q,e=document)=>e.querySelector(q),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const p2=n=>String(n).padStart(2,'0');
const WD=['su','ma','ti','ke','to','pe','la'],WL=['Sunnuntai','Maanantai','Tiistai','Keskiviikko','Torstai','Perjantai','Lauantai'],MO=['tammi','helmi','maalis','huhti','touko','kesä','heinä','elo','syys','loka','marras','joulu'];
/* Päivä on merkkijono VVVV-KK-PP, kellonaika minuutteina Suomen ajassa */
const D=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c,12)},iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)},mon=s=>add(s,-((D(s).getDay()+6)%7));
const parts=t=>{const o={};for(const p of new Intl.DateTimeFormat('en-GB',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(t)))o[p.type]=p.value;return o};
const dayOf=t=>{const p=parts(t);return`${p.year}-${p.month}-${p.day}`},minOf=t=>{const p=parts(t);return p.hour*60+ +p.minute};
const today=()=>dayOf(Date.now());
const toTs=(day,min)=>{const g=Date.parse(`${day}T${p2(min/60|0)}:${p2(min%60)}:00Z`);for(const h of[2,3]){const t=g-h*36e5;if(dayOf(t)===day&&minOf(t)===min)return new Date(t).toISOString()}return new Date(g-72e5).toISOString()};
const tm=m=>(m/60|0)+'.'+p2(m%60),clk=t=>tm(minOf(t)),eu=n=>{n=Math.round(n*100)/100;return n.toLocaleString('fi-FI',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})+'\u00a0€'};
const sd=s=>{const d=D(s);return WD[d.getDay()]+' '+d.getDate()+'.'+(d.getMonth()+1)+'.'},ld=s=>{const d=D(s);return WL[d.getDay()].toLowerCase()+' '+d.getDate()+'. '+MO[d.getMonth()]+'kuuta'};
const rel=s=>s===today()?'tänään':s===add(today(),1)?'huomenna':sd(s),durT=m=>m<60?m+' min':(m/60|0)+' h'+(m%60?' '+m%60+' min':'');
const mins=b=>(Date.parse(b.ends_at)-Date.parse(b.starts_at))/6e4;
let toastT;const toast=t=>{const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,3600)};
const dlg=h=>{const d=$('#dlg');d.innerHTML='<button class="x" data-a="close" aria-label="Sulje">×</button>'+h;if(!d.open)d.showModal()},closeDlg=()=>$('#dlg').close();
const msg=e=>{const m=e?.message||'';if(e?.code==='23P01')return'Tässä kohdassa on jo varaus.';if(e?.code==='P0001')return m+(/[.!?]$/.test(m)?'':'.');if(/fetch|network|load failed/i.test(m))return'Yhteys ei toimi juuri nyt. Yritä hetken päästä uudelleen.';return'Jokin meni vikaan. Yritä uudelleen tai soita 03 367 0968.'};
const rpc=async(f,a)=>{const{data,error}=await db.rpc(f,a);if(error)throw error;return data};
const q=async p=>{const{data,error}=await p;if(error)throw error;return data};
/* data-a-painikkeet: estää tuplapainallukset ja näyttää virheen */
const wire=A=>{document.addEventListener('click',async e=>{const a=e.target.closest('[data-a]');if(!a){if(e.target.id==='dlg')closeDlg();return}if(a.disabled||a.classList.contains('busy'))return;const r=A[a.dataset.a]?.(a.dataset,a);if(r?.then){a.classList.add('busy');try{await r}catch(x){console.error(x);const el=$('#dlg').open?$('#dlg .err'):$('#e');el?el.textContent=msg(x):toast(msg(x))}finally{a.classList.remove('busy')}}})};
