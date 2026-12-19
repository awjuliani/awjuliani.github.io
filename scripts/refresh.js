import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parse, stringify } from 'yaml';
import { fetchPosts, mergePosts } from './medium.js';

const read = file => parse(readFileSync(file, 'utf8'));
const file = 'content/writing.yml';
const saved = read(file);
const previous = '.previous/blog/archive.yml';
const published = existsSync(previous) ? read(previous) : [];
const recent = await fetchPosts(read('content/site.yml').feed);
const archive = mergePosts(saved, published, recent);
if (archive.length !== saved.length) {
  writeFileSync(file, stringify(archive, { lineWidth: 0 }));
}
console.log(`Medium: ${recent.length} recent posts, ${archive.length} in archive.`);
