const explorer = document.querySelector('.project-explorer');
const stage = explorer.querySelector('.orbit-stage');
const currentLink = explorer.querySelector('.orbit-current');
const projects = Array.from(document.querySelectorAll('.project-grid .project-card img'), image => {
  const card = image.closest('.project-card');
  const title = card.querySelector('h3').firstChild.textContent.trim();
  const media = image.cloneNode();
  media.classList.remove('media');
  media.draggable = false;

  const tile = document.createElement('a');
  tile.className = 'orbit-card';
  tile.href = card.href;
  tile.draggable = false;
  tile.setAttribute('aria-label', title);
  tile.append(media);
  stage.append(tile);
  return { title, tile };
});

const initialProject = projects.findIndex(project => project.tile.pathname.endsWith('/apple-picking-robot.html'));
let current = Math.max(0, initialProject);

function showProject(step) {
  const count = projects.length;
  const middle = Math.floor(count / 2);
  current = (current + step + count) % count;

  projects.forEach(({ tile }, index) => {
    const offset = (index - current + middle + count) % count - middle;
    const distance = Math.abs(offset);
    tile.style.setProperty('--offset', offset);
    tile.style.setProperty('--distance', distance);
    tile.style.setProperty('--depth', count - distance);
    tile.style.setProperty('--visibility', [1, 0.72, 0.32][distance] ?? 0);
    tile.toggleAttribute('data-current', distance === 0);
    tile.inert = distance > 1;
    tile.tabIndex = distance === 0 ? 0 : -1;
  });

  currentLink.href = projects[current].tile.href;
  currentLink.textContent = projects[current].title + ' ↗';
}

explorer.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => showProject(Number(button.dataset.step)));
});

explorer.addEventListener('keydown', event => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  const focusedTile = stage.contains(document.activeElement);
  showProject(step);
  if (focusedTile) projects[current].tile.focus({ preventScroll: true });
});

let pointerStart;
let preventLink = false;
stage.addEventListener('pointerdown', event => {
  preventLink = false;
  pointerStart = event.isPrimary && event.button === 0 ? event : undefined;
});

stage.addEventListener('pointerup', event => {
  if (pointerStart?.pointerId !== event.pointerId) return;
  const deltaX = event.clientX - pointerStart.clientX;
  const deltaY = event.clientY - pointerStart.clientY;
  pointerStart = undefined;
  if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
  preventLink = true;
  showProject(deltaX < 0 ? 1 : -1);
});

stage.addEventListener('pointercancel', () => {
  pointerStart = undefined;
});

stage.addEventListener('click', event => {
  if (preventLink && event.detail > 0) event.preventDefault();
  preventLink = false;
});

showProject(0);
explorer.hidden = false;
