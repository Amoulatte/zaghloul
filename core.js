const Core=(()=>{
const pad=n=>String(n).padStart(2,'0');
const ds=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)};
const tm=s=>{if(!s)return 0;const[h,m]=String(s).split(':').map(Number);return h*60+(m||0)};
const mt=m=>{m=Math.max(0,Math.min(1439,Math.round(m)));return pad(Math.floor(m/60))+':'+pad(m%60)};
const at=(date,time)=>{const d=pd(date);const m=tm(time);d.setHours(Math.floor(m/60),m%60,0,0);return d};
const dow=s=>pd(s).getDay();
const nowMin=d=>d.getHours()*60+d.getMinutes();
const isWorkday=(p,date)=>p.workDays.includes(dow(date));
const overlaps=(a,b)=>a.s<b.e&&b.s<a.e;
const P=e=>e.price==null?Infinity:e.price;

function km(a,b){const R=6371,r=x=>x*Math.PI/180,dLa=r(b.lat-a.lat),dLo=r(b.lng-a.lng);
  const h=Math.sin(dLa/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
// Car commute estimate. Doha working week Sun–Thu; rush windows morning, school run, evening.
function commute(a,b,date,time,car=true){
  if(!a||!b)return{km:0,min:0,rush:false};
  if(b.online)return{km:0,min:0,rush:false,online:true};
  const d=km(a,b)*1.35,m=tm(time||'12:00'),wd=date?dow(date)<=4:true;
  const rush=wd&&((m>=390&&m<=510)||(m>=780&&m<=870)||(m>=990&&m<=1110));
  let min=d/(rush?30:48)*60+6; if(!car)min=min*1.6+8;
  return{km:Math.round(d*10)/10,min:Math.round(min),rush};
}
function busyBlocks(state,date){
  const p=state.profile,out=[];
  if(isWorkday(p,date))out.push({s:tm(p.workStart),e:tm(p.workEnd),kind:'work'});
  state.tasks.filter(t=>t.date===date&&t.time&&!t.done).forEach(t=>out.push({s:tm(t.time),e:tm(t.time)+(t.dur||30),kind:'task',id:t.id,title:t.title}));
  state.cal.filter(c=>c.date===date&&c.kind!=='plan').forEach(c=>out.push({s:tm(c.start),e:tm(c.end),kind:c.kind||'cal',id:c.id,eventId:c.eventId,title:c.title}));
  return out;
}
function originFor(state,ev){const p=state.profile,s=tm(ev.start),we=tm(p.workEnd);
  return isWorkday(p,ev.date)&&s>=we&&s<=we+180?'work':'home'}
function conflicts(state,ev,commuteMin=0){
  const iv={s:tm(ev.start)-commuteMin,e:tm(ev.end)};
  return busyBlocks(state,ev.date).filter(b=>b.eventId!==ev.id).filter(b=>overlaps(iv,b));
}
function isPast(ev,now){const t=ds(now);return ev.date<t||(ev.date===t&&tm(ev.end)<=nowMin(now))}

function filterEvents(evs,f,state,now){
  const p=state.profile,today=ds(now),q=(f.q||'').trim().toLowerCase();
  return evs.filter(e=>{
    if(isPast(e,now))return false;
    if(q&&!(e.title.ar+' '+e.title.en+' '+e.venue+' '+e.area+' '+e.org).toLowerCase().includes(q))return false;
    if(f.cats&&f.cats.length&&!f.cats.some(c=>e.tags.includes(c)))return false;
    if(f.price==='free'&&P(e)>0)return false;
    if(typeof f.price==='number'&&P(e)>f.price)return false;
    if(f.lang&&f.lang!=='any'&&e.lang!==f.lang&&e.lang!=='both')return false;
    if(f.social&&!e.social.includes(f.social))return false;
    if(f.mode==='online'&&!e.online)return false;
    if(f.mode==='inperson'&&e.online)return false;
    const w=f.when;
    if(w==='today'&&e.date!==today)return false;
    if(w==='tomorrow'&&e.date!==addDays(today,1))return false;
    if(w==='week'&&e.date>addDays(today,7))return false;
    if(w==='weekend'&&!(dow(e.date)>=5&&e.date<=addDays(today,7)))return false;
    if(w==='afterwork'&&!(isWorkday(p,e.date)&&tm(e.start)>=tm(p.workEnd)))return false;
    if(w==='beforework'&&!(isWorkday(p,e.date)&&tm(e.end)<=tm(p.workStart)))return false;
    if(w==='range'&&((f.from&&e.date<f.from)||(f.to&&e.date>f.to)))return false;
    if(f.near&&f.near!=='any'&&!e.online){
      const o=f.near==='home'?p.home:f.near==='work'?p.work:f.custom;
      if(o&&km(o,e)>(f.radius||10))return false;
    }
    if(f.maxCommute&&!e.online){const o=p[originFor(state,e)];if(commute(o,e,e.date,e.start,p.car).min>f.maxCommute)return false}
    return true;
  });
}

function score(e,state,now){
  const p=state.profile,why=[];let s=0;
  const hit=e.tags.filter(t=>p.interests.includes(t));
  s+=Math.min(35,hit.length*14);if(hit.length)why.push({k:'interest',v:hit[0]});
  const pp=P(e);if(pp===0){s+=20;why.push({k:'free'})}
  else if(pp<=50){s+=15;why.push({k:'low',v:pp})}
  else if(pp<=100)s+=10;else if(pp<=200)s+=5;
  if(p.budget==='free'&&pp>0)s-=5;
  const oKey=originFor(state,e),c=commute(p[oKey],e,e.date,e.start,p.car);
  if(e.online){s+=12;why.push({k:'online'})}
  else if(c.min<=15){s+=15;why.push({k:'near',v:oKey})}
  else if(c.min<=25)s+=10;else if(c.min<=40)s+=5;else s-=5;
  const wd=isWorkday(p,e.date);
  if(wd&&tm(e.start)>=tm(p.workEnd)){s+=10;why.push({k:'afterwork'})}
  else if(!wd){s+=10;why.push({k:'weekend'})}
  else if(tm(e.end)<=tm(p.workStart))s+=4;
  if((p.interests.includes('network')||p.interests.includes('social'))&&(e.social.includes('network')||e.social.includes('meet'))){s+=10;why.push({k:'meet'})}
  const savedTags=new Set();Object.keys(state.saved||{}).forEach(id=>{const x=(state._evIndex||{})[id];if(x)x.tags.forEach(t=>savedTags.add(t))});
  if(e.tags.some(t=>savedTags.has(t))&&!(state.saved||{})[e.id]){s+=5;why.push({k:'history'})}
  if(p.timePref==='evening'&&tm(e.start)>=1020)s+=5;
  if(p.timePref==='morning'&&tm(e.start)<720)s+=5;
  const cf=conflicts(state,e,e.online?0:c.min);
  if(cf.length)s-=40;
  return{score:Math.max(0,Math.min(100,Math.round(s))),why:why.slice(0,4),commute:c,origin:oKey,conflicts:cf,long:!e.online&&c.min>40};
}
function recommend(evs,state,now,f={}){
  return filterEvents(evs,f,state,now).map(e=>({e,r:score(e,state,now)}))
    .filter(x=>!(f.hideConflicts&&x.r.conflicts.length))
    .sort((a,b)=>(a.r.conflicts.length?1:0)-(b.r.conflicts.length?1:0)||b.r.score-a.r.score||a.e.date.localeCompare(b.e.date));
}
function weeklyPlan(evs,state,now,o={}){
  const max=o.max||7,min=o.min||3,budget=o.budget??(state.profile.budget==='free'?60:state.profile.budget==='low'?200:400);
  const list=recommend(evs,state,now,{when:'week',hideConflicts:true});
  const picks=[],perDay={},usedTag={};let spent=0;
  const ranked=list.map(x=>({...x,adj:x.r.score})).sort((a,b)=>b.adj-a.adj);
  while(picks.length<max&&ranked.length){
    ranked.forEach(x=>x.adj=x.r.score-(usedTag[x.e.tags[0]]||0)*15);
    ranked.sort((a,b)=>b.adj-a.adj);
    const x=ranked.shift();
    const lim=dow(x.e.date)>=5?2:1;
    if(picks.some(p=>p.e.id.split('@')[0]===x.e.id.split('@')[0]))continue;
    if((perDay[x.e.date]||0)>=lim)continue;
    if(spent+P(x.e)>budget)continue;
    if(picks.some(p=>p.e.date===x.e.date&&overlaps({s:tm(p.e.start),e:tm(p.e.end)},{s:tm(x.e.start),e:tm(x.e.end)})))continue;
    if(x.r.score<45&&picks.length>=min)continue;
    picks.push(x);perDay[x.e.date]=(perDay[x.e.date]||0)+1;usedTag[x.e.tags[0]]=(usedTag[x.e.tags[0]]||0)+1;spent+=P(x.e);
  }
  return{picks:picks.sort((a,b)=>(a.e.date+a.e.start).localeCompare(b.e.date+b.e.start)),spent};
}

function reminderTimes(ev,offsets,now){const st=at(ev.date,ev.start);
  return offsets.map(o=>({at:new Date(st.getTime()-o*60000),o})).filter(r=>r.at>now).sort((a,b)=>a.at-b.at)}
function inDnd(state,d){
  const p=state.profile,n=p.notif.dnd,m=nowMin(d),date=ds(d);
  if(n.focus&&state.focusUntil&&d.getTime()<state.focusUntil)return'focus';
  if(n.sleep){const a=tm(p.sleepStart),b=tm(p.sleepEnd);if(a>b?(m>=a||m<b):(m>=a&&m<b))return'sleep'}
  if(n.meetings&&state.cal.some(c=>c.date===date&&c.kind==='meeting'&&m>=tm(c.start)&&m<tm(c.end)))return'meeting';
  if(n.work&&isWorkday(p,date)&&m>=tm(p.workStart)&&m<tm(p.workEnd))return'work';
  return null;
}
// prio 'high' passes work/meeting quiet hours (never sleep or focus)
function canDeliver(state,item,d){const r=inDnd(state,d);if(!r)return true;return item.prio==='high'&&(r==='work'||r==='meeting')}

function buildSchedule(state,evs,now,hours=36){
  const p=state.profile,N=p.notif,out=[],end=new Date(now.getTime()+hours*3600000),today=ds(now);
  const push=(key,type,a,data,prio='normal')=>{if(a<=end)out.push({key,type,at:a,data,prio})};
  if(N.morning)[0,1].forEach(i=>{const d=addDays(today,i);push('m:'+d,'morning',at(d,N.morningAt),{date:d})});
  const byId={};evs.forEach(e=>byId[e.id]=e);
  Object.entries(state.saved||{}).forEach(([id,st])=>{const e=byId[id];if(!e||isPast(e,now))return;
    const offs=st==='going'||state.cal.some(c=>c.eventId===id)?N.eventOffsets:st==='interested'?[1440]:[];
    reminderTimes(e,offs,new Date(0)).forEach(r=>push(`e:${id}:${r.o}`,'event',r.at,{id,o:r.o},r.o<=60?'high':'normal'));
    if(N.commute&&st==='going'&&!e.online){const o=p[originFor(state,e)],c=commute(o,e,e.date,e.start,p.car);
      push('c:'+id,'commute',new Date(at(e.date,e.start).getTime()-(c.min+10)*60000),{id,min:c.min,rush:c.rush},'high')}
  });
  if(N.tasks)state.tasks.filter(t=>!t.done&&t.date&&t.time).forEach(t=>push(`t:${t.id}:${t.date}${t.time}`,'task',new Date(at(t.date,t.time).getTime()-N.taskLead*60000),{id:t.id}));
  if(N.habits)state.habits.filter(h=>h.remind).forEach(h=>[0,1].forEach(i=>{const d=addDays(today,i);if(!h.log[d])push(`h:${h.id}:${d}`,'habit',at(d,h.remind),{id:h.id})}));
  if(N.digest){for(let i=0;i<7;i++){const d=addDays(today,i);if(dow(d)===4){push('d:'+d,'digest',at(d,'18:00'),{date:d});break}}}
  return out.filter(x=>x.at>=new Date(now.getTime()-6*3600000)).sort((a,b)=>a.at-b.at);
}

function place(fixed,flex){
  const occ=fixed.slice(),dropped=[];
  for(const f of flex){
    const s=Math.max(f.pref,f.win[0]);
    const cands=[s,...occ.map(o=>o.e).filter(e=>e>=s)].sort((a,b)=>a-b);let ok=false;
    for(const c of cands){const iv={s:c,e:c+f.dur};if(iv.e>f.win[1])break;
      if(!occ.some(o=>o.kind!=='prayer'&&overlaps(o,iv))){occ.push({...f,s:c,e:c+f.dur});ok=true;break}}
    if(!ok)dropped.push(f);
  }
  return{blocks:occ.sort((a,b)=>a.s-b.s||a.e-b.e),dropped};
}
const PRAY=[[ '4:59','11:40','14:43','17:12','18:42'],['4:50','11:46','15:00','17:33','19:00'],['4:25','11:43','15:08','17:48','19:12'],['3:55','11:37','15:06','18:00','19:24'],['3:30','11:34','15:01','18:15','19:42'],['3:16','11:37','15:00','18:28','19:58'],['3:25','11:41','15:06','18:29','19:59'],['3:43','11:41','15:10','18:12','19:39'],['3:57','11:33','15:01','17:47','19:13'],['4:08','11:25','14:43','17:22','18:48'],['4:24','11:24','14:27','17:02','18:31'],['4:44','11:33','14:31','16:59','18:29']];
const prayer=date=>PRAY[pd(date).getMonth()].map((t,i)=>({i,t:mt(tm(t))}));

function generatePlan(state,date,opts={},evs=[],now=new Date()){
  const p=state.profile,energy=opts.energy||'mid',wd=isWorkday(p,date),fixed=[],flex=[];
  const wake=tm(p.sleepEnd),bed=tm(p.sleepStart)>wake?tm(p.sleepStart):1439;
  const F=(s,e,kind,title,ref)=>{if(e>s)fixed.push({s,e,kind,title,ref})};
  const X=(dur,pref,win,kind,title,ref)=>flex.push({dur,pref,win,kind,title,ref});
  let afterWork=wake+60;
  if(wd){
    const ws=tm(p.workStart),we=tm(p.workEnd);
    const c1=commute(p.home,p.work,date,p.workStart,p.car).min,c2=commute(p.work,p.home,date,p.workEnd,p.car).min;
    const deep=energy==='high'?120:energy==='low'?60:90,dEnd=ws+30+deep,lunch=Math.max(dEnd+15,750);
    F(ws-c1-5,ws,'commute','commute_work');F(ws,ws+30,'work','work_start');F(ws+30,dEnd,'deep','deep_work');
    F(dEnd,dEnd+15,'break','break');F(dEnd+15,lunch,'work','work');F(lunch,lunch+45,'break','lunch');
    F(lunch+45,we-30,'work','work');F(we-30,we,'work','wrap_up');F(we,we+c2,'commute','commute_home');
    afterWork=we+c2;
  }
  state.tasks.filter(t=>t.date===date&&t.time&&!t.done).forEach(t=>F(tm(t.time),tm(t.time)+(t.dur||30),'task',t.title,t.id));
  state.cal.filter(c=>c.date===date&&c.kind!=='plan').forEach(c=>F(tm(c.start),tm(c.end),c.kind==='event'?'event':'cal',c.title,c.eventId||c.id));
  if(p.prayer)prayer(date).forEach(x=>{const m=tm(x.t);if(m>=wake&&m<bed)F(m,m+15,'prayer','prayer_'+x.i)});
  if(opts.includeEvent!==false&&evs.length){
    const best=recommend(evs,state,now,{when:'range',from:date,to:date,hideConflicts:true}).find(x=>x.r.score>=60&&!state.cal.some(c=>c.eventId===x.e.id));
    if(best){const e=best.e,cm=e.online?0:best.r.commute.min;if(cm)F(tm(e.start)-cm,tm(e.start),'commute','to_event');F(tm(e.start),tm(e.end),'event',e.title,e.id)}
  }
  const hard=fixed.filter(b=>b.kind==='task'||b.kind==='cal'||b.kind==='event');
  const cut=[];fixed.forEach(b=>{if(b.kind!=='work'&&b.kind!=='deep'&&!(b.kind==='break'&&b.title==='break')){cut.push(b);return}let segs=[{...b}];
    hard.forEach(h=>{segs=segs.flatMap(x=>overlaps(x,h)?[{...x,e:h.s},{...x,s:h.e}].filter(y=>y.e-y.s>=10):[x])});cut.push(...segs)});
  fixed.length=0;fixed.push(...cut);
  X(energy==='low'?30:45,wake,[wake,wake+150],'routine','morning_routine');
  X(45,1200,[1110,1290],'meal','dinner');
  const gym=state.habits.find(h=>h.kind==='gym');
  if(gym)energy==='low'?X(20,afterWork+30,[afterWork,bed-60],'fitness','walk'):X(60,wd?afterWork+40:540,[wd?afterWork:wake,bed-90],'fitness','gym');
  const pr={high:0,mid:1,low:2};
  state.tasks.filter(t=>!t.done&&!t.time&&(t.date===date||(t.date&&t.date<date)))
    .sort((a,b)=>pr[a.priority||'mid']-pr[b.priority||'mid'])
    .forEach(t=>{const w=wd&&t.cat==='work'?[tm(p.workStart),tm(p.workEnd)]:[wd?afterWork:wake+60,bed-30];X(t.dur||30,w[0],w,'task',t.title,t.id)});
  X(energy==='high'?45:30,wd?1230:660,[wake,bed-30],'learn','learning');
  if(!wd)X(120,960,[780,bed-60],'personal','social_time');
  X(30,afterWork+15,[afterWork,bed-45],'personal','free_time');
  F(bed-30,bed,'wind','wind_down');
  const r=place(fixed,flex);return{date,energy,...r};
}

const DIG='٠١٢٣٤٥٦٧٨٩',DAYN=[[0,['الاحد','sunday']],[1,['الاثنين','monday']],[2,['الثلاثاء','الثلاثا','tuesday']],[3,['الاربعاء','wednesday']],[4,['الخميس','thursday']],[5,['الجمعه','friday']],[6,['السبت','saturday']]];
const PM=/^(مساء|مساءا|المسا|مسا|بالمسا|م|عصرا|العصر|عصر|ظهرا|الظهر|ظهر|ليلا|الليل|بالليل|pm|p\.m\.?)$/,AM=/^(صباحا|الصبح|صباح|ص|فجرا|am|a\.m\.?)$/;
function parseQuick(text,today,now=new Date()){
  const s=String(text).replace(/[٠-٩]/g,d=>DIG.indexOf(d)).replace(/[ً-ْـ]/g,'');
  const n=s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
  const kill=[];let date=null,time=null,recur=null,dur=null,priority='mid',dayNamed=false,m;
  const find=re=>{const x=re.exec(n);if(x)kill.push([x.index,x.index+x[0].length]);return x};
  if(find(/(بعد\s*(بكره|بكرا|غد))|day after tomorrow/))date=addDays(today,2);
  else if(find(/(يوم\s*)?(بكره|بكرا|غدا|غده|غد)(?![ء-ي])|tomorrow/))date=addDays(today,1);
  else if(find(/اليوم(?![ء-ي])|الليله|tonight|today/))date=today;
  if(find(/كل\s*يوم|يوميا|every\s*day|daily/))recur='daily';else if(find(/كل\s*اسبوع|اسبوعيا|every\s*week|weekly/))recur='weekly';
  if(find(/(عاجل|مهم\s*جدا|مهم|urgent|important)(?![ء-ي])/))priority='high';
  if(!date)for(const[d,names]of DAYN){const x=find(new RegExp('((يوم|on|كل)\\s+)?('+names.join('|')+')(?![\\u0621-\\u064Aa-z])'));if(x){if(/كل/.test(x[0]))recur='weekly';date=addDays(today,(d-dow(today)+7)%7);dayNamed=true;break}}
  if(m=find(/(لمده|لمدة|for)\s*(\d+)\s*(دقيقه|دقايق|دقائق|min|mins|minutes)/))dur=+m[2];
  else if(m=find(/(لمده|for)\s*(ساعتين|ساعه|(\d+)\s*(ساعات|hours?|ساعه))/))dur=m[2]==='ساعتين'?120:m[3]?+m[3]*60:60;
  const re=/(الساعه|at|@)?\s*(\d{1,2})(?:[:.](\d{2}))?\s*(صباحا|الصبح|صباح|فجرا|مساءا|مساء|بالمسا|المسا|مسا|عصرا|العصر|عصر|ظهرا|الظهر|ظهر|ليلا|الليل|بالليل|am|a\.m\.?|pm|p\.m\.?|ص|م)?(?=\s|$|[،,.!?؟])/g;
  while(m=re.exec(n)){const h0=+m[2];if(h0>23)continue;if(!(m[1]||m[3]||m[4]))continue;
    let h=h0;const mer=m[4]||'';
    if(PM.test(mer)){if(h<12)h+=12}else if(AM.test(mer)){if(h===12)h=0}else if(!m[3]&&h>=1&&h<=7)h+=12;
    time=pad(h)+':'+(m[3]||'00');kill.push([m.index,m.index+m[0].length]);break}
  const nm=nowMin(now);
  if(time){if(!date)date=tm(time)>nm?today:addDays(today,1);else if(date===today&&dayNamed&&tm(time)<=nm)date=addDays(today,7)}
  if(!date)date=today;
  let t=s;kill.sort((a,b)=>b[0]-a[0]).forEach(([a,b])=>t=t.slice(0,a)+' '+t.slice(b));
  t=t.replace(/^\s*(ذكرني|ذكرنى|ذكريني|ذكّرني|remind me to|remind me|add task|add|اضف|أضف|ضيف|لازم)\s+((ان|أن|to)\s+)?/i,'')
    .replace(/(^|\s)(يوم|الساعة|الساعه|at|on|في)(?=\s*$)/g,' ').replace(/\s+/g,' ').replace(/^[\s،,.:-]+|[\s،,.:-]+$/g,'').trim();
  return{title:t||String(text).trim(),date,time,dur,recur,priority};
}
function habitStreak(h,today){let d=h.log[today]?today:addDays(today,-1),n=0;while(h.log[d]){n++;d=addDays(d,-1)}return n}
function habitPct(h,today,days=7){let c=0;for(let i=0;i<days;i++)if(h.log[addDays(today,-i)])c++;return Math.round(c/days*100)}

function nextNth(today,dow0,nths){for(let i=0;i<70;i++){const d=addDays(today,i),dt=pd(d);if(dt.getDay()!==dow0)continue;const n=Math.ceil(dt.getDate()/7);if(!nths||nths.includes(n))return d}return null}
return{P,nextNth,pad,ds,pd,addDays,tm,mt,at,dow,nowMin,isWorkday,overlaps,km,commute,busyBlocks,originFor,conflicts,isPast,filterEvents,score,recommend,weeklyPlan,reminderTimes,inDnd,canDeliver,buildSchedule,place,prayer,generatePlan,parseQuick,habitStreak,habitPct};
})();
if(typeof module!=='undefined')module.exports=Core;
