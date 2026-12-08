// Smooth scrolling and content loading for Tivya's personal website.
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

// Make uploaded images work both on a custom domain and on GitHub project pages.
function assetURL(path) {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return path.startsWith('/') ? `.${path}` : path;
}

// Convert uploaded-media paths to work on GitHub Pages project sites
// (for example /Tivya-in-motion/) as well as on a custom domain.
function mediaURL(path) {
  if (!path) return '';
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:')) return path;
  const cleanPath = String(path).replace(/^\.\//, '').replace(/^\/+/, '');
  const firstPathPart = window.location.pathname.split('/').filter(Boolean)[0] || '';
  const projectBase = firstPathPart ? `/${firstPathPart}/` : '/';
  if (firstPathPart && cleanPath.startsWith(`${firstPathPart}/`)) return `/${cleanPath}`;
  return `${projectBase}${cleanPath}`;
}

async function loadJSON(path) {
  const response = await fetch(path, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return response.json();
}

function renderProjects(items = []) {
  const grid = document.getElementById('project-grid');
  if (!grid) return;
  if (!items.length) {
    grid.innerHTML = '<p class="loading-message">No projects published yet. Add your first one in the admin dashboard!</p>';
    return;
  }
  grid.innerHTML = items.map((item, index) => `
    <a class="project-card ${['project-blue','project-yellow','project-pink'][index % 3]}" href="./project.html?project=${encodeURIComponent(item.slug || '')}">
      <div class="project-top"><span>PROJECT ${String(index + 1).padStart(3, '0')}</span><span class="project-icon">✳</span></div>
      ${item.image ? `<img class="project-image" src="${escapeHTML(mediaURL(item.image))}" alt="${escapeHTML(item.title)}">` : '<div class="project-illustration">✳</div>'}
      <h3>${escapeHTML(item.title)}</h3>
      <p class="project-description">${escapeHTML(item.description)}</p>
      <span class="tag">${escapeHTML(item.category || 'PROJECT')}</span>
      <span class="project-open">OPEN PROJECT →</span>
    </a>`).join('');
}

function renderJournal(items = []) {
  const list = document.getElementById('journal-list');
  if (!list) return; // The homepage links to the dedicated Learning Log page.
  if (!items.length) {
    list.innerHTML = '<p class="loading-message">No learning notes yet. Add one from the dashboard!</p>';
    return;
  }
  list.innerHTML = items.map((item, index) => `
    <article class="log-entry">
      <span class="log-date">${escapeHTML(item.date || `NOTE ${index + 1}`)}</span>
      <div><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.description)}</p>${item.image ? `<img class="journal-image" src="${escapeHTML(mediaURL(item.image))}" alt="${escapeHTML(item.title)}">` : ''}</div>
      <span class="log-state">${escapeHTML(item.status || 'LEARNING')}</span>
    </article>`).join('');
}

function renderThoughts(items = []) {
  const grid = document.getElementById('thought-grid');
  if (!grid) return;
  if (!items.length) {
    grid.innerHTML = '<p class="loading-message">No thoughts posted yet. Add one whenever you feel like it.</p>';
    return;
  }
  grid.innerHTML = items.map((item, index) => `
    <blockquote>${escapeHTML(item.text)}<cite>${escapeHTML(item.note || 'NOTE TO SELF')}</cite></blockquote>`).join('');
}


function renderExperiences(items = []) {
  const list = document.getElementById('experience-list');
  if (!list) return;
  if (!items.length) {
    list.innerHTML = '<p class="loading-message">No experiences added yet. Add one from the dashboard!</p>';
    return;
  }
  list.innerHTML = items.map(item => `
    <article class="experience-card">
      <div class="experience-meta"><span>${escapeHTML(item.date || '')}</span><span>${escapeHTML(item.type || 'EXPERIENCE')}</span></div>
      <h3>${escapeHTML(item.title)}</h3>
      <p>${escapeHTML(item.description)}</p>
    </article>`).join('');
}

async function loadSite() {
  // Load each content file independently so one missing file cannot hide the
  // rest of the homepage (projects, learning log, quotes, contact details, etc.).
  const jobs = [
    ['projects', './content/projects.json'],
    ['journal', './content/journal.json'],
    ['thoughts', './content/thoughts.json'],
    ['site', './content/site.json'],
    ['experiences', './content/experiences.json']
  ];
  const results = await Promise.allSettled(jobs.map(([, path]) => loadJSON(path)));
  const data = {};
  results.forEach((result, index) => {
    const [key, path] = jobs[index];
    if (result.status === 'fulfilled') {
      data[key] = result.value;
    } else {
      console.error(`Could not load ${path}:`, result.reason);
      const target = key === 'projects' ? document.getElementById('project-grid')
        : key === 'journal' ? document.getElementById('journal-list')
        : key === 'thoughts' ? document.getElementById('thought-grid')
        : key === 'experiences' ? document.getElementById('experience-list') : null;
      if (target) target.innerHTML = '<p class="loading-message">This section could not load just now. Please refresh in a moment.</p>';
    }
  });

  if (data.projects) renderProjects(data.projects.projects || []);
  if (data.journal) renderJournal(data.journal.entries || []);
  if (data.thoughts) renderThoughts(data.thoughts.thoughts || []);
  if (data.experiences) renderExperiences(data.experiences.experiences || []);

  const site = data.site || {};
  const nowTitle = document.getElementById('now-title');
  const nowText = document.getElementById('now-text');
  const nowUpdated = document.getElementById('now-updated');
  if (site.now_title && nowTitle) nowTitle.textContent = site.now_title;
  if (site.now_text && nowText) nowText.textContent = site.now_text;
  if (site.updated && nowUpdated) nowUpdated.textContent = `UPDATED: ${site.updated}`;
  const contactLine = document.getElementById('contact-line');
  if (contactLine) {
    const contactLinks = [];
    if (site.contact_email) contactLinks.push(`<a href="mailto:${escapeHTML(site.contact_email)}">EMAIL</a>`);
    if (site.linkedin_url) contactLinks.push(`<a href="${escapeHTML(site.linkedin_url)}" target="_blank" rel="noopener noreferrer">LINKEDIN</a>`);
    if (site.resume_url) contactLinks.push(`<a href="${escapeHTML(assetURL(site.resume_url))}" target="_blank" rel="noopener noreferrer">RESUME ↗</a>`);
    contactLine.innerHTML = contactLinks.length ? `✦ SAY HELLO: ${contactLinks.join(' · ')}` : '✦ SAY HELLO SOMETIME';
  }

  // Apply dashboard design settings. Only accept six-digit hex colours and known fonts.
  const design = site.design || {};
  const root = document.documentElement;
  const validHex = value => /^#[0-9a-fA-F]{6}$/.test(value || '');
  const setColour = (key, value) => { if (validHex(value)) root.style.setProperty(key, value); };
  setColour('--site-background', design.background);
  setColour('--site-ink', design.ink);
  setColour('--site-accent', design.accent);
  setColour('--site-highlight', design.highlight);
  const displayFonts = ['Space Grotesk', 'DM Sans', 'Playfair Display', 'Fraunces'];
  const bodyFonts = ['DM Sans', 'Space Grotesk', 'Georgia', 'Arial'];
  if (displayFonts.includes(design.display_font)) root.style.setProperty('--site-display-font', `'${design.display_font}', sans-serif`);
  if (bodyFonts.includes(design.body_font)) root.style.setProperty('--site-body-font',
    ['Georgia', 'Arial'].includes(design.body_font) ? design.body_font : `'${design.body_font}', sans-serif`);
}
loadSite();
