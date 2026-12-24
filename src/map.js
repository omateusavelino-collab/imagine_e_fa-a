'use strict';
/* ========= tabuleiro em mapa horizontal, em tela cheia =========
   O caminho corre da esquerda para a direita, em quatro regiões. O tabuleiro abre numa tela própria, na horizontal.
   Com o app travado na vertical (APK), a tela gira 90° por CSS e a pessoa vira o celular; se o aparelho
   girar de verdade (navegador), usa a horizontal real. O resto do jogo continua na vertical.
   Depende de app.js (S, IC, ico, CATS, KEYS, tcs, sn, initial, beep, vib, rnd, $, esc, anim, PIPS, dieHTML, cfg, save, ACT). */
const WH=330,CY=158,AMP=62,WAVE=560,STEP=64,PADL=120,PADR=190,PAWNH=40,DOCK=84;
const ZONES=[{n:'Praia',a:0},{n:'Floresta',a:.27},{n:'Montanha',a:.55},{n:'Céu',a:.8}];
const EVN={
 bonus:{i:'fwd',t:'+3',n:'Bônus',d:'Avança 3 casas.',s:'Casa Bônus! Avança 3 casas.'},
 back:{i:'rew',t:'-3',n:'Recuo',d:'Volta 3 casas.',s:'Casa Recuo! Volta 3 casas.'},
 swap:{i:'swap',t:'troca',n:'Troca',d:'Troca de lugar com outra equipe.',s:'Casa Troca! Vai trocar de lugar com outra equipe.'}};

/* ---- geometria: nós igualmente espaçados ao longo de uma senoide horizontal ---- */
const GEO={};
function geo(n){
 if(GEO[n])return GEO[n];
 const nodes=[{x:PADL,y:CY}],dense=[{x:PADL,y:CY}];let len=0,px=PADL,py=CY,next=STEP,x=0;
 while(nodes.length<n){
  x+=1;const X=PADL+x,Y=CY+AMP*Math.sin(2*Math.PI*x/WAVE);
  len+=Math.hypot(X-px,Y-py);px=X;py=Y;dense.push({x:X,y:Y});
  while(nodes.length<n&&len>=next){nodes.push({x:X,y:Y});next+=STEP}
 }
 const W=Math.ceil(nodes[n-1].x+PADR);
 const g={W,nodes,dense,road:'M'+dense.filter((_,i)=>i%4===0||i===dense.length-1).map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join(' L')};
 g.roadY=X=>X<=PADL?CY:CY+AMP*Math.sin(2*Math.PI*(X-PADL)/WAVE);
 g.edge=z=>{const idx=Math.max(1,Math.min(n-1,Math.round(ZONES[z].a*(n-1))));return (nodes[idx-1].x+nodes[idx].x)/2};
 GEO[n]=g;return g}
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---- peças desenhadas ---- */
const icg=(name,sz,color,fill)=>`<g transform="translate(${-sz/2} ${-sz/2}) scale(${sz/24})" style="color:${color}" fill="${fill||'none'}" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${(IC[name]||'').replace(/class="f"/g,'fill="currentColor" stroke="none"')}</g>`;
function tileInner(q){
 if(q.k==='S')return `<circle r="23" style="fill:var(--ink);stroke:var(--paper);stroke-width:3"/>${icg('play',20,'var(--paper)','var(--paper)')}`;
 if(q.k==='F')return `<circle r="37" style="fill:var(--warn);stroke:var(--ink);stroke-width:4"/><circle r="28" style="fill:var(--card);stroke:var(--ink);stroke-width:2.5"/>${icg('star',34,'var(--ink)','var(--warn)')}`;
 let s='';
 if(q.ev)s+=`<circle r="26" style="fill:none;stroke:var(--ink);stroke-width:2.5;stroke-dasharray:4 4"/>`;
 else if(q.ap)s+=`<circle r="26" style="fill:none;stroke:var(--ink);stroke-width:2.5"/>`;
 s+=`<circle r="20" style="fill:var(--c${q.k});stroke:var(--ink);stroke-width:3"/>${icg(CATS[q.k].i,18,`var(--c${q.k}-on)`)}`;
 if(q.ap)s+=`<g transform="translate(16 -16)"><circle r="10" style="fill:var(--warn);stroke:var(--ink);stroke-width:2.5"/>${icg('star',12,'var(--ink)','var(--ink)')}</g>`;
 if(q.ev)s+=`<g transform="translate(16 -16)"><circle r="10" style="fill:var(--ink);stroke:var(--paper);stroke-width:2"/>${icg(EVN[q.ev].i,13,'var(--paper)')}</g>`;
 return s}
