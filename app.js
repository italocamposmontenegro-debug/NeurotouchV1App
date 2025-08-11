(function(){
  'use strict';
  const $ = (s)=>document.querySelector(s);
  const $$ = (s)=>document.querySelectorAll(s);
  const nowISO = ()=>new Date().toISOString();

  const panels = $$('.panel'), tabs = $$('.tab');
  tabs.forEach(t=>t.addEventListener('click', ()=>{
    tabs.forEach(x=>x.classList.remove('active'));
    panels.forEach(p=>p.classList.remove('active'));
    t.classList.add('active');
    $('#'+t.dataset.tab).classList.add('active');
  }));

  const toneEl = $('#tone');
  const beep = ()=>{ try{ toneEl.currentTime = 0; toneEl.play().catch(()=>{});}catch(e){} };

  const startEv = ('onpointerdown' in window) ? 'pointerdown' : (('ontouchstart' in window) ? 'touchstart' : 'mousedown');
  const bindTap = (el, onDown)=>{
    if(!el) return;
    el.addEventListener(startEv, (e)=>{ e.preventDefault(); onDown && onDown(e); }, {passive:false});
    el.addEventListener('click', (e)=>{ e.preventDefault(); onDown && onDown(e); }, false);
  };

  const logs = [];
  const log = (task,type,data)=> logs.push({ts:nowISO(),task,type,data});

  // Alternado
  const altL=$('#altL'), altR=$('#altR'), altStart=$('#altStart'), altStop=$('#altStop'), altReset=$('#altReset');
  const altHits=$('#altHits'), altErr=$('#altErr'), altExp=$('#altExp'), altTime=$('#altTime');
  let altRun=false, altDeadline=0, altTimer=null, expected='L';
  const setExp=(v)=>{ expected=v; altExp.textContent=v; };
  const altDo=(side)=>{
    if(!altRun) return;
    if(side===expected){ altHits.textContent = String(parseInt(altHits.textContent)+1); setExp(expected==='L'?'R':'L'); beep(); log('alt','hit',{side}); }
    else { altErr.textContent = String(parseInt(altErr.textContent)+1); beep(); log('alt','err',{side,expected}); }
  };
  bindTap(altL, ()=>altDo('L'));
  bindTap(altR, ()=>altDo('R'));
  altStart.addEventListener('click', ()=>{
    altHits.textContent='0'; altErr.textContent='0'; setExp('L'); altTime.textContent='30.0';
    altRun=true; altStart.disabled=true; altStop.disabled=false;
    altDeadline=Date.now()+30000;
    altTimer=setInterval(()=>{
      const remain=Math.max(0, altDeadline-Date.now());
      altTime.textContent=(remain/1000).toFixed(1);
      if(remain<=0){ altRun=false; clearInterval(altTimer); altTimer=null; altStart.disabled=false; altStop.disabled=true; }
    }, 100);
  });
  altStop.addEventListener('click', ()=>{ altRun=false; clearInterval(altTimer); altTimer=null; altStart.disabled=false; altStop.disabled=true; });
  altReset.addEventListener('click', ()=>{ altHits.textContent='0'; altErr.textContent='0'; setExp('L'); altTime.textContent='30.0'; });

  // RT
  const rtArena=$('#rtArena'), rtCue=$('#rtCue'), rtGo=$('#rtGo'), rtReset=$('#rtReset');
  const rtLast=$('#rtLast'), rtAvg=$('#rtAvg'), rtN=$('#rtN');
  let rtState='idle', rtT0=0, rts=[]; let rtTO=null;
  const schedule=()=>{
    rtCue.textContent='ESPERE…'; rtArena.style.background='transparent'; rtState='waiting';
    const delay=800+Math.random()*1800;
    rtTO=setTimeout(()=>{
      rtCue.textContent='¡TOQUE!'; rtArena.style.background='#2b7a0b33'; rtState='go'; rtT0=performance.now(); beep(); log('rt','go',{});
    }, delay);
  };
  bindTap(rtArena, ()=>{
    if(rtState==='waiting'){ clearTimeout(rtTO); rtState='idle'; rtCue.textContent='Muy pronto. Reinicie.'; beep(); log('rt','falseStart',{}); }
    else if(rtState==='go'){ const rt=Math.round(performance.now()-rtT0); rts.push(rt);
      rtLast.textContent=rt; rtN.textContent=rts.length; rtAvg.textContent=Math.round(rts.reduce((a,b)=>a+b,0)/rts.length);
      rtState='idle'; rtCue.textContent='PREPÁRESE…'; rtArena.style.background='transparent'; log('rt','hit',{rt});
    }
  });
  rtGo.addEventListener('click', ()=>{ if(rtTO) clearTimeout(rtTO); schedule(); });
  rtReset.addEventListener('click', ()=>{ rts=[]; rtLast.textContent='—'; rtAvg.textContent='—'; rtN.textContent='0'; rtCue.textContent='PREPÁRESE…'; rtState='idle'; });

  // Burst
  const bBtn=$('#burstBtn'), bCnt=$('#burstCnt'), bTime=$('#burstTime');
  const bStart=$('#burstStart'), bStop=$('#burstStop'), bDur=$('#burstDur');
  let bRun=false, bDeadline=0, bTimer=null;
  bindTap(bBtn, ()=>{ if(!bRun) return; bCnt.textContent = String(parseInt(bCnt.textContent)+1); beep(); log('burst','tap',{}); });
  bStart.addEventListener('click', ()=>{
    bCnt.textContent='0'; const dur = Math.max(5, parseInt(bDur.value||'10',10)); bTime.textContent=String(dur);
    bRun=true; bStart.disabled=true; bStop.disabled=false; bDeadline=Date.now()+dur*1000;
    bTimer=setInterval(()=>{ const remain=Math.max(0,bDeadline-Date.now()); bTime.textContent=Math.ceil(remain/1000); if(remain<=0){ bRun=false; clearInterval(bTimer); bTimer=null; bStart.disabled=false; bStop.disabled=true; } }, 180);
  });
  bStop.addEventListener('click', ()=>{ bRun=false; clearInterval(bTimer); bTimer=null; bStart.disabled=false; bStop.disabled=true; });

  // SR
  const COLORS=[{name:'ROJO',css:'#e74c3c'},{name:'VERDE',css:'#2ecc71'},{name:'AZUL',css:'#3498db'},{name:'AMARILLO',css:'#f1c40f'}];
  const srLabel=$('#srLabel'), srMode=$('#srMode'), srIv=$('#srIv'), srDur=$('#srDur');
  const srHits=$('#srHits'), srErr=$('#srErr'), srTime=$('#srTime');
  const srStart=$('#srStart'), srStop=$('#srStop'), srReset=$('#srReset');
  const srButtons=[$('#srR'),$('#srG'),$('#srB'),$('#srY')];
  let srRun=false, srDeadline=0, srTimer=null, target=null;
  const newStim=()=>{
    const color = COLORS[Math.floor(Math.random()*COLORS.length)];
    const text  = COLORS[Math.floor(Math.random()*COLORS.length)].name;
    if(srMode.value==='simple'){ target={need:color.name, shown:color.name, css:color.css}; }
    else { target={need:color.name, shown:text, css:color.css}; }
    srLabel.textContent = target.shown;
    srLabel.style.color = target.css;
  };
  srButtons.forEach(btn=>bindTap(btn, ()=>{
    if(!srRun||!target) return;
    const pick = btn.dataset.color;
    if(pick===target.need){ srHits.textContent=String(parseInt(srHits.textContent)+1); log('sr','hit',{pick,target}); }
    else { srErr.textContent=String(parseInt(srErr.textContent)+1); log('sr','err',{pick,target}); }
    beep(); newStim();
  }));
  srStart.addEventListener('click', ()=>{
    srHits.textContent='0'; srErr.textContent='0';
    const dur = Math.max(10, parseInt(srDur.value||'60',10)); srTime.textContent=String(dur);
    srRun=true; srStart.disabled=true; srStop.disabled=false;
    srDeadline=Date.now()+dur*1000; const iv=Math.max(400, parseInt(srIv.value||'1200',10));
    newStim();
    srTimer=setInterval(()=>{
      const remain=Math.max(0, srDeadline-Date.now());
      srTime.textContent=Math.ceil(remain/1000);
      if(remain<=0){ srRun=false; clearInterval(srTimer); srTimer=null; srStart.disabled=false; srStop.disabled=true; }
      else newStim();
    }, iv);
  });
  srStop.addEventListener('click', ()=>{ srRun=false; clearInterval(srTimer); srTimer=null; srStart.disabled=false; srStop.disabled=true; });
  srReset.addEventListener('click', ()=>{ srHits.textContent='0'; srErr.textContent='0'; srTime.textContent=srDur.value; });

  // Metro
  const bpm=$('#bpm'), bpmVal=$('#bpmVal'); const mStart=$('#mStart'), mStop=$('#mStop'), flash=$('#flash'); let mTimer=null;
  bpm.addEventListener('input', ()=> bpmVal.textContent=bpm.value);
  mStart.addEventListener('click', ()=>{
    const period = 60000/parseInt(bpm.value,10);
    mStart.disabled=true; mStop.disabled=false;
    mTimer=setInterval(()=>{ flash.style.background='#2a5bd7'; setTimeout(()=>flash.style.background='transparent',80); beep(); log('metro','tick',{bpm:parseInt(bpm.value,10)}); }, period);
  });
  mStop.addEventListener('click', ()=>{ clearInterval(mTimer); mTimer=null; mStart.disabled=false; mStop.disabled=true; });

  // Export CSV
  $('#btnExport').addEventListener('click', ()=>{
    if(!logs.length){ alert('No hay eventos registrados aún.'); return; }
    const head=['timestamp','task','type','data'];
    const rows=logs.map(l=>[l.ts,l.task,l.type,JSON.stringify(l.data)]);
    const csv=[head.join(','),...rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(','))].join('\n');
    const blob=new Blob([csv],{type:'text/csv'}); const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download='neurotouch_v2_core.csv'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),2000);
  });
})();