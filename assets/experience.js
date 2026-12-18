(() => {
  'use strict';
  const names = ['Seyhan','Yüreğir','Çukurova','Sarıçam','Ceyhan','Aladağ','Feke','İmamoğlu','Karaisalı','Karataş','Kozan','Pozantı','Saimbeyli','Tufanbeyli','Yumurtalık'];
  const central = names.slice(0,5);
  // Display coordinates are a stylized service-region diagram, not GPS coordinates.
  const points = {
    center: {'Çukurova':[28,25],'Sarıçam':[65,23],'Seyhan':[25,66],'Yüreğir':[58,70],'Ceyhan':[84,44]},
    all: {'Pozantı':[13,27],'Aladağ':[31,18],'Tufanbeyli':[84,15],'Saimbeyli':[72,28],'Feke':[63,40],'Kozan':[57,52],'Karaisalı':[24,45],'İmamoğlu':[45,64],'Çukurova':[23,63],'Seyhan':[15,79],'Yüreğir':[33,84],'Sarıçam':[40,76],'Ceyhan':[74,67],'Yumurtalık':[81,85],'Karataş':[53,88]}
  };
  const centerNode = {center:[45,48],all:[28,73]};
  const region = document.querySelector('#bolgeler');
  const stripTrack = document.querySelector('#marquee-track');
  const stripViewport = document.querySelector('#marquee-viewport');
  const pause = document.querySelector('#strip-pause');
  const canvas = document.querySelector('#district-map');
  const visual = document.querySelector('#map-visual');
  const markerHolder = document.querySelector('#map-points');
  const chipHolder = document.querySelector('#district-chips');
  const ctx = canvas.getContext('2d');
  const base = document.createElement('canvas');
  const baseCtx = base.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let mode = 'center', selected = 'Ceyhan', paused = false;
  let width = 0, height = 0, ratio = 1, frame = 0, inView = true;
  let route = [], routeLengths = [], routeTotal = 0;
  let routeStart = performance.now();
  const percent = p => [p[0]*width/100,p[1]*height/100];
  function choose(name, jump=false) {
    if (!names.includes(name)) return;
    selected = name;
    if (!points[mode][selected]) mode = 'all';
    renderSelection();
    if (jump) region.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
  }
  function makeChip(name, type) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.className = type === 'strip' ? 'marquee-item' : 'district-chip';
    b.dataset.regionName = name;
    b.setAttribute('aria-pressed','false');
    b.addEventListener('click',()=>choose(name,type === 'strip'));
    return b;
  }
  for(let copy=0;copy<2;copy++){
    const set=document.createElement('div');
    set.className='marquee-set';
    if(copy) set.setAttribute('aria-hidden','true');
    names.forEach(name=>{
      const b=makeChip(name,'strip');
      if(copy) b.tabIndex=-1;
      set.append(b);
    });
    stripTrack.append(set);
  }
  names.forEach(name => chipHolder.append(makeChip(name,'chip')));
  function setPaused(value) {
    paused=value;
    stripTrack.classList.toggle('paused',value);
    stripViewport.classList.toggle('manual',value);
    pause.setAttribute('aria-pressed',String(value));
    pause.setAttribute('aria-label',value?'İlçe şeridini oynat':'İlçe şeridini duraklat');
    pause.firstElementChild.textContent=value?'▶':'Ⅱ';
  }
  pause.addEventListener('click',()=>setPaused(!paused));
  // Smooth scroll-based marquee: pausing freezes the current position, rather than restarting it.
  let stripVisible=true,stripFrame=0,stripTime=0,stripPosition=0,stripWasMoving=false,stripTouch=false;
  function animateStrip(t){
    stripFrame=0;
    const first=stripTrack.firstElementChild;
    const cycle=first?.getBoundingClientRect().width||0;
    const moving=stripVisible&&!paused&&!reduced.matches&&!stripTouch&&!stripViewport.matches(':hover')&&!stripViewport.matches(':focus-within')&&cycle>0;
    if(moving){
      if(!stripWasMoving)stripPosition=stripViewport.scrollLeft;
      stripPosition=(stripPosition+Math.min(50,t-(stripTime||t))*.043)%cycle;
      stripViewport.scrollLeft=stripPosition;
    }
    stripWasMoving=moving;stripTime=t;
    if(stripVisible&&!reduced.matches)stripFrame=requestAnimationFrame(animateStrip);
  }
  function startStrip(){if(!stripFrame&&stripVisible&&!reduced.matches){stripTime=0;stripWasMoving=false;stripFrame=requestAnimationFrame(animateStrip);}}
  stripViewport.addEventListener('touchstart',()=>{stripTouch=true;},{passive:true});
  stripViewport.addEventListener('touchend',()=>{stripTouch=false;},{passive:true});
  stripViewport.addEventListener('touchcancel',()=>{stripTouch=false;},{passive:true});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{stripVisible=entries[0].isIntersecting;if(stripVisible)startStrip();else if(stripFrame){cancelAnimationFrame(stripFrame);stripFrame=0;}},{rootMargin:'50px'}).observe(stripViewport);
  reduced.addEventListener?.('change',()=>{if(reduced.matches&&stripFrame){cancelAnimationFrame(stripFrame);stripFrame=0;}else startStrip();});
  startStrip();
  document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{
    mode=button.dataset.mode;
    if (!points[mode][selected]) selected='Ceyhan';
    renderSelection();
  }));
  document.querySelector('#map-request').addEventListener('click',()=>openRequest({district:selected}));
  // Preserve selected district when the map's location CTA is used.
  document.querySelector('.map-inspector [data-location]').addEventListener('click',()=>{ district.value=selected; });
  function renderSelection() {
    visual.classList.toggle('is-all',mode==='all');
    document.querySelector('#map-region-label').textContent=mode==='center'?'ADANA MERKEZ & ÇEVRESİ':'ADANA · İLÇELER';
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    document.querySelectorAll('[data-region-name]').forEach(b=>{
      const active=b.dataset.regionName===selected;
      b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));
    });
    document.querySelector('#selected-district').textContent=selected;
    document.querySelector('#selected-area').textContent='Adana / '+(central.slice(0,4).includes(selected)?'Merkez ilçeler':'Çevre ilçeler');
    document.querySelector('#district-description').textContent='Konumunuzu ve aracınızın durumunu ileterek '+selected+' için yardım talebinizi hazırlayın.';
    document.querySelector('#map-request').textContent=selected+' için yardım talep et';
    const focused = document.activeElement?.classList.contains('map-marker') ? document.activeElement.dataset.districtMarker : null;
    markerHolder.replaceChildren();
    for (const [name,pos] of Object.entries(points[mode])) {
      const b=document.createElement('button'); b.type='button';
      b.className='map-marker'+(name===selected?' is-active':'');
      b.dataset.districtMarker=name;
      b.style.setProperty('--x',pos[0]+'%');b.style.setProperty('--y',pos[1]+'%');
      b.setAttribute('aria-label',name+' ilçesini seç');
      b.setAttribute('aria-pressed',String(name===selected));
      const label=document.createElement('span');label.className='marker-label';label.textContent=name;label.setAttribute('aria-hidden','true');
      b.append(label);b.addEventListener('click',()=>choose(name));
      markerHolder.append(b);
      if(focused===name) b.focus({preventScroll:true});
    }
    routeStart=performance.now();
    if(width&&height){drawBase();computeRoute();drawFrame(routeStart);}
    schedule();
  }
  function resize(){
    const rect=visual.getBoundingClientRect();
    width=rect.width;height=rect.height;
    if(!ctx||!baseCtx||!width||!height)return;
    ratio=Math.min(window.devicePixelRatio||1,2);
    canvas.width=base.width=Math.max(1,Math.round(width*ratio));
    canvas.height=base.height=Math.max(1,Math.round(height*ratio));
    ctx.setTransform(ratio,0,0,ratio,0,0);baseCtx.setTransform(ratio,0,0,ratio,0,0);
    drawBase();computeRoute();drawFrame(performance.now());schedule();
  }
  function path(c,coordinates,style,lineWidth=1,close=false,fill=null,dash=[]){
    c.beginPath();
    coordinates.forEach((p,i)=>{const [x,y]=percent(p);i===0?c.moveTo(x,y):c.lineTo(x,y);});
    if(close)c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(style){c.strokeStyle=style;c.lineWidth=lineWidth;c.lineJoin='round';c.lineCap='round';c.setLineDash(dash);c.stroke();c.setLineDash([]);}
  }
  function randFactory(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
  function drawBase(){
    if(!baseCtx)return;
    const c=baseCtx;
    c.clearRect(0,0,width,height);
    const g=c.createLinearGradient(0,0,width,height);g.addColorStop(0,'#142737');g.addColorStop(.55,'#152635');g.addColorStop(1,'#0d1e2d');c.fillStyle=g;c.fillRect(0,0,width,height);
    const rand=randFactory(mode==='center'?95:123);
    // Map-inspired contour texture and city-block geometry: illustrative, never used for navigation.
    c.save();
    for(let i=0;i<23;i++){
      const y=3+i*4.4;
      const coords=[];
      for(let j=0;j<=15;j++){const x=j*7.25-4;coords.push([x,y+Math.sin(j*.59+i*.35)*3.8+Math.cos(j*.9+i*.12)*1.6]);}
      path(c,coords,i%4===0?'#31485870':'#2a40534c',i%4===0?1:.65);
    }
    for(let k=0;k<145;k++){
      const px=rand()*100,py=rand()*100,w=1.2+rand()*3.8,h=.9+rand()*2.5;
      if(mode==='center'&&py>21&&py<83&&px>14&&px<75||mode==='all'&&py>45&&px>10&&px<83){
        path(c,[[px,py],[px+w,py-.35],[px+w+.6,py+h],[px+.4,py+h+.3]],'#3b526133',.6,true,rand()>.55?'#1c334247':'#29435333');
      }
    }
    c.restore();
    // Rivers/reservoir motifs help the schematic read as a map.
    const water=mode==='center'?[[0,12],[15,8],[22,15],[21,23],[33,24],[39,36],[32,45],[36,53],[50,59],[50,68],[44,76],[45,100]]:[[0,91],[15,97],[30,94],[43,97],[56,94],[72,97],[100,89],[100,100],[0,100]];
    if(mode==='center'){
      path(c,water,'#0d526780',18);
      path(c,water,'#1d5667bd',8);
      path(c,[[11,17],[15,10],[27,11],[31,20],[28,27],[18,28],[10,23]],'#3b70805c',1,true,'#18506491');
    }else path(c,water,'#2a6175a0',1,true,'#124050b3');
    // Selected-area diagram connections. These are explicitly schematic.
    const spokes=Object.values(points[mode]);
    const hub=centerNode[mode];
    for(let i=0;i<spokes.length;i++){
      const p=spokes[i],mid=[hub[0]+(p[0]-hub[0])*.42+(i%2?1.5:-2),hub[1]+(p[1]-hub[1])*.42];
      const road=[hub,mid,[p[0],mid[1]+(p[1]-mid[1])*.45],p];
      path(c,road,'#0a1523c0',7);
      path(c,road,'#4b647783',3);
      path(c,road,'#7a92a14c',.8,false,null,[3,5]);
    }
    const mainRoads=mode==='center'?[
      [[-5,50],[10,45],[25,48],[36,47],[45,48],[57,40],[75,41],[89,46],[105,43]],
      [[12,-4],[20,17],[28,25],[31,39],[35,52],[25,66],[19,80],[13,104]],
      [[65,-5],[65,23],[59,28],[58,43],[58,70],[70,88],[69,105]],
      [[-4,78],[25,66],[42,70],[58,70],[79,66],[104,65]]
    ]:[
      [[-4,38],[13,27],[24,45],[28,73],[40,76],[74,67],[102,56]],
      [[84,-4],[84,15],[72,28],[63,40],[57,52],[45,64],[40,76],[33,84],[53,88],[82,86],[101,96]],
      [[4,65],[24,63],[28,73],[33,84],[15,79],[-5,85]],
      [[31,18],[24,45],[45,64],[57,52],[74,67],[81,85]]
    ];
    for(const r of mainRoads){path(c,r,'#07132099',9);path(c,r,'#59718180',4.5);path(c,r,'#98abbb58',1,false,null,[4,8]);}
    // Lightweight vignette and grid.
    const vg=c.createRadialGradient(width*.5,height*.5,Math.min(width,height)*.18,width*.5,height*.5,Math.max(width,height)*.72);vg.addColorStop(0,'#0b162400');vg.addColorStop(1,'#0815219c');c.fillStyle=vg;c.fillRect(0,0,width,height);
    const [hx,hy]=percent(hub);
    c.beginPath();c.arc(hx,hy,21,0,Math.PI*2);c.fillStyle='#d0e1eb10';c.fill();c.strokeStyle='#a0c4d747';c.lineWidth=1;c.stroke();
    c.beginPath();c.arc(hx,hy,5,0,Math.PI*2);c.fillStyle='#d5e2ed';c.fill();c.strokeStyle='#142636';c.lineWidth=2;c.stroke();
    if(mode==='center'&&width>420){c.fillStyle='#d1dfe9';c.font='700 11px system-ui';c.textAlign='center';c.fillText('ADANA',hx,hy-25);}
  }
  function computeRoute(){
    const p=points[mode][selected],hub=centerNode[mode];
    const midX=hub[0]+(p[0]-hub[0])*.5;
    const midY=hub[1]+(p[1]-hub[1])*.38;
    route=[hub,[midX,hub[1]],[midX,midY],[p[0],midY],p].map(percent);
    routeLengths=[];routeTotal=0;
    for(let i=1;i<route.length;i++){const len=Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]);routeLengths.push(len);routeTotal+=len;}
  }
  function atDistance(distance){
    let d=distance;
    for(let i=0;i<routeLengths.length;i++){const l=routeLengths[i];if(d<=l&&l>0){const t=d/l;return [route[i][0]+(route[i+1][0]-route[i][0])*t,route[i][1]+(route[i+1][1]-route[i][1])*t];}d-=l;}
    return route.at(-1);
  }
  function drawFrame(t){
    if(!ctx||!width||!route.length)return;
    ctx.clearRect(0,0,width,height);ctx.drawImage(base,0,0,width,height);
    ctx.beginPath();route.forEach(([x,y],i)=>i===0?ctx.moveTo(x,y):ctx.lineTo(x,y));
    ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#ff751f26';ctx.lineWidth=13;ctx.stroke();
    ctx.strokeStyle='#ff751f';ctx.lineWidth=2.8;ctx.setLineDash([7,7]);
    ctx.lineDashOffset=reduced.matches?0:-((t-routeStart)*.033)%14;ctx.stroke();
    ctx.setLineDash([]);
    if(routeTotal>0){
      const progress=reduced.matches ? .68 :Math.min(1,((t-routeStart)%3400)/2800);
      const [x,y]=atDistance(routeTotal*progress);
      ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fillStyle='#ff751f40';ctx.fill();
      ctx.beginPath();ctx.arc(x,y,4.8,0,Math.PI*2);ctx.fillStyle='#ffb070';ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle='#fff3e2';ctx.stroke();
    }
  }
  function schedule(){
    if(frame||!inView||reduced.matches||!ctx)return;
    frame=requestAnimationFrame(t=>{frame=0;drawFrame(t);schedule();});
  }
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(visual);
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(inView)schedule();else if(frame){cancelAnimationFrame(frame);frame=0;}},{rootMargin:'100px'}).observe(visual);
    if(!reduced.matches){
      document.body.classList.add('motion-ready');
      const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('revealed');reveal.unobserve(entry.target);}}),{threshold:.07});
      document.querySelectorAll('.section-heading,.service-card,.process-image,.process-copy,.highway-callout,.faq-list').forEach(el=>{el.classList.add('motion-reveal');reveal.observe(el);});
    }
  }
  reduced.addEventListener?.('change',()=>{if(reduced.matches&&frame){cancelAnimationFrame(frame);frame=0;}drawFrame(performance.now());schedule();});
  const progressBar=document.querySelector('#scroll-progress');
  function updateScroll(){const max=document.documentElement.scrollHeight-innerHeight;progressBar.style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0)+')';}
  addEventListener('scroll',updateScroll,{passive:true});addEventListener('resize',updateScroll,{passive:true});
  renderSelection();resize();updateScroll();
})();
