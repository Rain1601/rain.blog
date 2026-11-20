import { githubAPI } from '@/utils/github';
import { clip, plainText } from '@/utils/text';
import { groupTranslations } from '@/utils/translations';
import type { BlogPost } from '@/utils/github';
import ArticlesClient, { ArticleCard } from './ArticlesClient';

// 5 分钟自动重新生成（与底层 fetch revalidate 一致）
export const revalidate = 300;

export default async function ArticlesPage() {
  const { posts } = await githubAPI.getFeed();

  const card = (post: BlogPost) => ({
    id: post.id,
    title: post.title,
    excerpt: clip(post.summary || plainText(post.content), 140),
    topics: Array.from(new Set([
      ...(post.tags ?? []),
      ...(post.categories ?? []),
    ].filter(Boolean))),
  });

  // 互译的中英两篇只算一篇：中文界面显示中文版，英文界面换成英文版
  const articles: ArticleCard[] = groupTranslations(posts).map(({ primary, english }) => ({
    ...card(primary),
    date: primary.date,
    english: english ? card(english) : undefined,
  }));

  return <ArticlesClient articles={articles} />;
}
