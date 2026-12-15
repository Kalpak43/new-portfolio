# Reading blogs right on the site

This is a **draft sample** that only shows up in development. It exists to show how Markdown posts look in the in-site reader. Replace it with a real post (or delete it and its entry in `src/content/blogs.ts`).

## Adding a post

1. Drop a Markdown file into `src/content/blogs/`, or host it anywhere public (a GitHub raw URL works well).
2. Add an entry to `src/content/blogs.ts` with `md: "your-file.md"` or `md: "https://…"`.
3. Deploy. Remote posts refresh within an hour without a redeploy.

## Code

```ts
export function greet(name: string) {
  return `Hello, ${name}!`;
}
```

Inline `code` works too.

## Tables

| Source        | Where it lives              | Updates            |
| ------------- | --------------------------- | ------------------ |
| Local file    | `src/content/blogs/*.md`    | On deploy          |
| Remote URL    | Any public raw `.md` link   | Cached for 1 hour  |

## Quotes and lists

> Good writing is clear thinking made visible.

- Likes and shares are counted per post.
- Reads are tracked when a post is opened, and again when it is finished.
