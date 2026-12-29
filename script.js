let CONTENT = null;

const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];
const esc = (value='') => String(value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const imageSrc = item => typeof item === 'string' ? item : (item && item.src) || '';
const imageCaption = item => typeof item === 'object' && item ? (item.caption || '') : '';

async function loadContent(){
  const res = await fetch('content.json', {cache:'no-store'});
  if(!res.ok) throw new Error(`Could not load content.json (${res.status})`);
  return res.json();
}

function nav(page){
  const s=CONTENT.site;
  return `<nav><div class="container nav-inner">
    <a class="brand" href="index.html" aria-label="${esc(s.name)}, home"><span class="brand-mark" aria-hidden="true">✷</span><span class="brand-name">${esc(s.name)}<small>ENGINEER &amp; MAKER</small></span></a>
    <button class="theme-toggle" type="button" aria-label="Switch color theme"></button>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation" aria-label="Open navigation"><span></span><span></span></button>
    <div class="nav-links" id="primary-navigation">${s.navigation.map(n=>`<a class="${n.page===page?'active':''}" href="${esc(n.href)}"${n.page===page?' aria-current="page"':''}>${esc(n.label)}</a>`).join('')}</div>
  </div></nav>`;
}
function footer(){
  return `<footer><div class="container footer-inner"><span>${esc(CONTENT.site.footerLeft)}</span><span>${esc(CONTENT.site.footerRight)}</span></div></footer>`;
}
function resolveLink(b){ return b.href || CONTENT.site.links[b.linkKey] || '#'; }
function buttons(items, centered=false){
  return `<div class="cta-row"${centered?' style="justify-content:center"':''}>${items.map(b=>`<a class="btn ${b.style==='primary'?'primary':''}" href="${esc(resolveLink(b))}"${resolveLink(b).startsWith('http')||resolveLink(b).endsWith('.pdf')?' target="_blank"':''}>${esc(b.label)}</a>`).join('')}</div>`;
}
function projectCard(id, options={}){
  const p=CONTENT.projects[id]; if(!p) return '';
  const img=imageSrc(p.cardImage||(p.images&&p.images[0])||'');
  const projectType=(p.type||'PROJECT').trim();
  const organization=(p.org||'').trim();
  const statusBadge=options.comingSoon ? '<div class="coming-soon-badge">COMING SOON</div>' : '';
  return `<a class="project-card${img?'':' project-card-empty'}" href="project-${encodeURIComponent(id)}.html" aria-label="View ${esc(p.title)}">
    ${img?`<img class="card-image${p.cardFit==='contain'?' card-image-contain':''}" src="${esc(img)}" alt="${esc(p.title)}"${p.cardPosition?` style="object-position:${esc(p.cardPosition)}"`:''}><div class="card-image-fallback" style="display:none">${esc(p.title)}</div>`:''}
    ${statusBadge}
    ${(p.videos||[]).length?`<span class="project-media-badge">${p.videos.length} demo videos</span>`:''}
    <div class="card-title-band">
      <div class="project-card-kicker"><span>${esc(projectType)}</span><span class="card-open-cue">View project ↗</span></div>
      ${organization&&organization.toLowerCase()!==projectType.toLowerCase()?`<div class="project-org">${esc(organization)}</div>`:''}
      <h3>${esc(p.title)}</h3>
      ${p.summary?`<p class="project-summary">${esc(p.summary)}</p>`:''}
    </div>
  </a>`;
}
function projectGrid(ids, options={}){ return `<div class="project-grid">${ids.map(id=>projectCard(id, options)).join('')}</div>`; }
function sectionHead(kicker,title){return `<div class="section-head"><div><div class="section-kicker">${esc(kicker)}</div><h2 class="section-title">${esc(title)}</h2></div></div>`;}

function informationGrid(title, items, kind){
  const cardClass = kind === 'skills' ? 'skill-group' : kind === 'certifications' ? 'cert-card' : 'award-card';
  const cards = items.map(x => `<article class="${cardClass} information-card"><h4>${esc(x.title)}</h4><p>${esc(x.text)}</p></article>`).join('');
  return `<div class="information-section"><h3 class="split-heading">${esc(title)}</h3><div class="information-grid">${cards}</div></div>`;
}

function renderHome(){
  const h=CONTENT.home;
  const [firstName,...remainingName]=h.hero.name.split(/\s+/);
  const lastName=remainingName.join(' ');
  return `${nav('home')}
  <header class="hero"><div class="container hero-container">
    <div class="eyebrow">${esc(h.hero.eyebrow)}</div>
    <div class="hero-title-row"><h1 class="hero-name"><span>${esc(firstName)}</span>${lastName?`<span class="hero-name-light">${esc(lastName)}</span>`:''}</h1>    </div>
    <div class="hero-grid"><div class="portrait-frame">
    <img src="${esc(h.hero.portrait)}" alt="${esc(h.hero.portraitAlt)}">
    <div class="image-fallback"><div><strong>Portrait photo</strong><br>Upload:<br><code>${esc(h.hero.portrait)}</code></div></div>
    <div class="portrait-label">${esc(h.hero.portraitLabel)}</div>
    </div><div class="hero-copy"><h2>${esc(h.hero.headline)}</h2><p>${esc(h.hero.intro)}</p>
      <div class="hero-skills" aria-label="Focus areas">${h.skills.groups.map(g=>`<span>${esc(g.title)}</span>`).join('')}</div>
      ${buttons(h.hero.buttons)}
    </div></div>
    <div class="hero-footnote"><span>${Object.keys(CONTENT.projects).length} PROJECTS</span><span>DESIGN · BUILD · TEST · ITERATE</span></div>
  </div></header>
  <main>
    <section id="about"><div class="container">${sectionHead(h.about.kicker,h.about.title)}<div class="about-grid">${h.about.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}</div></div></section>
    <section id="stay-tuned"><div class="container">${sectionHead(h.active.kicker,h.active.title)}${h.active.text?`<p class="section-intro">${esc(h.active.text)}</p>`:''}${projectGrid(h.active.projectIds,{comingSoon:true})}</div></section>
    <section id="featured"><div class="container">${sectionHead(h.featured.kicker,h.featured.title)}${projectGrid(h.featured.projectIds)}</div></section>
    <section id="skills"><div class="container">${sectionHead(h.skills.kicker,h.skills.title)}
      ${informationGrid('Skills', h.skills.groups, 'skills')}
      ${informationGrid(h.certifications.title, h.certifications.items, 'certifications')}
      ${informationGrid(h.awards.title, h.awards.items, 'awards')}
    </div></section>
    <section><div class="container">${sectionHead(h.library.kicker,h.library.title)}<div class="category-grid">${h.library.categories.map(c=>`<a class="category-card" href="${esc(c.href)}"><div class="eyebrow">${esc(c.eyebrow)}</div><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p><div class="arrow">Explore →</div></a>`).join('')}</div></div></section>
    <section><div class="container"><div class="contact-box"><div class="section-kicker">${esc(h.contact.kicker)}</div><h2>${esc(h.contact.title)}</h2><p class="motto-note">${esc(h.contact.mottoNote)}</p><p>${esc(h.contact.text)}</p>${buttons(h.contact.buttons,true)}</div></div></section>
  </main>${footer()}`;
}

function renderProjectPage(page){
  const p=CONTENT.pages[page];
  return `${nav(page)}<header class="page-hero"><div class="container"><div class="eyebrow">${esc(p.eyebrow)}</div><h1>${esc(p.title)}</h1><p>${esc(p.intro)}</p></div></header>
  <main><section><div class="container">${p.note?`<div class="note-box">${esc(p.note)}</div>`:''}${p.groups.map(g=>`<div class="org-section"><h2 class="org-title">${esc(g.title)}</h2>${projectGrid(g.projectIds)}</div>`).join('')}</div></section></main>${footer()}`;
}

function renderHobbies(){
  const p=CONTENT.pages.hobbies;
  return `${nav('hobbies')}<header class="page-hero"><div class="container"><div class="eyebrow">${esc(p.eyebrow)}</div><h1>${esc(p.title)}</h1><p>${esc(p.intro)}</p></div></header>
  <main><section><div class="container">${p.note?`<div class="note-box">${esc(p.note)}</div>`:''}<div class="hobby-grid">${p.hobbies.map(h=>`<article class="hobby-card"><div class="hobby-image"><img src="${esc(h.image)}" alt="${esc(h.title)}"><div class="card-image-fallback" style="display:none">Add image:<br>${esc(h.image)}</div></div><div class="hobby-body"><h3>${esc(h.title)}</h3><p>${esc(h.text)}</p></div></article>`).join('')}</div></div></section></main>${footer()}`;
}

function bindImageFallbacks(){
  $$('img').forEach(img=>{
    const fallback=img.nextElementSibling;
    const fail=()=>{ img.style.display='none'; if(fallback && (fallback.classList.contains('card-image-fallback')||fallback.classList.contains('image-fallback'))) fallback.style.display='flex'; };
    img.addEventListener('error',fail);
    if(img.complete && img.naturalWidth===0) fail();
    else if(fallback && fallback.classList.contains('image-fallback')) fallback.style.display='none';
    if(img.closest('figure.project-figure')){
      const missing=()=>{img.closest('figure').hidden=true;};
      img.addEventListener('error',missing);
      if(img.complete && img.naturalWidth===0) missing();
    }
  });
}
function projectCategory(id){
  return Object.entries(CONTENT.pages).find(([,page])=>(page.groups||[]).some(group=>(group.projectIds||[]).includes(id)));
}
function renderStandaloneProject(id){
  const p=CONTENT.projects[id];
  if(!p) throw new Error('This project could not be found.');
  const category=projectCategory(id);
  const categoryLink=category && CONTENT.site.navigation.find(item=>item.page===category[0]);
  const backHref=categoryLink?.href || 'index.html#featured';
  const backLabel=category ? category[1].title : 'All projects';
  const ids=category ? category[1].groups.flatMap(group=>group.projectIds).filter(key=>CONTENT.projects[key]) : Object.keys(CONTENT.projects);
  const index=ids.indexOf(id);
  const adjacent=(key,label)=>key ? `<a class="btn" href="project-${encodeURIComponent(key)}.html"><span>${label}</span><strong>${esc(CONTENT.projects[key].title)}</strong></a>` : '';
  return `${nav(category?.[0]||'')}<main id="main" class="project-page container">
    <header class="project-heading">
      <a class="project-back" href="${esc(backHref)}">&larr; ${esc(backLabel)}</a>
      <div class="modal-type">${esc(p.type||'Project')}</div>
      <h1 class="project-title">${esc(p.title)}</h1>
      <p class="modal-org">${esc(p.org||'')}</p>
      ${p.summary?`<p class="project-lede">${esc(p.summary)}</p>`:''}
    </header>
    ${renderProjectFacts(p)}
    ${renderRequirements(p)}
    <div class="project-content">
      <div class="project-contents" role="navigation" aria-label="On this page">
        <a class="contents-link" href="#project-overview">Overview</a>
        ${(p.deepDive||[]).map((detail,i)=>`<a class="contents-link" href="#project-section-${i}">${esc(detail.label)}</a>`).join('')}
        ${((p.attachments||[]).length||(p.pendingAttachments||[]).length)?'<a class="contents-link" href="#project-documents">Documents</a>':''}
      </div>
      <article class="project-narrative" aria-label="Project details">${renderProjectNarrative(p)}</article>
    </div>
    <div class="project-pagination" aria-label="More projects">${adjacent(ids[index-1],'Previous project')}${adjacent(ids[index+1],'Next project')}</div>
    <a class="project-back project-back-bottom" href="${esc(backHref)}">&larr; Back to ${esc(backLabel)}</a>
  </main>${footer()}`;
}

function renderProjectFacts(p){
  const f=p.facts||{};
  const cell=(label,value,note='')=>!value?'':'<div class="project-fact"><dt>'+esc(label)+'</dt><dd>'+esc(value)+(note?'<small>'+esc(note)+'</small>':'')+'</dd></div>';
  return '<section class="project-summary-card" aria-labelledby="project-summary-title"><div class="summary-heading"><h2 id="project-summary-title">Project at a glance</h2><span aria-hidden="true">✷</span></div><dl class="project-facts">'+
    cell('Status',f.status)+cell('Ownership',f.ownership)+cell('Dates worked',f.dates,f.dateNote)+cell('Project group',f.group)+cell('Organization',p.org)+
    '<div class="project-fact fact-skills"><dt>Skills &amp; tools</dt><dd><div class="tags">'+(p.tags||[]).map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div></dd></div></dl></section>';
}
function renderRequirements(p){
  if(!(p.requirements||[]).length) return '';
  return '<section class="project-requirements" aria-labelledby="requirements-title"><div class="requirements-heading"><h2 id="requirements-title">Design requirements</h2><p>Targets, constraints, and priorities that guided the work.</p></div><div class="requirement-grid">'+p.requirements.map(r=>'<div class="requirement"><strong>'+esc(r.value)+'</strong><p>'+esc(r.label)+'</p></div>').join('')+'</div></section>';
}
function renderDetailText(value){
  if(Array.isArray(value))return '<ul class="detail-list">'+value.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
  return String(value||'').trim().split(/\n\s*\n/).filter(Boolean).map(par=>'<p>'+esc(par).replace(/\n/g,'<br>')+'</p>').join('');
}
function renderProjectFigures(p,indices){
  const valid=(indices||[]).filter(i=>Number.isInteger(i)&&p.images?.[i]);
  if(!valid.length)return '';
  return '<div class="narrative-figures'+(valid.length===1?' single':'')+'">'+valid.map(i=>{
    const image=p.images[i];
    const caption=imageCaption(image)||p.title;
    const responsive=image.thumbnail&&image.width>image.thumbnailWidth?' srcset="'+esc(image.thumbnail)+' '+image.thumbnailWidth+'w, '+esc(imageSrc(image))+' '+image.width+'w" sizes="(max-width: 580px) 100vw, '+(valid.length===1?'100vw':'50vw')+'"':'';
    return '<figure class="project-figure"><a href="'+esc(imageSrc(image))+'" target="_blank" rel="noopener" aria-label="Open full-size image: '+esc(caption)+'"><img src="'+esc(image.thumbnail||imageSrc(image))+'"'+responsive+' alt="'+esc(caption)+'" loading="lazy" decoding="async"></a><figcaption>'+esc(caption)+renderMediaCredit(image)+'</figcaption></figure>';
  }).join('')+'</div>';
}
function renderMediaCredit(media){
  if(!media.credit)return '';
  return '<span class="media-credit">'+(media.creditUrl?'<a href="'+esc(media.creditUrl)+'" target="_blank" rel="noopener">'+esc(media.credit)+'</a>':esc(media.credit))+'</span>';
}
function renderProjectVideos(p,indices){
  const valid=(indices||[]).filter(i=>Number.isInteger(i)&&p.videos?.[i]);
  if(!valid.length)return '';
  return '<div class="narrative-videos'+(valid.length===1?' single':'')+'">'+valid.map(i=>{
    const video=p.videos[i];
    const dimensions=video.width&&video.height?' width="'+Number(video.width)+'" height="'+Number(video.height)+'"':'';
    return '<figure class="project-video"><video controls playsinline preload="none"'+dimensions+' poster="'+esc(video.poster||'')+'" src="'+esc(video.src)+'" aria-label="'+esc(video.caption)+'">Your browser does not support embedded video. <a href="'+esc(video.src)+'">Download the demonstration</a>.</video><figcaption>'+esc(video.caption)+renderMediaCredit(video)+'<a class="video-download" href="'+esc(video.src)+'" download>Download video</a></figcaption></figure>';
  }).join('')+'</div>';
}
function renderIllustratedSection(p,detail){
  const indices=detail.images||[];
  const paragraphs=Array.isArray(detail.content)?[renderDetailText(detail.content)]:String(detail.content||'').split(/\n\s*\n/).filter(Boolean).map(renderDetailText);
  const perBlock=Math.ceil(indices.length/Math.max(paragraphs.length,1));
  if(!paragraphs.length)return renderProjectFigures(p,indices)+renderProjectVideos(p,detail.videos);
  return paragraphs.map((text,i)=>text+renderProjectFigures(p,indices.slice(i*perBlock,(i+1)*perBlock))).join('')+renderProjectVideos(p,detail.videos);
}
function renderProjectNarrative(p){
  const overview='<section id="project-overview" class="project-scroll-section"><div class="section-anchor-label">The project</div><h2 class="narrative-heading">Overview</h2>'+renderDetailText(p.desc)+renderProjectFigures(p,p.overviewImages)+'<div class="ownership-outcome"><div><h3>My contribution</h3>'+renderDetailText(p.contrib)+'</div><div><h3>Outcome &amp; current state</h3>'+renderDetailText(p.result)+'</div></div></section>';
  const sections=(p.deepDive||[]).map((detail,i)=>'<section id="project-section-'+i+'" class="project-scroll-section"><div class="section-anchor-label">'+String(i+1).padStart(2,'0')+' / Design story</div><h2 class="narrative-heading">'+esc(detail.label)+'</h2>'+renderIllustratedSection(p,detail)+'</section>').join('');
  const docs=((p.attachments||[]).length||(p.pendingAttachments||[]).length)?'<section id="project-documents" class="project-scroll-section"><div class="section-anchor-label">Further reading</div><h2 class="narrative-heading">Project documents</h2><div class="attachment-row">'+p.attachments.map(a=>'<a class="attachment-link" href="'+esc(a[1])+'" target="_blank" rel="noopener">'+esc(a[0])+' ↗</a>').join('')+'</div>'+((p.pendingAttachments||[]).length?'<ul class="pending-documents">'+p.pendingAttachments.map(a=>'<li><span>'+esc(a[0])+'</span><small>Not yet uploaded</small></li>').join('')+'</ul>':'')+'</section>':'';
  return overview+sections+docs;
}
function bindProjectContents(){
  const links=$$('.contents-link');
  if(!links.length)return;
  const setActive=id=>links.forEach(link=>{
    const active=link.getAttribute('href')==='#'+id;
    if(active)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  setActive(location.hash.slice(1)||'project-overview');
  links.forEach(link=>link.addEventListener('click',()=>setActive(link.hash.slice(1))));
  window.addEventListener('hashchange',()=>setActive(location.hash.slice(1)||'project-overview'));
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
      if(visible)setActive(visible.target.id);
    },{rootMargin:'-15% 0px -60% 0px',threshold:[0,.1,.5]});
    $$('.project-narrative>.project-scroll-section').forEach(section=>observer.observe(section));
  }
}

