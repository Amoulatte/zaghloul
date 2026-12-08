/* Zaghloul vault: optional PIN lock with real encryption, and Face ID unlock.
   - A random data key (AES-GCM 256) encrypts all app data and voice notes.
   - The PIN derives a key (PBKDF2-SHA256, 310k rounds) that wraps the data key.
   - Face ID uses a device passkey with the WebAuthn PRF extension to wrap the same data key.
     Nothing secret is stored in clear; without the PIN or Face ID the data can’t be read. */
const VAULT_KEY='zaghloul.vault',TRIES_KEY='zaghloul.tries';
const Vault={dek:null,
  has(){try{return !!localStorage.getItem(VAULT_KEY)}catch(e){return false}},
  read(){return JSON.parse(localStorage.getItem(VAULT_KEY))},
  write(v){localStorage.setItem(VAULT_KEY,JSON.stringify(v))},
  rnd(n){return crypto.getRandomValues(new Uint8Array(n))},
  b64(b){const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)},
  ub64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u},
  ok(){return !!(window.crypto&&crypto.subtle)},
  async kek(pin,salt,iter){const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['wrapKey','unwrapKey'])},
  async wrap(k){const iv=this.rnd(12);return{iv:this.b64(iv),ct:this.b64(await crypto.subtle.wrapKey('raw',this.dek,k,{name:'AES-GCM',iv}))}},
  async unwrap(w,k){return crypto.subtle.unwrapKey('raw',this.ub64(w.ct),k,{name:'AES-GCM',iv:this.ub64(w.iv)},{name:'AES-GCM',length:256},true,['encrypt','decrypt'])},
  async enc(obj){const iv=this.rnd(12);const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},this.dek,new TextEncoder().encode(JSON.stringify(obj)));return{iv:this.b64(iv),ct:this.b64(ct)}},
  async dec(d){const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:this.ub64(d.iv)},this.dek,this.ub64(d.ct));return JSON.parse(new TextDecoder().decode(pt))},
  async encBytes(buf){const iv=this.rnd(12);return{iv,data:await crypto.subtle.encrypt({name:'AES-GCM',iv},this.dek,buf)}},
  async decBytes(o){return crypto.subtle.decrypt({name:'AES-GCM',iv:o.iv},this.dek,o.data)},
  async enable(pin,state){const salt=this.rnd(16),iter=310000;
    this.dek=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt','decrypt']);
    const v={v:1,salt:this.b64(salt),iter,pin:await this.wrap(await this.kek(pin,salt,iter)),bio:null,data:await this.enc(state)};this.write(v)},
  async unlockPin(pin){const v=this.read();try{this.dek=await this.unwrap(v.pin,await this.kek(pin,this.ub64(v.salt),v.iter))}catch(e){this.dek=null;return null}return this.dec(v.data)},
  async save(state){if(!this.dek)return;const v=this.read();if(!v)return;v.data=await this.enc(state);this.write(v)},
  async changePin(pin){const v=this.read(),salt=this.rnd(16);v.salt=this.b64(salt);v.pin=await this.wrap(await this.kek(pin,salt,v.iter));this.write(v)},
  disable(){try{localStorage.removeItem(VAULT_KEY)}catch(e){}this.dek=null},
  async bioAvailable(){try{return !!(window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch(e){return false}},
  hasBio(){try{return !!(this.read()||{}).bio}catch(e){return false}},
  async prf(id,salt){const a=await navigator.credentials.get({publicKey:{challenge:this.rnd(32),allowCredentials:[{type:'public-key',id}],userVerification:'required',timeout:60000,extensions:{prf:{eval:{first:salt}}}}});
    const x=a.getClientExtensionResults&&a.getClientExtensionResults();if(!x||!x.prf||!x.prf.results||!x.prf.results.first)throw new Error('prf-unsupported');return x.prf.results.first},
  async enableBio(){const salt=this.rnd(32);
    const cred=await navigator.credentials.create({publicKey:{rp:{name:'Zaghloul'},user:{id:this.rnd(16),name:'zaghloul',displayName:'Zaghloul'},challenge:this.rnd(32),
      pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},timeout:60000,extensions:{prf:{eval:{first:salt}}}}});
    const x=cred.getClientExtensionResults&&cred.getClientExtensionResults();if(x&&x.prf&&x.prf.enabled===false)throw new Error('prf-unsupported');
    const id=new Uint8Array(cred.rawId);let secret=x&&x.prf&&x.prf.results&&x.prf.results.first;if(!secret)secret=await this.prf(id,salt);
    const k=await crypto.subtle.importKey('raw',secret,{name:'AES-GCM'},false,['wrapKey','unwrapKey']);const v=this.read();v.bio={id:this.b64(id),salt:this.b64(salt),w:await this.wrap(k)};this.write(v)},
  async unlockBio(){const v=this.read();if(!v||!v.bio)return null;const secret=await this.prf(this.ub64(v.bio.id),this.ub64(v.bio.salt));
    const k=await crypto.subtle.importKey('raw',secret,{name:'AES-GCM'},false,['wrapKey','unwrapKey']);this.dek=await this.unwrap(v.bio.w,k);return this.dec(v.data)},
  disableBio(){const v=this.read();if(v){v.bio=null;this.write(v)}},
  tries(){try{return JSON.parse(localStorage.getItem(TRIES_KEY)||'{"n":0,"until":0}')}catch(e){return{n:0,until:0}}},
  setTries(t){try{localStorage.setItem(TRIES_KEY,JSON.stringify(t))}catch(e){}}
};
/* Lock screen: resolves with the decrypted state. Texts come from LT() so the screen works before the app’s language is known. */
function lockScreen(){return new Promise(resolve=>{
  const el=document.getElementById('lock');el.hidden=false;let pin='';
  const lang=(localStorage.getItem('zaghloul.lang')||'ar');const T=(a,e,f)=>lang==='ar'?a:lang==='fr'?f:e;
  document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  const dots=()=>[0,1,2,3,4,5].map(i=>`<i class="${i<pin.length?'on':''}"></i>`).join('');
  const draw=(msg='')=>{const t=Vault.tries(),wait=Math.max(0,Math.ceil((t.until-Date.now())/1000));
    el.innerHTML=`<div class="lk-in"><div class="lk-bird">${typeof BIRD!=='undefined'?BIRD:''}</div><h2>${T('زغلول مقفل','Zaghloul is locked','Zaghloul est verrouillé')}</h2>
    <p class="lk-msg">${wait?T(`محاولات كثيرة — انتظر ${wait} ث`,`Too many tries — wait ${wait}s`,`Trop d’essais — attendez ${wait} s`):msg||T('أدخل الرمز','Enter your PIN','Entrez votre code')}</p>
    <div class="lk-dots">${dots()}</div>
    <div class="lk-pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join('')}${Vault.hasBio()?`<button data-k="bio" aria-label="Face ID">${'<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9v1.5M15 9v1.5M12 9v4h-1M9.5 15.5c1.4 1.1 3.6 1.1 5 0"/></svg>'}</button>`:'<span></span>'}<button data-k="0">0</button><button data-k="del" aria-label="⌫">⌫</button></div>
    <div class="lk-row">${pin.length>=4?`<button class="lk-go" data-k="go">${T('فتح','Unlock','Ouvrir')}</button>`:''}</div>
    <button class="lk-forgot" data-k="forgot">${T('نسيت الرمز؟','Forgot PIN?','Code oublié ?')}</button></div>`;
    if(wait)setTimeout(()=>draw(msg),1000)};
  const tryPin=async()=>{const t=Vault.tries();if(Date.now()<t.until)return draw();el.classList.add('busy');const st=await Vault.unlockPin(pin);el.classList.remove('busy');
    if(st){Vault.setTries({n:0,until:0});done(st)}else{t.n++;if(t.n>=5){t.until=Date.now()+30000*Math.pow(2,t.n-5);}Vault.setTries(t);pin='';draw(T('رمز غير صحيح','Wrong PIN','Code incorrect'));try{navigator.vibrate&&navigator.vibrate([30,40,30])}catch(e){}}};
  const tryBio=async()=>{try{const st=await Vault.unlockBio();if(st){Vault.setTries({n:0,until:0});done(st)}}catch(e){draw(T('تعذّر Face ID — استخدم الرمز','Face ID failed — use your PIN','Face ID a échoué — utilisez votre code'))}};
  const done=st=>{el.removeEventListener('click',onClick);el.hidden=true;el.innerHTML='';resolve(st)};
  const onClick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;
    if(k==='del')pin=pin.slice(0,-1);else if(k==='bio')return tryBio();else if(k==='go')return tryPin();
    else if(k==='forgot'){el.innerHTML=`<div class="lk-in"><h2>${T('نسيت الرمز؟','Forgot your PIN?','Code oublié ?')}</h2><p class="lk-msg" style="max-width:320px">${T('بياناتك مشفّرة ولا يمكن لأحد فتحها بدون الرمز — ولا حتى نحن. الحل الوحيد هو مسح كل بيانات زغلول على هذا الجهاز والبدء من جديد.','Your data is encrypted and nobody can open it without the PIN — not even us. The only option is to erase Zaghloul’s data on this device and start again.','Vos données sont chiffrées : personne ne peut les ouvrir sans le code, pas même nous. La seule solution est d’effacer les données de Zaghloul sur cet appareil.')}</p><button class="lk-go" style="background:#B3261E" data-k="wipe">${T('امسح كل شيء وابدأ من جديد','Erase everything and start again','Tout effacer et recommencer')}</button><button class="lk-forgot" data-k="back">${T('رجوع','Back','Retour')}</button></div>`;return}
    else if(k==='back'){pin='';return draw()}
    else if(k==='wipe'){try{['zaghloul.v1',VAULT_KEY,TRIES_KEY,'zaghloul.ai'].forEach(x=>localStorage.removeItem(x));indexedDB.deleteDatabase('zaghloul')}catch(err){}location.reload();return}
    else if(pin.length<6)pin+=k;
    draw();if(pin.length===6)tryPin()};
  el.addEventListener('click',onClick);draw();
  if(Vault.hasBio())setTimeout(tryBio,350);
})}
