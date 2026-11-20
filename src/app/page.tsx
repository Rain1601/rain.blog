import { githubAPI } from '@/utils/github';
import { withSampleNotes } from '@/content/notes/sample';
import { clip, firstSentence, plainText } from '@/utils/text';
import { groupTranslations } from '@/utils/translations';
import HomeClient, { HomeItem } from './HomeClient';

// 首页：左侧个人信息，右侧全部文章与随笔。5 分钟重新生成，后台发布后立即失效
export const revalidate = 300;

function notePreview(body: string, title?: string) {
  const text = plainText(body);
  const lead = title ? '' : firstSentence(text);
  return {
    title: title || clip(lead, 60),
    excerpt: clip(text.slice(lead.length).trim(), 120),
  };
}

export default async function HomePage() {
  const [feed, rawNotes] = await Promise.all([githubAPI.getFeed(), githubAPI.getAllNotes()]);
  const { notes } = withSampleNotes(rawNotes);

  const items: HomeItem[] = [
    // 互译的中英两篇只算一篇：中文界面显示中文版，英文界面换成英文版
    ...groupTranslations(feed.posts).map(({ primary: post, english }) => ({
      kind: 'article' as const,
      key: `a-${post.id}`,
      title: post.title,
      excerpt: clip(post.summary || plainText(post.content), 120),
      english: english ? {
        title: english.title,
        excerpt: clip(english.summary || plainText(english.content), 120),
        href: `/blog/${english.id}`,
      } : undefined,
      date: post.date,
      href: `/blog/${post.id}`,
    })),
    ...notes.map((note) => ({
      kind: 'note' as const,
      key: `n-${note.id}`,
      ...notePreview(note.body, note.title),
      english: note.bodyEn ? notePreview(note.bodyEn, note.titleEn) : undefined,
      date: note.date,
      href: `/notes#${note.id}`,
      hasVideo: Boolean(note.video),
    })),
  ].sort((a, b) => b.date.slice(0, 10).localeCompare(a.date.slice(0, 10)));

  return <HomeClient items={items} />;
}
