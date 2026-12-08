function mediaURL(path){if(!path)return '';if(/^(https?:)?\\/\\//i.test(path)||path.startsWith('data:'))return path;const clean=String(path).replace(/^\\.\\//,'').replace(/^\\/+/, '');const first=window.location.pathname.split('/').filter(Boolean)[0]||'';return `/${first?first+'/':''}${clean}`;}\nconst escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
async function loadJSON(path){const response=await fetch(path,{cache:'no-store'});if(!response.ok)throw new Error('Could not load '+path);return response.json();}
async function loadProject(){
  const slug=new URLSearchParams(window.location.search).get('project');
  const [projectData,journalData]=await Promise.all([loadJSON('./content/projects.json'),loadJSON('./content/project-journals.json')]);
  const project=(projectData.projects||[]).find(item=>item.slug===slug);
  const title=document.getElementById('project-title');
  const list=document.getElementById('project-entry-list');
  if(!project){title.textContent='Project not found';document.getElementById('project-description').textContent='This project link may have changed. Head back to the Experiment Zone to explore the archive.';list.innerHTML='';return;}
  document.title=project.title+' | Tivya';
  title.textContent=project.title;
  document.getElementById('project-category').textContent=project.category||'PROJECT ARCHIVE';
  document.getElementById('project-description').textContent=project.description||'';
  const journal=(journalData.projects||[]).find(item=>item.slug===slug);
  const entries=(journal&&journal.entries)||[];
  if(!entries.length){list.innerHTML='<div class="project-empty">No entries here yet. This is where the experiments will be documented as they happen — first attempts, photos, things that worked, things that did not, and what comes next.</div>';return;}
  list.innerHTML=entries.map((entry,index)=>'<article class="project-entry"><span class="log-date">'+escapeHTML(entry.date||('ENTRY '+(index+1)))+'</span><div><h3>'+escapeHTML(entry.title||'Untitled entry')+'</h3><p>'+escapeHTML(entry.description||'')+'</p>'+(entry.image?'<img src="'+escapeHTML(mediaURL(entry.image))+'" alt="'+escapeHTML(entry.title||'Project photo')+'" loading="lazy">':'')+(entry.status?'<p class="log-state">'+escapeHTML(entry.status)+'</p>':'')+'</div></article>').join('');
}
loadProject().catch(error=>{console.error(error);document.getElementById('project-title').textContent='Could not load this project';document.getElementById('project-entry-list').textContent='Please refresh in a moment.';});