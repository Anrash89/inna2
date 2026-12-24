const tour=[
['Смоленск','20','01','КДЦ «Губернский»','https://iframeab-pre11381.intickets.ru/seance/73267174/'],
['Гомель','21','01','ОКЦ «Гомель»','https://ticketpro.by/ru/event/koncert-inny-valter-21-yanvarya-2027'],
['Минск','22','01','Центральный дом офицеров','https://ticketpro.by/ru/event/bilety-na-inna-valter-22-yanvarya-2027'],
['Гродно','23','01','Гродненская областная филармония','https://ticketpro.by/ru/event/inna-valter-23-yanvarya-2027'],
['Благовещенск','11','02','ОКЦ','https://quicktickets.ru/blagoveschensk-ka-nastroenie/s488'],
['Владивосток','13','02','Концерт холл','https://www.vl.ru/afisha/vladivostok/event/255703'],
['Хабаровск','14','02','Городской дворец культуры','https://www.dvhab.ru/afisha/khabarovsk/event/255822'],
['Комсомольск-на-Амуре','15','02','ДК','https://www.dvhab.ru/afisha/komsomolsk/event/255823'],
['Северодвинск','05','03','ЦКиОМ','https://afisha29.intickets.ru/seance/78736426/'],
['Архангельск','06','03','АГКЦ','https://afisha29.intickets.ru/seance/78736436'],
['Обнинск','20','03','Городской дворец культуры','https://iframeab-pre11381.intickets.ru/seance/73266108/']
];
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = !reduced.matches && 'IntersectionObserver' in window;
  const months = {'01':'января','02':'февраля','03':'марта'};
  const list = document.querySelector('#tour-list'), search = document.querySelector('#city-search');
  const tabs = [...document.querySelectorAll('.month-tab')], tabRail = document.querySelector('.month-tabs');
  let chosen = 'all';
  let rowObserver = null;
  const dateNow = new Date();
  const today = new Date(dateNow.getFullYear(),dateNow.getMonth(),dateNow.getDate());
  const upcoming = tour.filter(([,day,month]) => new Date(2027,Number(month)-1,Number(day)) >= today);
  const data = upcoming.length ? upcoming : tour;
  if (upcoming[0]) {
    const [city,day,month,,url] = upcoming[0];
    const next = document.querySelector('#hero-next');
    next.href=url;next.querySelector('.next-date').innerHTML=day+'.'+month+' <i>2027</i>';next.querySelector('.next-city').textContent=city;
  } else {
    const next = document.querySelector('#hero-next'); next.href='#tour';next.target='_self';next.querySelector('.next-label').textContent='Концертный тур';next.querySelector('.next-date').textContent='Афиша';next.querySelector('.next-city').textContent='Смотреть даты';
  }
  tabs.forEach(b => {
    const count = data.filter(x=>b.dataset.month==='all'||x[2]===b.dataset.month).length;
    b.querySelector('span').textContent=String(count).padStart(2,'0');
  });
  function indicator(){
    const b=tabs.find(x=>x.dataset.month===chosen);
    if(!b) return;
    tabRail.style.setProperty('--indicator-x',b.offsetLeft+'px');
    tabRail.style.setProperty('--indicator-y',b.offsetTop+'px');
    tabRail.style.setProperty('--indicator-width',b.offsetWidth+'px');
    tabRail.style.setProperty('--indicator-height',b.offsetHeight+'px');
  }
  function render(animate=false){
    const q=search.value.trim().toLocaleLowerCase('ru').replace(/ё/g,'е');
    const filtered=data.filter(x=>(chosen==='all'||x[2]===chosen)&&x[0].toLocaleLowerCase('ru').replace(/ё/g,'е').includes(q));
    if(rowObserver) list.querySelectorAll('.tour-item').forEach(item=>rowObserver.unobserve(item));
    list.replaceChildren();
    if(!filtered.length){const p=document.createElement('p');p.className='empty';p.textContent='Концерты не найдены. Попробуйте изменить поиск.';list.append(p);return;}
    filtered.forEach(([city,day,month,venue,url],i)=>{
      const item=document.createElement('article');
      item.className='tour-item';
      item.dataset.direction=i%2===0?'left':'right';
      item.style.setProperty('--row-delay',Math.min(i%3*35,70)+'ms');
      item.innerHTML='<div class="date-box"><span class="day"></span><span class="month-name"></span></div><div><span class="city-name"></span><span class="venue"></span></div><a class="ticket-btn" target="_blank" rel="noopener noreferrer">Билеты</a>';
      item.querySelector('.day').textContent=Number(day);
      item.querySelector('.month-name').innerHTML=months[month]+'<br>2027';
      item.querySelector('.city-name').textContent=city;item.querySelector('.venue').textContent=venue;
      const ticket=item.querySelector('a');ticket.href=url;ticket.setAttribute('aria-label','Билеты: '+city+', '+day+' '+months[month]);
      list.append(item);
      if(rowObserver){
        if(animate || !q) rowObserver.observe(item);
        else item.classList.add('in');
      }
    })
  }
  tabs.forEach(tab=>tab.addEventListener('click',()=>{
    chosen=tab.dataset.month;
    tabs.forEach(b=>{b.classList.toggle('active',b===tab);b.setAttribute('aria-pressed',String(b===tab))});
    indicator();render(true);
  }));
  search.addEventListener('input',()=>render(false));
  render();indicator();
  document.fonts?.ready.then(indicator);
  addEventListener('resize',indicator,{passive:true});
  // The navigation drawer uses the same continuity as the month selector.
  const menu=document.querySelector('.menu-button'),nav=document.querySelector('#navigation');
  function closeMenu(){nav.classList.remove('open');document.querySelector('#header').classList.remove('menu-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню')}
  menu.addEventListener('click',()=>{if(nav.classList.contains('open'))closeMenu();else{nav.classList.add('open');document.querySelector('#header').classList.add('menu-open');menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','Закрыть меню')}});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
  const header=document.querySelector('#header'),progress=document.querySelector('.page-progress');
  const hero=document.querySelector('.hero'),artist=document.querySelector('.artist-picture');
  const navLinks=[...nav.querySelectorAll('a')], marker=nav.querySelector('.nav-marker');
  let activeHash='';
  function updateNav(hash, force=false){
    if(!force && hash===activeHash)return;activeHash=hash;
    let target=null;navLinks.forEach(link=>{const active=link.hash===hash;link.classList.toggle('active',active);if(active){target=link;link.setAttribute('aria-current','location')}else link.removeAttribute('aria-current')});
    if(target){marker.style.setProperty('--marker-x',target.offsetLeft+'px');marker.style.setProperty('--marker-w',target.offsetWidth+'px');marker.classList.add('visible')}else marker.classList.remove('visible');
  }
  addEventListener('resize',()=>updateNav(activeHash,true),{passive:true});
  document.fonts?.ready.then(()=>updateNav(activeHash,true));
  let pending=false;
  function paint(){
    pending=false;const y=scrollY, vh=innerHeight,max=document.documentElement.scrollHeight-vh;
    header.classList.toggle('scrolled',y>60);
    header.style.setProperty('--header-inset', Math.min(1,y/180).toFixed(3));
    progress.style.transform='scaleX('+Math.min(1,Math.max(0,max>0?y/max:0))+')';
    const current=[...document.querySelectorAll('main>section[id]')].filter(s=>s.getBoundingClientRect().top<=header.offsetHeight+120).at(-1);
    updateNav('#'+current?.id);
    if(!motion||innerWidth<851)return;
    const h=hero.getBoundingClientRect();
    if(h.bottom>0)hero.style.setProperty('--hero-pan',Math.min(60,Math.max(0,-h.top)*.11)+'px');
    const r=artist.getBoundingClientRect();
    if(r.bottom>0&&r.top<vh)artist.style.setProperty('--image-pan',Math.max(-25,Math.min(25,(r.top+r.height/2-vh/2)/vh*37))+'px');
  }
  function queue(){if(!pending){pending=true;requestAnimationFrame(paint)}}
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});paint();
  if(!motion)return;
  // Reveal masks are observed through unclipped ancestors, then animate once.
  const groups=new Map();
  const io=new IntersectionObserver(entries=>{
    entries.forEach(e=>{if(e.isIntersecting){(groups.get(e.target)||[]).forEach(el=>el.classList.add('in'));io.unobserve(e.target);groups.delete(e.target)}})
  },{rootMargin:'0px 0px -24px 0px',threshold:.04});
  function register(el,delay){
    el.style.setProperty('--delay',delay+'ms');
    const proxy=el.classList.contains('reveal-image')?el.parentElement:el;
    const members=groups.get(proxy)||[];members.push(el);groups.set(proxy,members);io.observe(proxy);
  }
  document.querySelectorAll('.reveal-heading,.reveal-image,.reveal').forEach((el,i)=>register(el,el.classList.contains('reveal')?Math.min((i%3)*55,110):0));
  document.documentElement.classList.add('motion');
  // Each line enters independently as it actually crosses the viewport.
  rowObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in');rowObserver.unobserve(entry.target)}});
  },{rootMargin:'0px 0px -24px 0px',threshold:.12});
  list.querySelectorAll('.tour-item').forEach(item=>rowObserver.observe(item));
  addEventListener('focusin',e=>{const el=e.target.closest('.reveal,.reveal-image,.reveal-heading,.tour-item');if(el){el.classList.add('in');if(el.classList.contains('tour-item'))rowObserver?.unobserve(el)}});
})();

