const C=Core,$=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uidv=()=>Math.random().toString(36).slice(2,9);
const today=()=>C.ds(new Date());
const VT=document.documentElement.getAttribute('data-theme');
let AI={key:'',model:'claude-sonnet-5-5'};
let STANDALONE=false,S,EV=[],EVI={},tab='today',DB=null,UID=null,SAMPLE=null,DICT=null,TTS=null,DL=null,busy=false,lastCards=[];
const UI={cal:'week',calRef:null,calSel:null,disc:{when:'any',price:'any',cats:[],near:'any',radius:12,lang:'any',social:'',mode:'any',q:'',maxCommute:0,from:'',to:''},saved:false,plan:null,energy:'mid',ob:0,ntab:'all'};
const LANG=()=>S?S.profile.lang:(localStorage.getItem('zaghloul.lang')||'ar');
const L=(a,e,f)=>{const l=LANG();return l==='ar'?a:l==='fr'?(f??(typeof FR!=='undefined'&&FR[e])??e):e};
const ar=()=>LANG()==='ar';

/* ---------- icons ---------- */
const IP={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',plus:'<path d="M12 5v14M5 12h14"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',send:'<path d="M4 12l16-8-6 16-3-7z"/>',check:'<path d="M5 12l4 4 10-10"/>',more:'<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',pin:'<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',car:'<path d="M5 15l1.6-5.2A2 2 0 0 1 8.5 8.4h7a2 2 0 0 1 1.9 1.4L19 15"/><rect x="3" y="15" width="18" height="4" rx="1.5"/><path d="M6 19v1.5M18 19v1.5"/>',bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',speaker:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',filter:'<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',chev:'<path d="M9 6l6 6-6 6"/>',go:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',grip:'<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>',download:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',play:'<path d="M8 5l11 7-11 7z"/>',pause:'<path d="M9 5v14M15 5v14"/>',stop:'<rect x="7" y="7" width="10" height="10" rx="2"/>',refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',people:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.3 0 4 1.3 4.6 4"/>',left:'<path d="M15 6l-6 6 6 6"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',wave:'<path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 10v4M22 12h-1"/>',note:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>'};
const ic=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IP[n]||''}</svg>`;
const BIRD=`<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor"><ellipse cx="35" cy="39" rx="19.5" ry="15"/><circle cx="23" cy="25.5" r="10.5"/><path d="M51 43l11 3.5-11 3z"/></g><path d="M13.4 25l-7.4 3 7.4 2.1z" fill="#9E5D38"/><circle cx="20" cy="23" r="2.4" fill="#FCF9F4"/><circle cx="19.6" cy="23.1" r="1.2" fill="#1B2A4A"/><path d="M29 34c8-7 19-7 25 2-8 3-17 4-25-2z" fill="#B5DDC8" opacity=".6"/><path d="M24.5 15.5c-1.2-6 1.6-10.4 6-11.6 1 5.2-1.2 9.6-6 11.6z" fill="#B5DDC8"/><path d="M26.4 16.2c2.4-5.2 6.6-7.2 10.8-6.2-1.6 4.8-5.4 6.8-10.8 6.2z" fill="#F6C1C7"/><path d="M22.6 15.6c-3.2-4.2-3.2-8.6-1-11.8 3.2 3.2 3.6 7.6 1 11.8z" fill="#9E5D38"/><path d="M30 53.5v5M39 53.5v5" stroke="#9E5D38" stroke-width="2.4" stroke-linecap="round"/><circle cx="26.5" cy="30" r="2.3" fill="#F6C1C7" opacity=".85"/></svg>`;
let wid=0;
const LEAVES=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0c-2-12 4-21 13-24 2 11-3 19-13 24z" fill="#B5DDC8"/><path d="M3 2c6-10 15-13 23-11-3 10-11 13-23 11z" fill="#F6C1C7"/><path d="M-3 1c-8-7-9-15-5-22 7 5 8 13 5 22z" fill="#9E5D38" opacity=".9"/></g>`;
function wash(pos,o={}){const id='w'+(++wid),op=o.night?.42:.85;const B=o.blobs||[['#F6C1C7',70,118,58],['#B5DDC8',128,78,50],['#BEE0E8',46,52,42]];
  return`<svg class="wash ${pos}" viewBox="0 0 200 180" aria-hidden="true"><defs>${B.map((b,i)=>`<radialGradient id="${id}${i}"><stop offset="0" stop-color="${b[0]}" stop-opacity="${op}"/><stop offset=".6" stop-color="${b[0]}" stop-opacity="${op*.6}"/><stop offset="1" stop-color="${b[0]}" stop-opacity="0"/></radialGradient>`).join('')}</defs>${B.map((b,i)=>`<ellipse cx="${b[1]}" cy="${b[2]}" rx="${b[3]+10}" ry="${b[3]}" fill="url(#${id}${i})" transform="rotate(${-24+i*28} ${b[1]} ${b[2]})"/>`).join('')}<path d="M6 176A160 160 0 0 1 196 30" fill="none" stroke="#C9A46A" stroke-width="1.1" opacity=".85"/>${o.leaves===false?'':LEAVES(150,140,.9)}</svg>`}

