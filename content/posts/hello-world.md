---
title: "Hello, world"
date: 2024-03-26
description: "How this blog works: Markdown files in the repo, rendered at build time."
tags: ["Meta", "Next.js"]
---

This blog is powered by plain Markdown files in `content/posts/`. Each file becomes a page at `/blog/<filename>`, and the list on `/blog` is sorted newest first.

## Writing a post

Create a new file such as `content/posts/my-first-post.md` with a frontmatter block at the top:

```yaml
---
title: "My first post"
date: 2026-12-01
description: "One-line summary shown on the blog index."
tags: ["Go", "React"]
draft: false
---
```

Then write the body in Markdown. GitHub-flavored extras work too, including tables, task lists and ~~strikethrough~~.

## Code blocks

Fenced blocks get syntax highlighting when you name the language:

```go
package main

import "fmt"

func main() {
	fmt.Println("Hello from Go")
}
```

```tsx
export function Greeting({ name }: { name: string }) {
  return <p>Hello, {name}</p>;
}
```

> Posts marked `draft: true` show up in `npm run dev` but are left out of production builds.

| Field         | Required | Notes                         |
| ------------- | -------- | ----------------------------- |
| `title`       | yes      | Shown as the page heading     |
| `date`        | yes      | `YYYY-MM-DD`, used for sorting |
| `description` | no       | Index summary and meta tag    |
| `tags`        | no       | Rendered as mono chips        |
| `draft`       | no       | Hidden in production if true  |
