import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE } from '@/config/site';

export async function GET(context: { site?: URL }) {
  const articles = (await getCollection('articles', ({ data }) => !data.draft)).sort(
    (a, b) => new Date(b.data.updatedDate).getTime() - new Date(a.data.updatedDate).getTime()
  );

  return rss({
    title: `${SITE.name} (${SITE.enName})`,
    description: SITE.description,
    site: context.site || SITE.url,
    items: articles.map((post) => ({
      title: post.data.title,
      pubDate: new Date(post.data.pubDate),
      description: post.data.description,
      link: `/articles/${post.data.slug}/`,
    })),
    customData: `<language>zh-cn</language>`,
  });
}
