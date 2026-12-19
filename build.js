import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { parse } from 'yaml';
import { marked } from 'marked';
import bibtex from '@orcid/bibtex-parse-js';
import { layout, escape as e } from './templates/layout.js';
import { about, homepage, projects, publications, redirect, row, talks, writing } from './templates/pages.js';
import { postPath } from './scripts/medium.js';
import { readingGroups } from './templates/books.js';

const read = file => readFileSync(file, 'utf8');
const data = name => parse(read('content/' + name + '.yml'));
const site = data('site');
// The user site must stay on github.io so project sites keep their original URLs.
if (existsSync('CNAME')) throw new Error('Set the custom domain only in awjuliani/arthurjuliani.com.');
site.url = 'https://arthurjuliani.com';

function publication({ citationKey: id, entryTags: fields }) {
  const p = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key.toLowerCase(), value]));
  const link = p.html || p.url || (p.doi && 'https://doi.org/' + p.doi);
  if (!id || !p.title || !p.author || !/^\d{4}$/.test(p.year) || !link) {
    throw new Error(`Check ${id} in publications.bib. A title, author, year, and html, url or doi are required.`);
  }
  const authors = p.author.split(/\s+and\s+/i).map(author =>
    author === 'others' ? 'et al.' : author.split(/,\s*/).reverse().join(' ')).join(', ');
  return {
    id, link, authors, title: p.title.replace(/[{}]/g, ''), year: p.year,
    venue: p.journal || p.booktitle || p.school || p.publisher || p.note || '',
    image: p.preview && '/assets/img/publication_preview/' + p.preview
  };
}

const papers = bibtex.toJSON(read('content/publications.bib'))
  .filter(entry => entry.entryTags).map(publication).sort((a, b) => b.year - a.year);
const { projects: software } = data('projects');
const posts = data('writing').sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
const collections = { paper: papers, project: software, essay: posts };

for (const [type, items] of Object.entries(collections)) {
  const ids = new Set();
  for (const item of items) {
    if (!item.id || ids.has(item.id)) throw new Error(`Missing or duplicate ${type} id: ${item.id}`);
    ids.add(item.id);
    if (!item.title || !/^https?:\/\//.test(item.link)) throw new Error('Invalid title or link for ' + item.id);
    if (item.image && !item.image.startsWith('https://') && !existsSync('.' + item.image)) {
      throw new Error('Missing image for ' + item.id + ': ' + item.image);
    }
  }
}

// Collect every page before replacing the generated directory.
const files = new Map();
const sitemap = [];
function add(path, contents) {
  const filename = path.endsWith('/') ? path + 'index.html' : path;
  if (files.has(filename)) throw new Error('Duplicate output: ' + filename);
  files.set(filename, contents);
}
function page(path, body, heading) {
  add(path, layout(site, path, body, heading));
  if (path !== '/404.html') sitemap.push(site.url + path);
}

page('/', homepage(site, data('featured'), collections));
page('/about/', about(site, marked.parse(read('content/about.md'))));
page('/publications/', publications(papers));
page('/projects/', projects(software));
page('/talks/', talks(data('talks').talks));
page('/groups/', readingGroups(data('reading-groups').books));
const profiles = {
  Email: site.links.Email.replace('mailto:', ''), CV: 'Curriculum vitae (PDF)',
  'Google Scholar': 'Publications and citations', LinkedIn: site.name
};
page('/socials/', `<div class="list">${Object.entries(site.links).map(([label, link]) =>
  row(link, label, profiles[label] || new URL(link).pathname.slice(1))).join('\n')}</div>`, 'Links');
page('/404.html', '<p>We couldn’t find this page. <a href="/">Return home</a>.</p>', 'Page not found');

page('/blog/', writing(site, posts));
for (const year of new Set(posts.map(p => p.date.slice(0, 4)))) {
  page('/blog/' + year + '/', writing(site, posts, year), 'Writing · ' + year);
}
// Keep Jekyll's second page and individual post URLs working.
page('/blog/page/2/', writing(site, posts.slice(5), 'earlier'), 'Earlier writing');
for (const post of posts) add(postPath(post), redirect(post));
add('/blog/archive.yml', read('content/writing.yml'));

// Preserve IDs for readers subscribed to the original Atom feed.
const legacy = 'https://awjuliani.github.io';
const entries = posts.map(post => `<entry>
    <title>${e(post.title)}</title>
    <id>${legacy + postPath(post).slice(0, -1)}</id>
    <link href="${e(post.link)}"/>
    <updated>${new Date(post.date).toISOString()}</updated>
  </entry>`);
add('/feed.xml', `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
  <id>${legacy}/feed.xml</id>
  <title>${e(site.name)} · Writing</title>
  <author><name>${e(site.name)}</name></author>
  <link rel="self" href="${legacy}/feed.xml"/>
  <link href="${site.url}/blog/"/>
  <updated>${new Date(posts[0].date).toISOString()}</updated>
  ${entries.join('\n  ')}
</feed>\n`);
add('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${sitemap.map(url => '<url><loc>' + e(url) + '</loc></url>').join('\n  ')}
</urlset>\n`);
add('/robots.txt', `User-agent: *\nDisallow:\n\nSitemap: ${site.url}/sitemap.xml\n`);
add('/.nojekyll', '');

rmSync('_site', { recursive: true, force: true });
for (const [path, contents] of files) {
  mkdirSync(dirname('_site' + path), { recursive: true });
  writeFileSync('_site' + path, contents);
}
for (const file of ['style.css', 'script.js', 'assets']) {
  cpSync(file, '_site/' + file, { recursive: true, filter: path => !path.includes('/.') });
}
console.log(`Built ${sitemap.length} pages, ${papers.length} papers and ${posts.length} essays in _site/.`);
