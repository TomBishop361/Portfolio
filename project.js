// Per-project page renderer: reads ?id= or #id and renders the project using projects.json
(async function(){
  const yearEl = document.getElementById('year');
  yearEl.textContent = new Date().getFullYear();

  function getIdFromUrl(){
    const qp = new URLSearchParams(window.location.search);
    if (qp.get('id')) return qp.get('id');
    // fallback to hash: project.html#my-id
    if (location.hash && location.hash.length>1) return location.hash.substring(1);
    return null;
  }

  const id = getIdFromUrl();
  const loading = document.getElementById('loading');
  const root = document.getElementById('project-root');
  const tmpl = document.getElementById('project-template');

  if (!id){
    loading.textContent = 'No project specified. Open project.html?id=PROJECT_ID';
    return;
  }

  let projects = [];
  try {
    const res = await fetch('projects.json', {cache: "no-store"});
    const data = await res.json();
    if (data && Array.isArray(data.projects)) projects = data.projects;
  } catch (e){
    console.error('Failed to load projects.json', e);
    loading.textContent = 'Could not load projects.json';
    return;
  }

  const project = projects.find(p=>p.id === id);
  if (!project){
    loading.textContent = `Project "${id}" not found.`;
    return;
  }

  // render
  loading.remove();
  const el = tmpl.content.cloneNode(true);
  el.querySelector('#project-main-image').src = project.image || 'https://via.placeholder.com/1200x700?text=No+image';
  el.querySelector('#project-main-image').alt = project.title + ' screenshot';
  el.querySelector('#project-title').textContent = project.title + (project.year ? ` — ${project.year}` : '');
  el.querySelector('#project-sub').textContent = project.description || '';

  const tagsWrap = el.querySelector('#project-tags');
  (project.tags || []).forEach(t=>{
    const b = document.createElement('button');
    b.className = 'tag';
    b.textContent = t;
    tagsWrap.appendChild(b);
  });

  // links
  const linksWrap = el.querySelector('#project-links');
  const links = project.links || {};
  function createLink(href, text){
    const a = document.createElement('a'); a.href = href; a.textContent = text; a.target = '_blank'; a.style.marginRight = '12px';
    return a;
  }
  if (links.play) linksWrap.appendChild(createLink(links.play, 'Play / Demo'));
  if (links.download) linksWrap.appendChild(createLink(links.download, 'Download'));
  if (links.repo) linksWrap.appendChild(createLink(links.repo, 'Repo'));
  if (links.video) linksWrap.appendChild(createLink(links.video, 'Video'));

  // description (support simple newlines -> paragraphs)
  const descWrap = el.querySelector('#project-desc');
  const longDesc = project.long_description || project.description || '';
  if (longDesc){
    longDesc.split(/\\n\\s*\\n/).forEach(par => {
      const p = document.createElement('p');
      p.style.marginTop = '8px';
      p.style.color = 'var(--muted)';
      p.textContent = par.trim();
      descWrap.appendChild(p);
    });
  }

  // gallery
  const gallery = el.querySelector('#project-gallery');
  (project.images || []).forEach(src=>{
    const img = document.createElement('img');
    img.src = src;
    img.alt = project.title + ' additional';
    img.style.width = '260px';
    img.style.height = '150px';
    img.style.objectFit = 'cover';
    img.style.borderRadius = '8px';
    gallery.appendChild(img);
  });

  // credits
  const credits = el.querySelector('#project-credits');
  if (project.credits){
    credits.textContent = `Credits: ${project.credits}`;
  }

  root.appendChild(el);
})();