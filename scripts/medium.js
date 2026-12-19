import { SaxesParser } from 'saxes';

// Only the metadata reaches the site. Never embed article HTML from the feed.
function mediumUrl(link) {
  const url = new URL(link);
  if (url.protocol !== 'https:' || !/^(?:[\w-]+\.)*medium\.com$/.test(url.hostname)) {
    throw new Error('Unexpected Medium URL');
  }
  return url.origin + url.pathname;
}

function postFromItem(item) {
  const id = item.guid?.split('/').pop();
  if (!/^[a-f0-9]{8,32}$/.test(id) || !item.title?.trim()) throw new Error('Invalid Medium item');
  const title = item.title.trim();
  const slug = title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') || id;
  const post = {
    id, title, date: new Date(item.pubDate).toISOString(), slug, link: mediumUrl(item.link)
  };
  const html = item['content:encoded'] || item.description || '';
  const source = html.match(/<img\b[^>]*?\bsrc=["'](https:\/\/cdn-images-\d+\.medium\.com\/[^"']+)["']/i)?.[1];
  if (source) post.image = mediumUrl(source).replace(/\/max\/\d+\//, '/max/640/');
  return post;
}

export function parseFeed(xml) {
  const posts = [];
  const parser = new SaxesParser();
  let item, field;
  parser.on('opentag', tag => {
    if (tag.name === 'item') item = Object.create(null);
    field = tag.name;
  });
  function append(text) {
    if (item && field) item[field] = (item[field] || '') + text;
  }
  parser.on('text', append);
  parser.on('cdata', append);
  parser.on('closetag', tag => {
    if (tag.name === 'item') {
      posts.push(postFromItem(item));
      item = null;
    }
    field = null;
  });
  parser.write(xml).close();
  if (!posts.length) throw new Error('Empty Medium feed');
  return posts;
}

// Medium returns a rolling window. Preserve published slugs and local artwork.
export function mergePosts(...sources) {
  const posts = new Map();
  const paths = new Set();
  for (const post of sources.flat()) {
    if (posts.has(post.id)) continue;
    const copy = { ...post };
    if (paths.has(postPath(copy))) copy.slug += '-' + copy.id;
    paths.add(postPath(copy));
    posts.set(post.id, copy);
  }
  return [...posts.values()].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

export function postPath(post) {
  if (!/^[\w-]+$/.test(post.slug) || !Number.isFinite(Date.parse(post.date))) {
    throw new Error('Invalid post slug or date for ' + post.title);
  }
  return '/blog/' + new Date(post.date).getUTCFullYear() + '/' + post.slug + '/';
}

export async function fetchPosts(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return parseFeed(await response.text());
  } catch (error) {
    console.warn('Medium unavailable. Keeping the existing archive.', error.message);
    return [];
  }
}
