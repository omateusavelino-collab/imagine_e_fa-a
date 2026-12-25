'use strict';
/* ========= util ========= */
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const rnd=n=>{try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n}catch(e){return Math.floor(Math.random()*n)}};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const VERSION='2.0.0';
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const tok=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();

/* ========= ícones de traço ========= */
const IC={
 back:'<path d="M15 5l-7 7 7 7"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 pause:'<path d="M9 5v14M15 5v14"/>',
 play:'<path d="M8 5l11 7-11 7V5z"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 skip:'<path d="M5 5l10 7-10 7V5zM19 5v14"/>',
 swap:'<path d="M4 12a8 8 0 0114-5l2 2M20 12a8 8 0 01-14 5l-2-2M20 4v5h-5M4 20v-5h5"/>',
 undo:'<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 pencil:'<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19l-4 1zM14 7l3 3"/>',
 hand:'<path d="M18 11V6a2 2 0 00-4 0M14 10V4a2 2 0 00-4 0v2M10 10.5V6a2 2 0 00-4 0v8"/><path d="M18 8a2 2 0 114 0v6a8 8 0 01-8 8h-2c-2.8 0-4.5-.9-6-2.3l-3.6-3.6a2 2 0 012.8-2.8L7 15"/>',
 dice:'<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.2" class="f"/><circle cx="15" cy="15" r="1.2" class="f"/><circle cx="12" cy="12" r="1.2" class="f"/>',
 flag:'<path d="M5 21V4M5 4h12l-2.5 4 2.5 4H5"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 cards:'<rect x="3" y="7" width="12" height="14" rx="2"/><path d="M7 7V5a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2h-2"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H4v1a3 3 0 003 3M16 6h4v1a3 3 0 01-3 3M12 13v4M8 20h8M10 17h4"/>',
 book:'<path d="M5 4.5A1.5 1.5 0 016.5 3H19v14H6.5A1.5 1.5 0 005 18.5v-14zM5 18.5A2.5 2.5 0 007.5 21H19v-4"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
 down:'<path d="M6 9l6 6 6-6"/>',
 pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 box:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
 zap:'<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
 flame:'<path d="M12 3c1 4 5 5.5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2 0-3-1-5 1-8z"/>',
 ticket:'<path d="M3 8a2 2 0 012-2h14a2 2 0 012 2v2.2a1.8 1.8 0 000 3.6V16a2 2 0 01-2 2H5a2 2 0 01-2-2v-2.2a1.8 1.8 0 000-3.6V8z"/><path d="M14 6v12" stroke-dasharray="2 3"/>',
 quote:'<path d="M4 5h16v11H9l-5 4V5z"/><path d="M8 9h8M8 12h5"/>',
 search:'<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>',
 vol:'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9a4 4 0 010 6"/>',
 mute:'<path d="M4 9v6h4l5 4V5L8 9H4zM17 9l4 6M21 9l-4 6"/>',
 fwd:'<path d="M5 6l6 6-6 6M12 6l6 6-6 6"/>',
 rew:'<path d="M19 6l-6 6 6 6M12 6l-6 6 6 6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.01"/>',
 expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
 shrink:'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
 rotcw:'<path d="M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5"/>',
 map:'<path d="M9 4L3 6.5v13L9 17l6 3 6-2.5v-13L15 7 9 4zM9 4v13M15 7v13"/>'
};
const ico=(n,cls='')=>`<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${(IC[n]||'').replace(/class="f"/g,'fill="currentColor" stroke="none"')}</svg>`;

/* ========= constantes do jogo ========= */
const CATS={
 P:{n:'Pessoa, lugar ou animal',s:'Pessoa, lugar, animal',i:'pin'},
 O:{n:'Objeto',s:'Objeto',i:'box'},
 A:{n:'Ação',s:'Ação',i:'zap'},
 D:{n:'Difícil',s:'Difícil',i:'flame'},
 L:{n:'Lazer',s:'Lazer',i:'ticket'},
 E:{n:'Expressões e ditados',s:'Expressões',i:'quote'}};
const KEYS=['P','O','A','D','L','E'];
const KIDK=['P','O','A','L'];
const MODES={
 desenho:{i:'pencil',n:'Desenho',who:'Desenhista',go:'Começar a desenhar',
  no:'Proibido: falar, escrever letras ou números, fazer gestos ou mímica.',yes:'Vale: desenhar sílabas, partes e coisas com som parecido.'},
 mimica:{i:'hand',n:'Mímica',who:'Mímico',go:'Começar a mímica',
  no:'Proibido: falar, fazer sons, mexer a boca formando palavras, apontar objetos ao redor e soletrar.',yes:'Vale: gestos, expressões e mostrar nos dedos o número de palavras e de sílabas.'}};
const TNAMES=['Equipe Vermelha','Equipe Azul','Equipe Verde','Equipe Amarela','Equipe Violeta','Equipe Rosa'];
const OLDCOL=['#ef4444','#3b82f6','#22c55e','#f59e0b','#a855f7','#ec4899'];
const colorIdx=c=>typeof c==='number'?c:Math.max(0,OLDCOL.indexOf(c));
const tcs=t=>`--c:var(--t${t.color});--on:var(--t${t.color}-on)`;
const ccs=k=>`--c:var(--c${k});--on:var(--c${k}-on)`;
const sn=n=>String(n).replace(/^equipe\s+/i,'').trim()||String(n);
const initial=n=>([...String(n).replace(/^equipe\s+/i,'').trim()][0]||'?').toUpperCase();
const catChip=(k,cls='')=>`<span class="chip ${cls}" style="${ccs(k)}">${ico(CATS[k].i)}</span>`;
const MODEINFO={
 board:'Mapa horizontal em tela cheia, com quatro regiões e dado. Acertou, o peão anda casa a casa e a equipe continua jogando.',
 island:'Uma ilha em 2,5D com um vulcão no meio. Todos andam a cada rodada, ganham moedas, compram itens e disputam o troféu. Os acertos na Cartinha viram moedas.',
 points:'Uma palavra por vez. Normal vale 1 ponto, Difícil e Expressões valem 2.',
 card5:'Cada equipe recebe uma cartinha com 5 palavras e tenta acertar o máximo no tempo. 1 ponto por palavra.'};

/* ========= estado ========= */
let S=LS.get('ia_save',null);
let custom=Object.assign({P:[],O:[],A:[],D:[],L:[],E:[]},LS.get('ia_custom',{}));
let used=new Set(LS.get('ia_used',[]));
let lastDrawn=LS.get('ia_last',[]);
let cfg=Object.assign({teams:[{name:TNAMES[0],color:0,players:''},{name:TNAMES[1],color:1,players:''}],mode:'board',boardLen:40,target:15,time:60,deck:'adulto',skips:1,allPlay:true,events:true,rot:1,rounds:6,shop:true,volcano:true,canvas:false,sound:true,tick:false,style:'desenho',cats:KEYS.slice()},LS.get('ia_cfg',{}));
cfg.teams.forEach(t=>t.color=colorIdx(t.color));
if(S){S.teams.forEach(t=>t.color=colorIdx(t.color));if(S.cfg)S.cfg.teams.forEach(t=>t.color=colorIdx(t.color))}
if(!KEYS.every(k=>Array.isArray(custom[k])))KEYS.forEach(k=>{if(!Array.isArray(custom[k]))custom[k]=[]});
const save=()=>{if(S)LS.set('ia_save',S);else{try{localStorage.removeItem('ia_save')}catch(e){}}LS.set('ia_cfg',cfg)};
const saveUsed=()=>{LS.set('ia_used',[...used]);LS.set('ia_last',lastDrawn)};
addEventListener('pagehide',()=>{saveUsed();save()});
let anim=0,timerH=null,actx=null,T0=null,SCR='home',undoSnap=null,PICS={},WL=null,cvState=null;
const app=$('#app');

/* ========= som, vibração, tela acesa ========= */
function beep(f=880,d=.12,type='sine',v=.25){if(!cfg.sound)return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();const o=actx.createOscillator(),g=actx.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(actx.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+d);o.stop(actx.currentTime+d)}catch(e){}}
function vib(p){try{if(window.Android&&Android.vibrate)Android.vibrate(Array.isArray(p)?p[0]:p);else if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}
const fanfare=()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.18,'triangle'),i*130));
const buzzer=()=>{beep(160,.7,'sawtooth',.3);vib([300,100,300])};
function keepAwake(on){try{if(on&&navigator.wakeLock&&!WL){navigator.wakeLock.request('screen').then(l=>{WL=l;l.addEventListener('release',()=>{WL=null})}).catch(()=>{})}else if(!on&&WL){WL.release();WL=null}}catch(e){}}

