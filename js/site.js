(function(){
  "use strict";
  function $(s,r){ return (r||document).querySelector(s); }
  function $all(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }
  var reduce=false; try{ reduce=matchMedia('(prefers-reduced-motion:reduce)').matches; }catch(e){}

  /* ---------- 路由 ---------- */
  var views=$all('.view'); var navLinks=$all('#nav a');
  var setRainViewState=function(){};
  function setCur(v){ navLinks.forEach(function(a){ a.classList.toggle('cur',a.getAttribute('data-view')===v); }); }
  function showView(v){
    var id='view-'+v; var target=document.getElementById(id)||document.getElementById('view-home');
    var isHome=target.id==='view-home';
    document.body.classList.toggle('not-home',!isHome);
    setRainViewState(isHome);
    views.forEach(function(x){ x.classList.toggle('active',x===target); });
    ['home','works','archive','writing','analysis','contact'].forEach(function(n){ document.body.classList.remove('v-'+n); });
    var activeView=isHome?'home':target.id.replace('view-','');
    document.body.classList.add('v-'+activeView);
    setCur(activeView); window.scrollTo(0,0);
    try{
      if(location.hash!=='#'+activeView){
        if(location.protocol==='file:') location.hash=activeView;
        else history.replaceState(null,'','#'+activeView);
      }
    }catch(e){}
    var nav=$('#nav'); if(nav) nav.classList.remove('open');
  }
  document.addEventListener('click',function(e){
    var pl=e.target.closest('[data-play]');
    if(pl){ try{ window.location.href='play.html?game='+pl.getAttribute('data-play'); }catch(e2){} return; }
    var v=e.target.closest('[data-view]');
    if(v){ e.preventDefault(); showView(v.getAttribute('data-view')); }
  });
  window.addEventListener('hashchange',function(){ showView((location.hash||'#home').slice(1)); });
  var mb=$('#menuBtn'); if(mb) mb.addEventListener('click',function(){ var n=$('#nav'); if(n) n.classList.toggle('open'); });
  var cue=$('#scrollCue'); if(cue) cue.addEventListener('click',function(){ var s=$('#sw2'); if(s) s.scrollIntoView({behavior:'smooth'}); });

  /* ---------- 首页标题粉色字影流动 ---------- */
  (function(){
    var title=$('.title'); if(!title||reduce)return;
    var currentX=50,currentY=50,targetX=50,targetY=50;
    var currentOpacity=0,targetOpacity=0;
    function animate(){
      currentX+=(targetX-currentX)*.11;
      currentY+=(targetY-currentY)*.11;
      currentOpacity+=(targetOpacity-currentOpacity)*(targetOpacity? .12:.055);
      title.style.setProperty('--flow-x',currentX.toFixed(2)+'%');
      title.style.setProperty('--flow-y',currentY.toFixed(2)+'%');
      title.style.setProperty('--flow-opacity',currentOpacity.toFixed(3));
      requestAnimationFrame(animate);
    }
    title.addEventListener('pointerenter',function(e){
      var r=title.getBoundingClientRect();if(!r.width||!r.height)return;
      currentX=targetX=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100));
      currentY=targetY=Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100));
      targetOpacity=1;
    });
    title.addEventListener('pointermove',function(e){
      var r=title.getBoundingClientRect();if(!r.width||!r.height)return;
      targetX=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100));
      targetY=Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100));
      targetOpacity=1;
    });
    title.addEventListener('pointerleave',function(){targetOpacity=0;});
    requestAnimationFrame(animate);
  })();

  /* ---------- 文字雨 + 拉灯 ---------- */
  (function(){
    var canvas=$('#rainCanvas'), lamp=$('#pullLamp'); if(!canvas||!lamp) return;
    var ctx=canvas.getContext('2d'); if(!ctx) return;
    var dpr=Math.min(window.devicePixelRatio||1,2), W=0,H=0, rainOn=false,homeActive=true,rainFrame=0,drops=[], splashes=[], mouse={x:0,y:0,active:false};
    var sentences=['其不变者而观之','物与我皆无尽也','唯江上之清风','与山间之明月','水光接天','纵一苇之所如','归路在忘','桃源深处','起居注','满朝皆见','记下来','文本锚点','世界线变动','非线性拦截','因果尚不可窥探'];
    var palettes=[{top:[205,228,231],bottom:[30,78,116]},{top:[210,232,216],bottom:[60,120,103]},{top:[218,236,241],bottom:[62,132,168]},{top:[206,216,232],bottom:[29,54,92]},{top:[255,226,230],bottom:[203,82,94]}];
    function rand(a,b){ return Math.random()*(b-a)+a; }
    function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
    function resize(){ W=window.innerWidth; H=window.innerHeight; canvas.width=W*dpr; canvas.height=H*dpr; canvas.style.width=W+'px'; canvas.style.height=H+'px'; ctx.setTransform(dpr,0,0,dpr,0,0); resetRain(); }
    function resetRain(){ drops=[]; splashes=[]; var count=Math.max(18,Math.min(34,Math.floor(W/46))); for(var i=0;i<count;i++){ var d=new Drop(); d.y=rand(-H,H*.25); drops.push(d); } }
    function Drop(){ this.reset(false); }
    Drop.prototype.reset=function(ft){ var pal=pick(palettes); this.text=pick(sentences); this.x=rand(34,W-34); this.y=ft?rand(-260,-70):rand(-H,0); this.speed=rand(.62,1.55); this.size=rand(13,18); this.spacing=this.size+rand(6,10); this.wind=rand(-.055,.055); this.phase=rand(0,Math.PI*2); this.sway=rand(5,13); this.alpha=rand(150,225); this.top=pal.top; this.bottom=pal.bottom; };
    Drop.prototype.update=function(){ this.y+=this.speed; this.x+=this.wind+Math.sin(performance.now()*.0012+this.phase)*.04; if(mouse.active){ var cy=this.y+this.text.length*this.spacing*.5, dx=this.x-mouse.x, dy=cy-mouse.y, dist=Math.sqrt(dx*dx+dy*dy)||1; if(dist<130){ this.x+=dx/dist*(1-dist/130)*.9; } } if(this.x<20)this.x=W-20; if(this.x>W-20)this.x=20; };
    Drop.prototype.draw=function(){ ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font=this.size+'px Songti SC, STSong, serif'; var len=this.text.length; for(var i=0;i<len;i++){ var y=this.y+i*this.spacing; if(y<-40||y>H+40)continue; var amt=len<=1?1:i/(len-1); var r=this.top[0]+(this.bottom[0]-this.top[0])*amt, g=this.top[1]+(this.bottom[1]-this.top[1])*amt, b=this.top[2]+(this.bottom[2]-this.top[2])*amt, a=(this.alpha*(.38+amt*.62))/255; ctx.fillStyle='rgba('+r.toFixed(0)+','+g.toFixed(0)+','+b.toFixed(0)+','+a.toFixed(3)+')'; var x=this.x+Math.sin(performance.now()*.0017+this.phase+i*.45)*this.sway*.15; ctx.fillText(this.text[i],x,y); } };
    Drop.prototype.hitBottom=function(){ return this.y+this.text.length*this.spacing>=window.innerHeight-12; };
    function Splash(x,y,c){ this.x=x; this.y=y; this.color=c; this.alpha=145; this.r=2; this.maxR=rand(18,34); this.bits=[]; var n=Math.floor(rand(3,6)); for(var i=0;i<n;i++) this.bits.push({x:0,y:0,vx:rand(-1.05,1.05),vy:rand(-1.55,-.42),s:rand(1.2,2.6)}); }
    Splash.prototype.update=function(){ this.r+=.52; this.alpha-=4.4; this.bits.forEach(function(b){ b.x+=b.vx; b.y+=b.vy; b.vy+=.1; }); };
    Splash.prototype.draw=function(){ var c=this.color; ctx.save(); ctx.translate(this.x,this.y); ctx.beginPath(); ctx.ellipse(0,0,this.r*2.2,this.r*.42,0,0,Math.PI*2); ctx.strokeStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+(this.alpha*.32/255).toFixed(3)+')'; ctx.lineWidth=1; ctx.stroke(); ctx.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+','+(this.alpha*.68/255).toFixed(3)+')'; this.bits.forEach(function(b){ ctx.beginPath(); ctx.ellipse(b.x,b.y,b.s,b.s*.72,0,0,Math.PI*2); ctx.fill(); }); ctx.restore(); };
    Splash.prototype.dead=function(){ return this.alpha<=0||this.r>this.maxR; };
    function clearRain(){ctx.clearRect(0,0,W,H)}
    function requestRainFrame(){if(!rainFrame&&homeActive&&rainOn&&!reduce)rainFrame=requestAnimationFrame(frame)}
    function frame(){
      rainFrame=0;
      if(!homeActive||!rainOn||reduce){clearRain();return}
      clearRain();
      drops.forEach(function(d){ d.update(); d.draw(); if(d.hitBottom()){ splashes.push(new Splash(d.x,window.innerHeight-14,d.bottom)); d.reset(true); } });
      for(var i=splashes.length-1;i>=0;i--){ splashes[i].update(); splashes[i].draw(); if(splashes[i].dead())splashes.splice(i,1); }
      requestRainFrame();
    }
    setRainViewState=function(isHome){
      homeActive=isHome;
      if(!homeActive){if(rainFrame){cancelAnimationFrame(rainFrame);rainFrame=0}clearRain();return}
      requestRainFrame();
    };
    lamp.addEventListener('click',function(){
      rainOn=!rainOn;
      document.body.classList.toggle('rain-on',rainOn);
      lamp.setAttribute('aria-pressed',rainOn?'true':'false');
      if(rainOn){resetRain();requestRainFrame()}
      else{if(rainFrame){cancelAnimationFrame(rainFrame);rainFrame=0}clearRain()}
    });
    window.addEventListener('mousemove',function(e){ mouse.x=e.clientX; mouse.y=e.clientY; mouse.active=true; });
    window.addEventListener('mouseleave',function(){ mouse.active=false; });
    window.addEventListener('resize',resize);
    resize();
  })();

  /* ---------- 第二屏卡带 ---------- */
  (function(){
    var fan=$('#sw2Fan'), stage=$('#sw2Stage'), slot=$('#sw2Slot'); if(!fan||!stage||!slot) return;
    var cards=$all('.sw2-card',fan); var active=0;
    function layout(){ cards.forEach(function(card,i){ card.style.transition=''; card.style.opacity=''; var off=i-active, base='translate(-50%,-50%) '; if(off===0){ card.style.transform=base+'translateY(-14px) rotate(0deg) scale(1.05)'; card.style.zIndex=10; card.classList.add('is-active'); } else { card.style.transform=base+'translateX('+(off*150)+'px) translateY(38px) rotate('+(off*11)+'deg) scale(.9)'; card.style.zIndex=5-Math.abs(off); card.classList.remove('is-active'); card.style.opacity=Math.abs(off)>1?'0':'1'; } }); }
    function setA(i){ active=Math.max(0,Math.min(cards.length-1,i)); layout(); }
    var p=$('#sw2Prev'), n=$('#sw2Next'); if(p)p.addEventListener('click',function(){ setA(active-1); }); if(n)n.addEventListener('click',function(){ setA(active+1); });
    function go(id){ try{ window.location.href='play.html?game='+id; }catch(e){} }
    function overSlot(x,y){ var r=slot.getBoundingClientRect(); return x>=r.left-34&&x<=r.right+34&&y>=r.top-26&&y<=r.bottom+50; }
    function insert(i){ var card=cards[i]; var sr=slot.getBoundingClientRect(), st=stage.getBoundingClientRect(); var tx=(sr.left+sr.width/2)-(st.left+st.width/2), ty=(sr.top+sr.height/2)-(st.top+st.height/2); card.style.transition='transform .42s cubic-bezier(.5,0,.5,1), opacity .42s'; card.style.transform='translate(-50%,-50%) translate('+tx+'px,'+ty+'px) scale(.4) rotate(3deg)'; card.style.opacity='0'; slot.classList.add('over'); setTimeout(function(){ go(card.getAttribute('data-game')); },420); }
    var sx=0,sy=0,axis=null,onA=false,dn=false;
    function start(x,y,t){ dn=true; sx=x; sy=y; axis=null; var c=t&&t.closest?t.closest('.sw2-card'):null; onA=!!c&&cards.indexOf(c)===active; if(onA) cards[active].style.transition='none'; }
    function move(x,y){ if(!dn)return; var dx=x-sx, dy=y-sy; if(!axis&&Math.abs(dx)+Math.abs(dy)>8) axis=Math.abs(dx)>Math.abs(dy)?'x':'y'; if(axis==='x'){ fan.style.transform='translateX('+(dx*0.22)+'px)'; } else if(axis==='y'&&onA){ var ddy=dy<0?0:dy; cards[active].style.transform='translate(-50%,-50%) translate('+dx+'px,'+ddy+'px) scale(1.02)'; slot.classList.toggle('over',overSlot(x,y)); } }
    function up(x,y){ if(!dn)return; dn=false; var dx=x-sx, dy=y-sy, dist=Math.abs(dx)+Math.abs(dy); fan.style.transition='transform .35s cubic-bezier(.2,.7,.2,1)'; fan.style.transform=''; if(axis==='x'&&Math.abs(dx)>44){ setA(active+(dx<0?1:-1)); axis=null; onA=false; return; } if(axis==='y'&&onA&&(overSlot(x,y)||dy>stage.getBoundingClientRect().height*0.40)){ insert(active); return; } if(dist<7&&onA){ insert(active); return; } if(dist<7){ var el=document.elementFromPoint(x,y); var c=el&&el.closest?el.closest('.sw2-card'):null; if(c){ var i=cards.indexOf(c); if(i>=0&&i!==active){ setA(i); axis=null; onA=false; return; } if(i===active){ insert(i); return; } } } slot.classList.remove('over'); layout(); axis=null; onA=false; }
    stage.addEventListener('mousedown',function(e){ start(e.clientX,e.clientY,e.target); });
    window.addEventListener('mousemove',function(e){ move(e.clientX,e.clientY); });
    window.addEventListener('mouseup',function(e){ up(e.clientX,e.clientY); });
    stage.addEventListener('touchstart',function(e){ var t=e.touches[0]; start(t.clientX,t.clientY,e.target); },{passive:true});
    stage.addEventListener('touchmove',function(e){ var t=e.touches[0]; move(t.clientX,t.clientY); },{passive:true});
    stage.addEventListener('touchend',function(e){ var t=e.changedTouches[0]||{}; up(t.clientX||sx,t.clientY||sy); });
    function reveal(){ fan.classList.add('ready'); layout(); }
    if('IntersectionObserver' in window){ var io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ reveal(); io.disconnect(); } }); },{threshold:.2}); io.observe(fan); } else reveal();
    layout();
  })();

  /* ---------- Codex / Flavor 通用 tab ---------- */
  function bindTabs(navId,btnSel,paneSel,attr){ var nav=document.getElementById(navId); if(!nav)return; nav.addEventListener('click',function(e){ var b=e.target.closest(btnSel); if(!b)return; $all(btnSel,nav).forEach(function(x){ x.classList.remove('on'); }); b.classList.add('on'); var id=b.getAttribute(attr); $all(paneSel).forEach(function(pn){ pn.classList.toggle('on',pn.id===id); }); }); }
  bindTabs('codexNav','button','.codex-pane','data-cx');
  bindTabs('ftabs','.ftab','.fpane','data-fl');

  /* ---------- 朱批 ---------- */
  var zp={ s1k0:{k:'满朝',n:'把责任从个体推向结构。每个人都在场，因此没有人单独负责。'}, s1k1:{k:'看见了',n:'第一次"看见"是感知事实。'}, s1k2:{k:'没有看见',n:'第二次"看见"是承担责任。看见事实，不等于承认责任。'}, s2k0:{k:'记下来',n:'职业义务——史官该做、被要求做的事。'}, s2k1:{k:'笔却没有动',n:'身体的抗命比语言更早出现。她答应了，手却拒绝。'} };
  function bindZhupi(noteId,group){ var note=document.getElementById(noteId); if(!note)return; $all('.kw').forEach(function(kw){ var key=kw.getAttribute('data-zp'); if(key.indexOf(group)!==0)return; kw.addEventListener('click',function(){ var same=kw.classList.contains('on'); $all('.kw').forEach(function(x){ if((x.getAttribute('data-zp')||'').indexOf(group)===0) x.classList.remove('on'); }); if(same){ note.classList.remove('show'); return; } kw.classList.add('on'); var d=zp[key]; if(!d)return; note.innerHTML='<span class="k">'+d.k+'</span>'+d.n; note.classList.add('show'); }); }); }
  bindZhupi('zpNote1','s1'); bindZhupi('zpNote2','s2');

  /* ---------- 分支对话 ---------- */
  var dlg=[ {said:'真相从来不是给人用的。它只是留在那里，等人承认自己曾经看见。',res:'<span class="g">沈砚信任 +1</span> · 获得：<span class="i">起居注被涂改过</span> · 后续：<span class="n">开放"书库"线索</span>'}, {said:'负责？满朝都看见了，于是满朝都没有看见。',res:'<span class="g">沈砚防备 +1</span> · 获得：<span class="i">外朝集体沉默</span> · 后续：<span class="n">进入政治责任线</span>'}, {said:'那就把无用之物记下来。无用的东西，往往活得最长。',res:'<span class="g">沈砚兴趣 +1</span> · 获得：<span class="i">她藏有私人笔记</span> · 后续：<span class="n">开放"私录"线索</span>'} ];
  function renderDlg(i){ var d=dlg[i], el=$('#dlgReply'); if(!el)return; el.innerHTML='<p class="who">沈砚</p><p class="said">"'+d.said+'"</p><p class="res">'+d.res+'</p>'; }
  var sc=$('.scroll-card'); if(sc){ sc.addEventListener('click',function(e){ var o=e.target.closest('.opt'); if(!o)return; $all('.opt',sc).forEach(function(x){ x.classList.remove('on'); }); o.classList.add('on'); renderDlg(+o.getAttribute('data-opt')); }); renderDlg(0); }

  /* ---------- 词条组装 ---------- */
  var asm={ '角色':['退位的史官','守陵的宫女','被贬的谏臣','无名的更夫'], '欲望':['想被记住','想抹去一段记录','想替死者说话','想全身而退'], '秘密':['他改过那一页','她见过最后一面','他认得那道水渍','她从未真正离开'], '冲突':['真相会牵连恩人','说出口就是死罪','证据指向自己','无人愿意作证'] };
  var asmPick={};
  function buildAsm(){ var rows=$('#asmRows'); if(!rows)return; rows.innerHTML=''; Object.keys(asm).forEach(function(cat){ var row=document.createElement('div'); row.className='asm-row'; var chips=asm[cat].map(function(v){ return '<button class="chip" data-cat="'+cat+'" data-v="'+v+'">'+v+'</button>'; }).join(''); row.innerHTML='<span class="cat">'+cat+'</span><div class="chips">'+chips+'</div>'; rows.appendChild(row); }); rows.addEventListener('click',function(e){ var c=e.target.closest('.chip'); if(!c)return; var cat=c.getAttribute('data-cat'); $all('.chip[data-cat="'+cat+'"]',rows).forEach(function(x){ x.classList.remove('on'); }); c.classList.add('on'); asmPick[cat]=c.getAttribute('data-v'); }); }
  function genAsm(){ var out=$('#asmOut'), tx=$('#asmText'); if(!out||!tx)return; Object.keys(asm).forEach(function(cat){ if(!asmPick[cat]) asmPick[cat]=asm[cat][0]; }); tx.textContent='一个'+asmPick['角色']+'，'+asmPick['欲望']+'；他/她'+asmPick['秘密']+'，但'+asmPick['冲突']+'。'; out.classList.add('show'); }
  function randAsm(){ var rows=$('#asmRows'); if(!rows)return; Object.keys(asm).forEach(function(cat){ var i=Math.floor(Math.random()*asm[cat].length); asmPick[cat]=asm[cat][i]; $all('.chip[data-cat="'+cat+'"]',rows).forEach(function(x,xi){ x.classList.toggle('on',xi===i); }); }); genAsm(); }
  buildAsm(); var ag=$('#asmGen'); if(ag)ag.addEventListener('click',genAsm); var ar=$('#asmRand'); if(ar)ar.addEventListener('click',randAsm);

  /* ---------- 拆解 ---------- */
  var anaData=[
    {cat:'narr',tag:'长线叙事',game:'《世界之外》',q:'长线商业手游如何在高频的副本更新中，保持角色人设的稳定与情感张力？',concl:'采用“无限流（快穿）”框架，通过“极端生存情境”提纯角色特质，用高压环境下的“吊桥效应”替代日常铺垫。',struct:'变量（不断重置的世界观与男主身份）+ 恒量（男主底层的保护欲与行为内核）”的叙事模型。',pe:'玩家跳过了传统恋爱游戏缓慢的“好感度积累”阶段，直接在悬疑、高危的叙事节奏中获取高浓度的情感反馈，降低了长线游玩的疲劳感。',tech:'把数值检定的成功/失败包装成角色台词。',learn:'将角色置于极端的道德或生存困境中，是低成本、高效率验证角色魅力的手段。'},
    {cat:'quest',tag:'叙事驱动',game:'《创世小玩家2》',q:'沙盒游戏如何通过叙事设计解决早期目标缺失与跑腿任务的枯燥感？',concl:'将建造行为置于“契约关系”与“情感羁绊”的叙事框架下，利用 NPC 的需求作为玩家的核心驱动力。',struct:'解构了传统的“勇者拯救世界”宏大叙事，将其下放为微观的村民需求。',pe:'玩家的动机从抽象的“拯救世界”转化为具象的“改善小镇生态”，降低了沙盒游戏早期的认知负荷与迷茫感。',tech:'通过高频的情感符号替代传统的数值或装备奖励。',learn:'叙事包装可以作为复杂系统的“隐形教程”。'},
    {cat:'sys',tag:'信息揭示',game:'《逆转裁判》',q:'推理游戏如何控制玩家知道什么、不知道什么？',concl:'证据不是答案，而是让玩家重新解释旧信息的钥匙。',struct:'信息分层释放，关键证据在重读时才显意义。',pe:'玩家的"啊原来如此"来自自己拼对，而非被告知。',tech:'用矛盾点驱动节奏，让玩家主动指认。',learn:'反转最好来自旧信息的新解释，而非凭空新信息。'},
    {cat:'copy',tag:'文案系统',game:'Flavor / UI 文本',q:'道具与系统提示能不能也讲故事？',concl:'一行物品描述可同时交代世界、情绪和因果。',struct:'把世界观信息拆进高频小文本里，积少成多。',pe:'玩家在不经意处持续接收氛围，沉浸更稳。',tech:'每条 flavor text 只做一件事：交代、暗示或留白。',learn:'功能性文本是被低估的叙事面，密度比篇幅重要。'}
  ];
  function renderAna(f){ var grid=$('#anaGrid'); if(!grid)return; grid.innerHTML=''; anaData.filter(function(a){ return f==='all'||a.cat===f; }).forEach(function(a){ var d=document.createElement('div'); d.className='ana'; d.innerHTML='<span class="tag">'+a.tag+'</span><h4>'+a.game+'</h4><p class="q">核心问题：'+a.q+'</p><div class="drawer"><div class="di">'+'<div class="db"><b>关键结论</b><p>'+a.concl+'</p></div>'+'<div class="db"><b>Structure 结构</b><p>'+a.struct+'</p></div>'+'<div class="db"><b>Player Experience 玩家体验</b><p>'+a.pe+'</p></div>'+'<div class="db"><b>Technique 技术</b><p>'+a.tech+'</p></div>'+'<div class="db"><b>Transferable 可迁移</b><p>'+a.learn+'</p></div>'+'</div></div><p class="more">点击展开抽屉 ↓</p>'; d.addEventListener('click',function(){ d.classList.toggle('open'); var m=$('.more',d); if(m)m.textContent=d.classList.contains('open')?'收起 ↑':'点击展开抽屉 ↓'; }); grid.appendChild(d); }); }
  var afl=$('#anaFilters'); if(afl)afl.addEventListener('click',function(e){ var b=e.target.closest('.filt'); if(!b)return; $all('.filt',afl).forEach(function(x){ x.classList.remove('on'); }); b.classList.add('on'); renderAna(b.getAttribute('data-f')); }); renderAna('all');

  /* ---------- 初始 ---------- */
  var first=(location.hash||'#home').slice(1); showView(first||'home');
})();