const DEC={
 pond:s=>`<ellipse rx="${36*s}" ry="${21*s}" style="fill:var(--z1b);stroke:var(--ink);stroke-width:2.5"/><path d="M${-18*s},-2q${6*s},-6 ${12*s},0t${12*s},0t${12*s},0" style="fill:none;stroke:var(--card);stroke-width:3;stroke-linecap:round"/>`,
 palm:s=>`<g transform="scale(${s})"><path d="M0,0Q5,-22 -2,-42" style="fill:none;stroke:var(--trunk);stroke-width:5;stroke-linecap:round"/>${[-75,-38,0,38,75].map(a=>`<ellipse cx="0" cy="-13" rx="5" ry="14" transform="translate(-2 -42) rotate(${a})" style="fill:var(--z2b);stroke:var(--ink);stroke-width:2"/>`).join('')}</g>`,
 tree:s=>`<g transform="scale(${s})"><rect x="-3" y="-16" width="6" height="18" rx="2" style="fill:var(--trunk);stroke:var(--ink);stroke-width:2"/><circle cx="0" cy="-30" r="16" style="fill:var(--z2b);stroke:var(--ink);stroke-width:2.5"/><circle cx="-10" cy="-21" r="10" style="fill:var(--z2b);stroke:var(--ink);stroke-width:2.5"/><circle cx="10" cy="-22" r="9" style="fill:var(--z2b);stroke:var(--ink);stroke-width:2.5"/></g>`,
 bush:s=>`<g transform="scale(${s})"><circle cx="-8" cy="-7" r="10" style="fill:var(--z2b);stroke:var(--ink);stroke-width:2.5"/><circle cx="8" cy="-8" r="12" style="fill:var(--z2b);stroke:var(--ink);stroke-width:2.5"/></g>`,
 peak:s=>`<g transform="scale(${s})"><path d="M-32,0L0,-56L32,0Z" style="fill:var(--z3b);stroke:var(--ink);stroke-width:2.5;stroke-linejoin:round"/><path d="M-10,-36L0,-56L10,-36L3,-40L-3,-33Z" style="fill:var(--card);stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/></g>`,
 rock:s=>`<g transform="scale(${s})"><path d="M-16,0Q-18,-14 -6,-16Q8,-20 15,-8Q18,-2 14,0Z" style="fill:var(--z3b);stroke:var(--ink);stroke-width:2.5;stroke-linejoin:round"/></g>`,
 cloud:s=>`<g transform="scale(${s})" style="fill:var(--card)"><circle cx="-14" cy="0" r="12"/><circle cx="2" cy="-8" r="16"/><circle cx="18" cy="0" r="12"/><rect x="-26" y="0" width="54" height="12" rx="6"/></g>`,
 spark:s=>`<g transform="scale(${s})"><path d="M0,-14L4,-4L14,0L4,4L0,14L-4,4L-14,0L-4,-4Z" style="fill:var(--warn);stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/></g>`};
const ZDEC=[['pond','palm','palm','pond'],['tree','tree','bush','tree'],['peak','rock','peak','peak'],['cloud','spark','cloud','cloud']];
function wavyRight(xe,z){let d=`M0,0 L${xe.toFixed(1)},0`;for(let y=12;y<=WH+12;y+=12)d+=` L${(xe+Math.sin(y/34+z*2)*7).toFixed(1)},${y}`;return d+` L0,${WH+12} Z`}