/* ---------- labels ---------- */
const TAGL={ai:['ذكاء اصطناعي','AI'],it:['تقنية المعلومات','IT'],prog:['برمجة','Programming'],cyber:['أمن سيبراني','Cybersecurity'],data:['بيانات','Data'],startup:['شركات ناشئة','Startups'],career:['تطوير مهني','Career'],network:['تواصل مهني','Networking'],fitness:['لياقة','Fitness'],sports:['رياضة','Sports'],outdoor:['أنشطة خارجية','Outdoors'],food:['أكل','Food'],ent:['ترفيه','Entertainment'],music:['موسيقى','Music'],art:['فن','Art'],culture:['ثقافة','Culture'],family:['عائلي','Family'],volunteer:['تطوع','Volunteering'],social:['اجتماعي','Social']};
const tagL=k=>TAGL[k]?L(TAGL[k][0],TAGL[k][1]):k;
const SOCL={meet:['للتعارف','Meet people'],network:['تواصل مهني','Networking'],solo:['مناسب وحدك','Solo-friendly'],group:['مع مجموعة','Group-friendly']};
const socL=k=>SOCL[k]?L(SOCL[k][0],SOCL[k][1]):k;
const TECH=['ai','it','prog','cyber','data','startup','career'];
const GROUP=t=>TECH.includes(t)?['#CFE6EE','tech']:['network','social','volunteer'].includes(t)?['#F8D3D7','net']:['fitness','sports','outdoor'].includes(t)?['#C9E6D6','fit']:['food','family'].includes(t)?['#F2DCC8','food']:['culture','art','music'].includes(t)?['#EADFCF','cul']:['#DCE3F0','ent'];
const GLYPH={tech:'<path d="M14 20l-4 0M8 26l-6-6 6-6M24 14l6 6-6 6M19 10l-6 20" />',net:'<circle cx="11" cy="13" r="5"/><circle cx="23" cy="13" r="5"/><path d="M2 30c1.5-6 5-9 9-9s7.5 3 9 9M18 22c1.5-1 3-1.5 5-1.5 4 0 7.5 3 9 9"/>',fit:'<circle cx="21" cy="6" r="3"/><path d="M8 30l6-9 5 3 3-8-6-3-6 4M22 16l4 5 5 1"/>',food:'<path d="M5 18h24a12 12 0 0 1-24 0zM10 12c0-3 3-3 3-6M17 12c0-3 3-3 3-6M24 12c0-3 3-3 3-6"/>',cul:'<path d="M4 30h26M7 30V16M27 30V16M12 30V16M22 30V16M17 30V16M3 16L17 6l14 10z"/>',ent:'<path d="M6 8h22v16H6zM12 30h10M17 24v6"/><path d="M14 12l6 4-6 4z"/>'};
const PT={commute_work:['الطريق إلى العمل','Drive to work'],work_start:['بداية الدوام: بريد وتخطيط','Start: email & planning'],deep_work:['عمل عميق بلا مقاطعات','Deep work, no interruptions'],break:['استراحة قصيرة','Short break'],work:['عمل','Work'],lunch:['غداء','Lunch'],wrap_up:['ختام اليوم وترتيب الغد','Wrap up & plan tomorrow'],commute_home:['الطريق إلى البيت','Drive home'],to_event:['الطريق إلى الفعالية','Drive to the event'],morning_routine:['روتين الصباح','Morning routine'],dinner:['عشاء','Dinner'],gym:['الجيم','Gym'],walk:['مشي خفيف ٢٠ دقيقة','Light 20-min walk'],learning:['وقت التعلّم','Learning time'],social_time:['وقت مع الأهل والأصدقاء','Family & friends'],free_time:['وقت حر','Free time'],wind_down:['تهيئة للنوم بلا شاشات','Wind down, screens off'],prayer_0:['الفجر','Fajr'],prayer_1:['الظهر','Dhuhr'],prayer_2:['العصر','Asr'],prayer_3:['المغرب','Maghrib'],prayer_4:['العشاء','Isha']};
const ptL=t=>typeof t==='object'&&t?(ar()?t.ar:t.en):PT[t]?L(PT[t][0],PT[t][1]):t;
const KC={work:'#1B2A4A',deep:'#1B2A4A',commute:'#9E5D38',task:'#D98B97',event:'#C9A46A',break:'#D8CBB8',meal:'#D8CBB8',fitness:'#7FBFA0',learn:'#7DB7C7',routine:'#B9A7C9',personal:'#B9A7C9',wind:'#B9A7C9',prayer:'#A8916A',cal:'#4E6A9E',meeting:'#4E6A9E',sleep:'#3A4766'};
const prevI=()=>ar()?ic('chev'):ic('left'),nextI=()=>ar()?ic('left'):ic('chev');
const WX=[[22,14],[23,15],[27,18],[32,22],[38,27],[41,29],[42,31],[41,31],[39,28],[35,25],[29,20],[24,16]];
const areaL=k=>AREAS[k]?L(AREAS[k].ar,AREAS[k].en):k==='online'?L('أونلاين','Online','En ligne'):'—';
const evT=e=>ar()?e.title.ar:e.title.en;

