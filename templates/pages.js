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
    <div class="links">
      <a href="${e(site.links.CV)}">${icon('file')}CV (PDF)</a>
      <a href="${e(site.links['Google Scholar'])}">${icon('school')}Google Scholar</a>
    </div>
  </div>`;
}

function cover(item) {
  if (!item.image) return '';
  return `<div class="cover"><img loading="lazy" src="${e(item.image)}" alt=""></div>`;
}

const types = { paper: 'Publications', project: 'Projects', essay: 'Writing' };
const headings = { paper: 'Papers', project: 'Projects', essay: 'Essays' };

function selected(type, entry, collections) {
  const item = collections[type]?.find(item => item.id === String(entry[type]));
  if (!item) throw new Error('Unknown entry in content/featured.yml: ' + JSON.stringify(entry));
  const label = entry.label ?? (type === 'essay' ? date(item, { month:'short', year:'numeric' })
    : item.year ?? (item.link_type === 'github' ? 'Open source' : 'Website'));
  return `<a class="${types[type].toLowerCase()}" href="${e(item.link)}">
    ${cover(item)}
    <div class="meta"><span class="work-type">${type}</span><span>${e(label)}</span></div>
    <h3>${e(item.title)}</h3>
    ${item.description ? `<p>${e(item.description)}</p>` : ''}
  </a>`;
}

export function homepage(site, featured, collections) {
  const links = { Email: 'mail', CV: 'file', 'Google Scholar': 'school', GitHub: 'github' };
  const handle = '@' + new URL(site.links.X).pathname.split('/')[1];
  const groups = new Map();
  for (const entry of featured) {
    const keys = Object.keys(types).filter(key => entry[key]);
    if (keys.length !== 1) throw new Error('Expected one paper, project or essay per featured.yml entry');
    const [type] = keys;
    if (!groups.has(type)) groups.set(type, []);
    groups.get(type).push(selected(type, entry, collections));
  }
  const categories = Object.keys(types).filter(type => groups.has(type));
  const rows = Math.max(0, ...categories.map(type => groups.get(type).length));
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
        <a class="x-profile" href="${e(site.links.X)}" aria-label="${e(handle)} on X">${icon('x')}<span>${e(handle)}</span></a>
      </div>
    </div>
  </section>
  <section id="selected">
    <div class="heading">
      <h2>Selected work</h2>
      <div class="filters" role="group" aria-label="Filter selected work">
        <button value="" aria-pressed="true">All</button>
        ${categories.map(type =>
          `<button value="${type}" aria-pressed="false">${types[type]}</button>`).join('\n        ')}
      </div>
    </div>
    <div class="cards grouped" aria-live="polite" style="--rows:${rows}; --columns:${categories.length}">
      ${categories.map(type => `<div class="work-group" data-type="${type}" role="group" aria-label="${headings[type]}">
        <div class="group-title" aria-hidden="true">${headings[type]}</div>
        ${groups.get(type).join('\n        ')}
      </div>`).join('\n      ')}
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

function thumbnail(image, framing) {
  if (!image) return '';
  // Existing small JPEGs are suitable for low-density list views only.
  const small = image.replace(/\.png$/, '.jpg');
  const responsive = image.startsWith('/assets/img/publication_preview/') &&
    small !== image && existsSync('.' + small);
  const sizes = responsive ? ` srcset="${e(small)} 1x, ${e(image)} 2x"` : '';
  const frame = framing ? ` data-frame="${e(framing)}"` : '';
  return `<img class="thumbnail" src="${e(image)}"${sizes}${frame} alt="" loading="lazy">`;
}

export function row(link, label, title, info = '', image = '', framing = '') {
  return `<a href="${e(link)}">
    ${thumbnail(image, framing)}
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

export function talks(items) {
  return `<div class="list illustrated talks">${items.map(({ id, title, event, duration, description }) => {
    const local = `/assets/img/talks/${id}.jpg`;
    const image = existsSync('.' + local) ? local : `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
    const label = [event || 'YouTube', duration].filter(Boolean).join(' · ');
    return row('https://www.youtube.com/watch?v=' + id, label, title, e(description || ''), image);
  }).join('\n')}</div>`;
}

function writingYear(year, posts, showYear) {
  const lessons = posts.filter(p => p.part != null).sort((a, b) => a.part - b.part);
  const articles = posts.filter(p => p.part == null);
  const entries = articles.map(p => p.image
    ? row(p.link, date(p, { dateStyle: 'long' }), p.title, '', p.image, p.framing)
    : shortEntry(p, date(p, { month: 'short', day: 'numeric' }), p.title));
  const series = lessons.length ? `
    <h3>Simple Reinforcement Learning with TensorFlow</h3>
    ${lessons.map(p => shortEntry(p, 'Part ' + p.part, p.title.replace(/^.*?Part [\d.]+(?: - |: )/, ''))).join('\n')}` : '';
  return `<section class="writing-year">
    ${showYear ? `<h2>${e(year)}</h2>` : ''}
    <div class="list illustrated writing">${entries.join('\n')}${series}</div>
  </section>`;
}

function shortEntry(post, label, title) {
  return `<a class="short-entry" href="${e(post.link)}">
    <small>${e(label)}</small><span>${e(title)}</span>${icon('out')}
  </a>`;
}

export function writing(site, posts, selected = '') {
  const years = [...new Set(posts.map(p => p.date.slice(0, 4)))];
  const visible = years.includes(selected) ? [selected] : years;
  const links = ['', ...years].map(year =>
    `<a href="/blog/${year ? year + '/' : ''}"${selected === year ? ' aria-current="page"' : ''}>${year || 'All years'}</a>`);
  const medium = `<a href="${e(site.links.Medium)}">Browse all my writing on Medium ${icon('out')}</a>`;
  return `<p class="writing-intro">A selection of my essays and tutorials. ${medium}</p>
    <div class="years" role="navigation" aria-label="Writing by year">${links.join(' ')}</div>
    ${visible.map(year => writingYear(year, posts.filter(p => p.date.startsWith(year)), year !== selected)).join('\n')}
    <p class="writing-more">${medium}</p>`;
}

export function redirect(post) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>${e(post.title)}</title>
<link rel="canonical" href="${e(post.link)}">
<meta http-equiv="refresh" content="0;url=${e(post.link)}">
</head><body><a href="${e(post.link)}">${e(post.title)}</a></body></html>`;
}
