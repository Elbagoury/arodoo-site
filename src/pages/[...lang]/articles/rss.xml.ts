import rss from '@astrojs/rss';
import type { APIRoute, GetStaticPaths } from 'astro';
import { languageFromParam, languageParams, translator } from '../../../i18n';
import { SITE_URL } from '../../../utils/AppConfig';
import { getEntries, sectionPath } from '../../../utils/content';

/**
 * An RSS 2.0 feed of the dated articles, per language: `/articles/rss.xml` and
 * `/en/articles/rss.xml`. Feed readers need absolute URLs, so without `VITE_SITE_URL` no feed
 * is written.
 */
export const getStaticPaths = (() => (SITE_URL === '' ? [] : languageParams())) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const language = languageFromParam(params.lang);
  const t = translator(language);
  const articles = (await getEntries('articles', language)).filter((entry) => entry.data.date);

  return rss({
    title: `${t('sections.articles')} · ${t('common.appName').replace(/^a/, 'A')}`,
    description: t('sections.articlesDescription'),
    site: SITE_URL + sectionPath('articles', language),
    customData: `<language>${language}</language>`,
    items: articles.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      link: SITE_URL + entry.url,
      pubDate: new Date(`${entry.data.date}T00:00:00Z`),
    })),
  });
};