function mapLabel(){return `Tabuleiro com ${S.board.length-1} casas. `+S.teams.map(t=>`${t.name}: casa ${t.pos}`).join('. ')}
function pawnSVG(t,i){
 return `<g class="pw" id="pw${i}" style="--c:var(--t${t.color});--on:var(--t${t.color}-on)"><ellipse class="psh" cx="0" cy="1" rx="13" ry="4.5"/><path class="pbody" d="M-12,0Q-12,-9 -5,-14L5,-14Q12,-9 12,0Z"/><circle class="phead" cx="0" cy="-21" r="7.5"/><text class="pletter" x="0" y="-3.6">${esc(initial(t.name))}</text>${i===S.cur?'<path class="pmark" d="M-6,-38L6,-38L0,-30Z"/>':''}</g>`}
function mapSVG(){
 const n=S.board.length,g=geo(n),W=g.W,R=rng(n*7919);
 let s=`<svg id="mapsvg" viewBox="0 0 ${W} ${WH}" role="img" aria-label="${esc(mapLabel())}" preserveAspectRatio="none">`;
 s+=`<rect width="${W}" height="${WH}" style="fill:var(--z4)"/>`;
 for(let z=ZONES.length-2;z>=0;z--)s+=`<path d="${wavyRight(g.edge(z+1),z)}" style="fill:var(--z${z+1})"/>`;
 // regiões: nome (marca d'água) e decoração
 for(let z=0;z<ZONES.length;z++){
  const left=z===0?18:g.edge(z)+14,right=z===ZONES.length-1?W-18:g.edge(z+1)-14;
  s+=`<text class="mz" x="${(left+4).toFixed(0)}" y="66">${ZONES[z].n}</text>`;
  for(let x=left+34;x<right-20;x+=58+R()*44){
   const ry=g.roadY(x),topOk=ry-46>=96;
   const useTop=topOk&&R()<.5;
   const y=useTop?96+R()*(ry-46-96):ry+56+R()*Math.max(6,WH-14-(ry+56));
   const sc=.8+R()*.5,kind=ZDEC[z][Math.floor(R()*4)];
   s+=`<g transform="translate(${x.toFixed(1)} ${Math.min(WH-10,y).toFixed(1)})">${DEC[kind](sc)}</g>`;
  }
 }
 s+=`<path d="${g.road}" class="rd0"/><path d="${g.road}" class="rd1"/><path d="${g.road}" class="rd2"/>`;
 S.board.forEach((q,i)=>{const p=g.nodes[i];
  s+=`<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})">${tileInner(q)}${q.k==='S'?'<text class="mlab" y="46">LARGADA</text>':q.k==='F'?'<text class="mlab" y="-46">CHEGADA</text>':q.ev?`<text class="mlab" y="40">${EVN[q.ev].t}</text>`:''}</g>`});
 const order=S.teams.map((_,i)=>i).sort((a,b)=>(a===S.cur)-(b===S.cur));
 s+=`<g id="pawns">${order.map(i=>pawnSVG(S.teams[i],i)).join('')}</g>`;
 s+=`<g id="cd" style="display:none"><circle r="14" style="fill:var(--paper);stroke:var(--ink);stroke-width:3"/><text class="cdn" y="5">0</text></g>`;
 return s+'</svg>'}

/* ---- trilha compacta: o caminho inteiro numa faixa, com a posição de cada equipe ---- */
function trailHTML(){
 const last=S.board.length-1,edges=ZONES.map(z=>Math.max(z.a?1:0,Math.round(z.a*last))).concat([last]);
 const pawns=S.teams.map((t,i)=>{const same=S.teams.map((_,j)=>j).filter(j=>S.teams[j].pos===t.pos),k=same.indexOf(i),c=same.length,half=(c-1)*11+16;
  return `<i class="tp ${i===S.cur?'cur':''}" style="--c:var(--t${t.color});--on:var(--t${t.color}-on);left:clamp(${half}px,${(t.pos/last*100).toFixed(2)}%,calc(100% - ${half}px));margin-left:${((k-(c-1)/2)*22).toFixed(0)}px">${esc(initial(t.name))}</i>`}).join('');
 return `<div class="trail" role="img" aria-label="${esc(mapLabel())}"><div class="tzs">${ZONES.map((z,i)=>`<div class="tz" style="flex:${Math.max(1,edges[i+1]-edges[i])};background:var(--z${i+1})"><span>${z.n}</span></div>`).join('')}</div><div class="tps">${pawns}</div></div>`}
