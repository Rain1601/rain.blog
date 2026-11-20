import type { BlogPost } from './github';

/**
 * 中英互译的文章：两篇的 front matter 互相用 translationPath 指向对方、且 lang 不同，才算一对。
 * 列表里一对只算一篇：primary 是中文版（没有中文版时就是它自己），english 是英文版。
 */
export interface PostWithTranslation {
  primary: BlogPost;
  english?: BlogPost;
}

export function isTranslationPair(a: BlogPost, b: BlogPost): boolean {
  return Boolean(
    a.language && b.language && a.language !== b.language &&
    a.translationPath === b.path && b.translationPath === a.path
  );
}

/** 找到这篇文章的译文（没有返回 undefined） */
export function findTranslation(post: BlogPost, posts: BlogPost[]): BlogPost | undefined {
  if (!post.language || !post.translationPath) return undefined;
  return posts.find((p) => p !== post && isTranslationPair(post, p));
}

/** 把互译的两篇合并成一项，保持原有顺序（以每对里先出现的那篇的位置为准） */
export function groupTranslations(posts: BlogPost[]): PostWithTranslation[] {
  const used = new Set<BlogPost>();
  const groups: PostWithTranslation[] = [];
  for (const post of posts) {
    if (used.has(post)) continue;
    used.add(post);
    const other = findTranslation(post, posts);
    if (!other || used.has(other)) {
      groups.push({ primary: post });
      continue;
    }
    used.add(other);
    const [zh, en] = post.language === 'en' ? [other, post] : [post, other];
    groups.push({ primary: zh, english: en });
  }
  return groups;
}
