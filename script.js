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

async function loadJSON(path) {
  const response = await fetch(path, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return response.json();
}

function renderProjects(items = []) {
  const grid = document.getElementById('project-grid');
  if (!items.length) {
    grid.innerHTML = '<p class="loading-message">No projects published yet. Add your first one in the admin dashboard!</p>';
    return;
  }
  grid.innerHTML = items.map((item, index) => `
    <a class="project-card ${['project-blue','project-yellow','project-pink'][index % 3]}" href="project.html?project=${encodeURIComponent(item.slug || '')}">
      <div class="project-top"><span>PROJECT ${String(index + 1).padStart(3, '0')}</span><span class="project-icon">✳</span></div>
      ${item.image ? `<img class="project-image" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}">` : '<div class="project-illustration">✳</div>'}
      <h3>${escapeHTML(item.title)}</h3>
      <p class="project-description">${escapeHTML(item.description)}</p>
      <span class="tag">${escapeHTML(item.category || 'PROJECT')}</span>
      <span class="project-open">OPEN PROJECT LOG ↗</span>
    </a>`).join('');
}

function renderAchievements(items = []) {
  const grid = document.getElementById('achievement-grid');
  if (!grid) return;
  if (!items.length) {
    grid.innerHTML = '<p class="loading-message">No achievements added yet. This space is waiting for your milestones!</p>';
    return;
  }
  grid.innerHTML = items.map((item, index) => `
    <article class="achievement-card ${['achievement-blue','achievement-yellow','achievement-pink'][index % 3]}">
      <div class="achievement-top"><span>MILESTONE ${String(index + 1).padStart(3, '0')}</span><span>✦</span></div>
      ${item.image ? `<img class="achievement-image" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title || 'Achievement image')}" loading="lazy">` : '<div class="achievement-illustration">✦</div>'}
      <div class="achievement-meta">${escapeHTML(item.date || '')}${item.organization ? ` · ${escapeHTML(item.organization)}` : ''}</div>
      <h3>${escapeHTML(item.title || 'Achievement')}</h3>
      <p>${escapeHTML(item.description || '')}</p>
    </article>`).join('');
}

function renderJournal(items = []) {
  const list = document.getElementById('journal-list');
  if (!items.length) {
    list.innerHTML = '<p class="loading-message">No learning notes yet. Add one from the dashboard!</p>';
    return;
  }
  list.innerHTML = items.map((item, index) => `
    <article class="log-entry">
      <span class="log-date">${escapeHTML(item.date || `NOTE ${index + 1}`)}</span>
      <div><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.description)}</p></div>
      <span class="log-state">${escapeHTML(item.status || 'LEARNING')}</span>
    </article>`).join('');
}

function renderThoughts(items = []) {
  const grid = document.getElementById('thought-grid');
  if (!items.length) {
    grid.innerHTML = '<p class="loading-message">No thoughts posted yet. Add one whenever you feel like it.</p>';
    return;
  }
  grid.innerHTML = items.map((item, index) => `
    <blockquote>${escapeHTML(item.text)}<cite>${escapeHTML(item.note || 'NOTE TO SELF')}</cite></blockquote>`).join('');
}

async function loadSite() {
  try {
    const [projects, journal, thoughts, site, achievements] = await Promise.all([
      loadJSON('/content/projects.json'),
      loadJSON('/content/journal.json'),
      loadJSON('/content/thoughts.json'),
      loadJSON('/content/site.json'),
      loadJSON('/content/achievements.json')
    ]);
    renderProjects(projects.projects);
    renderJournal(journal.entries);
    renderThoughts(thoughts.thoughts);
    renderAchievements(achievements.entries);

    if (site.now_title) document.getElementById('now-title').textContent = site.now_title;
    if (site.now_text) document.getElementById('now-text').textContent = site.now_text;
    if (site.updated) document.getElementById('now-updated').textContent = `UPDATED: ${site.updated}`;
    if (site.contact_email) {
      document.getElementById('contact-line').innerHTML =
        `✉ SAY HELLO: <a href="mailto:${escapeHTML(site.contact_email)}">${escapeHTML(site.contact_email)}</a>`;
    } else {
      document.getElementById('contact-line').textContent = '✦ SAY HELLO SOMETIME';
    }

    // Apply dashboard design settings. Only accept six-digit hex colours and known fonts.
    const design = site.design || {};
    const root = document.documentElement;
    const validHex = value => /^#[0-9a-fA-F]{6}$/.test(value || '');
    const setColour = (key, value) => {
      if (validHex(value)) root.style.setProperty(key, value);
    };
    setColour('--site-background', design.background);
    setColour('--site-ink', design.ink);
    setColour('--site-accent', design.accent);
    setColour('--site-highlight', design.highlight);

    const displayFonts = ['Space Grotesk', 'DM Sans', 'Playfair Display', 'Fraunces'];
    const bodyFonts = ['DM Sans', 'Space Grotesk', 'Georgia', 'Arial'];
    if (displayFonts.includes(design.display_font)) {
      root.style.setProperty('--site-display-font', `'${design.display_font}', sans-serif`);
    }
    if (bodyFonts.includes(design.body_font)) {
      root.style.setProperty('--site-body-font',
        ['Georgia', 'Arial'].includes(design.body_font) ? design.body_font : `'${design.body_font}', sans-serif`);
    }
  } catch (error) {
    console.error(error);
    document.querySelectorAll('.loading-message').forEach(node => {
      node.textContent = 'Content could not load just now. Please refresh in a moment.';
    });
  }
}
loadSite();