/* ========= palavras ========= */
const catsAvail=deck=>deck==='infantil'?KIDK:KEYS;
function pool(cat,deck){
 deck=deck||(S?S.cfg.deck:cfg.deck);let base;
 if(deck==='infantil')base=DB.kids[cat]||[];
 else if(deck==='misto')base=(DB.adult[cat]||[]).concat(DB.kids[cat]||[]);
 else base=DB.adult[cat]||[];
 return [...new Set(base.concat(custom[cat]||[]))];
}
function activeCats(c){const av=catsAvail(c.deck);const l=c.cats.filter(k=>av.includes(k));return l.length?l:av.slice()}
function draw(cat,avoid){
 const p=pool(cat),bad=w=>avoid&&avoid.includes(w);
 let c=p.filter(w=>!used.has(cat+'|'+w)&&!bad(w));
 if(!c.length){p.forEach(w=>used.delete(cat+'|'+w));c=p.filter(w=>!bad(w)&&!lastDrawn.includes(w));if(!c.length)c=p.filter(w=>!bad(w));if(!c.length)c=p.slice()}
 const w=c[rnd(c.length)];used.add(cat+'|'+w);lastDrawn.push(w);if(lastDrawn.length>80)lastDrawn=lastDrawn.slice(-80);saveUsed();return w}
const randCat=()=>{const cs=activeCats(S?S.cfg:cfg);return cs[rnd(cs.length)]};

/* ========= camadas: tela, folha, aviso ========= */
function show(name,inner,o={}){
 SCR=name;anim++;window._rolling=false;window._land=null;MS.tok++;$$('.confetti').forEach(e=>e.remove());
 if(o.keep&&$('#scr')){const s=$('#scr');s.innerHTML=inner;return s}
 app.innerHTML=`<div class="screen ${o.cls||''}${o.back?' back':''}" ${o.style?`style="${o.style}"`:''} id="scr" tabindex="-1">${inner}</div>`;
 const s=$('#scr');try{s.focus({preventScroll:true})}catch(e){}return s}
function toast(t,undo){const o=$('#toast');o.innerHTML=`<span>${esc(t)}</span>`+(undo?'<button type="button" class="link" id="tu" style="color:inherit">Desfazer</button>':'');o.classList.add('show');clearTimeout(o._h);o._h=setTimeout(()=>o.classList.remove('show'),2600);if(undo)$('#tu').onclick=()=>{undo();o.classList.remove('show')}}
function modal(html,btns,noBack){
 const m=$('#modal');m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true">${html}<div class="row wrap" id="mb"></div></div>`;m.classList.remove('hidden');m.dataset.noback=noBack?'1':'';if(window.landModal)landModal(m);
 const box=m.querySelector('#mb');
 btns.forEach(([t,cls,fn],i)=>{const b=document.createElement('button');b.type='button';b.className='btn '+(cls||'');b.textContent=t;b.style.flex=btns.length>2?'1 1 45%':'1';b.onclick=()=>{closeModal();fn&&fn()};box.appendChild(b)});
 return m}
function closeModal(){const m=$('#modal');m.classList.add('hidden');m.innerHTML='';m.dataset.noback='';if(window.landModalReset)landModalReset(m)}
const modalOpen=()=>!$('#modal').classList.contains('hidden');
const topbar=(t,o={})=>`<div class="top">${o.left===null?'':`<button class="iconbtn" type="button" data-a="back" aria-label="Voltar">${ico('back')}</button>`}<h2>${t}</h2>${o.right?`<div class="side">${o.right}</div>`:''}</div>`;
const ACT={};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;const f=ACT[el.dataset.a];if(f){beep(620,.05,'sine',.08);f(el.dataset.v,el,e)}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.tn!==undefined){cfg.teams[+t.dataset.tn].name=t.value}else if(t.dataset&&t.dataset.tp!==undefined){cfg.teams[+t.dataset.tp].players=t.value}});

/* ========= relógio com pausa ========= */
function stopTimer(){if(timerH){clearInterval(timerH);timerH=null}keepAwake(false)}
function startClock(T,onTick,onEnd){
 stopTimer();keepAwake(true);T0={left:T*1000,end:Date.now()+T*1000,paused:false,T};
 const tick=()=>{if(T0.paused)return;const ms=Math.max(0,T0.end-Date.now());onTick(Math.ceil(ms/1000),ms/(T*1000));if(ms<=0){stopTimer();onEnd()}};
 timerH=setInterval(tick,200);tick()}
function pauseClock(){
 if(!T0||T0.paused||!timerH)return;T0.left=Math.max(0,T0.end-Date.now());T0.paused=true;const c=$('#clk');if(c)c.classList.add('paused');
 const m=modal(`<div class="center" style="padding:0;gap:var(--s3)"><span class="chip lg dk" style="--c:var(--ink)">${ico('pause')}</span><h3>Jogo pausado</h3><p>O tempo está parado.</p></div><button class="btn alt sm" id="tk" type="button" style="width:100%">Tique-taque: ${cfg.tick?'ligado':'desligado'}</button>`,
  [['Continuar','',()=>{T0.end=Date.now()+T0.left;T0.paused=false;const c=$('#clk');if(c)c.classList.remove('paused')}]]);
 m.querySelector('#tk').onclick=e=>{cfg.tick=!cfg.tick;save();e.target.textContent='Tique-taque: '+(cfg.tick?'ligado':'desligado')}}
function clockTick(){
 let last=-1;
 return (r,frac)=>{
  const el=$('#tm');if(!el)return;el.textContent=r;
  const f=$('#fill');if(f)f.style.transform='scaleY('+frac+')';
  const fb=$('#fbar');if(fb)fb.style.transform='scaleX('+frac+')';
  if(r!==last){const first=last<0;last=r;if(first)return;
   if(r<=10&&r>0){const c=$('#clk');if(c)c.classList.add('low');beep(r<=3?1000:800,.08);if(r<=3)vib(30)}
   else if(r>10&&cfg.tick)beep(r%2?1500:1150,.035,'square',.07)}}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){saveUsed();save();if(SCR==='play'&&timerH&&T0&&!T0.paused)pauseClock()}});

/* ========= home ========= */
function home(back){
 stopTimer();closeModal();const open=S&&S.winner==null;
 const total=KEYS.reduce((a,k)=>a+(DB.adult[k]||[]).length,0),kids=Object.values(DB.kids).reduce((a,v)=>a+v.length,0);
 show('home',`<div class="home" style="display:flex;flex-direction:column;flex:1;min-height:0">
  <div class="bar"><button class="iconbtn" type="button" data-a="rules" aria-label="Regras">${ico('book')}</button></div>
  <div class="mid">
   <h1 class="mark"><span>Imagem</span><span><span class="amp" style="display:inline">&amp;</span> Ação+</span></h1>
   <p class="lead">Desenhe ou faça mímica. Sua equipe adivinha antes do tempo acabar.</p>
   <div class="stripes" aria-hidden="true">${[0,1,2,3,4,5].map(i=>`<i style="--c:var(--t${i})"></i>`).join('')}</div>
   <p class="hint">${total} palavras para adultos e ${kids} para crianças, sem repetir até acabarem.</p>
  </div>
  <div class="acts">
   ${open?`<div class="resume"><b>Partida em andamento</b><div class="mini">${S.teams.map(t=>`<span><i class="dot" style="${tcs(t)}"></i>${esc(t.name)} ${S.isl?t.coins+' moedas, '+t.trophies+(t.trophies===1?' troféu':' troféus'):S.board?t.pos+'/'+(S.board.length-1):t.score+'/'+S.cfg.target}</span>`).join('')}</div><button class="btn" type="button" data-a="cont">Continuar partida</button></div>`:''}
   <button class="btn big ${open?'ghost':''}" type="button" data-a="setup">Novo jogo</button>
   <div class="row"><button class="btn ghost" type="button" data-a="rules">Regras</button><button class="btn ghost" type="button" data-a="bank">Palavras</button></div>
  </div></div>`,{back});
}
ACT.cont=()=>turnScreen();
ACT.setup=()=>setup();
ACT.rules=()=>rules(home);
ACT.bank=()=>bank();