/* ---- preview do tabuleiro, na tela vertical: o próprio mapa, centrado na equipe da vez ---- */
function previewHTML(){
 return `<button class="pv" id="pv" type="button" data-a="viewBoard" aria-label="Abrir o tabuleiro ampliado. ${esc(mapLabel())}"><span class="pvstage" id="stage"><span id="mworld">${mapSVG()}</span></span><span class="pvtag">${ico('expand','sm')}Ampliar</span></button>`}
function previewInit(ti){MS.zoom='follow';MS.tok++;fitMap();camSet(pawnXY(ti).x,1);requestAnimationFrame(()=>{if($('#pv')){fitMap();camSet(pawnXY(ti).x,1)}})}
function stripHTML(){const last=S.board.length-1;return `<div class="strip" aria-label="Placar do tabuleiro">${S.teams.map((t,i)=>`<div class="sch ${i===S.cur?'cur':''}" ${i===S.cur?'aria-current="true"':''}><span class="chip" style="${tcs(t)}">${esc(initial(t.name))}</span><span>${esc(sn(t.name))}</span><span class="pt">${t.pos}/${last}</span></div>`).join('')}</div>`}

/* ---- tela cheia na horizontal ---- */
const MS={zoom:'follow',scale:1,sw:0,sh:0,cx:0,oy:0,ww:0,ps:1,tok:0,mode:'view'};
window._land=null;
function landInfo(){const sc=$('#scr');const ww=sc?sc.clientWidth:innerWidth,hh=sc?sc.clientHeight:innerHeight;return ww>hh?{native:true,ww,hh,W:ww,H:hh}:{native:false,ww,hh,W:hh,H:ww}}
function landStyle(i){
 if(i.native)return `position:absolute;left:0;top:0;width:100%;height:100%;--pl:env(safe-area-inset-left,0px);--pr:env(safe-area-inset-right,0px)`;
 const r=cfg.rot===-1?-1:1,base=`position:absolute;left:0;top:0;width:${i.W}px;height:${i.H}px;transform-origin:0 0;`;
 return r===1?base+`transform:translate(${i.ww}px,0) rotate(90deg);--pl:env(safe-area-inset-top,0px);--pr:env(safe-area-inset-bottom,0px)`
  :base+`transform:translate(0,${i.hh}px) rotate(-90deg);--pl:env(safe-area-inset-bottom,0px);--pr:env(safe-area-inset-top,0px)`}
function landLayout(){
 const L=$('#land');if(!L)return;const i=landInfo();
 window._land={rot:i.native?0:(cfg.rot===-1?-1:1),native:i.native,W:i.W,H:i.H,ww:i.ww,hh:i.hh};
 L.setAttribute('style',landStyle(i));L.classList.toggle('fake',!i.native);
 const fl=$('#fliprot');if(fl)fl.style.display=i.native?'none':'';
 const hint=$('#rothint');if(hint)hint.style.display=i.native?'none':''}
function fitMap(){
 const st=$('#stage'),w=$('#mworld');if(!st||!w)return;const g=geo(S.board.length);
 MS.sw=st.clientWidth;MS.sh=st.clientHeight;
 const sFollow=MS.sh/WH,sAll=Math.min(MS.sw/g.W,MS.sh/WH);
 MS.scale=MS.zoom==='all'?sAll:sFollow;MS.ww=g.W*MS.scale;MS.oy=MS.zoom==='all'?(MS.sh-WH*MS.scale)/2:0;
 w.style.width=MS.ww.toFixed(1)+'px';w.style.height=(WH*MS.scale).toFixed(1)+'px';
 const sv=$('#mapsvg');if(sv)sv.classList.toggle('ov',MS.zoom==='all');const ld=$('#land');if(ld)ld.classList.toggle('ovs',MS.zoom==='all');
 MS.ps=Math.max(1,30/(PAWNH*MS.scale));
 camClamp();applyCam();placePawns()}
