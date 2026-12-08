// Load learning entries managed through Pages CMS.
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function mediaURL(path) {
  if (!path) return '';
  if (/^(https?:)?\\/\\//i.test(path) || path.startsWith('data:')) return path;
  const cleanPath = String(path).replace(/^\\.\\//, '').replace(/^\\/+/, '');
  const firstPathPart = window.location.pathname.split('/').filter(Boolean)[0] || '';
  const projectBase = firstPathPart ? `/${firstPathPart}/` : '/';
  if (firstPathPart && cleanPath.startsWith(`${firstPathPart}/`)) return `/${cleanPath}`;
  return `${projectBase}${cleanPath}`;
}

async function loadLearningLog() {
  const list = document.getElementById('learning-list');
  try {
    const response = await fetch('./content/journal.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load learning notes');
    const data = await response.json();
    const entries = data.entries || [];
    if (!entries.length) {
      list.innerHTML = '<p class="loading-message">No learning notes yet. Add one from Pages CMS!</p>';
      return;
    }
    list.innerHTML = entries.map((item, index) => `
      <article class="experience-card learning-entry">
        <div class="experience-meta"><span>${escapeHTML(item.date || `NOTE ${index + 1}`)}</span><span>${escapeHTML(item.status || 'LEARNING')}</span></div>
        <h3>${escapeHTML(item.title || 'Untitled note')}</h3>
        ${item.description ? `<p>${escapeHTML(item.description)}</p>` : ''}
        ${item.image ? `<img class="experience-image" src="${escapeHTML(mediaURL(item.image))}" alt="${escapeHTML(item.title || 'Learning log image')}">` : ''}
      </article>`).join('');
  } catch (error) {
    console.error(error);
    list.innerHTML = '<p class="loading-message">Learning notes could not load just now. Please refresh in a moment.</p>';
  }
}
loadLearningLog();