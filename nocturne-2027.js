(() => {
  const less = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = !less.matches && 'IntersectionObserver' in window;
  const cards = [...document.querySelectorAll('.event')];
  const buttons = [...document.querySelectorAll('.months button')];
  const search = document.querySelector('#city-search');
  const empty = document.querySelector('#empty');
  const nav = document.querySelector('#nav');
  const toggle = document.querySelector('.menu-toggle');
  const header = document.querySelector('#header');
  const progress = document.querySelector('.progress');
  const navlinks = [...nav.querySelectorAll('a')];
  let selected = 'all';
  const normal = s => s.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
  let observer;
  if (motion) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if(entry.isIntersecting) {
          entry.target.classList.add('shown');
          observer.unobserve(entry.target);
        }
      });
    }, {rootMargin:'0px 0px -15px 0px',threshold:.05});
    document.querySelectorAll('.reveal,.reveal-photo,.event').forEach((el,i) => {
      el.style.setProperty('--delay', ((i%3)*70)+'ms');
      observer.observe(el);
    });
    document.documentElement.classList.add('motion');
  }
  function filter(){
    let count = 0;
    for(const card of cards) {
      const match = (selected==='all'||card.dataset.month===selected)&&normal(card.dataset.city).includes(normal(search.value));
      card.hidden=!match;
      if (match) {
        count++;
        card.classList.add('shown');
        observer?.unobserve(card);
      }
    }
    empty.hidden=count!==0;
  }
  buttons.forEach(button => button.addEventListener('click',()=>{
    selected=button.dataset.month;
    buttons.forEach(b=>{b.classList.toggle('selected',b===button);b.setAttribute('aria-pressed',String(b===button));});
    filter();
  }));
  search.addEventListener('input',filter);
  const localToday = new Date();
  localToday.setHours(0,0,0,0);
  const next = cards.find(card => new Date(card.dataset.date+'T00:00:00') >= localToday);
  const show=document.querySelector('#next-show');
  if(next) {
    show.href=next.querySelector('a').href;
    show.querySelector('.next-city').textContent=next.dataset.city;
    show.querySelector('.next-venue').textContent=next.dataset.venue;
    show.querySelector('.next-day').textContent=new Date(next.dataset.date+'T00:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
  } else {
    show.href='#tour'; show.removeAttribute('target');
    show.querySelector('.next-label').textContent='Концертный тур';
    show.querySelector('.next-city').textContent='Афиша';
    show.querySelector('.next-venue').textContent='Смотреть даты';
    show.querySelector('.next-day').textContent='Все концерты';
  }
  function menu(open){
    nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  }
  toggle.addEventListener('click',()=>menu(toggle.getAttribute('aria-expanded')!=='true'));
  navlinks.forEach(a=>a.addEventListener('click',()=>menu(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
  document.addEventListener('focusin',e=>{const el=e.target.closest('.reveal,.reveal-photo,.event');if(el){el.classList.add('shown');observer?.unobserve(el)}});
  let pending=false;
  function paint(){
    pending=false;
    const max=document.documentElement.scrollHeight-innerHeight;
    progress.style.transform='scaleX('+ Math.min(1,Math.max(0,max>0?scrollY/max:0)) +')';
    const current=[...document.querySelectorAll('main>section')].filter(s=>s.getBoundingClientRect().top<=header.offsetHeight+120).at(-1);
    navlinks.forEach(a=>{const active=a.hash==='#'+current?.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  }
  function queue(){if(!pending){pending=true;requestAnimationFrame(paint)}}
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});paint();
  // The particle layer is beneath the content and the original photo.
  // Localised warm glints, independent phases, no full-screen flashes.
  if (!motion) return;
  const fields=[...document.querySelectorAll('canvas[data-sparks]')].map(canvas=>{
    const ctx=canvas.getContext('2d');if(!ctx)return null;
    const field={canvas,ctx,w:0,h:0,active:false,particles:[],flashes:[]};
    const hero=canvas.dataset.sparks==='hero';
    for(let i=0;i<(hero?92:46);i++){
      const side=Math.random();
      field.particles.push({x:hero?Math.random():side<.5?Math.random()*.15:.84+Math.random()*.15,y:Math.random(),r:.45+Math.random()*1.8,phase:Math.random()*Math.PI*2,speed:.28+Math.random()*.7,drift:7+Math.random()*20});
    }
    for(let i=0;i<(hero?15:7);i++){
      field.flashes.push({x:hero?(.03+Math.random()*.91):(i%2?.94:.05),y:.07+Math.random()*.85,r:15+Math.random()*24,phase:Math.random()*Math.PI*2,speed:.7+Math.random()*.55});
    }
    function size(){const dpr=Math.min(devicePixelRatio||1,2);field.w=canvas.clientWidth;field.h=canvas.clientHeight;canvas.width=Math.max(1,Math.round(field.w*dpr));canvas.height=Math.max(1,Math.round(field.h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0)}
    size();new ResizeObserver(size).observe(canvas);
    return field;
  }).filter(Boolean);
  const io=new IntersectionObserver(entries=>{entries.forEach(e=>{const field=fields.find(f=>f.canvas===e.target);if(field)field.active=e.isIntersecting});schedule()});
  fields.forEach(f=>io.observe(f.canvas));
  let frame=0;
  function schedule(){if(!frame&&!document.hidden&&!less.matches&&fields.some(f=>f.active))frame=requestAnimationFrame(draw)}
  function draw(ms){
    frame=0;const t=ms/1000;
    for(const {ctx,w,h,active,particles,flashes} of fields){
      if(!active||!w||!h)continue;
      ctx.clearRect(0,0,w,h);
      for(const p of particles){
        const x=p.x*w+Math.sin(t*.25+p.phase)*p.drift;
        const y=p.y*h+Math.sin(t*.35+p.phase)*p.drift*.65;
        const a=.12+.48*Math.pow((1+Math.sin(t*p.speed+p.phase))/2,2);
        ctx.beginPath();ctx.fillStyle='rgba(255,217,145,'+a+')';ctx.arc(x,y,p.r,0,Math.PI*2);ctx.fill();
        if(p.r>1.75){ctx.beginPath();ctx.fillStyle='rgba(255,213,125,'+(a*.12)+')';ctx.arc(x,y,p.r*3,0,Math.PI*2);ctx.fill()}
      }
      for(const p of flashes){
        const pulse=Math.pow((1+Math.sin(t*p.speed+p.phase))/2,13);
        if(pulse<.02)continue;
        const x=p.x*w,y=p.y*h;
        const grad=ctx.createRadialGradient(x,y,0,x,y,p.r);
        grad.addColorStop(0,'rgba(255,244,209,'+(.78*pulse)+')');
        grad.addColorStop(.17,'rgba(255,220,150,'+(.35*pulse)+')');
        grad.addColorStop(1,'rgba(255,218,139,0)');
        ctx.fillStyle=grad;ctx.fillRect(x-p.r,y-p.r,p.r*2,p.r*2);
        const ray=ctx.createLinearGradient(x-p.r,y,x+p.r,y);
        ray.addColorStop(0,'rgba(255,228,167,0)');ray.addColorStop(.5,'rgba(255,243,210,'+(.40*pulse)+')');ray.addColorStop(1,'rgba(255,228,167,0)');
        ctx.fillStyle=ray;ctx.fillRect(x-p.r,y-.65,p.r*2,1.3);
      }
    }
    schedule();
  }
  document.addEventListener('visibilitychange',schedule);less.addEventListener('change',schedule);schedule();
})();
