import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    slug: z.string(),
    category: z.enum([
      '机场推荐',
      '机场评测',
      '客户端教程',
      '线路知识',
      'IP知识',
      '协议百科',
      '研究报告',
      '故障排查',
    ]),
    tags: z.array(z.string()),
    author: z.string().default('节点地图编辑部'),
    pubDate: z.string(),
    updatedDate: z.string(),
    keywords: z.array(z.string()),
    coverImage: z.string().optional(),
    relatedPosts: z.array(z.string()).default([]),
    faq: z
      .array(
        z.object({
          q: z.string(),
          a: z.string(),
        })
      )
      .default([]),
    references: z
      .array(
        z.object({
          title: z.string(),
          url: z.string(),
          grade: z.enum(['A', 'B', 'C', 'D', 'E']),
        })
      )
      .default([]),
    evidence: z.string().default('B/E（公开技术文档与编辑部结构化分析）'),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
  }),
});

const brandReviews = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/brand-reviews' }),
  schema: z.object({
    brand_slug: z.string(),
    title: z.string(),
    summary: z.string(),
    updatedDate: z.string(),
    author: z.string().default('节点地图编辑部'),
  }),
});

export const collections = { articles, brandReviews };
