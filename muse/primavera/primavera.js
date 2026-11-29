const root=document.documentElement, stage=document.querySelector('#stage'), opening=stage.closest('.opening');
const media=matchMedia('(prefers-reduced-motion: reduce)');
const canvas=document.querySelector('#dust'), ctx=canvas.getContext('2d');
const enter=document.querySelector('.enter');
const chapters=[...document.querySelectorAll('.chapter')];
const links=[...document.querySelectorAll('.rail a')];
let mx=0,my=0,x=0,y=0,z=0,w=0,h=0,frame=0,visible=true;
function setup(){root.classList.toggle('motion',!media.matches);if(media.matches) {mx=my=x=y=z=0;stage.style.cssText='';}queue();}
function size(){
  w=stage.clientWidth;h=stage.clientHeight;const d=Math.min(1.35,devicePixelRatio||1);
  canvas.width=w*d;canvas.height=h*d;ctx?.setTransform(d,0,0,d,0,0);queue();
}
function queue(){if(!frame)frame=requestAnimationFrame(draw);}
function draw(t){
  frame=0;
  if(!visible||document.hidden)return;
  ctx?.clearRect(0,0,w,h);
  if(media.matches)return;
  const progress=Math.max(0,Math.min(1,-opening.getBoundingClientRect().top/Math.max(1,opening.clientHeight-h)));
  z+=(progress-z)*.12;x+=(mx-x)*.09;y+=(my-y)*.09;
  stage.style.setProperty('--left',x+'px');stage.style.setProperty('--up',y+'px');stage.style.setProperty('--p',z);
  if(ctx&&w&&h){
    const k=Math.exp(-((z-.69)**2)/.031);
    const scale=Math.min(w,h);
    ctx.fillStyle='#ffe3a2';
    for(let i=0;i<85;i++){
      const theta=i*2.39996 + t*.00011;
      const d=(i%31)/31, radius=scale*(.16 + .19*d + .13*z);
      const px=w*.5+Math.cos(theta)*radius+x*.3,py=h*.46+Math.sin(theta)*radius*.79+y*.3;
      ctx.globalAlpha=(.07+.19*(i%5)/5)+k*.42;
      ctx.fillRect(px,py,1+(i%8===0)*1.5,1+(i%8===0)*1.5);
    }
    ctx.globalAlpha=1;
  }
  queue();
}
stage.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||media.matches)return;
  const b=stage.getBoundingClientRect();mx=(2*(e.clientX-b.left)/b.width-1)*30;my=(2*(e.clientY-b.top)/b.height-1)*20;
});
stage.addEventListener('pointerleave',()=>{mx=my=0;});
enter.addEventListener('click',e=>{
  if(media.matches)return;
  e.preventDefault();
  chapters[0].scrollIntoView({behavior:'smooth'});
  history.replaceState(null,'','#field');
  chapters[0].setAttribute('tabindex','-1');chapters[0].focus({preventScroll:true});
});
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;queue();}).observe(stage);
const sectionObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting)links.forEach(l=>{if(l.hash==='#'+e.target.id)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current');});},{rootMargin:'-20% 0px -45% 0px'});
chapters.forEach(c=>sectionObserver.observe(c));
new ResizeObserver(size).observe(stage);
document.addEventListener('visibilitychange',queue);
media.addEventListener('change',setup);setup();size();