// A small, deterministic field of drifting gold dust. No images or effects on the portrait.
(() => {
  const layouts = {
    'hero-dust': [[8,18,2,13,-2],[18,10,3,18,-7],[28,22,1,16,-4],[42,12,2,20,-12],[65,18,3,15,-9],[87,9,2,21,-4],[91,31,2,17,-12],[96,50,1,22,-9],[69,82,2,20,-6],[43,86,3,17,-1],[16,85,2,19,-13],[92,92,3,24,-15],[52,6,2,23,-14],[76,26,2,20,-7],[7,36,1,18,-5],[97,70,2,22,-11],[34,77,2,19,-8],[82,86,2,25,-17]],
    'artist-dust': [[3,11,2,22,-4],[96,13,2,16,-9],[93,46,3,21,-10],[3,80,2,18,-6],[88,90,1,21,-3]],
    'media-dust': [[2,11,2,19,-4],[94,12,3,21,-8],[96,40,1,25,-12],[4,88,2,20,-15]],
    'contact-dust': [[4,15,2,18,-7],[28,9,2,23,-12],[84,14,2,18,-2],[94,29,3,21,-8],[90,77,2,19,-6],[19,90,2,22,-10]],
  };
  for (const [name, points] of Object.entries(layouts)) {
    const field = document.querySelector('.'+name);
    if (!field) continue;
    points.forEach(([x,y,size,duration,delay],i) => {
      const spark = document.createElement('span');
      spark.className = 'dust-point' + (i % 5 === 1 ? ' dust-glint' : '');
      spark.style.setProperty('--x',x+'%');
      spark.style.setProperty('--y',y+'%');
      spark.style.setProperty('--size',size+'px');
      spark.style.setProperty('--time',duration+'s');
      spark.style.setProperty('--delay',delay+'s');
      spark.style.setProperty('--dx',(i%2===0 ? -1 : 1)*(6+(i%4)*4)+'px');
      spark.style.setProperty('--dy',(-14-(i%3)*8)+'px');
      field.append(spark);
    });
  }
})();

