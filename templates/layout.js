import { readFileSync } from 'node:fs';
import { icon } from './icons.js';

const navigation = {
  '/': 'Home', '/publications/': 'Publications', '/blog/': 'Writing',
  '/projects/': 'Projects', '/talks/': 'Talks', '/groups/': 'Reading groups', '/about/': 'About'
};

const logo = readFileSync('assets/branching-mind.svg', 'utf8').replace(/<style>.*?<\/style>/, '');

export function escape(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function analytics(id) {
  if (!id || process.env.NODE_ENV !== 'production') return '';
  if (!/^G-[A-Z0-9]+$/.test(id)) throw new Error('Invalid analytics ID in content/site.yml');
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){ dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', '${id}');
  </script>`;
}

export function layout(site, path, body, heading = navigation[path]) {
  const home = path === '/';
  const name = `${site.name}, ${site.degree}`;
  const title = home ? name : `${heading} | ${name}`;
  const url = site.url + path;
  const image = site.url + '/assets/img/og-card.png';
  const author = {
    '@context': 'https://schema.org', '@type': 'Person', name: site.name,
    honorificSuffix: site.degree, url: site.url, jobTitle: site.role,
    affiliation: { '@type': 'Organization', name: site.institute, url: site.instituteUrl },
    sameAs: Object.values(site.links).filter(link => link.startsWith('https://'))
  };
  const nav = Object.entries(navigation).map(([href, label]) => {
    const active = href === path || (href === '/blog/' && path.startsWith(href));
    return `<a href="${href}"${active ? ' aria-current="page"' : ''}>${label}</a>`;
  });
  const footer = ['Email', 'LinkedIn', 'Medium', 'X'].map(label =>
    `<a href="${escape(site.links[label])}">${label}</a>`);
  return `<!doctype html>
<html lang="en" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(site.description)}">
  <meta name="author" content="${escape(site.name)}">
  ${path === '/404.html' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
  ${path === '/404.html' ? '' : `<script>
    // Preserve this working copy while a visitor still has the old DNS or lacks HTTPS.
    if (location.hostname === 'awjuliani.github.io') {
      const destination = document.querySelector('link[rel="canonical"]').href;
      const logo = new Image();
      logo.onload = () => location.replace(destination + location.search + location.hash);
      logo.src = 'https://arthurjuliani.com/assets/branching-mind.svg';
      setTimeout(() => { logo.onload = null }, 4000);
    }
  </script>`}
  <link rel="icon" type="image/svg+xml" href="/assets/branching-mind.svg">
  <link rel="alternate" type="application/atom+xml" href="/feed.xml" title="Writing">
  <meta property="og:site_name" content="${escape(name)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(site.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escape(title)}">
  <meta name="twitter:description" content="${escape(site.description)}">
  <meta name="twitter:image" content="${image}">
  ${home || path === '/about/' ? `<script type="application/ld+json">${JSON.stringify(author).replaceAll('<','\\u003c')}</script>` : ''}
  <script>
    // Apply appearance before the first paint.
    const html = document.documentElement;
    let preference;
    try { preference = localStorage.getItem('appearance'); } catch {}
    html.dataset.theme = ['dark','light'].includes(preference) ? preference : 'system';
    html.className = (html.dataset.theme === 'system' ? matchMedia('(prefers-color-scheme: dark)').matches : preference === 'dark') ? 'dark' : '';
  </script>
  <link rel="stylesheet" href="/style.css">
  <script src="/script.js" defer></script>
  ${analytics(site.analytics)}
</head>
<body>
  <a href="#main" class="skip">Skip to content</a>
  ${path === '/404.html' ? '' : `<noscript><p class="wrap"><a href="${url}">Visit this page on arthurjuliani.com</a></p></noscript>`}
  <header class="bar wrap">
    <a href="/" aria-label="${escape(name)}, home" class="mark">
      ${logo}${home ? '' : `<span>${escape(name)}</span>`}
    </a>
    <nav id="nav" aria-label="Main">
      ${nav.join('\n      ')}
    </nav>
    <div class="appearance">
      <button id="theme" aria-label="Appearance" aria-expanded="false" aria-controls="themes">${icon('sun')}${icon('moon')}</button>
      <div id="themes" role="group" aria-label="Appearance" hidden>
        <button data-theme="system">System</button>
        <button data-theme="light">Light</button>
        <button data-theme="dark">Dark</button>
      </div>
    </div>
    <button id="menu" aria-controls="nav" aria-expanded="false">Menu ${icon('menu')}${icon('close')}</button>
  </header>
  <main class="wrap" id="main" tabindex="-1">
    ${home ? body : `<section id="archive">
      ${path === '/about/' ? '' : `<h1>${escape(heading)}</h1>`}
      ${body}
    </section>`}
  </main>
  <footer class="wrap">
    <span>© ${new Date().getUTCFullYear()} ${escape(site.name)}</span>
    <div>${footer.join(' ')}</div>
  </footer>
</body>
</html>
`;
}