/* ---------- formatting ---------- */
const loc=()=>LANG()==='ar'?'ar-u-nu-latn':LANG()==='fr'?'fr-FR':'en-GB';
const fmtD=(d,o)=>{try{return new Intl.DateTimeFormat(loc(),o).format(typeof d==='string'?C.pd(d):d)}catch(e){return String(d)}};
const fmtT=t=>{if(!t)return'';const m=C.tm(t),h=Math.floor(m/60),mm=C.pad(m%60),h12=((h+11)%12)+1;if(LANG()==='fr')return`${C.pad(h)}:${mm}`;return ar()?`${h12}:${mm} ${h<12?'ص':'م'}`:`${h12}:${mm} ${h<12?'am':'pm'}`};
const dayL=d=>{const t=today();if(d===t)return L('اليوم','Today');if(d===C.addDays(t,1))return L('بكرة','Tomorrow');if(d===C.addDays(t,-1))return L('أمس','Yesterday');return fmtD(d,{weekday:'long',day:'numeric',month:'short'})};
const priceL=e=>e.price==null?L('السعر غير معلن','Price TBA'):e.price==null?L('السعر غير معلن','Price TBA'):e.price===0?L('مجاني','Free'):L(`${e.price} ر.ق`,`QAR ${e.price}`,`${e.price} QAR`);
const durL=m=>m>=60?L(`${Math.floor(m/60)} س${m%60?` ${m%60} د`:''}`,`${Math.floor(m/60)}h${m%60?` ${m%60}m`:''}`,`${Math.floor(m/60)} h${m%60?` ${m%60} min`:''}`):L(`${m} د`,`${m} min`,`${m} min`);
function hijri(){try{return new Intl.DateTimeFormat(ar()?'ar-SA-u-ca-islamic-umalqura-nu-latn':LANG()==='fr'?'fr-u-ca-islamic-umalqura':'en-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(new Date())}catch(e){return''}}
const whyL=w=>({interest:L(`في مجال ${tagL(w.v)}`,`${tagL(w.v)}`,`${tagL(w.v)}`),free:L('مجاني','free'),low:L('منخفض التكلفة','low-cost'),near:w.v==='work'?L('قريب من دوامك','close to work'):L('قريب من البيت','close to home'),afterwork:L('بعد وقت العمل','after work'),weekend:L('في الويكند','on the weekend'),meet:L('فرصة للتعارف','good for meeting people'),online:L('أونلاين','online'),history:L('يشبه ما حفظته','like events you saved')})[w.k];
const whyLine=r=>r.why.map(whyL).join(L('، ',', '));
function evLabels(e){const o=[];
  o.push(e.price==null?{t:L('السعر غير معلن','Price TBA'),c:''}:e.price===0?{t:L('مجاني','Free'),c:'free'}:e.price<=50?{t:L('منخفض التكلفة','Low-cost'),c:'free'}:{t:L('مدفوع','Paid'),c:''});
  if(e.verified)o.push({t:L('✓ مصدر موثّق','✓ Verified source'),c:'ok'});
  if(e.reg)o.push({t:L('يتطلب تسجيل','Registration required'),c:''});
  o.push(e.online?{t:L('أونلاين','Online'),c:''}:{t:L('حضوري','In-person'),c:''});
  if(e.tags.some(t=>TECH.includes(t)))o.push({t:L('تقنية','Tech/IT'),c:'tech'});
  if(e.social.includes('network'))o.push({t:L('تواصل مهني','Networking'),c:'net'});
  if(e.tags.includes('family'))o.push({t:L('مناسب للعائلة','Family-friendly'),c:''});
  ['sports','culture','food','ent','volunteer'].forEach(t=>{if(e.tags.includes(t))o.push({t:t==='volunteer'?L('مجتمعي','Community'):tagL(t),c:''})});
  return o.slice(0,6);
}
const commL=r=>r.commute.online?L('أونلاين','Online'):L(`${r.commute.min} د بالسيارة من ${r.origin==='work'?'العمل':'البيت'}`,`${r.commute.min} min drive from ${r.origin}`,`${r.commute.min} min de route depuis ${r.origin==='work'?'le travail':'chez vous'}`);

/* ---------- state ---------- */
const KEY='zaghloul.v1';
function load(raw){
  const t=today();let s=null;
  if(raw!==undefined)s=raw;else{try{s=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}}
  const d=defaultState(t);
  if(s&&s.v===1){S=Object.assign(d,s);const dp=defaultState(t).profile;S.profile=Object.assign(dp,s.profile);
    const dp2=defaultState(t).profile;S.profile.notif=Object.assign(dp2.notif,s.profile.notif||{});S.profile.notif.dnd=Object.assign(dp2.notif.dnd,(s.profile.notif||{}).dnd||{});S.profile.privacy=Object.assign(dp2.privacy,s.profile.privacy||{});S.profile.voice=Object.assign(dp2.voice,s.profile.voice||{});
    if(!S.profile.country&&S.profile.onboarded){S.profile.country='QA';S.profile.city='doha'}}
  else{S=d}
  S.ai=Object.assign({key:'',model:'claude-sonnet-5-5'},S.ai||{});
  try{const old=JSON.parse(localStorage.getItem('zaghloul.ai')||'null');if(old){if(old.key&&!S.ai.key)S.ai.key=old.key;if(old.model)S.ai.model=old.model;localStorage.removeItem('zaghloul.ai')}}catch(e){}
  AI=S.ai;
  try{localStorage.setItem('zaghloul.lang',S.profile.lang)}catch(e){}
  EV=(S.profile.country==='QA'||!S.profile.country)?buildEvents(t):[];EVI={};EV.forEach(e=>EVI[e.id]=e);
  Object.defineProperty(S,'_evIndex',{value:EVI,enumerable:false,writable:true,configurable:true});
}
const isQA=()=>S.profile.country==='QA';
let saveT=null,cloudQ=Promise.resolve();
let vaultQ=Promise.resolve();
function save(){S.updated=Date.now();if(S.chat.length>80)S.chat=S.chat.slice(-80);if(S.notifs.length>80)S.notifs=S.notifs.slice(-80);
  if(Vault.dek){const snap=JSON.parse(JSON.stringify(S));vaultQ=vaultQ.then(()=>Vault.save(snap)).catch(()=>{});try{localStorage.removeItem(KEY)}catch(e){}}
  else{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
  clearTimeout(saveT);saveT=setTimeout(cloudSave,1500)}
function cloudSave(){if(!DB||!UID||!S.profile.privacy.sync)return;const body={json:JSON.stringify(S),updated:S.updated};
  cloudQ=cloudQ.then(()=>DB.doc('data/users/'+UID+'/state').set(body)).catch(e=>{if(e&&e.code==='quota_exceeded')toast(L('المساحة السحابية ممتلئة','Cloud storage is full'))})}
async function cloudLoad(){if(!DB||!UID)return;try{const sn=await DB.doc('data/users/'+UID+'/state').get();if(!sn.exists)return;const d=sn.data();
  if(d&&d.json&&d.updated>(S.updated||0)&&!Vault.dek){load(JSON.parse(d.json));save();render();toast(L('تمت المزامنة من حسابك','Synced from your account'))}}catch(e){}}

/* ---------- shell ---------- */
function render(){
  const p=S.profile,h=document.documentElement;h.lang=p.lang;h.dir=p.lang==='ar'?'rtl':'ltr';
  if(p.theme==='auto'){VT?h.setAttribute('data-theme',VT):h.removeAttribute('data-theme')}else h.setAttribute('data-theme',p.theme);
  $('#brand').innerHTML=BIRD+`<span>${L('زغلول','Zaghloul')}</span>`;
  renderBell();
  const T=[['today','sun',L('اليوم','Today')],['discover','compass',L('اكتشف','Discover')],['z','',L('زغلول','Zaghloul')],['calendar','cal',L('التقويم','Calendar')],['profile','user',L('حسابي','Profile')]];
  $('#tabs').innerHTML=T.map(([k,i,l])=>k==='z'?`<button class="tab z" data-act="tab" data-k="z" ${tab==='z'?'aria-current="page"':''}><span class="zb">${BIRD}</span>${l}</button>`:`<button class="tab" data-act="tab" data-k="${k}" ${tab===k?'aria-current="page"':''}>${ic(i)}${l}</button>`).join('');
  const V={today:vToday,discover:vDiscover,z:vChat,calendar:vCal,profile:vProfile}[tab];
  $('#view').innerHTML=V();$('#composer').innerHTML=tab==='z'?composerHTML():'';$('#fab').innerHTML=tab!=='z'?fabHTML():'';
  after();
}
function renderBell(){const n=S.notifs.filter(x=>!x.read).length;$('#bell').innerHTML=ic('bell')+(n?`<span class="dot">${n>9?'9+':n}</span>`:'');$('#bell').setAttribute('aria-label',L('الإشعارات','Notifications'))}
function after(){if(tab==='today')drawRibbon();if(tab==='z'){const m=$('#view');requestAnimationFrame(()=>window.scrollTo(0,document.body.scrollHeight))}}
let toastT;
function toast(title,body=''){const el=document.createElement('div');el.className='tst';el.innerHTML=`<div style="color:var(--clay)">${BIRD.replace('<svg','<svg width="28" height="28"')}</div><div><b>${esc(title)}</b>${body?`<span>${esc(body)}</span>`:''}</div>`;
  const tc=$('#toast');tc.appendChild(el);while(tc.children.length>2)tc.firstChild.remove();setTimeout(()=>el.remove(),4800)}
function sheet(html){$('#sheetBody').innerHTML=html;$('#sheet').hidden=false;document.body.style.overflow='hidden'}
function closeSheet(){$('#sheet').hidden=true;document.body.style.overflow='';UI.sheetFn=null}
const shH=t=>`<div class="sh-h"><h2>${t}</h2><button class="ib2" data-act="closeSheet" aria-label="${L('إغلاق','Close')}">${ic('x')}</button></div>`;
function reSheet(){if(!$('#sheet').hidden&&UI.sheetFn)$('#sheetBody').innerHTML=UI.sheetFn()}
function openS(fn){UI.sheetFn=fn;sheet(fn())}

/* ---------- event art ---------- */
function art(e,big){const[c,g]=GROUP(e.tags[0]);const r=C.score(e,S,new Date());
  return`<div class="art" style="--c:${c};${big?'height:160px;border-radius:20px':''}">${wash('pat',{leaves:true,blobs:[['#FCF9F4',150,60,60],['#F6C1C7',40,150,50],['#B5DDC8',180,160,40]]}).replace('class="wash pat"','class="pat" preserveAspectRatio="xMidYMid slice"')}
  <div class="dt"><b>${fmtD(e.date,{day:'numeric'})}</b><span>${fmtD(e.date,{month:'short'})} · ${fmtD(e.date,{weekday:'short'})}</span></div>
  <span class="sc">${L('تطابق','Match')} ${r.score}%</span>${e.until&&e.until!==e.date?`<span class="vf">${L('حتى ','until ')}${fmtD(e.until,{day:'numeric',month:'short'})}</span>`:''}
  <svg class="ic" viewBox="0 0 34 34" fill="none" stroke="#1B2A4A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPH[g]}</svg></div>`}
function evCard(x){const{e,r}=x,st=S.saved[e.id],inCal=S.cal.some(c=>c.eventId===e.id);
  return`<article class="ev" data-act="openEv" data-id="${e.id}">${art(e)}<div class="evb">
  <div class="wrap">${evLabels(e).map(l=>`<span class="tag ${l.c}">${l.t}</span>`).join('')}</div>
  <h3>${esc(evT(e))}</h3>
  <div class="meta"><span>${ic('clock')}${dayL(e.date)} · ${fmtT(e.start)}</span><span>${ic('pin')}${esc(areaL(e.area))}</span><span>${ic('car')}${commL(r)}</span></div>
  ${r.why.length?`<div class="why">${L('لماذا يناسبك؟','Why it fits:')} ${whyLine(r)}</div>`:''}
  ${r.conflicts.length?`<div class="warn">${L('يتعارض مع','Clashes with')} ${esc(r.conflicts.map(c=>c.kind==='work'?L('الدوام','work'):c.title).join('، '))}</div>`:r.long?`<div class="warn">${L('المشوار طويل نسبيًا — شوف البدائل الأقرب داخل التفاصيل.','Long drive — see closer alternatives inside.')}</div>`:''}
  <div class="evf"><span class="price">${priceL(e)}</span>${e.reg?`<span class="tag">${L('تسجيل','Reg.')}</span>`:''}<span class="sp"></span>
  <button class="ib2" data-act="save" data-id="${e.id}" aria-pressed="${!!st}" aria-label="${L('حفظ','Save')}">${ic('bookmark')}</button>
  <button class="ib2" data-act="addCal" data-id="${e.id}" aria-pressed="${inCal}" aria-label="${L('أضف للتقويم','Add to calendar')}">${ic('cal')}</button></div></div></article>`}
function evMini(e,extra=''){const[c,g]=GROUP(e.tags[0]);
  return`<div class="mini" data-act="openEv" data-id="${e.id}"><div class="sq" style="--c:${c}"><div><b>${fmtD(e.date,{day:'numeric'})}</b><span>${fmtD(e.date,{month:'short'})}</span></div></div>
  <div class="tx"><b>${esc(evT(e))}</b><span class="small mute">${dayL(e.date)} · ${fmtT(e.start)} · ${esc(areaL(e.area))} · <span class="price" style="font-size:13px">${priceL(e)}</span></span>${extra}</div></div>`}

/* ---------- TODAY ---------- */
function skyClass(h){return h>=5&&h<18?'day':'night'}
function vToday(){
  const now=new Date(),t=today(),p=S.profile,h=now.getHours(),wd=C.isWorkday(p,t);
  const g=h<12?L('صباح الخير','Good morning'):h<18?L('مساء الخير','Good afternoon'):L('مساء الخير','Good evening');
  const wx=WX[now.getMonth()];const toWork=C.commute(p.home,p.work,t,C.mt(C.nowMin(now)),p.car);
  const nm=p.name?L(`، ${esc(p.name)}`,`, ${esc(p.name)}`,`, ${esc(p.name)}`):'';
  const tasks=S.tasks.filter(x=>x.date===t||(!x.done&&x.date&&x.date<t)).sort((a,b)=>(a.done-b.done)||((a.time||'99')+'').localeCompare(b.time||'99'));
  const doneN=tasks.filter(x=>x.done).length;
  const seen=new Set(),recs=C.recommend(EV,S,now,{when:'week',hideConflicts:true}).filter(x=>{const b=x.e.id.split('@')[0];if(seen.has(b))return false;seen.add(b);return true}).slice(0,3);
  const next=nextUp(now);
  const night=skyClass(h)==='night';
  return installBanner()+`<section class="sky ${skyClass(h)}">${wash('tr',{night})}${wash('br',{night,leaves:false})}<div class="bird" style="color:${night?'#F5EFE6':'#1B2A4A'}">${BIRD}</div>
   <div class="lift"><div class="eyebrow" style="color:${night?'#C9A46A':'#9E5D38'}">${L('خطّط · عِش · استمتع','Plan · Live · Enjoy')}</div><h1>${g}${nm}</h1><div class="script">${L('يومك… بترتيب أجمل','your day, beautifully arranged')}</div><div class="date">${fmtD(now,{weekday:'long',day:'numeric',month:'long'})}${hijri()?' · '+hijri():''}</div></div>
   <div class="pills">${isQA()?`<span class="pill">${ic('sun')}${L(`متوسط ${fmtD(now,{month:'long'})} ${wx[0]}°/${wx[1]}°`,`${fmtD(now,{month:'short'})} avg ${wx[0]}°/${wx[1]}°`,`Moy. ${fmtD(now,{month:'short'})} ${wx[0]}°/${wx[1]}°`)}</span>`:''}
   ${wd?`<span class="pill">${ic('car')}${L(`للدوام ~${toWork.min} د${toWork.rush?' (زحمة)':''}`,`To work ~${toWork.min} min${toWork.rush?' (rush)':''}`,`Travail ~${toWork.min} min${toWork.rush?' (pointe)':''}`)}</span>`:`<span class="pill">${ic('heart')}${L('يوم إجازة','Day off')}</span>`}
   <span class="pill">${ic('check')}${doneN}/${tasks.length} ${L('مهام','tasks')}</span></div>
   <div class="rib" id="rib" role="img" aria-label="${L('شريط اليوم','Day timeline')}"></div>
   <div class="legend">${[['work',L('دوام','Work')],['commute',L('طريق','Drive')],['task',L('مهام','Tasks')],['event',L('فعاليات','Events')],['sleep',L('نوم','Sleep')]].map(([k,l])=>`<span><i class="k-${k}"></i>${l}</span>`).join('')}</div>
  </section>
  <section class="card"><form class="qa" data-form="quick"><input id="qaIn" type="text" autocomplete="off" placeholder="${L('ذكرني أرسل التقرير يوم الخميس 4 عصرًا','Remind me to send the report Thursday 4pm')}" aria-label="${L('إضافة سريعة','Quick add')}"><button class="btn p" aria-label="${L('أضف','Add')}">${ic('plus')}</button></form><div class="qprev" id="qaPrev"></div></section>
  ${next?`<section class="card" style="border-inline-start:4px solid var(--clay)"><div class="small mute">${L('التالي','Up next')}</div><div class="row" style="margin-top:4px"><b style="flex:1;font-weight:600">${esc(next.title)}</b><span class="num" style="color:var(--clay);font-weight:600">${fmtT(next.time)}</span></div>${next.sub?`<div class="small mute">${esc(next.sub)}</div>`:''}</section>`:''}
  <section class="card"><div class="sec-h">${L('مهام اليوم','Today’s tasks')}<span class="sp"></span><button class="btn sm g" data-act="newTask">${ic('plus')}${L('مهمة','Task')}</button></div>
   ${tasks.length?tasks.map(taskRow).join(''):`<div class="empty">${L('لا مهام اليوم. استمتع!','Nothing due today.')}</div>`}</section>
  <section class="card"><div class="sec-h">${L('العادات','Habits')}<span class="sp"></span><button class="btn sm g" data-act="newHabit">${ic('plus')}</button></div>
   <div class="habits">${S.habits.map(habitTile).join('')}</div></section>
  ${planCard()}
  ${EV.length?'':'<!--'}<section class="card">${wash('tr',{leaves:false})}<div class="sec-h">${ic('spark')}${L('مقترحات زغلول لهذا الأسبوع','Zaghloul’s picks this week')}<span class="sp"></span><button class="btn sm g" data-act="tab" data-k="discover">${L('الكل','All')}</button></div>
   ${recs.length?recs.map(x=>evMini(x.e,`<div class="small" style="color:var(--seaD)">${whyLine(x.r)}</div>`)).join(''):`<div class="empty">${L('لا شيء مناسب حاليًا','Nothing that fits right now')}</div>`}</section>${EV.length?'':'-->'}
  <section class="grid2">
   <button class="card" style="text-align:start;display:grid;gap:6px" data-act="openFocus">${ic('timer')}<b style="font-weight:600">${L('وضع التركيز','Focus mode')}</b><span class="small mute">${focusStatus()}</span></button>
   <button class="card" style="text-align:start;display:grid;gap:6px" data-act="openReview">${ic('moon')}<b style="font-weight:600">${L('مراجعة اليوم','Day review')}</b><span class="small mute">${S.reviews[t]?L('تم الحفظ ✓','Saved ✓'):L('٢ دقيقة قبل النوم','2 minutes before bed')}</span></button>
  </section>`;
}
function nextUp(now){const t=today(),m=C.nowMin(now),c=[];
  S.tasks.filter(x=>x.date===t&&x.time&&!x.done&&C.tm(x.time)>=m).forEach(x=>c.push({time:x.time,title:x.title,sub:L('مهمة','Task')}));
  S.cal.filter(x=>x.date===t&&C.tm(x.start)>=m&&x.kind!=='plan').forEach(x=>c.push({time:x.start,title:x.title,sub:x.kind==='event'?L('فعالية في تقويمك','Event in your calendar'):''}));
  if(C.isWorkday(S.profile,t)){if(m<C.tm(S.profile.workStart))c.push({time:S.profile.workStart,title:L('بداية الدوام','Work starts'),sub:S.profile.work.label||''});else if(m<C.tm(S.profile.workEnd))c.push({time:S.profile.workEnd,title:L('نهاية الدوام','Work ends'),sub:''})}
  return c.sort((a,b)=>a.time.localeCompare(b.time))[0]}
function taskRow(x){const late=x.date<today()&&!x.done;
  return`<div class="task ${x.done?'done':''}"><button class="ck" role="checkbox" aria-checked="${x.done}" data-act="toggleTask" data-id="${x.id}" aria-label="${L('إنجاز','Complete')}">${x.done?ic('check'):''}</button>
  <div class="tt"><b>${esc(x.title)}</b>${x.noteId?`<button class="btn sm g" style="min-height:30px;margin:2px 0" data-act="playNote" data-id="${x.noteId}">${ic('play')}${L('شغّل المذكرة','Play note')}</button>`:''}<span class="small mute"><i class="pr ${x.priority||'mid'}"></i>${x.time?fmtT(x.time):L('بدون وقت','Anytime')}${x.dur?` · ${durL(x.dur)}`:''}${x.recur?` · ${x.recur==='daily'?L('يوميًا','daily'):L('أسبوعيًا','weekly')}`:''}${late?` · <span style="color:var(--bad)">${L('متأخرة','overdue')}</span>`:''}</span></div>
  <button class="ib2" data-act="taskMenu" data-id="${x.id}" aria-label="${L('خيارات','Options')}">${ic('more')}</button></div>`}
function ring(p,col){const r=24,c=2*Math.PI*r;return`<svg viewBox="0 0 58 58"><circle cx="29" cy="29" r="${r}" fill="none" stroke="var(--line)" stroke-width="6"/><circle cx="29" cy="29" r="${r}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c*p/100} ${c}" transform="rotate(-90 29 29)"/><text x="29" y="33" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">${p}%</text></svg>`}
function habitTile(h){const t=today(),on=!!h.log[t],st=C.habitStreak(h,t),pc=C.habitPct(h,t,7);
  return`<button class="hab ${on?'on':''}" data-act="toggleHabit" data-id="${h.id}" aria-pressed="${on}">${ring(pc,on?'var(--seaD)':'var(--clay)')}<b>${esc(h.name)}</b><span class="small mute">${st} ${L('يوم متتالي','day streak')}${on?' ✓':''}</span></button>`}
function planCard(){const p=UI.plan&&UI.plan.date===today()?UI.plan:null;
  return`<section class="card plan"><div class="sec-h">${ic('spark')}${L('خطة يومي الذكية','Smart day plan')}</div>
  <div class="small mute" style="margin-bottom:8px">${L('كيف طاقتك اليوم؟','How is your energy today?')}</div>
  <div class="seg" style="margin-bottom:12px">${[['low',L('منخفضة','Low')],['mid',L('متوسطة','Medium')],['high',L('عالية','High')]].map(([k,l])=>`<button data-act="energy" data-k="${k}" aria-pressed="${UI.energy===k}">${l}</button>`).join('')}</div>
  ${p?p.blocks.filter(b=>b.e>C.nowMin(new Date())-60||true).map(b=>`<div class="pb"><span class="tm num">${fmtT(C.mt(b.s))}</span><span class="bar k-${b.kind}"></span><div class="tx"><b>${esc(ptL(b.title))}</b><div class="small mute">${durL(b.e-b.s)}</div></div></div>`).join('')+
   (p.dropped.length?`<div class="warn" style="margin-top:8px">${L('ما لقيت وقت لـ','No room today for')}: ${p.dropped.map(d=>esc(ptL(d.title))).join('، ')}</div>`:'')+
   `<div class="row" style="margin-top:12px"><button class="btn t" data-act="applyPlan">${ic('cal')}${L('ثبّتها في التقويم','Put it on my calendar')}</button><button class="btn g" data-act="genPlan">${ic('refresh')}${L('أعد التوليد','Regenerate')}</button></div>`
   :`<button class="btn p w" data-act="genPlan">${ic('spark')}${L('اقترح لي خطة واقعية','Plan my day')}</button>`}</section>`}
function drawRibbon(){const el=$('#rib');if(!el)return;
  const draw=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W)return;const rtl=!ar()?false:true,t=today(),p=S.profile,A=300,B=1440,X=m=>{const x=(Math.max(A,Math.min(B,m))-A)/(B-A)*(W-24)+12;return rtl?W-x:x};
    const blocks=[];const ws=C.tm(p.sleepEnd),se=C.tm(p.sleepStart);blocks.push({s:A,e:ws,k:'sleep',lane:0});if(se>ws)blocks.push({s:se,e:B,k:'sleep',lane:0});
    const plan=UI.plan&&UI.plan.date===t?UI.plan.blocks:null;
    if(plan)plan.forEach(b=>{const k=b.kind==='deep'?'work':b.kind;blocks.push({s:b.s,e:b.e,k,lane:['task','event','cal','fitness','learn','prayer'].includes(b.kind)?1:0,t:ptL(b.title)})});
    else{if(C.isWorkday(p,t)){const c1=C.commute(p.home,p.work,t,p.workStart,p.car).min,c2=C.commute(p.work,p.home,t,p.workEnd,p.car).min;
      blocks.push({s:C.tm(p.workStart)-c1,e:C.tm(p.workStart),k:'commute',lane:0},{s:C.tm(p.workStart),e:C.tm(p.workEnd),k:'work',lane:0,t:L('دوام','Work')},{s:C.tm(p.workEnd),e:C.tm(p.workEnd)+c2,k:'commute',lane:0})}
      S.tasks.filter(x=>x.date===t&&x.time).forEach(x=>blocks.push({s:C.tm(x.time),e:C.tm(x.time)+(x.dur||30),k:'task',lane:1,t:x.title}));
      S.cal.filter(x=>x.date===t).forEach(x=>blocks.push({s:C.tm(x.start),e:C.tm(x.end),k:x.kind==='event'?'event':'cal',lane:1,t:x.title}))}
    const ly=[22,58],lh=28;let svg='';
    for(let hh=6;hh<=24;hh+=3){const x=X(hh*60);svg+=`<line x1="${x}" x2="${x}" y1="14" y2="${H-18}" stroke="currentColor" stroke-opacity=".12"/>`;if(W>300||hh%6===0)svg+=`<text x="${x}" y="${H-4}" font-size="10" text-anchor="middle" fill="currentColor" opacity=".7">${LANG()==='fr'?(hh%24)+'h':`${hh===24?'0':hh>12?hh-12:hh}${ar()?(hh<12||hh===24?'ص':'م'):(hh<12||hh===24?'a':'p')}`}</text>`}
    blocks.forEach(b=>{const x1=X(b.s),x2=X(b.e),x=Math.min(x1,x2),w=Math.max(3,Math.abs(x2-x1)),y=ly[b.lane];
      svg+=`<rect x="${x}" y="${y}" width="${w}" height="${lh}" rx="7" fill="${KC[b.k]||'#9a8f88'}" />`;
      if(b.t&&w>46)svg+=`<text x="${x+w/2}" y="${y+18}" font-size="11" text-anchor="middle" fill="#fff">${esc(String(b.t).slice(0,Math.floor(w/7)))}</text>`});
    const n=new Date(),nm=n.getHours()*60+n.getMinutes();if(nm>=A){const x=X(nm);svg+=`<line x1="${x}" x2="${x}" y1="10" y2="${H-16}" stroke="#9E5D38" stroke-width="1.6"/><circle cx="${x}" cy="10" r="5" fill="#C9A46A" stroke="#fff" stroke-width="2"/>`}
    el.innerHTML=`<svg viewBox="0 0 ${W} ${H}">${svg}</svg>`;
  };
  if(!el._ro){el._ro=new ResizeObserver(draw);el._ro.observe(el)}draw();
}
function focusStatus(){const f=S.focus;if(f&&f.running){const left=Math.max(0,Math.round((f.end-Date.now())/60000));return f.phase==='work'?L(`تركيز — باقي ${left} د`,`Focusing — ${left} min left`,`Concentration — encore ${left} min`):L(`استراحة — ${left} د`,`Break — ${left} min`,`Pause — ${left} min`)}return L('بومودورو ٢٥/٥ مع كتم الإشعارات','Pomodoro 25/5, notifications muted')}

/* ---------- DISCOVER ---------- */
function curFilter(){const d=UI.disc,f={q:d.q,cats:d.cats,lang:d.lang,social:d.social,mode:d.mode};
  if(d.when!=='any'){f.when=d.when;f.from=d.from;f.to=d.to}
  if(d.price==='free')f.price='free';else if(d.price!=='any')f.price=+d.price;
  if(d.near!=='any'){f.near=d.near;f.radius=d.radius;if(AREAS[d.near]){f.near='custom';f.custom=AREAS[d.near]}}
  if(d.maxCommute)f.maxCommute=d.maxCommute;return f}
function vDiscover(){const now=new Date(),d=UI.disc;const modeSeg=`<div class="seg"><button data-act="dMode" data-k="events" aria-pressed="${UI.dmode!=='clubs'}">${L('الفعاليات','Events')}</button><button data-act="dMode" data-k="clubs" aria-pressed="${UI.dmode==='clubs'}">${L('نوادي ودورات','Clubs & courses')}</button></div>`;if(!EV.length)return comingSoonDiscover();if(UI.dmode==='clubs')return modeSeg+vClubs();
  let list=C.recommend(EV,S,now,curFilter());if(UI.saved)list=list.filter(x=>S.saved[x.e.id]);
  const wp=C.weeklyPlan(EV,S,now);
  const nf=(d.cats.length?1:0)+(d.near!=='any')+(d.lang!=='any')+(!!d.social)+(d.mode!=='any')+(!!d.maxCommute);
  const W=[['any',L('أي وقت','Anytime')],['today',L('اليوم','Today')],['tomorrow',L('بكرة','Tomorrow')],['afterwork',L('بعد الدوام','After work')],['weekend',L('الويكند','Weekend')],['beforework',L('قبل الدوام','Before work')]];
  const P=[['any',L('أي سعر','Any price')],['free',L('مجاني فقط','Free only')],['50',L('أقل من 50 ر.ق','Under 50')],['100',L('أقل من 100','Under 100')],['200',L('أقل من 200','Under 200')]];
  return modeSeg+`<section class="search"><input type="search" id="q" value="${esc(d.q)}" placeholder="${L('ابحث: ذكاء اصطناعي، جري، كتارا…','Search: AI, running, Katara…')}" aria-label="${L('بحث','Search')}"><button class="ib" data-act="openFilters" aria-label="${L('الفلاتر','Filters')}">${ic('filter')}${nf?`<span class="dot">${nf}</span>`:''}</button></section>
  <div class="chips">${W.map(([k,l])=>`<button class="chip" data-act="dWhen" data-k="${k}" aria-pressed="${d.when===k}">${l}</button>`).join('')}</div>
  <div class="chips">${P.map(([k,l])=>`<button class="chip" data-act="dPrice" data-k="${k}" aria-pressed="${d.price===k}">${l}</button>`).join('')}</div>
  <div class="seg"><button data-act="dSaved" data-k="0" aria-pressed="${!UI.saved}">${L('كل الفعاليات','All events')}</button><button data-act="dSaved" data-k="1" aria-pressed="${UI.saved}">${L('قائمتي','My shortlist')} (${Object.keys(S.saved).filter(id=>EVI[id]).length})</button></div>
  ${!UI.saved&&wp.picks.length?`<section class="card">${wash('tr')}<div class="sec-h">${ic('spark')}${L('خطة الترفيه الأسبوعية','Weekly fun plan')}<span class="sp"></span><span class="small mute num">${wp.spent?L(`${wp.spent} ر.ق`,`QAR ${wp.spent}`,`${wp.spent} QAR`):L('كلها مجانية','All free')}</span></div>
   <div class="wk">${wp.picks.map(x=>`<div class="wkc" data-act="openEv" data-id="${x.e.id}"><span class="d">${dayL(x.e.date)} · ${fmtT(x.e.start)}</span><b>${esc(evT(x.e))}</b><span class="small mute">${esc(areaL(x.e.area))} · ${priceL(x.e)}</span><span class="small" style="color:var(--seaD)">${whyLine(x.r)}</span></div>`).join('')}</div>
   <button class="btn t w" style="margin-top:12px" data-act="addPlanAll">${ic('cal')}${L(`أضف الـ${wp.picks.length} للتقويم`,`Add all ${wp.picks.length} to calendar`,`Ajouter les ${wp.picks.length} à l’agenda`)}</button></section>`:''}
  <div class="small mute">${list.length} ${L('فعالية — مرتبة حسب ملاءمتها لك','events, ranked for you')}</div>
  ${list.length?list.map(evCard).join(''):`<div class="card empty">${UI.saved?L('ما حفظت شي بعد. اضغط على علامة الحفظ في أي فعالية.','Nothing saved yet. Tap the bookmark on any event.'):L('ما في نتائج بهذه الفلاتر. جرّب توسّع السعر أو الوقت.','No results. Try widening price or time.')}<br><button class="btn sm g" style="margin-top:10px" data-act="resetFilters">${L('مسح الفلاتر','Clear filters')}</button></div>`}
  <p class="note">${L('فعاليات حقيقية من تقويم قطر، الوزارات، متاحف قطر، المكتبة الوطنية، قطر ليفينج ومرحبا — تم التحقق في 6 ديسمبر 2026. الأوقات المعلّمة «تُؤكد» قد تتغير؛ افتح المصدر قبل الذهاب.','Real listings from Qatar Calendar, ministries, Qatar Museums, QNL, Qatar Living and Marhaba — checked 6 Dec 2026. Times marked “TBC” may change; open the source before going.')}</p>`}
function filtersSheet(){const d=UI.disc;
  const chip=(act,k,on,l)=>`<button class="chip" data-act="${act}" data-k="${k}" aria-pressed="${on}">${l}</button>`;
  return shH(L('الفلاتر','Filters'))+`<div class="stack">
  <label class="f">${L('التصنيف','Category')}<div class="wrap">${TAGS.map(t=>chip('fCat',t,d.cats.includes(t),tagL(t))).join('')}</div></label>
  <label class="f">${L('الموقع','Location')}<select data-fset="near"><option value="any" ${d.near==='any'?'selected':''}>${L('أي مكان في الدوحة','Anywhere in Doha')}</option><option value="home" ${d.near==='home'?'selected':''}>${L('قرب البيت','Near home')}</option><option value="work" ${d.near==='work'?'selected':''}>${L('قرب الدوام','Near work')}</option>${Object.keys(AREAS).map(k=>`<option value="${k}" ${d.near===k?'selected':''}>${L('منطقة: ','Area: ')}${areaL(k)}</option>`).join('')}</select></label>
  <label class="f">${L('نطاق المسافة (كم)','Radius (km)')}<input type="number" min="2" max="60" data-fset="radius" value="${d.radius}"></label>
  <label class="f">${L('أقصى وقت بالسيارة','Max drive time')}<div class="seg">${[[0,L('أي','Any')],[15,'15'],[25,'25'],[40,'40']].map(([k,l])=>`<button data-act="fComm" data-k="${k}" aria-pressed="${d.maxCommute===k}">${l}${k?L(' د',' min'):''}</button>`).join('')}</div></label>
  <label class="f">${L('مدى زمني مخصص','Custom date range')}<div class="grid2"><input type="date" data-fset="from" value="${d.from}"><input type="date" data-fset="to" value="${d.to}"></div></label>
  <label class="f">${L('اللغة','Language')}<div class="seg">${[['any',L('الكل','Any')],['ar','العربية'],['en','English']].map(([k,l])=>`<button data-act="fLang" data-k="${k}" aria-pressed="${d.lang===k}">${l}</button>`).join('')}</div></label>
  <label class="f">${L('الطابع الاجتماعي','Social fit')}<div class="wrap">${[['',L('الكل','Any')],['meet',socL('meet')],['network',socL('network')],['solo',socL('solo')],['group',socL('group')]].map(([k,l])=>chip('fSoc',k,d.social===k,l)).join('')}</div></label>
  <label class="f">${L('النوع','Format')}<div class="seg">${[['any',L('الكل','Any')],['inperson',L('حضوري','In person')],['online',L('أونلاين','Online')]].map(([k,l])=>`<button data-act="fMode" data-k="${k}" aria-pressed="${d.mode===k}">${l}</button>`).join('')}</div></label>
  <div class="grid2"><button class="btn g" data-act="resetFilters">${L('مسح','Reset')}</button><button class="btn p" data-act="closeSheet">${L('عرض النتائج','Show results')}</button></div></div>`}
function evSheet(id){const e=EVI[id];if(!e)return'';const now=new Date(),r=C.score(e,S,now),p=S.profile,st=S.saved[id],inCal=S.cal.some(c=>c.eventId===id);
  const ch=C.commute(p.home,e,e.date,e.start,p.car),cw=C.commute(p.work,e,e.date,e.start,p.car);
  const alts=r.long?C.recommend(EV,S,now,{cats:[e.tags[0]],maxCommute:25,hideConflicts:true}).filter(x=>x.e.id!==id).slice(0,3):[];
  const map=e.online?'':`https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lng}`;
  const shareTxt=`${evT(e)}\n${dayL(e.date)} ${fmtT(e.start)}–${fmtT(e.end)}\n${e.venue}\n${priceL(e)}${e.reg?' · '+L('يتطلب تسجيل','registration required'):''}\n${e.url}`;
  UI.share=shareTxt;
  const row=(i,a,b)=>`<div class="li">${ic(i)}<div style="flex:1"><div>${a}</div>${b?`<div class="small mute">${b}</div>`:''}</div></div>`;
  return shH('')+`<div class="stack">${art(e,true)}<div class="wrap">${evLabels(e).map(l=>`<span class="tag ${l.c}">${l.t}</span>`).join('')}</div>
  <h2 style="font-size:24px">${esc(evT(e))}</h2><p style="margin:0">${esc(ar()?e.desc.ar:e.desc.en)}</p>
  ${r.why.length?`<div class="why"><b>${L('لماذا يناسبك؟','Why it fits')}</b> ${whyLine(r)}</div>`:''}
  ${r.conflicts.length?`<div class="warn">${L('تنبيه تعارض','Schedule clash')}: ${esc(r.conflicts.map(c=>c.kind==='work'?L('وقت الدوام','work hours'):c.title).join('، '))}</div>`:''}
  ${r.long?`<div class="warn">${L(`المشوار حوالي ${r.commute.min} دقيقة بالسيارة. إذا حاب شي أقرب:`,`About ${r.commute.min} min by car. Closer options:`,`Environ ${r.commute.min} min en voiture. Plus près :`)}</div>${alts.map(x=>evMini(x.e)).join('')||''}`:''}
  <div class="card" style="padding:4px 14px">
   ${row('clock',`${dayL(e.date)} · <span class="num">${fmtT(e.start)} – ${fmtT(e.end)}</span>${e.tbc?` <span class="tag">${L('الوقت يُؤكد','time TBC')}</span>`:''}`,e.until&&e.until!==e.date?L(`يوميًا حتى ${fmtD(e.until,{day:'numeric',month:'long',year:'numeric'})}`,`Daily until ${fmtD(e.until,{day:'numeric',month:'long',year:'numeric'})}`,`Tous les jours jusqu’au ${fmtD(e.until,{day:'numeric',month:'long',year:'numeric'})}`):fmtD(e.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}
   ${row('pin',esc(e.venue),esc(areaL(e.area))+(map?` · <a href="${map}" target="_blank" rel="noopener" style="color:var(--seaD)">${L('افتح الخريطة','Open map')}</a>`:''))}
   ${e.online?'':row('car',L(`من البيت ~${ch.min} د (${ch.km} كم)${ch.rush?' · ذروة':''}`,`From home ~${ch.min} min (${ch.km} km)${ch.rush?' · rush':''}`,`Depuis chez vous ~${ch.min} min (${ch.km} km)${ch.rush?' · heure de pointe':''}`),L(`من الدوام ~${cw.min} د (${cw.km} كم) · تقدير تقريبي بدون مزود خرائط`,`From work ~${cw.min} min (${cw.km} km) · estimate without a maps provider`,`Depuis le travail ~${cw.min} min (${cw.km} km) · estimation sans service de cartes`))}
   ${row('bookmark',`<span class="price">${priceL(e)}</span>${e.price>0?L(' للشخص',' per person'):''}`,e.reg?L('يتطلب تسجيل مسبق','Registration required'):L('بدون تسجيل','No registration needed'))}
   ${row('people',esc(e.org),[e.lang==='both'?L('عربي وإنجليزي','Arabic & English'):e.lang==='ar'?L('بالعربي','Arabic'):L('بالإنجليزي','English'),...e.social.map(socL)].join(' · '))}
   ${row('ext',`<a href="${e.url}" target="_blank" rel="noopener" style="color:var(--seaD)">${esc(e.source)}</a>`,e.verified?L('مصدر حقيقي — تم التحقق 6 ديسمبر 2026. تأكد من التحديثات قبل الذهاب.','Real source — checked 6 Dec 2026. Check for updates before going.'):L('بيانات تجريبية','Sample data'))}
  </div>
  <div class="seg">${[['going',L('أريد الحضور','Going')],['interested',L('مهتم','Interested')],['saved',L('محفوظ','Saved')]].map(([k,l])=>`<button data-act="setStatus" data-id="${id}" data-k="${k}" aria-pressed="${st===k}">${l}</button>`).join('')}</div>
  <button class="btn ${inCal?'g':'p'} w" data-act="addCal" data-id="${id}">${ic('cal')}${inCal?L('موجودة في تقويمك — إزالة','In your calendar — remove'):L('أضفها للتقويم بضغطة','Add to calendar')}</button>
  <div class="grid2"><a class="btn t" href="${e.url}" target="_blank" rel="noopener">${ic('ext')}${e.reg?L('سجّل الآن','Register'):L('صفحة الفعالية','Event page')}</a><button class="btn g" data-act="share">${ic('share')}${L('شارك مع صديق','Share')}</button></div>
  <a class="btn g w" href="https://wa.me/?text=${encodeURIComponent(shareTxt)}" target="_blank" rel="noopener">${L('أرسلها عبر واتساب','Send via WhatsApp')}</a>
  </div>`}