/* ========= novo jogo ========= */
const segHTML=(k,opts,val)=>`<div class="seg" role="group">${opts.map(([v,t])=>`<button type="button" class="${String(v)===String(val)?'on':''}" data-a="seg" data-k="${k}" data-v="${v}" aria-pressed="${String(v)===String(val)}">${t}</button>`).join('')}</div>`;
const NUMK=['boardLen','target','time','skips','rounds'];
ACT.seg=(v,el)=>{const k=el.dataset.k;cfg[k]=NUMK.includes(k)?+v:(v==='true'?true:v==='false'?false:v);if(k==='tick'&&cfg.tick)beep(1500,.035,'square',.07);
 if(k==='mode'){if(cfg.mode==='card5'&&![15,25,35,50].includes(cfg.target))cfg.target=25;if(cfg.mode==='points'&&![10,15,20,30].includes(cfg.target))cfg.target=15}
 save();setup()};
let advOpen=false;
function setup(back){
 closeModal();stopTimer();const old=$('#scr .body'),y=old&&SCR==='setup'?old.scrollTop:0,t=cfg.teams,av=catsAvail(cfg.deck);
 const styleHint=cfg.style==='mimica'?'Só mímica: ninguém desenha, vale tudo com o corpo, menos falar.':cfg.style==='sorteio'?'A cada rodada o app sorteia entre desenho e mímica.':'Clássico: só desenho, sem gestos.';
 const tile=(k,v,i,n)=>`<button type="button" class="tile ${cfg[k]===v?'on':''}" data-a="seg" data-k="${k}" data-v="${v}" aria-pressed="${cfg[k]===v}">${ico(i)}${n}</button>`;
 show('setup',`${topbar('Novo jogo')}
 <div class="body" id="sb">
  <div class="sec"><div class="label"><span>Equipes</span><span>${t.length} de 6</span></div>
   ${t.map((x,i)=>`<div class="team"><button class="swatch" type="button" style="${tcs(x)}" data-a="tcol" data-v="${i}" aria-label="Trocar a cor da equipe ${i+1}">${esc(initial(x.name))}</button><input class="inp" type="text" maxlength="22" data-tn="${i}" value="${esc(x.name)}" aria-label="Nome da equipe ${i+1}"><button class="iconbtn" type="button" data-a="rmTeam" data-v="${i}" aria-label="Remover equipe ${i+1}" ${t.length<=2?'disabled style="opacity:.3"':''}>${ico('close')}</button>
    <input class="inp sm players" type="text" data-tp="${i}" placeholder="Jogadores (opcional): Ana, Beto, Caio" value="${esc(x.players||'')}" aria-label="Jogadores da equipe ${i+1}"></div>`).join('')}
   ${t.length<6?`<button class="btn ghost sm" type="button" data-a="addTeam" style="align-self:flex-start">${ico('plus','sm')}Adicionar equipe</button>`:''}
  </div>
  <div class="sec"><div class="label"><span>Como jogar</span></div>
   <div class="tiles">${tile('style','desenho','pencil','Desenho')}${tile('style','mimica','hand','Mímica')}${tile('style','sorteio','dice','Sorteio')}</div><p class="hint">${styleHint}</p></div>
  <div class="sec"><div class="label"><span>Modo de jogo</span></div>
   <div class="tiles two">${tile('mode','board','flag','Tabuleiro')}${tile('mode','island','island','Ilha')}${tile('mode','points','star','Pontos')}${tile('mode','card5','cards','Cartinha 5')}</div><p class="hint">${MODEINFO[cfg.mode]}</p>
   <div class="label"><span>${cfg.mode==='board'?'Tamanho do tabuleiro':cfg.mode==='island'?'Rodadas':'Pontos para vencer'}</span></div>
   ${cfg.mode==='board'?segHTML('boardLen',[[24,'Curto'],[40,'Médio'],[56,'Longo']],cfg.boardLen):cfg.mode==='island'?segHTML('rounds',[[4,'4'],[6,'6'],[8,'8']],cfg.rounds):segHTML('target',cfg.mode==='card5'?[[15,'15'],[25,'25'],[35,'35'],[50,'50']]:[[10,'10'],[15,'15'],[20,'20'],[30,'30']],cfg.target)}
   <div class="label"><span>Tempo por rodada</span></div>${segHTML('time',[[45,'45 s'],[60,'60 s'],[90,'90 s'],[120,'2 min']],cfg.time)}
  </div>
  <div class="sec"><div class="label"><span>Categorias</span>${cfg.deck==='infantil'?'<span>Infantil usa 4</span>':''}</div>
   <div class="cats">${KEYS.map(k=>`<button type="button" class="cat ${cfg.cats.includes(k)&&av.includes(k)?'on':''}" style="${ccs(k)}" data-a="cat" data-v="${k}" aria-pressed="${cfg.cats.includes(k)}" ${av.includes(k)?'':'disabled'}><span class="chip">${ico(CATS[k].i,'sm')}</span>${CATS[k].s}</button>`).join('')}</div></div>
  <details class="adv" id="adv" ${advOpen?'open':''}><summary>Mais opções${ico('down')}</summary><div class="in">
   <div class="label"><span>Baralho</span></div>${segHTML('deck',[['adulto','Adulto'],['misto','Misto'],['infantil','Infantil']],cfg.deck)}
   <div class="label"><span>${cfg.mode==='card5'||cfg.mode==='island'?'Trocas de cartinha por vez':'Pulos por rodada'}</span></div>${segHTML('skips',[[0,'0'],[1,'1'],[2,'2'],[3,'3']],cfg.skips)}
   ${cfg.style!=='mimica'?`<div class="label"><span>Onde desenhar</span></div>${segHTML('canvas',[['false','No papel'],['true','Na tela']],cfg.canvas)}`:''}
   ${cfg.mode==='island'?`<div class="label"><span>Lojinha e itens</span></div>${segHTML('shop',[['true','Sim'],['false','Não']],cfg.shop)}<div class="label"><span>Evento do vulcão (lava mais cara)</span></div>${segHTML('volcano',[['true','Sim'],['false','Não']],cfg.volcano)}`:''}
   ${cfg.mode==='board'?`<div class="label"><span>Casas com estrela: todos jogam</span></div>${segHTML('allPlay',[['true','Sim'],['false','Não']],cfg.allPlay)}<div class="label"><span>Casas especiais: bônus, recuo e troca</span></div>${segHTML('events',[['true','Sim'],['false','Não']],cfg.events)}`:''}
   <div class="label"><span>Sons</span></div>${segHTML('sound',[['true','Ligados'],['false','Desligados']],cfg.sound)}
   <div class="label"><span>Tique-taque no cronômetro</span></div>${segHTML('tick',[['true','Ligado'],['false','Desligado']],cfg.tick)}
  </div></details>
 </div>
 <div class="foot"><button class="btn big" type="button" data-a="startGame">Começar</button></div>`,{back});
 const b=$('#sb');if(b)b.scrollTop=y;const d=$('#adv');if(d)d.addEventListener('toggle',()=>{advOpen=d.open});
}
ACT.addTeam=()=>{const used=cfg.teams.map(t=>t.color);const c=[0,1,2,3,4,5].find(i=>!used.includes(i));cfg.teams.push({name:TNAMES[c],color:c,players:''});save();setup()};
ACT.rmTeam=v=>{if(cfg.teams.length>2){cfg.teams.splice(+v,1);save();setup()}};
ACT.tcol=v=>{const t=cfg.teams[+v],others=cfg.teams.filter((_,i)=>i!==+v).map(x=>x.color);let c=t.color;for(let k=1;k<=6;k++){const n=(t.color+k)%6;if(!others.includes(n)){c=n;break}}t.color=c;save();setup()};
ACT.cat=k=>{const c=cfg.cats;const i=c.indexOf(k);if(i>=0){if(c.filter(x=>catsAvail(cfg.deck).includes(x)).length>1)c.splice(i,1)}else c.push(k);save();setup()};
ACT.startGame=()=>{cfg.teams.forEach((t,i)=>{if(!t.name.trim())t.name=TNAMES[t.color]});startGame()};

