---
title: "Migrating from Vercel to Cloudflare Workers"
date: 2026-11-30
description: "Moving a Next.js 14 + Supabase marketplace off Vercel's Hobby plan onto Cloudflare Workers with OpenNext: the forced Next 15 upgrade, the 3 MiB bundle cap, and the runtime differences that broke things."
tags: ["Next.js", "Cloudflare", "Supabase", "DevOps", "Security"]
draft: false
---

This post moves [Renta](https://rent-ph.com), a vehicle rental marketplace for Puerto Princesa, Palawan, from Vercel to Cloudflare Workers. Renta is a Next.js 14 App Router app on Supabase (Postgres, Auth, Storage). It has guest checkout, a host dashboard, a blog, a PWA service worker and a few hundred server components and server actions. The target was the Workers Free plan, reached through the [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare) adapter. The migration took one afternoon. Most of that time went to a framework upgrade I had been postponing, and to three runtime differences that each broke the app in a different way.

## Why leave Vercel

Cost was not the reason. The reason was licensing. Renta takes a commission on bookings, and Vercel's Hobby tier is for non-commercial use only. Staying on the free plan meant either breaking the terms or paying for Pro before the business had revenue to justify it. That made the question "where can a commercial Next.js app run for $0," and three answers were realistic.

Netlify is the lowest-effort drop-in, because its Next.js runtime handles middleware and ISR without a custom adapter. Its free tier, however, is a credit budget with a hard stop. Once the monthly credits are spent, the site is paused until the next cycle. Bandwidth, function invocations and every deploy draw from the same pool, and I push a lot of feature branches. For a booking site, an outage mid-month because of a traffic spike is worse than a slow page.

Self-hosting was the most robust zero-cost option. That meant `output: 'standalone'` in a hardened container on an Oracle Cloud Always Free Ampere instance, built for arm64 in GitHub Actions and exposed only through a Cloudflare Tunnel, so the VM has no inbound web ports. It has no per-request limits, no bundle cap and no licensing restrictions. In exchange I would own patching, monitoring and backups, and carry the risk that Oracle reclaims idle free-tier instances. I wrote the full runbook and kept it as the fallback.

Cloudflare Workers allows commercial use on the free plan, has generous request quotas and puts the app at the edge. The adapter compiles the Next.js build output into a Worker running on `workerd` with the `nodejs_compat` flag. This is the Node.js runtime, not the Next.js Edge runtime, so most server code runs unchanged. The cost is a set of hard constraints:

- the compressed Worker must stay under 3 MiB on the Free plan
- each request gets roughly 10 ms of CPU time; time spent waiting on I/O doesn't count
- each invocation can make at most 50 subrequests
- `next/image` optimization is not free, because it routes through the billed Cloudflare Images product

I picked Workers. The plan was to check the bundle size early and switch to self-hosting if it didn't fit.

## Step 1: The forced Next.js 15 upgrade

The first blocker came before any Cloudflare configuration. Current releases of the adapter support Next.js 15 and 16 only; Next.js 14 is past end of life and unsupported. Renta was on 14.2. I upgraded to 15.5.29 rather than 16. On 16, `middleware.ts` becomes `proxy.ts`, and the adapter's support for Node middleware through `proxy.ts` was still experimental. Renta's middleware refreshes the Supabase session on every request, and I didn't want that running on an experimental code path.

```sh
npm install next@15.5.29 react@19 react-dom@19 @supabase/ssr@latest
npm install -D eslint-config-next@15.5.29 @types/react@19 @types/react-dom@19
npm uninstall @vercel/analytics
npx @next/codemod@latest next-async-request-api src --force
```

The main breaking change in 15 is that the request-scoped APIs are now asynchronous. `cookies()`, `headers()`, and the `params` and `searchParams` props of pages and layouts all return promises. The codemod rewrites page signatures well:

```tsx
// before
export default async function VehicleDetailPage({ params, searchParams }: {
  params: { id: string };
  searchParams?: { start_date?: string; end_date?: string };
}) { ... }

// after
export default async function VehicleDetailPage(props: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ start_date?: string; end_date?: string }>;
}) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  ...
}
```

The codemod can't fix helpers that call these APIs internally and have their own callers. It marks those sites with an `UnsafeUnwrappedCookies` cast and a `@next-codemod-error` comment, and leaves the propagation to you. The important case in Renta was the Supabase server client factory, which reads the cookie store to restore the session. It had to become `async`, which turned every `createClient()` call in the server tree into `await createClient()`. That was 93 call sites across roughly 45 files. A regex with a negative lookbehind did the mechanical part, limited to files that import the server client so the browser client stayed untouched:

```python
re.sub(r'(?<!await )(?<![\w.])createClient\(\)', 'await createClient()', src)
```

The type checker found the rest: three `ReturnType<typeof createClient>` annotations that needed `Awaited<...>`, one chained `createClient().auth.getUser()` that needed parentheses, and two helpers that read `headers()`. React 19 also contributed `RefObject<T>` changes, because `useRef<T>(null)` now returns `RefObject<T | null>`. It also deprecated `useFormState` in favor of `useActionState`, which now lives in `react` rather than `react-dom`, while `useFormStatus` stays in `react-dom`. With all that done, typecheck, lint and all 553 unit tests passed on Next 15 before any Cloudflare code existed. I wanted that ordering so that framework breakage and platform breakage could never be confused with each other.

## Step 2: Adapter configuration

The adapter needs a Wrangler config, an OpenNext config and a few scripts. `nodejs_compat` is mandatory. I set the compatibility date deliberately: from 2025-04-01 onward, `nodejs_compat` populates `process.env` from Worker vars and secrets at module load. That matters for any code that validates the environment at import time, and Renta has some.

```jsonc
{
  "name": "renta",
  "main": ".open-next/worker.js",
  "compatibility_date": "2026-11-01",
  "compatibility_flags": ["nodejs_compat", "global_fetch_strictly_public"],
  "assets": { "directory": ".open-next/assets", "binding": "ASSETS" },
  "services": [{ "binding": "WORKER_SELF_REFERENCE", "service": "renta" }],
  "observability": { "enabled": true }
}
```

`global_fetch_strictly_public` makes `fetch()` from the Worker resolve hostnames over the public internet, not to routes on the same zone. It's a small defensive default for any app that fetches user-influenced URLs. The OpenNext config is nearly empty, because Renta doesn't use ISR. Every page is dynamic and reads per-user state from Supabase, so no incremental cache or R2 bucket is needed. If `revalidateTag` ever appears, R2 is a one-line change:

```ts
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
export default defineCloudflareConfig({});
```

`next.config.js` got `images.unoptimized: true`, which keeps image delivery at $0. Vehicle photos are served straight from Supabase Storage, and the right long-term fix is to resize them at upload time instead of at request time. A development-only call to `initOpenNextCloudflareForDev()` exposes bindings under `next dev`. The `package.json` scripts follow the adapter's conventions: `preview` builds and runs the real `workerd` runtime locally, and `deploy` builds and uploads.

Secrets split into three places by when they are read. `NEXT_PUBLIC_*` values are inlined by the compiler at build time, so they must exist in the build environment. Server secrets such as the Supabase service role key are encrypted Worker secrets, set with `wrangler secret put` and read at runtime through `process.env`. Local values for `wrangler dev` go in an untracked `.dev.vars`.

## Step 3: The bundle size gate

This was the test that decided between Workers and self-hosting. Sandboxed CI can't reach Google Fonts, so for this measurement only I stubbed the two `next/font/google` imports. Fonts end up in static assets, not the Worker script, so the stub doesn't change the number. Then I built and dry-ran the upload:

```sh
npx opennextjs-cloudflare build
npx wrangler deploy --dry-run --outdir /tmp/dry
# Total Upload: 10662.84 KiB / gzip: 2121.42 KiB
```

Only the gzip figure counts against the limit. At about 2.07 MiB against a 3 MiB cap, Renta fit with roughly 900 KiB of headroom, even with a map showcase, blog admin, comparison tool and multi-step listing wizard. The likely reason is that the heavy client libraries, mainly the map, were already confined to `"use client"` components loaded through `next/dynamic`, so they never entered the server bundle. The real deploy later reported 2,108 KiB and a Worker startup time of 19 ms, against a limit of one second.

## Step 4: Three things that broke at runtime

Running the build in local `workerd` with `wrangler dev` immediately returned HTTP 500 on every page except the static ones and the auth redirects. Each of the three problems below would have shipped had I deployed straight from a green `next build`.

### Environment validation and build-time inlining

Renta validates its environment with Zod at import time:

```ts
export const env = envSchema.parse(process.env);
```

On Vercel this works because the `NEXT_PUBLIC_*` variables exist in the runtime environment as well as being inlined into the bundle. On Workers they exist only where the compiler inlined them, and the compiler inlines only literal member accesses of the form `process.env.NAME`. Parsing the whole `process.env` object reads the keys dynamically, so nothing is inlined, the public keys are missing at runtime, and the schema throws a `ZodError` in the root layout on every request. The fix is to name each key, which gives the compiler something to replace while the server-only secret is still read at runtime:

```ts
export const env = envSchema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
});
```

After that change, every route rendered locally. The only remaining errors were DNS failures to the placeholder Supabase host I had used for the test build, which is the expected result.

### Static assets bypass `next.config.js` headers

Renta is a PWA, and its service worker must never be served from the HTTP cache. Otherwise installed clients can stay pinned to an old worker indefinitely. On Vercel, a `headers()` rule in `next.config.js` set `Cache-Control: no-cache` on `/sw.js`. On Workers, anything under `public/` is served directly by the `ASSETS` binding without entering the Next.js server, so those header rules never run. Nothing visibly breaks, but cached clients stop receiving updates. Cloudflare's own `_headers` file is honored by the assets layer, so the rule has to be duplicated there. I also added immutable caching for the content-hashed build output:

```text
/_next/static/*
  Cache-Control: public,max-age=31536000,immutable

/sw.js
  Cache-Control: no-cache, no-store, must-revalidate
  Content-Type: application/javascript; charset=utf-8
```

### Client IP derivation and rate limiting

This one was a security regression rather than a functional failure. Renta rate-limits sign-ups, bookings and the place-search proxy by client IP, and derived the IP the conventional way:

```ts
const ip = forwardedFor?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
```

On Vercel this is safe because the platform overwrites `X-Forwarded-For`. Cloudflare appends to an existing `X-Forwarded-For` header instead of replacing it. A client can therefore send its own value, which becomes the first entry, and get a fresh rate-limit bucket on every request by rotating it. The trustworthy header on Cloudflare is `CF-Connecting-IP`, which the edge sets and the client can't override, so it now takes precedence:

```ts
const cfIp = h.get("cf-connecting-ip")?.trim();
const ip = cfIp || forwardedFor?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
```

The general lesson is that every proxy-supplied header your code trusts reflects one platform's behavior. A host migration changes which of those headers you can trust, and nothing in the build output warns you.

## Step 5: Testing on workers.dev

The first real deploy went to the account's `*.workers.dev` subdomain. I added that URL to Supabase Auth's redirect allow-list first, because without it, confirmation and password-reset links would land on the production Site URL. With live Supabase data, the data-heavy pages rendered and login and logout worked. Guest booking failed with `Invalid request origin.`

That error came from Renta's own code, not from the platform, and it was the code working as designed. The booking server action compares the page's claimed origin against an allow-list built from `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_APP_URL`, using exact hostname comparison, not substring checks. The production build had those set to `https://rent-ph.com`, so a booking submitted from `renta.<account>.workers.dev` was correctly rejected. Rebuilding with a different canonical URL would have changed SEO metadata and the sitemap just to run a test. Instead I added an optional `ADDITIONAL_ALLOWED_ORIGINS` list that is read at runtime, so it can be set as a Worker var without a rebuild, and goes through the same exact-host parsing:

```ts
const additional = (process.env.ADDITIONAL_ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((v) => v.trim());
return [process.env.NEXT_PUBLIC_APP_URL, process.env.NEXT_PUBLIC_SITE_URL, ...additional]
  .filter((v): v is string => Boolean(v))
  .map((v) => { try { return new URL(v).host; } catch { return null; } })
  .filter((h): h is string => Boolean(h));
```

Bare hostnames fail URL parsing and are dropped rather than matched loosely, and tests cover that. With the workers.dev origin set in `wrangler.jsonc`, guest booking went through end to end.

## Step 6: Cutover

Two defaults from the first deploy needed to change before production. Wrangler enables the `workers.dev` route and per-version preview URLs unless told otherwise. Preview URLs give every uploaded version, including unreviewed feature-branch builds, a public hostname running with production secrets. The cutover config attaches the real domains as Worker custom domains, which makes Wrangler create the DNS records and certificates on deploy, and turns both defaults off. The temporary origin allowance comes out in the same change:

```jsonc
"routes": [
  { "pattern": "rent-ph.com", "custom_domain": true },
  { "pattern": "www.rent-ph.com", "custom_domain": true }
],
"workers_dev": false,
"preview_urls": false,
```

The `www` host redirects to the apex in `next.config.js` with a permanent 308. That keeps the redirect in version control instead of in a dashboard rule. Custom-domain attachment fails if conflicting A or CNAME records still exist for the hostname, so the cutover order matters. First delete the old Vercel records, leaving MX and TXT records alone. Then deploy immediately, since the site is unreachable between those two steps. Then reduce Supabase Auth's redirect allow-list to the production origin. The Vercel project stays in place, detached from the domain, for a day as the rollback path.

## Results and what's left

The migration landed as a single PR: the Next 15 upgrade, the adapter configuration, the three runtime fixes and the cutover config. CI was green, and the test suite grew to 555. Renta now runs on a free plan that permits commercial use. The compressed Worker is about 2.1 MiB, cold-start overhead is 19 ms, and TLS, WAF and bot mitigation come from the zone at no extra cost.

The constraint I haven't validated under real traffic is CPU time. Roughly 10 ms per request is tight for a large server-rendered homepage with category rows, a map section and a blog carousel. Failures show up as error 1102 in `wrangler tail` or in Workers Observability. If they appear, there are three remedies, in order: move the heaviest sections to static generation with client-side data fetching, batch the homepage's Supabase reads into a single RPC (which also helps with the 50-subrequest cap), or pay $5 a month for Workers Paid. That raises the CPU limit to 30 seconds and the bundle cap to 10 MiB, which is still well below Vercel Pro. The self-hosting runbook remains the zero-cost exit if the free plan stops fitting.

Most of what broke here is platform-specific behavior that a passing build can't reveal: how the platform injects environment variables, which layer serves static files, and which proxy headers can be trusted. Running the production build in the target runtime locally, before the first deploy, caught all three before users saw any of them.
