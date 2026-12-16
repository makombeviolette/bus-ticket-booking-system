# Rwanda Bus Booking System

A Next.js application for browsing bus routes, selecting seats, booking tickets,
and managing passenger and agent accounts with Supabase.

## Local development

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the
   values from your Supabase project's API settings.
3. Install dependencies and start the development server:

   ```bash
   npm ci
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

Without both Supabase values, pages still load but account and booking features
cannot connect to the backend.

## Deploy to Vercel

1. Import this repository into Vercel and keep the project root at the
   repository root.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` under
   **Project Settings → Environment Variables** for each deployment environment.
3. Redeploy after setting or changing these values; Next.js embeds
   `NEXT_PUBLIC_` variables during the build.

Use only the Supabase anon/publishable key in this frontend. Never expose a
Supabase service-role key as a `NEXT_PUBLIC_` variable. Configure the Supabase
database tables, RPC function, and authentication redirect URLs for the deployed
domain before using booking features.

## Validation

```bash
npm run lint
npm run build
```
