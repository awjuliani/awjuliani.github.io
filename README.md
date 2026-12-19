# Legacy links for Arthur W. Juliani’s website

**Make website edits in [awjuliani/arthurjuliani.com](https://github.com/awjuliani/arthurjuliani.com) on main.** This repository keeps the old personal pages available as fallbacks. Their redirects preserve the page, query and fragment once the visitor can reach the new site over HTTPS. Project paths and the 404 page have no redirect. Keep this repository’s GitHub Pages custom domain blank to avoid moving project sites.

Node generates plain HTML in `_site/`. No Ruby, Jekyll, database, or browser framework is required. The site runs on GitHub Pages.

## Preview locally

Use Node 22 or newer and npm. From this directory, run

```sh
npm ci
npm run dev
```

Open [the local site](http://127.0.0.1:4000/). After an edit, run `npm run build` in another terminal and refresh the browser. `npm test` rebuilds the site and checks the pages, links, images, feed, and featured entries. Neither command needs network access after installation. The build replaces `_site/` each time.

## Edit the site

| Change | File |
| --- | --- |
| Introduction, affiliation, contact links, analytics | [content/site.yml](content/site.yml) |
| Full biography | [content/about.md](content/about.md) |
| Homepage selections and order | [content/featured.yml](content/featured.yml) |
| Publications | [content/publications.bib](content/publications.bib) |
| Projects | [content/projects.yml](content/projects.yml) |
| YouTube talks | [content/talks.yml](content/talks.yml) |
| Reading groups | [content/reading-groups.yml](content/reading-groups.yml) |
| Medium archive | [content/writing.yml](content/writing.yml) |
| CV and About portrait | [assets/pdf/juliani_cv.pdf](assets/pdf/juliani_cv.pdf) and [assets/img/prof_pic.jpeg](assets/img/prof_pic.jpeg) |

**Add a paper.** Paste its BibTeX entry into the bibliography. Use a unique citation key, title, author, year, and one of `html`, `url`, or `doi`. Write names with UTF-8 accents. The optional `preview` field names a file in `assets/img/publication_preview/`. Prefer a high-resolution PNG for diagrams. If a same-name JPEG exists, the small publication list can use it on low-density displays. The homepage always uses the specified original.

**Add a project.** Copy an existing block in `projects.yml`, give it a permanent `id`, and set its title, description, link, image path, and link type (`github` or `website`). The project grid crops to squares. The homepage uses 3:2 frames for all work.

**Add a talk.** Set the `title` and YouTube video `id` in `talks.yml`. Optionally include the `event` with year, a quoted `duration` such as `"15:30"`, and a one-sentence `description`. The page uses `assets/img/talks/<id>.jpg` when available and otherwise loads the thumbnail from YouTube.

**Add a reading group.** In `reading-groups.yml`, put the most recent book first. For a repeat reading, add a new `year` at the top of the book’s `readings` list. Personal groups only need a year. Include `host` and `role` for an organization. The optional `motif` selects a cover ornament from `templates/books.js` and defaults to a star.

**Feature an item.** Add or move a line in `featured.yml`. The homepage groups papers, projects, and essays in that order. Entries within each group follow the file order. Use a BibTeX citation key, project ID, or Medium post ID. An optional `label` overrides the default date or project type.

```yaml
- paper: juliani2024study
- project: neuro-nav
  label: Open source
- essay: e905258c0868
```

## Writing and publishing

The [workflow](.github/workflows/deploy.yml) builds and tests pull requests. Pushes to `master` or `main`, manual runs, and a daily check at 09:23 UTC refresh Medium, run the tests, and publish the generated site to the existing `gh-pages` branch. GitHub Pages should serve the root of that branch. Google Analytics loads only in production builds.

Medium supplies a rolling feed. The importer merges new entries with the checked-in archive and the previous deployment’s `blog/archive.yml`. A feed outage leaves existing posts available. Existing IDs keep their local titles, thumbnails and paths. Posts link to Medium, and older local article URLs still redirect there. Automatic imports update the published branch only.

Run `npm run refresh` to add recent entries to `content/writing.yml` locally. Commit that file when featuring an essay, customizing its metadata or keeping a local copy. New posts use Medium’s thumbnail URL by default. To use a local image, put it in `assets/img/writing/` and update the entry’s `image` path. Keep `id`, `slug`, and publication year stable.

Writing thumbnails use a centered 3:2 crop by default. In `content/writing.yml`, add `framing: contain` to show a complete diagram or title slide, or use `framing: top` or `framing: bottom` to keep an off-center subject visible. These settings only affect the Writing archive.

The Writing page groups posts by year. Older entries without an image use a compact date and title. The 2016 TensorFlow tutorials use a numeric `part` to keep the lessons in sequence. To add an older article by hand, copy an entry and set its Medium ID, original title, publication date, slug and link. The build generates the year links automatically.

## Implementation

- [build.js](build.js) reads the source files, renders pages, and generates the sitemap, robots file, Atom feed, and redirects.
- [templates/](templates/) contains the layout, page markup, and inline icons. [style.css](style.css) and [script.js](script.js) handle layout and browser interactions.
- [scripts/](scripts/) contains the optional feed import. [preview.js](preview.js) serves only the generated files on the local machine.

The user site remains at `https://awjuliani.github.io`. Only the separate website project publishes a `CNAME` file.

The earlier site used the [al-folio](https://github.com/alshedivat/al-folio) theme. Its license is retained in [LICENSE](LICENSE).
