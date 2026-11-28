import { coldOutreach } from './cold-outreach.ts';
import { metaAds } from './meta-ads.ts';
import { seo } from './seo.ts';
import type { Article } from './types.ts';

const SITE_URL = 'https://www.trygrowency.com';
const BLOG_PATH = '/blog';

const topics = [
  { id: 'meta-ads', name: 'Meta ads', articles: metaAds },
  { id: 'seo', name: 'SEO', articles: seo },
  { id: 'cold-outreach', name: 'Cold outreach', articles: coldOutreach },
];

type Topic = (typeof topics)[number];

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escape = (value: string) => value.replace(/[&<>"']/g, (character) => entities[character]);
const articlePath = (article: Article) => `${BLOG_PATH}/${article.slug}`;
const titleLink = (article: Article) => `<a href="${articlePath(article)}">${escape(article.title)}</a>`;

export function renderFooterBlog() {
  return `<nav class="footer-blog" aria-labelledby="footer-blog-title">
    <div class="footer-blog__inner">
      <h2 id="footer-blog-title"><a href="${BLOG_PATH}">Blog <span aria-hidden="true">↗</span></a></h2>
      <div class="footer-blog__topics">
        ${topics.map(({ name, articles }) => `<div>
          <h3>${name}</h3>
          <ul>${articles.map((article) => `<li>${titleLink(article)}</li>`).join('')}</ul>
        </div>`).join('')}
      </div>
    </div>
  </nav>`;
}

function layout({ title, description, path, type, content }: {
  title: string;
  description: string;
  path: string;
  type: 'website' | 'article';
  content: string;
}) {
  const pageTitle = escape(`${title} | Growency`);
  const summary = escape(description);
  const canonical = `${SITE_URL}${path}`;

  return `<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${pageTitle}</title>
  <meta name="description" content="${summary}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="Growency">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${summary}">
  <meta property="og:url" content="${canonical}">
  <meta name="theme-color" content="#ffffff">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/fonts/growency-fonts.css">
  <link rel="stylesheet" href="/blog.css">
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to content</a>
  <header class="blog-nav wrap">
    <a class="blog-brand" href="/" aria-label="Growency home">
      <img src="/favicon.svg" alt="" width="22" height="22">
      <span>growency</span>
    </a>
    <nav aria-label="Primary navigation">
      <a href="${BLOG_PATH}"${type === 'website' ? ' aria-current="page"' : ''}>Blog</a>
      <a class="blog-button" href="/book">Book a call <span aria-hidden="true">↗</span></a>
    </nav>
  </header>
  ${content}
  <footer class="blog-footer wrap">
    <a href="/">Growency</a>
    <a href="/about">About Growency</a>
    <a href="/contact">Contact</a>
    <a href="/privacy">Privacy</a>
  </footer>
</body>
</html>`;
}

function blogIndex() {
  const description = 'Practical guides on SEO, Meta ads and cold outreach from the Growency team.';
  return layout({
    title: 'Blog',
    description,
    path: BLOG_PATH,
    type: 'website',
    content: `<main id="main-content" class="wrap" tabindex="-1">
      <header class="blog-intro">
        <h1>The Growency blog</h1>
        <p>${description}</p>
        <nav class="topic-links" aria-label="Blog topics">
          ${topics.map(({ id, name }) => `<a href="#${id}">${name} <span aria-hidden="true">↓</span></a>`).join('')}
        </nav>
      </header>
      <div class="topic-grid">
        ${topics.map(({ id, name, articles }) => `<section id="${id}" aria-labelledby="${id}-title">
          <h2 id="${id}-title">${name}</h2>
          <ul class="article-list">
            ${articles.map((article) => `<li>
              <h3>${titleLink(article)}</h3>
              <p>${escape(article.description)}</p>
            </li>`).join('')}
          </ul>
        </section>`).join('')}
      </div>
    </main>`,
  });
}

function articlePage(article: Article, topic: Topic, related: Article[]) {
  return layout({
    title: article.title,
    description: article.description,
    path: articlePath(article),
    type: 'article',
    content: `<main id="main-content" class="wrap" tabindex="-1">
      <article class="blog-article">
        <header class="article-intro">
          <a class="back-link" href="${BLOG_PATH}"><span aria-hidden="true">←</span> All articles</a>
          <p class="article-topic"><a href="${BLOG_PATH}#${topic.id}">${topic.name}</a></p>
          <h1>${escape(article.title)}</h1>
          <p class="article-byline">By Growency</p>
        </header>
        <div class="article-body">
          ${article.sections.map(({ heading, paragraphs, example }) => `
            ${heading ? `<h2>${escape(heading)}</h2>` : ''}
            ${paragraphs.map((paragraph) => `<p>${escape(paragraph)}</p>`).join('')}
            ${example ? `<blockquote><p>${escape(example)}</p></blockquote>` : ''}
          `).join('')}
        </div>
        ${article.sources ? `<section class="article-resources" aria-labelledby="resources-title">
          <h2 id="resources-title">Further reading</h2>
          <ul>${article.sources.map(({ label, url }) => `<li><a href="${escape(url)}">${escape(label)}</a></li>`).join('')}</ul>
        </section>` : ''}
        <nav class="related-articles" aria-labelledby="related-title">
          <h2 id="related-title">More from this topic</h2>
          <ul>${related.map((next) => `<li>${titleLink(next)}</li>`).join('')}</ul>
        </nav>
      </article>
    </main>`,
  });
}

export function renderBlogPages() {
  const pages = new Map([[BLOG_PATH, blogIndex()]]);
  for (const topic of topics) {
    const { articles } = topic;
    for (const [index, article] of articles.entries()) {
      const path = articlePath(article);
      if (pages.has(path)) throw new Error(`Duplicate blog route: ${path}`);
      const related = [articles[(index + 1) % articles.length], articles[(index + 2) % articles.length]];
      pages.set(path, articlePage(article, topic, related));
    }
  }
  return pages;
}

export function renderSitemap(blogPaths: Iterable<string>) {
  const paths = ['/', '/about', '/book', '/contact', '/careers', '/privacy', ...blogPaths];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')}
</urlset>
`;
}
