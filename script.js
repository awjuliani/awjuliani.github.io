// All navigation and content is rendered at build time. Only the controls need JS.
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const theme = document.querySelector('#theme');
const options = document.querySelector('#themes');

function openMenu(open) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
}

function openThemes(open) {
  theme.setAttribute('aria-expanded', open);
  options.hidden = !open;
}

menu.onclick = () => {
  openThemes(false);
  const open = !nav.classList.contains('open');
  openMenu(open);
  if (open) nav.querySelector('a').focus();
};
theme.onclick = () => {
  openMenu(false);
  openThemes(options.hidden);
};

function closeOutside(event) {
  if (!event.target.closest('#menu, #nav')) openMenu(false);
  if (!event.target.closest('.appearance')) openThemes(false);
}
document.addEventListener('click', closeOutside);
document.addEventListener('focusin', closeOutside);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (nav.classList.contains('open')) {
    openMenu(false);
    menu.focus();
  }
  if (!options.hidden) {
    openThemes(false);
    theme.focus();
  }
});

const system = matchMedia('(prefers-color-scheme: dark)');
const root = document.documentElement;
function updateTheme() {
  const mode = root.dataset.theme;
  root.classList.toggle('dark', mode === 'system' ? system.matches : mode === 'dark');
  theme.title = 'Appearance (' + mode + ')';
  theme.setAttribute('aria-label', theme.title);
  for (const button of options.children) {
    button.setAttribute('aria-pressed', button.dataset.theme === mode);
  }
}
system.addEventListener('change', updateTheme);
updateTheme();
for (const button of options.children) {
  button.onclick = () => {
    root.dataset.theme = button.dataset.theme;
    try { localStorage.setItem('appearance', root.dataset.theme); } catch {}
    updateTheme();
    openThemes(false);
    theme.focus();
  };
}

const filters = document.querySelectorAll('.filters button');
for (const button of filters) {
  button.onclick = () => {
    for (const other of filters) other.setAttribute('aria-pressed', other === button);
    document.querySelector('#selected .cards').classList.toggle('grouped', !button.value);
    for (const group of document.querySelectorAll('.work-group')) {
      group.hidden = !!button.value && group.dataset.type !== button.value;
    }
  };
}

const search = document.querySelector('input[type=search]');
if (search) {
  const entries = [...document.querySelectorAll('.list a')];
  const filter = () => {
    const query = search.value.trim().toLowerCase();
    for (const entry of entries) {
      entry.hidden = !entry.textContent.toLowerCase().includes(query);
    }
    document.querySelector('#empty').hidden = entries.some(entry => !entry.hidden);
  };
  search.addEventListener('input', filter);
  filter();
}

const libraryViews = document.querySelectorAll('.library-tools button');
for (const button of libraryViews) {
  button.onclick = () => {
    for (const other of libraryViews) other.setAttribute('aria-pressed', other === button);
    document.querySelector('.library').classList.toggle('shelf', button.value === 'shelf');
  };
}