/* ========= montagem da partida ========= */
function makeBoard(n,cats,ap,ev){
 const b=[{k:'S',ap:true}];let seq=[];
 for(let i=1;i<n-1;i++){if(!seq.length)seq=shuffle(cats.slice());b.push({k:seq.pop(),ap:ap&&i%6===0})}
 b.push({k:'F',ap:false});
 if(ev){let types=[],i=3+rnd(2);
  while(i<n-3){const q=b[i];
   if(q.ap||b[i-1].ap||b[i+1].ap){i++;continue}
   if(!types.length)types=shuffle(['bonus','back','swap']);
   q.ev=types.pop();i+=5+rnd(3)}}
 return b}
function startGame(){
 const c=JSON.parse(JSON.stringify(cfg));c.cats=activeCats(c);
 if(c.mode==='island')return islStart(c);
 S={cfg:c,teams:c.teams.map(t=>({name:t.name,color:t.color,players:String(t.players||'').split(',').map(s=>s.trim()).filter(Boolean),pi:0,pos:0,score:0,hits:0,miss:0})),
  log:[],cur:0,board:c.mode==='board'?makeBoard(c.boardLen,c.cats,c.allPlay,c.events):null,round:1,turns:0,winner:null,firstAP:c.mode==='board'};
 PICS={};save();turnScreen()}
const drawerName=t=>t.players.length?t.players[t.pi%t.players.length]:null;
const nextDrawer=t=>{t.pi++};
const how=()=>MODES[(S.pending&&S.pending.how)||'desenho'];
function scoreHTML(){return `<div class="score ${S.teams.length<=3?'c1':''}">${S.teams.map((t,i)=>`<div class="sc ${i===S.cur?'cur':''}" ${i===S.cur?'aria-current="true"':''}><span class="chip" style="${tcs(t)}">${esc(initial(t.name))}</span><span class="nm">${esc(sn(t.name))}</span><span class="pt">${S.isl?ico('coin','sm')+t.coins+' '+ico('trophy','sm')+t.trophies:S.board?t.pos+'/'+(S.board.length-1):t.score+'/'+S.cfg.target}</span></div>`).join('')}</div>`}
function currentSquare(){
 const t=S.teams[S.cur];if(!S.board)return {k:randCat(),ap:false};
 if(S.firstAP)return {k:randCat(),ap:true,first:true};
 const q=S.board[t.pos];
 if(q.k==='F')return {k:randCat(),ap:false,final:true};
 if(q.k==='S')return {k:randCat(),ap:false};
 return {k:q.k,ap:q.ap}}

/* ========= vez da equipe ========= */
const stripesCss=()=>`background:linear-gradient(90deg,${S.teams.map((x,i)=>`var(--t${x.color}) ${(i*100/S.teams.length).toFixed(2)}% ${((i+1)*100/S.teams.length).toFixed(2)}%`).join(',')})`;
function turnScreen(){
 stopTimer();closeModal();if(!S)return home();if(S.winner!=null)return winScreen();
 if(S.isl&&S.isl.phase!=='play')return islResume();
 if(S.board&&S.roll!=null&&S.teams[S.roll])return dice(null,S.roll,null);
 const t=S.teams[S.cur],c5=S.cfg.mode==='card5'||!!S.isl;
 if(!S.pending&&S.isl){S.pending=islPending();save()}
 if(!S.pending){const sq=currentSquare(),st=S.cfg.style||'desenho';
  S.pending={k:sq.k,ap:c5?false:sq.ap,final:!!sq.final,first:!!sq.first,skips:S.cfg.skips,word:null,words:c5?[]:null,how:st==='sorteio'?(rnd(2)?'desenho':'mimica'):st};save()}
 const p=S.pending,dn=drawerName(t),M=how();
 const stripes=stripesCss();
 const who=p.ap?`<div class="apbox"><h1 class="h1 who">Todos jogam</h1><p class="pass">${p.first?'Abertura: ':''}um ${M.who.toLowerCase()} de cada equipe, mesma palavra, ao mesmo tempo.</p>
   <div class="drawers">${S.teams.map(x=>`<div><i class="dot" style="${tcs(x)}"></i><span>${esc(x.name)}${drawerName(x)?': '+esc(drawerName(x)):''}</span></div>`).join('')}</div></div>`
  :`<p class="pass">Passe o celular para</p><h1 class="h1 who">${esc(dn||t.name)}</h1><p class="pass">${dn?esc(t.name)+', ':''}${M.who} da vez</p>`;
 show('game',`<div class="head"><div class="bar"><button class="iconbtn" type="button" data-a="menu" aria-label="Menu">${ico('menu')}</button><span class="pill">Rodada ${S.round}</span><span class="pill dk">${ico(M.i,'sm')}${M.n}</span></div>
  ${who}
  <div class="row wrap" style="gap:var(--s2)">${p.final?`<span class="pill dk">${ico('flag','sm')}Desafio final: acertem para vencer</span>`:''}${p.words?`<span class="pill">${ico('cards','sm')}Cartinha com 5 palavras</span>`:`<span class="pill" style="flex:none"><span class="chip" style="${ccs(p.k)};width:24px;height:24px;border-radius:7px">${ico(CATS[p.k].i,'sm')}</span>${CATS[p.k].n}</span>`}</div>${p.curse?`<div class="cursebar">${ico('spiral','sm')}<span><b>Praga!</b> ${esc(p.curse)}</span></div>`:''}${p.bonusT?`<div class="cursebar ok">${ico('hourglass','sm')}<span><b>Ampulheta:</b> +${p.bonusT} segundos</span></div>`:''}</div>
  <div class="lower ${p.ap?'ap':''}">${S.board?stripHTML()+previewHTML()+`<div class="trailwrap">${trailHTML()}</div>`:`<div class="body">${scoreHTML()}</div>`}
  <div class="foot"><button class="btn big" type="button" data-a="secret">Pegar a ${p.words?'cartinha':'carta'}</button><p class="hint" style="text-align:center">Só ${p.ap?'quem vai '+(p.how==='mimica'?'fazer mímica':'desenhar'):'o '+M.who.toLowerCase()} pode olhar.</p></div></div>`,
  {cls:'flood',style:p.ap?stripes+';--on:var(--ink)':tcs(t)});
 if(S.board)previewInit(S.cur);
}
ACT.secret=()=>secret();
ACT.menu=()=>modal(`<h3>Menu</h3>`,[['Voltar','alt',null],['Palavras da partida ('+((S&&S.log)||[]).length+')','alt',()=>history(turnScreen)],['Regras','alt',()=>rules(turnScreen)],['Início','alt',()=>home()],['Encerrar partida','bad',()=>modal('<h3>Encerrar a partida?</h3><p>O progresso desta partida será perdido.</p>',[['Não','alt',null],['Sim, encerrar','bad',()=>{S=null;save();home()}]])]]);

/* ========= carta secreta ========= */
function bindHold(card,render){
 let t=null;const stage=card.querySelector('.word');
 const open=e=>{if(e&&e.preventDefault)e.preventDefault();if(card.classList.contains('open'))return;clearTimeout(t);stage.innerHTML=render();card.classList.add('open');vib(15)};
 const close=()=>{if(!card.classList.contains('open'))return;card.classList.remove('open');clearTimeout(t);t=setTimeout(()=>{stage.innerHTML=''},280)};
 card.addEventListener('pointerdown',e=>{try{card.setPointerCapture(e.pointerId)}catch(_){}open(e)});
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>card.addEventListener(ev,close));
 card.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')open(e)});card.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')close()});
 card.addEventListener('blur',close);card.addEventListener('contextmenu',e=>e.preventDefault())}
