# solveCV

Free AI tools and a live job board for job seekers. Clean-room build; no code or copy taken from any existing site.

## What is in it

- **Job board** — listings pulled from four free public APIs (Arbeitnow, Remotive, Jobicy, RemoteOK), cached 30 minutes, filtered by search, country, category and job type. Every listing links to the original posting.
- **28 tools** — ATS resume checker (local scoring: keywords 40 / format 30 / relevance 30), resume builder (A4 print preview), and 22 AI tools (cover letter, cold email, JD decoder, HR email decoder, job kit, mock interview, salary negotiation, skill gap, SOP, LinkedIn x3, and more), plus a notice-period calculator, offer comparison, and a browser-local application tracker.
- **Extras** — guides, Learn AI outlines, weekly job alerts, post-a-job page, sitemap, privacy and terms.

## Run locally

```bash
npm install
npm run dev
```

## Deploy on GitHub Pages

Live at https://aicodedecode.github.io/solvecv/

- `.github/workflows/pages.yml` builds a static export (`output: "export"`, base path `/solvecv`) and deploys `out/` through GitHub Actions Pages on every push to `main`, and every 6 hours to refresh jobs.
- Jobs are fetched at build time into `/data/jobs.json` and one page per job; search and filters run in the browser.
- AI tools call Google Gemini from the browser with each visitor's own free key (aistudio.google.com/apikey), stored only in their localStorage.
- Optional repo secrets: `ADZUNA_APP_ID` + `ADZUNA_APP_KEY` (more India/UK/US jobs with salaries), `ALERTS_WEBHOOK_URL` (a public signup endpoint for job alerts).
- Custom domain: add it in Settings → Pages and set `NEXT_PUBLIC_BASE_PATH` to empty in the workflow.

## Where data lives

- Application tracker and tool history: browser localStorage (`solvecv:apps`, `solvecv:history`). Nothing is stored server-side.
- Job index: snapshot built every 6 hours into `/data/jobs.json`. No database needed.
