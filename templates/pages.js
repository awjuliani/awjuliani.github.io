import { existsSync } from 'node:fs';
import { icon } from './icons.js';
import { escape as e } from './layout.js';

const date = (post, format) => new Date(post.date).toLocaleDateString('en-US', { timeZone: 'UTC', ...format });
const name = site => `<h1 class="name">${e(site.name)}<span>, ${e(site.degree)}</span></h1>`;

export function about(site, biography) {
  return `<div class="about">
    <img alt="${e(site.name)}" src="/assets/img/prof_pic.jpeg" width="140" height="140">
    ${name(site)}
    ${biography}
  </div>`;
}

function cover(item) {
  if (!item.image) return '';
  return `<div class="cover"><img loading="lazy" src="${e(item.image)}" alt=""></div>`;
}

const types = { paper: 'Publications', project: 'Projects', essay: 'Writing' };

function selected(entry, collections) {
  const type = Object.keys(types).find(key => entry[key]);
  const item = collections[type]?.find(item => item.id === String(entry[type]));
  if (!item) throw new Error('Unknown entry in content/featured.yml: ' + JSON.stringify(entry));
  const label = entry.label ?? (type === 'essay' ? date(item, { month:'short', year:'numeric' })
    : item.year ?? (item.link_type === 'github' ? 'Open source' : 'Website'));
  return `<a class="${types[type].toLowerCase()}" href="${e(item.link)}">
    ${cover(item)}
    <div class="meta">${type} <span>${e(label)}</span></div>
    <h3>${e(item.title)}</h3>
    ${item.description ? `<p>${e(item.description)}</p>` : ''}
  </a>`;
}

export function homepage(site, featured, collections) {
  const links = { Email: 'mail', CV: 'file', 'Google Scholar': 'school', GitHub: 'github' };
  const categories = Object.entries(types).filter(([key]) => featured.some(entry => entry[key]));
  return `<section class="intro" aria-label="Introduction">
    <div class="identity">
      ${name(site)}
      <div class="byline"><div>${e(site.role)}<br>
        <a href="${e(site.instituteUrl)}">${e(site.institute)}</a>
      </div></div>
    </div>
    <div class="bio">
      <p>${e(site.intro)}</p>
      <div class="links">
        ${Object.entries(links).map(([label, symbol]) =>
          `<a href="${e(site.links[label])}">${icon(symbol)}${label}</a>`).join('\n        ')}
      </div>
    </div>
  </section>
  <section id="selected">
    <div class="heading">
      <h2>Selected work</h2>
      <div class="filters" role="group" aria-label="Filter selected work">
        <button value="" aria-pressed="true">All</button>
        ${categories.map(([,label]) =>
          `<button value="${label.toLowerCase()}" aria-pressed="false">${label}</button>`).join('\n        ')}
      </div>
    </div>
    <div class="cards" aria-live="polite">
      ${featured.map(entry => selected(entry, collections)).join('\n      ')}
    </div>
  </section>`;
}

export function projects(items) {
  return `<div class="cards projects">${items.map(item => `
    <a href="${e(item.link)}">
      ${cover(item)}
      <div class="meta">${item.link_type === 'github' ? 'GitHub' : 'Website'} ${icon('out')}</div>
      <h2>${e(item.title)}</h2><p>${e(item.description)}</p>
    </a>`).join('')}
  </div>`;
}

function thumbnail(image) {
  if (!image) return '';
  // Existing small JPEGs are suitable for low-density list views only.
  const small = image.replace(/\.png$/, '.jpg');
  const responsive = image.startsWith('/assets/img/publication_preview/') &&
    small !== image && existsSync('.' + small);
  const sizes = responsive ? ` srcset="${e(small)} 1x, ${e(image)} 2x"` : '';
  return `<img class="thumbnail" src="${e(image)}"${sizes} alt="" loading="lazy">`;
}

export function row(link, label, title, info = '', image = '') {
  return `<a href="${e(link)}">
    ${thumbnail(image)}
    <div><small>${e(label)}</small> <h2>${e(title)}</h2> ${info ? `<p>${info}</p>` : ''}</div>
    ${icon('out')}
  </a>`;
}

export function publications(papers) {
  return `<input type="search" aria-label="Search publications" placeholder="Search by title, author, venue, or year">
    <div class="list illustrated" aria-live="polite">
      ${papers.map(p => row(p.link, p.year, p.title, `${e(p.authors)}<br> <em>${e(p.venue)}</em>`, p.image)).join('\n      ')}
    </div>
    <p id="empty" role="status" hidden>No matching publications. Try a different title, author, or year.</p>`;
}

export function writing(site, posts) {
  return `<p>Essays on <a href="${e(site.links.Medium)}">Medium</a>.</p>
    <div class="list illustrated">
      ${posts.map(p => row(p.link, date(p, { dateStyle: 'long' }), p.title, '', p.image)).join('\n      ')}
    </div>`;
}

export function redirect(post) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>${e(post.title)}</title>
<link rel="canonical" href="${e(post.link)}">
<meta http-equiv="refresh" content="0;url=${e(post.link)}">
</head><body><a href="${e(post.link)}">${e(post.title)}</a></body></html>`;
}