const wordCls=w=>{const n=[...w].length;return n>28?'xl':n>14?'l':''};
function secret(){
 const p=S.pending,M=how();if(p.words)return secret5();if(!p.word){p.word=draw(p.k);save()}
 show('secret',`<div class="top"><button class="iconbtn" type="button" data-a="menu" aria-label="Menu">${ico('menu')}</button><h2 class="sm">Só você olha</h2><div class="side"><span class="pill">${ico(M.i,'sm')}${M.n}</span></div></div>
 <div class="body">
  <div class="card" id="hold" role="button" tabindex="0" aria-label="Segure para ver a palavra. Solte para esconder." style="${ccs(p.k)}">
   <div class="band">${ico(CATS[p.k].i)}<span>${CATS[p.k].n}</span></div>
   <div class="stage"><div class="word" aria-live="polite"></div><div class="cover">${ico('eye')}Segure para ver</div></div></div>
  <div class="rules2"><p class="no">${ico('close')}<span>${M.no}</span></p><p class="yes">${ico('check')}<span>${M.yes}</span></p></div>
 </div>
 <div class="foot"><button class="btn big" type="button" data-a="goCount">${M.go}</button>
  <button class="btn ghost" type="button" data-a="swapWord" ${p.skips>0?'':'disabled'}>${ico('swap','sm')}Trocar palavra (${p.skips})</button></div>`);
 bindHold($('#hold'),()=>`<div class="w ${wordCls(p.word)}">${esc(p.word)}</div>`)}
ACT.swapWord=()=>{const p=S.pending;if(p.skips>0){p.skips--;if(p.words)p.words=card5Words();else p.word=draw(p.k);save();p.words?secret5():secret()}};
ACT.goCount=()=>countdown(S.pending.words?play5:play);

/* ---- cartinha de 5 palavras ---- */
function card5Words(){const cs=shuffle(activeCats(S.cfg));const out=[],ws=[];for(let i=0;i<5;i++){const k=cs[i%cs.length];const w=draw(k,ws);ws.push(w);out.push({k,w,ok:false})}return out}
function list5(p,tap){return `<ul class="lst" ${tap?'':'aria-label="Palavras da cartinha"'}>${p.words.map((x,i)=>tap?`<li style="${ccs(x.k)};padding:0"><button type="button" data-a="tick5" data-v="${i}" aria-pressed="${x.ok}" style="display:flex;align-items:center;gap:var(--s3);width:100%;min-height:56px;padding:var(--s2) var(--s3);text-align:left;font-weight:700;font-size:18px;${x.ok?'opacity:.55':''}">${ico(CATS[x.k].i)}<span style="flex:1;${x.ok?'text-decoration:line-through':''}">${esc(x.w)}</span>${x.ok?ico('check'):''}</button></li>`:`<li style="${ccs(x.k)}">${ico(CATS[x.k].i)}<span style="flex:1;${x.ok?'text-decoration:line-through;opacity:.6':''}">${esc(x.w)}</span>${x.ok?ico('check'):''}</li>`).join('')}</ul>`}
function secret5(){
 const p=S.pending,M=how();if(!p.words.length){p.words=card5Words();save()}
 show('secret',`<div class="top"><button class="iconbtn" type="button" data-a="menu" aria-label="Menu">${ico('menu')}</button><h2 class="sm">Só você olha</h2><div class="side"><span class="pill">${ico(M.i,'sm')}${M.n}</span></div></div>
 <div class="body">
  <div class="card" id="hold" role="button" tabindex="0" aria-label="Segure para ver as 5 palavras. Solte para esconder." style="--c:var(--ink);--on:var(--paper);max-height:none">
   <div class="band">${ico('cards')}<span>Cartinha de 5 palavras</span></div>
   <div class="stage" style="min-height:300px"><div class="word" style="justify-content:flex-start;padding:var(--s3)" aria-live="polite"></div><div class="cover">${ico('eye')}Segure para ver</div></div></div>
  <div class="rules2">${p.curse?`<p class="no">${ico('spiral')}<span><b>Praga!</b> ${esc(p.curse)}</span></p>`:''}<p class="yes">${ico('check')}<span>Faça as 5 em qualquer ordem. A cada acerto, toque na palavra para marcar o ponto.${S.isl?' Cada acerto vale 2 moedas.':''}</span></p><p class="no">${ico('close')}<span>${M.no}</span></p></div>
 </div>
 <div class="foot"><button class="btn big" type="button" data-a="goCount">${M.go}</button>
  <button class="btn ghost" type="button" data-a="swapWord" ${p.skips>0?'':'disabled'}>${ico('swap','sm')}Trocar cartinha (${p.skips})</button></div>`);
 bindHold($('#hold'),()=>list5(p,false))}

/* ========= contagem e peek ========= */
function countdown(done){
 const t=S.teams[S.cur],o=document.createElement('div');o.className='count';o.setAttribute('style',S.pending.ap?'--c:var(--ink);--on:var(--paper)':tcs(t));document.body.appendChild(o);let n=3;
 const step=()=>{if(n===0){o.remove();beep(1046,.25,'triangle');vib(120);if(S&&S.pending&&!o._d){o._d=1;done()}return}
  o.innerHTML=`<p class="h2">Prepare-se</p><div class="n" aria-live="assertive">${n}</div><button class="btn sm" type="button" id="skipc" style="--btn-bg:var(--ink);--btn-fg:var(--paper)">Pular contagem</button>`;
  beep(600,.1);$('#skipc').onclick=()=>{n=0;clearTimeout(o._t);step()};n--;o._t=setTimeout(step,850)};
 step()}
function peekShow(word,k){
 const old=$('.peek');if(old)old.remove();const o=document.createElement('div');o.className='peek';
 o.innerHTML=`<div class="pc"><div class="band" style="${ccs(k)}">${ico(CATS[k].i)}<span>${CATS[k].n}</span></div><div class="wd"><div class="word"><div class="w ${wordCls(word)}">${esc(word)}</div></div></div></div><div class="bar"><i></i></div><div class="tip">Toque para esconder</div>`;
 document.body.appendChild(o);vib(20);const close=()=>{clearTimeout(o._t);o.remove()};o.addEventListener('pointerdown',close);o._t=setTimeout(close,5000)}

/* ========= rodada ========= */
const cueFor=h=>h==='mimica'?['Faça a mímica','Sem falar e sem sons. A equipe chuta em voz alta.']:['Desenhe no papel','A equipe chuta em voz alta.'];
function play(){
 const p=S.pending,T=S.cfg.time,cv=S.cfg.canvas&&p.how==='desenho',t=S.teams[S.cur],cu=cueFor(p.how);
 const sty=p.ap?'--c:var(--ink);--on:var(--paper)':tcs(t);
 const apBtns=p.ap?S.teams.map((x,i)=>`<button class="teambtn" type="button" data-a="hit" data-v="${i}" style="${tcs(x)};flex:1 1 40%">${ico('check','sm')}${esc(sn(x.name))} acertou</button>`).join(''):'';
 const foot=`<div class="play-foot">${p.ap?`<div class="row wrap">${apBtns}</div><button class="btn ghost" type="button" data-a="miss">Ninguém acertou</button>`:`<div class="row"><button class="btn ghost" type="button" data-a="miss">${ico('close')}Errou</button><button class="btn hit" type="button" data-a="hit" data-v="${S.cur}" style="--btn-bg:var(--ink);--btn-fg:var(--paper)">${ico('check')}Acertou</button></div>`}</div>`;
 const bar=`<div class="top" style="min-height:60px"><span class="chip" style="${ccs(p.k)}">${ico(CATS[p.k].i)}</span><button class="btn sm" type="button" data-a="peek" style="flex:1;--btn-bg:var(--ink);--btn-fg:var(--paper)">${ico('eye','sm')}Ver palavra</button><button class="iconbtn solid" type="button" data-a="pause" aria-label="Pausar" style="--panel:var(--paper);color:var(--ink)">${ico('pause')}</button></div>`;
 if(cv){
  show('play',`${bar}<div class="minibar"><div class="num" id="tm" role="timer">${T}</div><div class="tr" aria-hidden="true"><i id="fbar"></i></div></div><div class="tools" id="tools"></div><div class="cvwrap" id="cw"><canvas id="cv"></canvas></div><div style="height:var(--s3)"></div>${foot}`,{cls:'flood',style:sty});
  sketch();
 }else{
  show('play',`${bar}<div class="clock" id="clk" style="${sty}"><div class="fill" id="fill" ${p.ap?`style="${stripesCss()}"`:''}></div><div class="plate"><div class="num" id="tm" role="timer">${T}</div><div class="unit">segundos</div></div><div class="cue"><b>${cu[0]}</b><span>${cu[1]}</span></div></div>${foot}`);
 }
 startClock(T,clockTick(),()=>{buzzer();timeUp()})}
