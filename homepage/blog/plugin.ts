import type { Plugin } from 'vite';
import { renderBlogPages, renderFooterBlog, renderSitemap } from './render.ts';

export function growencyBlog(): Plugin {
  const pages = renderBlogPages();
  const sitemap = renderSitemap(pages.keys());

  return {
    name: 'growency-blog',
    transformIndexHtml(html) {
      return html.replace('<!--FOOTER_BLOG-->', renderFooterBlog());
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const { url } = request as { url?: string };
        const path = (url ?? '/').split('?')[0];
        const isSitemap = path === '/sitemap.xml';
        const source = isSitemap ? sitemap : pages.get(path);
        if (!source) return next();

        response.setHeader('Content-Type', isSitemap ? 'application/xml; charset=utf-8' : 'text/html; charset=utf-8');
        response.end(source);
      });
    },
    generateBundle() {
      for (const [path, source] of pages) {
        this.emitFile({ type: 'asset', fileName: `${path.slice(1)}.html`, source });
      }
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
    },
  };
}
