import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import fs from 'node:fs';
import nodePath from 'node:path';
import postsData from '../data/posts.json';

// Same allowlist as src/lib/writeups.ts: these are hand-authored locally today,
// but may eventually be edited through the same unattended pipeline, so the
// rendered HTML is sanitized the same way regardless of source.
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'hr',
    'strong', 'em', 'del', 'b', 'i', 'u', 'sup', 'sub',
    'a', 'img',
    'ul', 'ol', 'li',
    'blockquote', 'pre', 'code', 'span',
    'table', 'thead', 'tbody', 'tr', 'th', 'td',
  ],
  allowedAttributes: {
    a: ['href', 'name', 'id'],
    img: ['src', 'alt', 'title', 'width', 'height'],
    code: ['class'],
    span: ['class'],
    th: ['align'],
    td: ['align'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesByTag: { img: ['http', 'https'] },
  disallowedTagsMode: 'discard',
  allowProtocolRelative: false,
};

export interface Post {
  slug: string;
  date: string;
  tags: string[];
  tagsEn?: string[];
  title: { tr: string; en: string | null };
  excerpt: { tr: string; en: string | null };
}

const postsDir = nodePath.join(process.cwd(), 'src/data/posts');
const postsEnDir = nodePath.join(process.cwd(), 'src/data/posts-en');

export function readPosts(): Post[] {
  return [...(postsData as Post[])].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function readPost(slug: string): Post | null {
  return readPosts().find((p) => p.slug === slug) ?? null;
}

export function readPostBody(slug: string, lang: 'tr' | 'en' = 'tr'): string | null {
  const dir = lang === 'en' ? postsEnDir : postsDir;
  const file = nodePath.join(dir, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const md = fs.readFileSync(file, 'utf-8');
  const html = marked.parse(md, { async: false }) as string;
  return sanitizeHtml(html, SANITIZE_OPTIONS);
}

export function hasEnBody(slug: string): boolean {
  return fs.existsSync(nodePath.join(postsEnDir, `${slug}.md`));
}