ACT.peek=()=>peekShow(S.pending.word,S.pending.k);
ACT.pause=()=>pauseClock();
ACT.hit=v=>{stopTimer();resolve(+v)};
ACT.miss=()=>{stopTimer();resolve(-1)};
function timeUp(){
 const p=S.pending;
 const btns=p.ap?S.teams.map((t,i)=>[t.name,'',()=>resolve(i)]).concat([['Ninguém','bad',()=>resolve(-1)]]):[['Não','bad',()=>resolve(-1)],['Sim!','good',()=>resolve(S.cur)]];
 modal(`<h3>Tempo esgotado</h3><p>A palavra era</p><div class="word">${esc(p.word)}</div><p>${p.ap?'Alguma equipe acertou no último segundo?':'Acertaram no último segundo?'}</p>`,btns,true)}
function snap(){const cv=$('#cv');if(!cv||!cvState||!cvState.strokes.length)return null;try{const w=260,h=Math.max(1,Math.round(cv.height/cv.width*w)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=tok('--card');x.fillRect(0,0,w,h);x.drawImage(cv,0,0,w,h);return c.toDataURL('image/jpeg',.7)}catch(e){return null}}
function resolve(w){
 undoSnap=JSON.stringify(S);const pic=snap();
 const p=S.pending;S.turns++;S.log=S.log||[];
 S.log.push({w:p.word,k:p.k,t:w>=0?w:(p.ap?-1:S.cur),ok:w>=0,how:p.how,pic:pic||undefined});
 S.log.slice(0,-10).forEach(x=>{delete x.pic});
 const drawers=p.ap?S.teams:[S.teams[S.cur]];drawers.forEach(nextDrawer);S.pending=null;
 if(w>=0){
  const t=S.teams[w];t.hits++;fanfare();vib(80);
  if(p.final){S.winner=w;save();return winScreen()}
  S.cur=w;S.firstAP=false;
  if(!S.board){const pts=(p.k==='D'||p.k==='E')?2:1;t.score+=pts;if(t.score>=S.cfg.target){S.winner=w;save();return winScreen()}advance();save();return reveal(p,w,true,pic)}
  S.roll=w;save();return dice(p,w,pic)}
 if(!p.ap)S.teams[S.cur].miss++;
 if(S.firstAP)S.firstAP=false;
 advance();save();reveal(p,-1,false,pic)}
function advance(){const prev=S.cur;S.cur=(S.cur+1)%S.teams.length;if(S.cur===0||S.cur<prev)S.round++}
const undoBtn=()=>`<button class="btn ghost sm" type="button" data-a="undo" style="align-self:flex-start">${ico('undo','sm')}Marquei errado</button>`;
ACT.undo=()=>{if(!undoSnap)return;S=JSON.parse(undoSnap);undoSnap=null;save();const p=S.pending;
 modal('<h3>Resultado desfeito</h3><p>O que aconteceu de verdade?</p>',p.ap?S.teams.map((t,i)=>[t.name,'',()=>resolve(i)]).concat([['Ninguém','bad',()=>resolve(-1)]]):[['Errou','bad',()=>resolve(-1)],['Acertou','good',()=>resolve(S.cur)]],true)};
const picHTML=pic=>pic?`<div class="pic"><img src="${pic}" alt="Desenho desta rodada"></div>`:'';
function reveal(p,w,ok,pic){
 const pts=(p.k==='D'||p.k==='E')?2:1,nx=S.teams[S.cur];
 show('game',`<div class="body" style="padding-top:var(--s5)">
  <div class="verdict ${ok?'':'no'}" style="${ok?tcs(S.teams[w]):''}"><p class="h2">${ok?'Acertou!':'Não foi dessa vez'}</p>${ok&&!S.board?`<p style="font-weight:700">+${pts} ponto${pts>1?'s':''} para ${esc(S.teams[w].name)}</p>`:''}</div>
  <div class="wordbox"><span class="small muted">${ok?'A palavra era':'A palavra era'}</span><div class="w">${esc(p.word)}</div></div>
  ${picHTML(pic)}${undoBtn()}${scoreHTML()}</div>
  <div class="foot"><button class="btn big" type="button" data-a="next">Próxima: ${esc(nx.name)}</button></div>`);
}
ACT.next=()=>turnScreen();
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const dieHTML=n=>`<div class="die" id="die" role="img" aria-label="${n?'Dado: '+n:'Dado'}">${Array.from({length:9},(_,i)=>`<i class="${n&&PIPS[n].includes(i)?'on':''}"></i>`).join('')}</div>`;
function dice(p,w,pic){
 const t=S.teams[w];window._dice={w};window._info=null;window._rolling=false;
 show('game',`<div class="body" style="padding-top:var(--s5)">
  <div class="verdict" style="${tcs(t)}"><p class="h2">${p?'Acertou!':'Falta jogar o dado'}</p><p style="font-weight:700">${esc(t.name)} joga o dado no tabuleiro</p></div>
  ${p?`<div class="wordbox"><span class="small muted">A palavra era</span><div class="w">${esc(p.word)}</div></div>`:''}
  ${picHTML(pic)}
  <div class="turnhint">${ico('rotcw')}<span>O tabuleiro abre em tela cheia, na horizontal. Vire o celular de lado.</span></div>
  ${p?undoBtn():''}</div>
  <div class="foot"><button class="btn big" type="button" data-a="openBoard">${ico('map')}Abrir o tabuleiro</button></div>`,{cls:'flood',style:tcs(t)})}

/* ---- cartinha: rodada ---- */
function play5(){
 const p=S.pending,T=S.cfg.time+(p.bonusT||0),M=how(),t=S.teams[S.cur];
 show('play',`<div class="top" style="min-height:60px"><span class="chip" style="${tcs(t)}">${esc(initial(t.name))}</span><div style="flex:1;min-width:0"><div class="small muted">${esc(t.name)}, ${M.n}</div><div class="h2"><span id="pts">0</span> de 5</div></div><button class="iconbtn solid" type="button" data-a="pause" aria-label="Pausar">${ico('pause')}</button></div>
 ${p.curse?`<div class="cursebar" style="margin:0 var(--s4) var(--s2)">${ico('spiral','sm')}<span><b>Praga!</b> ${esc(p.curse)}</span></div>`:''}
 <div class="clock" id="clk" style="${tcs(t)};flex:none;min-height:0;padding:var(--s4) 0;flex-direction:row;gap:var(--s4)"><div class="fill" id="fill"></div><div class="plate" style="min-width:0;padding:var(--s2) var(--s5)"><div class="num" id="tm" role="timer" style="font-size:56px">${T}</div></div></div>
 <div class="body" id="l5"></div>
 <div class="foot"><p class="hint" style="text-align:center">Toque na palavra quando a equipe acertar. Toque de novo para desmarcar.</p><button class="btn ghost" type="button" data-a="end5">Terminar agora</button></div>`);
 const render=()=>{$('#l5').innerHTML=list5(p,true);$('#pts').textContent=p.words.filter(x=>x.ok).length};
 render();window._r5=render;startClock(T,clockTick(),()=>{buzzer();finish5()})}
ACT.tick5=v=>{if(!S||!S.pending||!S.pending.words||SCR!=='play')return;const p=S.pending,x=p.words[+v];x.ok=!x.ok;if(x.ok){beep(1046,.12,'triangle');vib(40)}save();window._r5();if(p.words.every(y=>y.ok)){stopTimer();setTimeout(()=>{if(S&&S.pending&&S.pending.words&&S.pending.words.every(y=>y.ok))finish5()},450)}};
ACT.end5=()=>modal('<h3>Terminar a vez agora?</h3>',[['Não','alt',null],['Sim','bad',()=>{stopTimer();finish5()}]]);
function finish5(){
 const p=S.pending;if(!p)return;const t=S.teams[S.cur],n=p.words.filter(x=>x.ok).length;
 if(S.isl)return islAfter5(p,t,n);
 t.score+=n;t.hits+=n;t.miss+=5-n;S.turns++;nextDrawer(t);S.pending=null;
 S.log=S.log||[];p.words.forEach(x=>S.log.push({w:x.w,k:x.k,t:S.cur,ok:x.ok,how:p.how}));
 if(n)fanfare();
 if(t.score>=S.cfg.target){S.winner=S.cur;save();return winScreen()}
 advance();save();
 show('game',`<div class="body" style="padding-top:var(--s5)"><div class="verdict" style="${tcs(t)}"><p class="h2">${esc(t.name)} fez ${n} ponto${n===1?'':'s'}</p><p style="font-weight:700">${n===5?'Cartinha completa.':n===0?'Nenhum desta vez.':'De 5 palavras.'}</p></div>${list5(p,false)}${scoreHTML()}</div>
 <div class="foot"><button class="btn big" type="button" data-a="next">Próxima: ${esc(S.teams[S.cur].name)}</button></div>`)}

/* ========= desenho na tela ========= */
function sketch(){
 const cw=$('#cw'),cv=$('#cv'),ctx=cv.getContext('2d');let cur=null,color=tok('--ink'),size=6;
 cvState={strokes:[]};const strokes=cvState.strokes;
 const pal=['--ink','--t0','--t1','--t2','--t3','--t4'].map(tok),eraser=tok('--card');
 const fit=()=>{const r=cw.getBoundingClientRect(),d=window.devicePixelRatio||1;cv.width=Math.max(1,r.width*d);cv.height=Math.max(1,r.height*d);ctx.setTransform(d,0,0,d,0,0);redraw()};
 $('#tools').innerHTML=pal.map((c,i)=>`<button type="button" class="c ${i?'':'on'}" data-c="${c}" style="--c:${c}" aria-label="Cor ${i+1}"></button>`).join('')+`<button type="button" class="c" data-c="${eraser}" style="--c:${eraser}" aria-label="Borracha"></button><button class="iconbtn" type="button" id="sz" aria-label="Espessura do traço"><svg class="ico fill" viewBox="0 0 24 24"><circle id="szd" cx="12" cy="12" r="4"/></svg></button><button class="iconbtn" type="button" id="un" aria-label="Desfazer traço">${ico('undo')}</button><button class="iconbtn" type="button" id="cl" aria-label="Limpar tudo">${ico('trash')}</button>`;
 $$('#tools .c').forEach(e=>e.onclick=()=>{$$('#tools .c').forEach(x=>x.classList.remove('on'));e.classList.add('on');color=e.dataset.c});
 const sizes=[3,6,12,24];let si=1;$('#sz').onclick=()=>{si=(si+1)%sizes.length;size=sizes[si];$('#szd').setAttribute('r',2+si*2.4)};$('#szd').setAttribute('r',2+si*2.4);
 $('#un').onclick=()=>{strokes.pop();redraw()};$('#cl').onclick=()=>{strokes.length=0;redraw()};
 function line(s){ctx.strokeStyle=s.c;ctx.lineWidth=s.c===eraser?s.w*3:s.w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();s.p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(s.p.length===1)ctx.lineTo(s.p[0][0]+.1,s.p[0][1]);ctx.stroke()}
 function redraw(){ctx.fillStyle=eraser;ctx.fillRect(0,0,cv.width,cv.height);strokes.forEach(line)}
 const pt=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);cur={c:color,w:size,p:[pt(e)]};strokes.push(cur);line(cur)});
 cv.addEventListener('pointermove',e=>{if(!cur)return;cur.p.push(pt(e));const n=cur.p.length;ctx.strokeStyle=cur.c;ctx.lineWidth=cur.c===eraser?cur.w*3:cur.w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...cur.p[n-2]);ctx.lineTo(...cur.p[n-1]);ctx.stroke()});
 ['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,()=>{cur=null}));
 setTimeout(fit,30);window.onresize=fit}

