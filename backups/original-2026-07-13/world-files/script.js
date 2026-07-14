(function(){
'use strict';
const files=[
 {code:'WF—01',title:'子午线计划',subtitle:'规则与叙事系统',year:'2026',status:'ACTIVE'},
 {code:'WF—02',title:'逆潮备忘录',subtitle:'世界设定集',year:'2025',status:'DEMO'},
 {code:'WF—03',title:'无名站台',subtitle:'互动文本实验',year:'2025',status:'ACTIVE'},
 {code:'WF—04',title:'温室协议',subtitle:'玩法转化档案',year:'2024',status:'ARCHIVE'},
 {code:'WF—05',title:'夜航样本',subtitle:'角色关系草案',year:'2024',status:'DEMO'}
];
const sections=['项目概览','世界规则','人物关系','玩法转化','文本样本','迭代记录'];
const timers=[];let current=null,activeSection=0,isAnimating=false,sourceCard=null;
const byId=id=>document.getElementById(id);
const later=(fn,delay)=>{const timer=window.setTimeout(fn,delay);timers.push(timer);return timer};
function clearTimers(){while(timers.length)window.clearTimeout(timers.pop())}
function setHover(index){
 document.querySelectorAll('.folder-card').forEach((card,i)=>{
  card.classList.toggle('is-active',i===index);card.classList.toggle('is-before',index>=0&&i<index);card.classList.toggle('is-after',index>=0&&i>index);
  if(i===index)card.style.removeProperty('--neighbor-shift');
  else if(index>=0){const distance=Math.abs(i-index);const amount=Math.max(12,30-(distance-1)*7);card.style.setProperty('--neighbor-shift',(i<index?-amount:amount)+'px')}
  else card.style.removeProperty('--neighbor-shift');
 });
}
function renderNav(){const nav=byId('sectionNav');if(!nav||!current)return;nav.replaceChildren();sections.forEach((name,i)=>{const button=document.createElement('button');button.type='button';button.className=i===activeSection?'active':'';button.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span>'+name;button.addEventListener('click',()=>{activeSection=i;byId('sectionTitle').textContent=name;byId('fileSubtitle').textContent=current.subtitle+' · '+name;renderNav()});nav.appendChild(button)})}
function fillDetail(file){const values={headerCode:file.code,toolbarCode:file.code,fileTitle:file.title,fileSubtitle:file.subtitle+' · '+sections[0],sectionTitle:sections[0]};Object.entries(values).forEach(([id,value])=>{const el=byId(id);if(el)el.textContent=value});const stamp=byId('stamp');if(stamp)stamp.innerHTML=file.status+'<small>REVIEWED</small>';activeSection=0;renderNav()}
function showDetail(file){const detail=byId('detail'),library=byId('library');fillDetail(file);detail.classList.add('is-visible');detail.setAttribute('aria-hidden','false');library.classList.add('is-hidden');library.setAttribute('aria-hidden','true')}
function cleanupOpening(){clearTimers();const overlay=byId('opening');overlay.replaceChildren();overlay.classList.remove('is-active');overlay.hidden=true;overlay.setAttribute('aria-hidden','true');if(sourceCard)sourceCard.classList.remove('is-opening-source');sourceCard=null;isAnimating=false}
function morphSheet(clone,file){
 const sheet=clone.querySelector('.letter-sheet'),target=document.querySelector('.main-letter');if(!sheet||!target){showDetail(file);cleanupOpening();return}
 const from=sheet.getBoundingClientRect(),to=target.getBoundingClientRect();const morph=document.createElement('div');morph.className='morph-paper';morph.style.left=from.left+'px';morph.style.top=from.top+'px';morph.style.width=from.width+'px';morph.style.height=from.height+'px';morph.style.setProperty('--paper-x',(to.left-from.left)+'px');morph.style.setProperty('--paper-y',(to.top-from.top)+'px');morph.style.setProperty('--paper-sx',to.width/from.width);morph.style.setProperty('--paper-sy',to.height/from.height);byId('opening').appendChild(morph);sheet.style.visibility='hidden';requestAnimationFrame(()=>morph.classList.add('to-detail'));later(()=>showDetail(file),170);later(cleanupOpening,360)
}
function openFile(file,card){
 if(isAnimating)return;isAnimating=true;current=file;sourceCard=card;setHover(Number(card.dataset.fileIndex));
 const rect=card.getBoundingClientRect(),envelope=card.querySelector('.archive-envelope'),overlay=byId('opening');if(!envelope||!overlay){showDetail(file);cleanupOpening();return}
 const clone=envelope.cloneNode(true);const wrapper=document.createElement('div');wrapper.className='flip-clone';wrapper.style.left=rect.left+'px';wrapper.style.top=rect.top+'px';wrapper.style.width=rect.width+'px';wrapper.style.height=rect.height+'px';wrapper.appendChild(clone);overlay.appendChild(wrapper);overlay.hidden=false;overlay.setAttribute('aria-hidden','false');overlay.classList.add('is-active');card.classList.add('is-opening-source');
 const targetHeight=Math.min(window.innerHeight*.54,440),scale=targetHeight/rect.height;const x=window.innerWidth/2-(rect.left+rect.width/2),y=window.innerHeight/2-(rect.top+rect.height/2)+24;wrapper.style.setProperty('--flip-x',x+'px');wrapper.style.setProperty('--flip-y',y+'px');wrapper.style.setProperty('--flip-scale',scale);
 requestAnimationFrame(()=>wrapper.classList.add('is-centered'));
 later(()=>wrapper.classList.add('is-unsealing'),250);
 later(()=>wrapper.classList.add('is-open'),550);
 later(()=>wrapper.classList.add('is-extracting'),780);
 later(()=>morphSheet(wrapper,file),980);
 later(()=>{if(isAnimating){showDetail(file);cleanupOpening()}},1500)
}
function closeFile(){cleanupOpening();current=null;activeSection=0;setHover(-1);const detail=byId('detail'),library=byId('library');detail.classList.remove('is-visible');detail.setAttribute('aria-hidden','true');library.classList.remove('is-hidden');library.setAttribute('aria-hidden','false');byId('headerCode').textContent='05 FILES'}
function init(){document.documentElement.classList.add('js');cleanupOpening();document.querySelectorAll('.folder-card').forEach((card,index)=>{card.dataset.fileIndex=String(index);card.addEventListener('pointerenter',()=>{if(!isAnimating)setHover(index)});card.addEventListener('pointerleave',event=>{if(!isAnimating&&!event.currentTarget.parentElement.matches(':hover'))setHover(-1)});card.addEventListener('focus',()=>{if(!isAnimating)setHover(index)});card.addEventListener('blur',()=>{if(!isAnimating)setHover(-1)});card.addEventListener('click',event=>{event.preventDefault();openFile(files[index],card)})});const row=byId('folderRow');if(row)row.addEventListener('pointerleave',()=>{if(!isAnimating)setHover(-1)});const back=byId('back');if(back)back.addEventListener('click',closeFile);document.addEventListener('keydown',event=>{if(event.key==='Escape'&&(current||isAnimating))closeFile()});window.addEventListener('pageshow',()=>{if(!current)cleanupOpening()})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
}());