const camClamp=()=>{MS.cx=MS.ww<=MS.sw?(MS.ww-MS.sw)/2:Math.max(0,Math.min(MS.ww-MS.sw,MS.cx))};
function applyCam(){const w=$('#mworld');if(w)w.style.transform=`translate3d(${(-MS.cx).toFixed(1)}px,${MS.oy.toFixed(1)}px,0)`}
const camTargetX=xw=>{const t=xw*MS.scale-MS.sw*.36,mx=Math.max(0,MS.ww-MS.sw);return MS.ww<=MS.sw?(MS.ww-MS.sw)/2:Math.max(0,Math.min(mx,t))};
function camSet(xw,ease){if(MS.zoom==='all')return;const t=camTargetX(xw);MS.cx=ease>=1?t:MS.cx+(t-MS.cx)*ease;camClamp();applyCam()}
function camGlide(xw){
 const tok=++MS.tok,from=MS.cx,to=camTargetX(xw);
 if(RMQ()||Math.abs(to-from)<2||MS.zoom==='all'){MS.cx=to;camClamp();applyCam();return}
 let t0=null;const step=t=>{if(tok!==MS.tok)return;if(t0===null)t0=t;const k=Math.min(1,(t-t0)/420),e=1-Math.pow(1-k,3);MS.cx=from+(to-from)*e;camClamp();applyCam();if(k<1)requestAnimationFrame(step)};
 requestAnimationFrame(step)}
function bindStage(){
 const st=$('#stage');if(!st)return;let dn=null;
 st.addEventListener('pointerdown',e=>{const rh=$('#rothint');if(rh)rh.remove();if(MS.zoom==='all'||window._rolling)return;dn={x:e.clientX,y:e.clientY,cx:MS.cx};MS.tok++;try{st.setPointerCapture(e.pointerId)}catch(_){}st.classList.add('grab')});
 st.addEventListener('pointermove',e=>{if(!dn)return;const r=window._land?window._land.rot:0,dX=e.clientX-dn.x,dY=e.clientY-dn.y,dl=r===0?dX:r===1?dY:-dY;MS.cx=dn.cx-dl;camClamp();applyCam()});
 ['pointerup','pointercancel'].forEach(ev=>st.addEventListener(ev,()=>{dn=null;st.classList.remove('grab')}));
 st.addEventListener('wheel',e=>{if(MS.zoom==='all')return;e.preventDefault();MS.cx+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;camClamp();applyCam()},{passive:false});
 st.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){MS.cx+=(e.key==='ArrowRight'?1:-1)*140;camClamp();applyCam();e.preventDefault()}})}

/* ---- peões ---- */
function pawnXY(ti){
 const t=S.teams[ti],nd=geo(S.board.length).nodes[t.pos];
 const same=S.teams.map((_,i)=>i).filter(i=>S.teams[i].pos===t.pos),k=same.indexOf(ti),c=same.length;
 return {x:nd.x+(k-(c-1)/2)*17,y:nd.y+6+(c>1&&k%2?5:0)}}