// Small stage spotlights: slow, unsynchronised pulses, never full-screen strobing.
(() => {
  const layouts = {
    'hero-flares': [
      [10,13,28,12,-2],[25,7,24,16,-10],[49,19,36,17,-4],
      [68,11,28,15,-8],[82,25,40,19,-13],[92,47,24,14,-4],
      [9,56,30,18,-12],[31,82,28,16,-6],[59,88,36,21,-15],
      [90,78,32,18,-9],[76,93,26,17,-2],[6,89,22,15,-12]
    ],
    'artist-flares': [[3,21,24,18,-6],[95,12,30,17,-10],[95,79,24,20,-7],[2,88,28,19,-15]],
    'contact-flares': [[5,25,28,18,-7],[86,18,34,19,-4],[95,68,24,16,-10],[21,91,24,22,-11]]
  };
  Object.entries(layouts).forEach(([name,items]) => {
    const field = document.querySelector('.'+name);
    if(!field) return;
    items.forEach(([x,y,size,period,delay],n)=>{
      const el=document.createElement('span');
      el.className='stage-flare';
      el.style.cssText='--fx:'+x+'%;--fy:'+y+'%;--flare-size:'+size+'px;--flare-time:'+period+'s;--flare-delay:'+delay+'s;--flare-angle:'+(n%2?7:-9)+'deg';
      field.append(el);
    });
  });
})();