/* ========= fim de jogo ========= */
function winScreen(){
 stopTimer();closeModal();if(S.isl)return islWin();const t=S.teams[S.winner];fanfare();setTimeout(fanfare,600);
 const pieces=Array.from({length:36},(_,i)=>{const d=document.createElement('i');d.className='confetti';d.setAttribute('style',`--c:var(--t${i%6});left:${Math.random()*100}vw;animation-duration:${1.6+Math.random()*2}s;animation-delay:${Math.random()}s`);document.body.appendChild(d);setTimeout(()=>d.remove(),4800);return d});
 show('game',`<div class="body winner" style="justify-content:center;align-items:center;text-align:center;padding-top:var(--s6)">
  ${ico('trophy','trophy')}<p class="pass">Venceu a partida</p><h1 class="h1" style="font-size:min(10vw,44px)">${esc(t.name)}</h1>
  <div class="score" style="width:100%;text-align:left">${S.teams.map(x=>`<div class="sc ${x===t?'cur':''}"><span class="chip" style="${tcs(x)}">${esc(initial(x.name))}</span><span class="nm">${esc(sn(x.name))}<small style="display:block;font-weight:400">${S.board?'':x.score+(x.score===1?' ponto, ':' pontos, ')}${x.hits} ${x.hits===1?'acerto':'acertos'}, ${x.miss} ${x.miss===1?'erro':'erros'}</small></span></div>`).join('')}</div>
  <p class="small">${S.turns} rodadas jogadas</p></div>
  <div class="foot"><button class="btn big" type="button" data-a="again">Jogar de novo</button><div class="row"><button class="btn ghost" type="button" data-a="histWin">Histórico</button><button class="btn ghost" type="button" data-a="homeEnd">Início</button></div></div>`,{cls:'flood',style:tcs(t)})}
ACT.again=()=>{S=null;save();setup()};
ACT.homeEnd=()=>{S=null;save();home()};
ACT.histWin=()=>history(winScreen);

/* ========= palavras da partida ========= */
function history(back){
 const L=(S&&S.log)||[],okN=L.filter(x=>x.ok).length;window._hback=back;
 show('hist',`${topbar('Palavras da partida')}<div class="body">
  <div class="stats"><div><b>${L.length}</b><small>palavras</small></div><div><b style="color:var(--good)">${okN}</b><small>acertos</small></div><div><b style="color:var(--bad)">${L.length-okN}</b><small>erros</small></div></div>
  ${L.length?`<div class="hist">${L.slice().reverse().map(x=>{const t=x.t>=0?S.teams[x.t]:null;return `<div class="hrow">${catChip(x.k)}<span class="w">${esc(x.w)}<small>${x.how==='mimica'?'Mímica':'Desenho'}${t?', '+esc(t.name):', todos'}</small></span>${x.pic?`<img src="${x.pic}" alt="Desenho de ${esc(x.w)}">`:''}<span class="${x.ok?'ok':'ko'}" role="img" aria-label="${x.ok?'Acertou':'Errou'}">${ico(x.ok?'check':'close')}</span></div>`}).join('')}</div>`:'<p class="muted">Nenhuma palavra jogada ainda.</p>'}</div>`)}

