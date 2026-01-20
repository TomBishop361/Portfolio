// Listing renderer: loads projects.json and builds cards.
// Cards now link to project.html?id=PROJECT_ID so each project has its own page.
(async function(){
  const projectsEl = document.getElementById('projects');
  const tmpl = document.getElementById('project-card');
  const searchInput = document.getElementById('search');
  const tagFilterEl = document.getElementById('tag-filter');
  const yearEl = document.getElementById('year');
  yearEl.textContent = new Date().getFullYear();

  let projects = [];
  try {
    const res = await fetch('projects.json', {cache: "no-store"});
    projects = await res.json();
    if (projects && Array.isArray(projects.projects)) {
      projects = projects.projects;
    } else {
      console.error("projects.json missing `projects` array");
      projects = [];
    }
  } catch (e) {
    console.error("Could not load projects.json", e);
    projects = [];
  }

  // collect tags
  const allTags = Array.from(new Set(projects.flatMap(p => p.tags || [])));
  let activeTag = null;

  function renderTagButtons(){
    tagFilterEl.innerHTML = '';
    const allBtn = document.createElement('button');
    allBtn.className = 'tag' + (activeTag===null? ' active':'');
    allBtn.textContent = 'All';
    allBtn.addEventListener('click', ()=> { activeTag = null; render(); renderTagButtons(); });
    tagFilterEl.appendChild(allBtn);

    allTags.forEach(t=>{
      const b = document.createElement('button');
      b.className = 'tag' + (activeTag===t? ' active':'');
      b.textContent = t;
      b.addEventListener('click', ()=> { activeTag = t; render(); renderTagButtons(); });
      tagFilterEl.appendChild(b);
    });
  }

  function createCard(project){
    const el = tmpl.content.cloneNode(true);
    const article = el.querySelector('.card');
    const img = el.querySelector('.card-image');
    const title = el.querySelector('.card-title');
    const desc = el.querySelector('.card-desc');
    const tagsWrap = el.querySelector('.card-tags');
    const linksWrap = el.querySelector('.card-links');

    img.src = project.image || 'https://via.placeholder.com/1200x700?text=No+image';
    img.alt = project.title + ' screenshot';
    title.textContent = project.title + (project.year ? ` — ${project.year}` : '');
    desc.textContent = project.description || '';

    // Wrap image and title in a link to the project page
    const projectUrl = `project.html?id=${encodeURIComponent(project.id)}`;
    // make image clickable
    const imgParent = img.parentElement;
    const a1 = document.createElement('a'); a1.href = projectUrl; a1.title = project.title;
    a1.appendChild(img.cloneNode(true));
    imgParent.innerHTML = '';
    imgParent.appendChild(a1);

    // make title clickable
    const a2 = document.createElement('a'); a2.href = projectUrl; a2.textContent = title.textContent;
    a2.className = 'project-link';
    title.innerHTML = '';
    title.appendChild(a2);

    (project.tags || []).forEach(t=>{
      const span = document.createElement('span');
      span.className = 'tag';
      span.textContent = t;
      span.addEventListener('click', ()=>{
        activeTag = t;
        render();
        renderTagButtons();
      });
      tagsWrap.appendChild(span);
    });

    const links = project.links || {};
    if (links.play) {
      const a = document.createElement('a'); a.href = links.play; a.textContent = 'Play/Demo'; a.target='_blank'; linksWrap.appendChild(a);
    }
    if (links.repo) {
      const a = document.createElement('a'); a.href = links.repo; a.textContent = 'Repo'; a.target='_blank'; linksWrap.appendChild(a);
    }
    if (links.video) {
      const a = document.createElement('a'); a.href = links.video; a.textContent = 'Video'; a.target='_blank'; linksWrap.appendChild(a);
    }

    return el;
  }

  function render(){
    const q = (searchInput.value || '').trim().toLowerCase();
    projectsEl.innerHTML = '';
    const filtered = projects.filter(p=>{
      if (activeTag && !(p.tags || []).includes(activeTag)) return false;
      if (!q) return true;
      const hay = (p.title + ' ' + (p.description||'') + ' ' + (p.tags||[]).join(' ')).toLowerCase();
      return hay.includes(q);
    });

    if (filtered.length === 0){
      projectsEl.innerHTML = '<p style="color:var(--muted)">No projects yet — add entries to <code>projects.json</code> to show them here.</p>';
      return;
    }
    const frag = document.createDocumentFragment();
    filtered.forEach(p=>{
      frag.appendChild(createCard(p));
    });
    projectsEl.appendChild(frag);
  }

  searchInput.addEventListener('input', render);
  renderTagButtons();
  render();

})();