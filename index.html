<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="theme-color" content="#0f172a">
<title>Нота — AI-музыка</title>
<style>
:root{--bg:#0f172a;--card:#1e293b;--text:#f1f5f9;--muted:#94a3b8;--accent:#38bdf8;--accent2:#a78bfa}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
body{background:#020617;display:flex;justify-content:center;min-height:100vh}
.app{width:100%;max-width:430px;background:var(--bg);min-height:100vh;padding-bottom:86px;position:relative;overflow-x:hidden}
.hdr{display:flex;align-items:center;gap:10px;padding:14px 16px}
.logo{font-weight:900;font-size:22px;letter-spacing:-.5px;background:linear-gradient(90deg,var(--accent),var(--accent2));-webkit-background-clip:text;background-clip:text;color:transparent;flex:1}
.bal{display:flex;align-items:center;gap:4px;color:var(--accent);font-weight:800;font-size:15px}
.ib{width:34px;height:34px;border-radius:50%;border:none;background:var(--card);color:var(--text);font-size:15px;display:flex;align-items:center;justify-content:center}
.card{background:var(--card);border-radius:22px;padding:16px;margin:0 12px 14px}
.title{font-size:20px;font-weight:900;margin:4px 4px 2px}
.hint{color:var(--muted);font-size:13px;margin:0 4px 12px}
.scr{display:none}.scr.on{display:block}
.pad{padding:0 12px}
.trow{display:flex;align-items:center;gap:12px}
.cov{width:60px;height:60px;border-radius:16px;flex-shrink:0}
.tname{font-weight:800;font-size:15px}
.tsub{font-size:12px;color:var(--muted)}
.pb{width:44px;height:44px;border-radius:50%;background:var(--accent);color:#001;border:none;font-size:16px;font-weight:900}
.titem{display:flex;align-items:center;gap:10px;background:var(--card);border-radius:16px;padding:10px;margin-bottom:10px}
.mcov{width:46px;height:46px;border-radius:12px;flex-shrink:0}
.pm{width:36px;height:36px;border-radius:50%;background:#334155;color:var(--accent);border:none;font-size:13px}
.sect{color:var(--accent);font-weight:800;font-size:12px;letter-spacing:.5px;margin:6px 16px 8px}
.sbox{background:var(--card);border-radius:22px;padding:16px}
.sbox textarea{width:100%;height:90px;border:1px solid #334155;border-radius:14px;padding:12px;font-size:14px;resize:none;outline:none;background:#0b1220;color:var(--text)}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.chip{padding:7px 13px;border-radius:20px;background:#0b1220;border:1px solid #334155;font-size:13px;color:var(--muted)}
.chip.act{background:var(--accent);color:#001;border-color:var(--accent);font-weight:800}
.gbtn{width:100%;background:linear-gradient(90deg,var(--accent),var(--accent2));color:#001;border:none;border-radius:16px;padding:14px;font-weight:900;font-size:15px}
.gbtn:disabled{opacity:.6}
.note{font-size:11.5px;color:var(--muted);text-align:center;margin-top:9px}
.nav{position:fixed;bottom:0;width:100%;max-width:430px;background:rgba(15,23,42,.95);backdrop-filter:blur(12px);border-top:1px solid #1e293b;display:flex;justify-content:space-around;padding:7px 4px 10px;z-index:20}
.ni{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:9.5px;color:var(--muted);font-weight:600;padding:4px 5px;border-radius:12px;min-width:46px}
.ni .ic{font-size:18px}
.ni.act{color:var(--accent);background:#172554;font-weight:800}
.toast{position:fixed;left:50%;bottom:94px;transform:translateX(-50%) translateY(16px);background:#e2e8f0;color:#0f172a;padding:11px 16px;border-radius:16px;font-size:13px;font-weight:700;opacity:0;transition:.25s;z-index:100;pointer-events:none;max-width:88%;text-align:center}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
.empty{background:var(--card);border-radius:20px;padding:24px 16px;text-align:center}
.empty .big{font-size:36px;margin-bottom:8px}
.empty p{color:var(--muted);font-size:13px;margin-bottom:14px;line-height:1.4}
.empty button{background:var(--accent);color:#001;border:none;border-radius:14px;padding:12px 20px;font-weight:900}
</style>
</head>
<body>
<div class="app">
  <div class="hdr">
    <div class="logo">Нота</div>
    <div class="bal">◆ <span id="bal">5</span></div>
    <button class="ib" onclick="toast('Скоро')">🔔</button>
  </div>

  <section class="scr on" id="s-home">
    <div class="pad">
      <h2 class="title">Привет!</h2>
      <p class="hint">Создай трек под настроение</p>
    </div>
    <div class="card">
      <div class="trow">
        <div class="cov" style="background:linear-gradient(135deg,#38bdf8,#a78bfa)"></div>
        <div style="flex:1">
          <div class="tname">Демо-трек</div>
          <div class="tsub">Нота · пример</div>
        </div>
        <button class="pb" onclick="toast('Демо-плеер')">▶</button>
      </div>
    </div>
    <div class="sect">БЫСТРЫЙ СТАРТ</div>
    <div class="card" onclick="go('ai')" style="display:flex;align-items:center;gap:14px">
      <div style="width:50px;height:50px;border-radius:16px;background:linear-gradient(135deg,var(--accent),var(--accent2));display:flex;align-items:center;justify-content:center;font-size:24px">🎵</div>
      <div><div style="font-weight:900;font-size:17px">Создать трек</div><div class="tsub">Опиши идею — AI соберёт</div></div>
    </div>
  </section>

  <section class="scr" id="s-songs"><div class="pad">
    <h2 class="title">Мои треки</h2>
    <p class="hint">Здесь появятся твои генерации</p>
    <div id="userSongs"></div>
  </div></section>

  <section class="scr" id="s-ai"><div class="pad">
    <h2 class="title">AI-студия</h2>
    <p class="hint">Опиши стиль, настроение или сюжет</p>
    <div class="sbox">
      <textarea id="prompt" placeholder="Например: ночной город, синтвейв, спокойно"></textarea>
      <div class="chips" id="chips"></div>
      <button class="gbtn" id="gbtn" onclick="gen()">Создать трек — 1 ◆</button>
      <div class="note">Генерация 30–90 секунд</div>
    </div>
  </div></section>

  <nav class="nav">
    <div class="ni act" data-s="home"><span class="ic">🏠</span><span>Главная</span></div>
    <div class="ni" data-s="songs"><span class="ic">🎧</span><span>Треки</span></div>
    <div class="ni" data-s="ai"><span class="ic">✨</span><span>AI</span></div>
  </nav>
</div>
<div class="toast" id="toast"></div>

<script>
const LS='nota_v1';
const GEN=['Поп','Рок','Рэп','Лирика','Танцевальная','Лоу-фай'];
let st=load();
function load(){try{const s=JSON.parse(localStorage.getItem(LS));if(s)return Object.assign({bal:5,tracks:[]},s)}catch(e){}return{bal:5,tracks:[]}}
function save(){try{localStorage.setItem(LS,JSON.stringify(st))}catch(e){}}
function rBal(){document.getElementById('bal').textContent=st.bal}
function go(n){document.querySelectorAll('.scr').forEach(s=>s.classList.remove('on'));document.getElementById('s-'+n).classList.add('on');document.querySelectorAll('.ni').forEach(x=>x.classList.toggle('act',x.dataset.s===n));window.scrollTo({top:0,behavior:'smooth'})}
document.querySelectorAll('.ni').forEach(n=>n.onclick=()=>go(n.dataset.s));
let genre='Поп';
function rChips(){document.getElementById('chips').innerHTML=GEN.map(g=>`<div class="chip ${g===genre?'act':''}" onclick="setG('${g}')">${g}</div>`).join('')}
function setG(g){genre=g;rChips()}
function rSongs(){
  const b=document.getElementById('userSongs');
  if(!st.tracks.length){b.innerHTML=`<div class="empty"><div class="big">🎧</div><p>Пока пусто. Создай первый трек в AI-студии.</p><button onclick="go('ai')">Создать трек</button></div>`;return}
  b.innerHTML=st.tracks.map(t=>`<div class="titem"><div class="mcov" style="background:linear-gradient(135deg,#38bdf8,#a78bfa)"></div><div style="flex:1"><div class="tname">${t.title}</div><div class="tsub">${t.artist}</div></div><button class="pm" onclick="playTrack('${t.url}')">▶</button></div>`).join('');
}
function playTrack(url){const a=new Audio(url);a.play().catch(()=>toast('Нажми ещё раз'))}
function b64Url(b64,mime){const bin=atob(b64);const arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);return URL.createObjectURL(new Blob([arr],{type:mime||'audio/mpeg'}))}
let tt=null;function toast(m){const e=document.getElementById('toast');e.textContent=m;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),2200)}

async function gen(){
  const prompt=document.getElementById('prompt').value.trim();
  if(!prompt){toast('Опиши идею ✍️');return}
  if(st.bal<1){toast('Не хватает ◆');return}
  const b=document.getElementById('gbtn');b.disabled=true;b.textContent='Генерирую... ⏳';
  st.bal--;save();rBal();
  try{
    const r=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt,genre})});
    const d=await r.json();
    if(!r.ok||!d.audio)throw new Error(d.error||'Ошибка сервера');
    const url=b64Url(d.audio,d.mime);
    const w=prompt.split(/\s+/).slice(0,4).join(' ');
    const title=w.charAt(0).toUpperCase()+w.slice(1);
    st.tracks.unshift({title,artist:'Нота · '+genre,url});
    save();rSongs();go('songs');toast('Трек создан ✨');
    setTimeout(()=>{const a=new Audio(url);a.play().catch(()=>toast('Нажми ▶ ещё раз'))},300);
  }catch(e){
    st.bal++;save();rBal();toast('Ошибка: '+e.message);
  }finally{b.disabled=false;b.textContent='Создать трек — 1 ◆'}
}

rBal();rChips();rSongs();
</script>
</body>
</html>