/* ========= regras ========= */
function rules(back){
 window._rback=back;
 const sec=(h,html)=>`<div class="rsec"><h3 class="h2">${h}</h3>${html}</div>`;
 show(back===home?'rules':'rules2',`${topbar('Regras')}<div class="body">
  ${sec('Objetivo','<p>Sua equipe adivinha palavras pelo desenho ou pela mímica. No Tabuleiro vence quem chegar ao fim e acertar o desafio final. Em Pontos e Cartinha 5, vence quem chegar primeiro à pontuação escolhida.</p>')}
  ${sec('A vez, no Tabuleiro','<ul><li>Quem desenha (ou faz mímica) pega a carta da categoria da casa e olha sozinho.</li><li>Toque em começar. Depois da contagem 3, 2, 1 o tempo corre e a equipe chuta em voz alta.</li><li>Acertou: o tabuleiro abre em tela cheia, na horizontal. Vire o celular de lado, jogue o dado e o peão pula casa a casa. Depois a equipe continua jogando, com outra pessoa.</li><li>Errou ou o tempo acabou: a vez passa. A próxima equipe joga a categoria da casa onde está.</li><li>Com os jogadores cadastrados, o app faz o rodízio de quem desenha.</li></ul>')}
  ${sec('O mapa','<p>O caminho corre da esquerda para a direita, da Largada até a Chegada, passando por Praia, Floresta, Montanha e Céu. A cor de cada casa é a categoria da palavra. Na tela de jogo há uma trilha com a posição de cada equipe e o botão Ver tabuleiro ampliado. No mapa, arraste para ver o que vem pela frente, toque em Ver tudo para enxergar o caminho inteiro e no botão de mira para voltar à sua equipe. Se o celular ficar de ponta-cabeça, toque em Inverter.</p>')}
  ${sec('Modo Ilha','<p>Uma ilha com um vulcão no meio e um anel de casas em volta. Cada rodada tem duas fases.</p><ul><li><b>Mapa:</b> cada equipe, na sua vez, rola o dado e o peão anda. Quem chega à Largada ganha 2 moedas.</li><li><b>Minigame:</b> depois que todos andaram, cada equipe joga uma Cartinha de 5 palavras. Cada acerto vale 2 moedas e quem fizer mais acertos ganha +5.</li><li><b>Troféu:</b> custa 20 moedas. Para comprar, o peão passa ou para na casa do troféu com moedas suficientes. Depois de comprado, o troféu muda de lugar.</li><li><b>Fim:</b> depois da última rodada vence quem tem mais troféus. As moedas desempatam.</li></ul><p><b>Casas:</b> moedas (+3), perda (−3), surpresa (?), praga, lojinha, roubo (até 5 moedas de um rival), lava (−2, ou −5 no evento do vulcão) e caminho (sem efeito).</p><p><b>Itens:</b> dado duplo, ampulheta (+15 s no próximo desafio), praga (um rival faz o desafio com uma regra extra) e escudo (anula a próxima casa ruim).</p><p class=\"hint\">As casas especiais só valem onde o peão para. Quem anda por causa da Surpresa não ativa outra casa. A lojinha só abre quando o peão para nela.</p>')}
  ${sec('Casas especiais','<ul><li><b>Estrela:</b> todos jogam a mesma palavra. Quem acertar primeiro anda.</li><li><b>Bônus:</b> avança mais 3 casas.</li><li><b>Recuo:</b> volta 3 casas.</li><li><b>Troca:</b> troca de lugar com outra equipe, sorteada. Quem já está na Chegada não entra no sorteio.</li></ul><p class=\"hint\">As casas de bônus, recuo e troca só valem uma vez por jogada: quem anda por causa delas não ativa outra casa especial. Dá para desligar em Mais opções.</p>')}
  ${sec('Cartinha 5','<p>A equipe da vez recebe 5 palavras de categorias variadas e tenta acertar o máximo no tempo, em qualquer ordem. Cada palavra vale 1 ponto. Acertando as 5, a vez termina na hora.</p>')}
  ${sec('Todos jogam','<p>Na abertura do Tabuleiro e nas casas com estrela, uma pessoa de cada equipe joga a mesma palavra ao mesmo tempo. Quem acertar primeiro joga o dado e assume a vez.</p>')}
  ${sec('No desenho','<p><b>Proibido:</b> falar, fazer gestos ou mímica, escrever letras ou números, marcar a quantidade de letras.</p><p><b>Vale:</b> dividir a palavra em partes ou sílabas, desenhar coisas com som parecido e combinar vários desenhos.</p>')}
  ${sec('Na mímica','<p>Não pode falar, fazer sons, mexer a boca formando palavras, apontar objetos ao redor nem soletrar. Combinem os sinais antes:</p><div class="sig"><div><b>Dedos no ar</b>Número de palavras</div><div><b>Dedos no antebraço</b>Qual sílaba</div><div><b>Puxar a orelha</b>Soa como</div><div><b>Mãos se afastando</b>Palavra mais longa</div><div><b>Mãos se juntando</b>Palavra mais curta</div><div><b>Tocar o nariz e apontar</b>Acertou</div></div>')}
  ${sec('Categorias',`${KEYS.map(k=>`<div class="catline">${catChip(k)}<span>${CATS[k].n}</span></div>`).join('')}<p class="hint">Combinem antes se valem plural, sinônimos e palavras parecidas.</p>`)}
  ${sec('Dicas','<ul><li>O botão de pausa e o botão voltar do celular pausam o jogo.</li><li>Marcou errado? Use Marquei errado logo depois.</li><li>No menu da partida você vê todas as palavras jogadas.</li><li>Na Cartinha 5, comece pelas fáceis e deixe as difíceis para o fim.</li></ul>')}
 </div>`)}

/* ========= banco de palavras ========= */
function bank(sel='P',q=''){
 const all=pool(sel,'misto'),mine=custom[sel]||[],seen=all.filter(w=>used.has(sel+'|'+w)).length;
 show('bank',`${topbar('Palavras')}<div class="body">
  <div class="cats">${KEYS.map(k=>`<button type="button" class="cat ${k===sel?'on':''}" style="${ccs(k)}" data-a="bankCat" data-v="${k}" aria-pressed="${k===sel}"><span class="chip">${ico(CATS[k].i,'sm')}</span>${CATS[k].s}</button>`).join('')}</div>
  <div class="catline">${catChip(sel)}<span>${CATS[sel].n}</span></div>
  <p class="hint">${all.length} palavras, ${mine.length} suas, ${seen} já saíram.</p>
  <div class="addrow row"><input class="inp" type="text" id="nw" placeholder="Adicionar palavra" maxlength="40" aria-label="Nova palavra" style="flex:1"><button class="btn sm" type="button" data-a="addWord" style="flex:none" aria-label="Adicionar">${ico('plus')}</button></div>
  <input class="inp" type="text" id="q" placeholder="Buscar" value="${esc(q)}" aria-label="Buscar palavra">
  <div class="list" id="wl"></div>
  <div class="hint">Palavras que já saíram aparecem apagadas e só voltam quando a categoria inteira acabar, mesmo fechando o app.</div>
  <button class="btn ghost" type="button" data-a="resetUsed">Liberar palavras já usadas</button></div>`);
 window._bank={sel};const fill=()=>{const v=$('#q').value.trim().toLowerCase();const f=v?all.filter(w=>w.toLowerCase().includes(v)):all;
  $('#wl').innerHTML=f.map(w=>`<div class="${used.has(sel+'|'+w)?'used':''}"><span>${esc(w)}</span>${mine.includes(w)?`<button class="iconbtn" type="button" data-a="delWord" data-v="${esc(w)}" aria-label="Remover ${esc(w)}">${ico('trash')}</button>`:''}</div>`).join('')||'<p class="muted" style="padding:var(--s3) 0">Nenhuma palavra encontrada.</p>'};
 fill();$('#q').addEventListener('input',fill)}
ACT.bankCat=k=>bank(k);
ACT.addWord=()=>{const sel=window._bank.sel,v=$('#nw').value.trim();if(!v)return;if(pool(sel,'misto').some(w=>w.toLowerCase()===v.toLowerCase())){toast('Essa palavra já existe');return}custom[sel].push(v);LS.set('ia_custom',custom);toast('Palavra adicionada');bank(sel)};
ACT.delWord=v=>{const sel=window._bank.sel;custom[sel]=custom[sel].filter(x=>x!==v);LS.set('ia_custom',custom);bank(sel,$('#q').value)};
ACT.resetUsed=()=>modal(`<h3>Liberar todas as palavras?</h3><p>As ${used.size} palavras que já saíram poderão sair de novo.</p>`,[['Não','alt',null],['Sim','bad',()=>{used=new Set();lastDrawn=[];saveUsed();bank(window._bank.sel)}]]);

/* ========= botão voltar ========= */
function onBack(){
 const pk=$('.peek');if(pk){pk.remove();return true}
 if($('.count'))return true;
 if(modalOpen()){const m=$('#modal');if(m.dataset.noback)return true;const b=m.querySelector('#mb button');if(b)b.click();else closeModal();return true}
 if(SCR==='play'){pauseClock();return true}
 if(SCR==='board'){if(MS.mode==='view')turnScreen();return true}
 if(SCR==='hist'){window._hback&&window._hback();return true}
 if(SCR==='rules2'){window._rback&&window._rback();return true}
 if(SCR==='setup'){save();home();return true}
 if(SCR==='rules'||SCR==='bank'){home();return true}
 if(SCR==='island'){ACT.menu();return true}
 if(SCR==='secret'||SCR==='game'){if(S&&S.winner!=null){S=null;save();home()}else ACT.menu();return true}
 if(SCR==='home'){try{if(window.Android&&Android.exit)Android.exit()}catch(e){}return true}
 home();return true}
ACT.back=()=>onBack();
window.onAndroidBack=onBack;window.__back=onBack;