function setPawn(ti,x,y,sx=1,sy=1){const g=$('#pw'+ti);if(!g)return;const c=(ti===S.cur?1.15:1)*MS.ps;g.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(c*sx).toFixed(3)} ${(c*sy).toFixed(3)})`)}
function placePawns(){S.teams.forEach((_,i)=>{const p=pawnXY(i);setPawn(i,p.x,p.y)});const c=$('#cd');if(c)c.style.display='none'}

/* ---- peças de interface ---- */
/* o dado só aparece como "?" até a primeira jogada */
const hbtn=(a,icon,label,id,text)=>`<button class="hb" type="button" data-a="${a}" ${id?`id="${id}"`:''} aria-label="${label}">${ico(icon)}${text?`<span>${text}</span>`:''}</button>`;
function hudTeams(){
 const last=S.board.length-1;
 return `<div class="hud tl" aria-label="Placar do tabuleiro">${S.teams.map((t,i)=>`<div class="hsch ${i===S.cur?'cur':''}" ${i===S.cur?'aria-current="true"':''}><span class="chip" style="${tcs(t)}">${esc(initial(t.name))}</span>${i===S.cur?`<span class="nm">${esc(sn(t.name))}</span>`:''}<span class="pt">${t.pos}/${last}</span></div>`).join('')}</div>`}
const hudTop=()=>hudTeams()+`<div class="hud tr">${hbtn('zoom','expand','Ver tudo','zoombtn','Ver tudo')}${hbtn('recenter','pin','Voltar para a minha equipe')}${hbtn('legend','info','Legenda do tabuleiro')}${hbtn('flipRot','rotcw','Inverter o lado em que o celular é virado','fliprot','Inverter')}</div>`;
function boardScreen(mode,w){
 MS.mode=mode;MS.zoom='follow';window._dice={w};window._info=null;window._rolling=false;
 const t=S.teams[w],last=S.board.length-1;
 const dock=mode==='dice'
  ?`<div class="dock"><div id="dl"><button class="btn alt2" type="button" data-a="undo">${ico('undo','sm')}Marquei errado</button></div><div class="dtext" id="bn" role="status">${esc(sn(t.name))} acertou. Jogue o dado.</div><div id="df"><button class="btn go" id="rollbtn" type="button" data-a="roll">${ico('dice')}Jogar o dado</button></div></div>`
  :`<div class="dock"><div class="dtext" id="bn" role="status">${esc(t.name)} está na casa ${t.pos} de ${last}.</div><div id="df"><button class="btn go" type="button" data-a="closeBoard">Voltar</button></div></div>`;
 show('board',`<div class="land" id="land"><div class="stage" id="stage" tabindex="0" aria-label="Tabuleiro. Arraste para ver o caminho."><div id="mworld">${mapSVG()}</div></div>
  ${hudTop()}${mode==='dice'?`<div class="dieov idle">${dieHTML(0)}</div>`:''}
  <div class="rothint" id="rothint">${ico('rotcw','sm')}Vire o celular de lado</div>${dock}</div>`,{cls:'land-screen'});
 landLayout();bindStage();fitMap();camSet(pawnXY(w).x,1);requestAnimationFrame(()=>{landLayout();fitMap();camSet(pawnXY(w).x,1)})}
const onResize=()=>{if(SCR==='board'){landLayout();fitMap();camSet(pawnXY(S.cur).x,1)}else if($('#pv')){fitMap();camSet(pawnXY(S.cur).x,1)}};
addEventListener('resize',onResize);
ACT.viewBoard=()=>boardScreen('view',S.cur);
ACT.openBoard=()=>boardScreen('dice',window._dice.w);
ACT.closeBoard=()=>turnScreen();
ACT.zoom=()=>{MS.zoom=MS.zoom==='all'?'follow':'all';const b=$('#zoombtn');if(b){b.innerHTML=ico(MS.zoom==='all'?'shrink':'expand')+`<span>${MS.zoom==='all'?'Seguir':'Ver tudo'}</span>`;b.setAttribute('aria-label',MS.zoom==='all'?'Seguir a equipe':'Ver tudo')}fitMap();if(MS.zoom==='follow')camSet(pawnXY(S.cur).x,1)};
ACT.recenter=()=>{if(MS.zoom==='all')ACT.zoom();else camGlide(pawnXY(S.cur).x)};
ACT.flipRot=()=>{cfg.rot=cfg.rot===-1?1:-1;save();landLayout();fitMap();camSet(pawnXY(S.cur).x,1)};

/* ---- legenda (a folha também gira junto com o tabuleiro) ---- */
window.landModal=m=>{if(SCR!=='board'||!window._land)return;const L=window._land;m.classList.add('land');
 if(!L.native){m.style.cssText=`inset:auto;left:0;top:0;width:${L.W}px;height:${L.H}px;transform-origin:0 0;transform:${L.rot===1?`translate(${L.ww}px,0) rotate(90deg)`:`translate(0,${L.hh}px) rotate(-90deg)`}`}};
window.landModalReset=m=>{m.classList.remove('land');m.removeAttribute('style')};
ACT.legend=()=>{
 const tile=(q,t,d)=>`<div class="lg"><svg viewBox="-32 -32 64 64" width="44" height="44" aria-hidden="true">${tileInner(q)}</svg><div><b>${t}</b><span>${d}</span></div></div>`;
 const evOn=S&&S.cfg&&S.cfg.events;
 modal(`<h3>Legenda</h3><div class="legend">
  ${tile({k:'S'},'Largada','Todos começam aqui.')}
  ${tile({k:'P',ap:true},'Casa com estrela','Todos jogam. Quem acertar primeiro anda.')}
  ${evOn?Object.keys(EVN).map(e=>tile({k:'O',ev:e},'Casa '+EVN[e].n,EVN[e].d)).join(''):''}
  ${tile({k:'F'},'Chegada','Chegou? Desafio final: acerte para vencer.')}
 </div><p class="small muted">A cor da casa é a categoria da palavra.</p>
 <div class="legend cats6">${KEYS.map(k=>`<div class="lg"><svg viewBox="-24 -24 48 48" width="34" height="34" aria-hidden="true">${tileInner({k})}</svg><span>${CATS[k].s}</span></div>`).join('')}</div>`,[['Fechar','',null]])};

/* ---- animação ---- */
const RMQ=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const frame=()=>new Promise(r=>requestAnimationFrame(r));
async function tween(id,dur,fn){
 if(dur<=0){fn(1);return id===anim}
 let t0=null;
 for(;;){const t=await frame();if(id!==anim)return false;if(t0===null)t0=t;const k=Math.min(1,(t-t0)/dur);fn(k);if(k>=1)return true}}
function setCd(x,y,n){const c=$('#cd');if(!c)return;c.style.display='';c.setAttribute('transform',`translate(${x.toFixed(1)} ${(y-48*MS.ps).toFixed(1)}) scale(${MS.ps})`);c.querySelector('text').textContent=n}
async function hop(id,ti,a,b,left){
 const g=geo(S.board.length),A=g.nodes[a],B=g.nodes[b],rm=RMQ(),h=rm?0:28;
 const ok=await tween(id,rm?90:300,k=>{const x=A.x+(B.x-A.x)*k,y=A.y+6+(B.y-A.y)*k-Math.sin(Math.PI*k)*h;setPawn(ti,x,y);setCd(x,y,left);camSet(x,.22)});
 if(!ok)return false;
 beep(480+(left%6)*45,.07,'triangle',.18);vib(8);
 return tween(id,rm?0:110,k=>{const q=Math.sin(Math.PI*k);setPawn(ti,B.x,B.y+6,1+.14*q,1-.2*q)})}
async function walk(id,ti,from,to){
 const dir=to>from?1:-1,steps=Math.abs(to-from);
 for(let s=1;s<=steps;s++){if(!await hop(id,ti,from+dir*(s-1),from+dir*s,steps-s+1))return false}
 const c=$('#cd');if(c)c.style.display='none';return true}
async function swapAnim(id,a,b,pa,pb){
 const g=geo(S.board.length),A=g.nodes[pa],B=g.nodes[pb],rm=RMQ();
 beep(300,.5,'sine',.15);
 return tween(id,rm?0:620,k=>{const arc=rm?0:Math.sin(Math.PI*k)*46;
  setPawn(a,A.x+(B.x-A.x)*k,A.y+6+(B.y-A.y)*k-arc);setPawn(b,B.x+(A.x-B.x)*k,B.y+6+(A.y-B.y)*k-arc);camSet(A.x+(B.x-A.x)*k,.2)})}
const say=(id,text,ms)=>{const b=$('#bn');if(b)b.textContent=text;return tween(id,RMQ()?0:ms,()=>{})};

/* ---- jogada do dado: o estado muda por inteiro antes da animação ---- */
function planMove(wi,n){
 const t=S.teams[wi],last=S.board.length-1,from=t.pos,to=Math.min(last,from+n),q=S.board[to],plan=[];
 const info={n,from,to,ev:null,partner:null};
 t.pos=to;plan.push({type:'say',text:to-from<n?`Tirou ${n}, mas só faltavam ${to-from} casa${to-from>1?'s':''}.`:`Tirou ${n}.`,ms:650},{type:'walk',ti:wi,from,to});
 if(S.cfg.events&&q&&q.ev&&to>0&&to<last){
  info.ev=q.ev;const E=EVN[q.ev];
  plan.push({type:'say',text:E.s,ms:900});
  if(q.ev==='bonus'){const t2=Math.min(last,to+3);if(t2!==to){t.pos=t2;plan.push({type:'walk',ti:wi,from:to,to:t2})}}
  if(q.ev==='back'){const t2=Math.max(0,to-3);if(t2!==to){t.pos=t2;plan.push({type:'walk',ti:wi,from:to,to:t2})}}
  if(q.ev==='swap'){
   const others=S.teams.map((_,i)=>i).filter(i=>i!==wi&&S.teams[i].pos!==t.pos&&S.teams[i].pos<last);
   if(others.length){const j=others[rnd(others.length)],pa=t.pos,pb=S.teams[j].pos;S.teams[j].pos=pa;t.pos=pb;info.partner=j;plan.push({type:'swap',a:wi,b:j,pa,pb})}
   else plan.push({type:'say',text:'Não havia ninguém para trocar.',ms:800})}
 }
 info.end=t.pos;info.last=last;
 info.final=t.pos===last?'Chegou à casa final. Agora é o desafio final.':(info.partner!=null?`${sn(t.name)} trocou de lugar com ${sn(S.teams[info.partner].name)}. Continua jogando.`:`Casa ${t.pos}. A equipe continua jogando.`);
 return {plan,info}}
async function runPlan(id,wi,plan){
 for(const st of plan){
  let ok=true;
  if(st.type==='say')ok=await say(id,st.text,st.ms);
  else if(st.type==='walk')ok=await walk(id,st.ti,st.from,st.to);
  else if(st.type==='swap')ok=await swapAnim(id,st.a,st.b,st.pa,st.pb);
  if(!ok)return false}
 return true}
function rollDie(id,n,cb){
 const d=$('#die');if(!d)return;let k=0;const ov=d.closest('.dieov');if(ov)ov.classList.remove('idle');
 const setFace=v=>{[...d.children].forEach((e,i)=>e.classList.toggle('on',PIPS[v].includes(i)))};
 const iv=setInterval(()=>{if(id!==anim||!$('#die')){clearInterval(iv);return}
  setFace(1+rnd(6));beep(300+k*40,.04,'square',.1);
  if(++k>10){clearInterval(iv);setFace(n);d.classList.add('roll');d.setAttribute('aria-label','Dado: '+n);beep(900,.15);vib(50);cb()}},70)}
function finishRoll(info){
 placePawns();const t=S.teams[S.cur];
 if(MS.zoom==='follow')camGlide(pawnXY(S.cur).x);
 const b=$('#bn');if(b)b.textContent=info.final;
 const dl=$('#dl');if(dl)dl.innerHTML='';
 $('#df').innerHTML='<button class="btn go" type="button" data-a="next">Continuar</button>';
 const tl=$('.hud.tl');if(tl)tl.outerHTML=hudTeams();
 if(info.ev==='bonus')[523,659,784].forEach((f,i)=>setTimeout(()=>beep(f,.15,'triangle'),i*90));else if(info.ev==='back')buzzer()}
ACT.roll=()=>{
 if(window._rolling)return;window._rolling=true;
 const wi=window._dice.w,id=anim;const rh=$('#rothint');if(rh)rh.remove();
 const dl=$('#dl');if(dl)dl.innerHTML='';
 $('#df').innerHTML='<button class="btn alt2" type="button" data-a="skipAnim">Pular animação</button>';
 const n=1+rnd(6);
 rollDie(id,n,async()=>{
  const {plan,info}=planMove(wi,n);S.roll=null;save();window._info=info;
  const done=await runPlan(id,wi,plan);window._rolling=false;
  if(done)finishRoll(info)})};
ACT.skipAnim=()=>{anim++;window._rolling=false;let info=window._info;
 if(!info){const n=1+rnd(6),r=planMove(window._dice.w,n);S.roll=null;save();window._info=info=r.info;const d=$('#die');if(d)[...d.children].forEach((e,i)=>e.classList.toggle('on',PIPS[n].includes(i)))}
 finishRoll(info)};

/* ---- início: roda depois que app.js e map.js carregaram ---- */
home();