function bindNavigation(){
  const navigation=$('nav');
  const toggle=$('.nav-toggle');
  if(!navigation||!toggle) return;
  const close=()=>{
    navigation.classList.remove('is-open');
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-label','Open navigation');
  };
  toggle.addEventListener('click',()=>{
    const expanded=toggle.getAttribute('aria-expanded')==='true';
    navigation.classList.toggle('is-open',!expanded);
    toggle.setAttribute('aria-expanded',String(!expanded));
    toggle.setAttribute('aria-label',expanded?'Open navigation':'Close navigation');
  });
  $$('.nav-links a',navigation).forEach(link=>link.addEventListener('click',close));
}

function bindTheme(){
  const toggle=$('.theme-toggle');
  if(!toggle) return;
  const preference=window.matchMedia('(prefers-color-scheme: dark)');
  const paint=()=>{
    const dark=document.documentElement.dataset.theme==='dark';
    toggle.innerHTML=`<span aria-hidden="true">${dark?'☀':'☾'}</span><span>${dark?'Light':'Dark'}</span>`;
    toggle.setAttribute('aria-label',`Switch to ${dark?'light':'dark'} mode`);
    toggle.setAttribute('aria-pressed',String(dark));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#101522':'#f8f2fb');
  };
  if(!['light','dark'].includes(document.documentElement.dataset.theme)){
    document.documentElement.dataset.theme=preference.matches?'dark':'light';
  }
  toggle.addEventListener('click',()=>{
    const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
    document.documentElement.dataset.theme=next;
    try{localStorage.setItem('portfolio-theme',next);}catch{}
    paint();
  });
  preference.addEventListener('change',e=>{
    try{if(localStorage.getItem('portfolio-theme')) return;}catch{}
    document.documentElement.dataset.theme=e.matches?'dark':'light';
    paint();
  });
  paint();
}

async function init(){
  try{
    CONTENT=await loadContent();
    const page=document.body.dataset.page||'home';
    const root=$('#site-root');
    root.innerHTML=page==='project'?renderStandaloneProject(document.body.dataset.project):page==='home'?renderHome():page==='hobbies'?renderHobbies():renderProjectPage(page);
    bindNavigation(); bindTheme(); bindImageFallbacks();
    if(page==='project'){
      bindProjectContents();
      if(location.hash){
        const target=document.getElementById(location.hash.slice(1));
        if(target) requestAnimationFrame(()=>target.scrollIntoView());
      }
    }
  }catch(err){
    $('#site-root').innerHTML=`<div class="load-error"><h1>Portfolio content could not load.</h1><p>${esc(err.message)}</p><p>If you opened the HTML file directly from your computer, preview it through GitHub Pages or a local web server. Browsers block fetch() from local file URLs.</p></div>`;
    console.error(err);
  }
}
init();
