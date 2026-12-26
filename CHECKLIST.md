# Checklist: LensVeil V2.0

Checked on 25 December 2026. Update a line when it changes, and check the whole list before you publish.

6 done, 16 to do, 1 need you, 17 not needed.

## Tests and releases

| | Item | Status | Note |
|---|---|---|---|
| [ ] | CI/CD | To do | No git repository or automatic checks yet. |
| [x] | Unit tests | Done | 3 of 3 passed on 25 December. |
| [ ] | Smoke tests | To do | tests/smoke.mjs and tests/browser.mjs exist. Not run in this check, because the computer was busy. |
| [x] | Regression tests | Done | tests/gallery.test.mjs is run again after changes. |
| [x] | Dependency audit | Done | 229 packages checked on 25 December: no known problems. |
| [ ] | Tested on several devices | To do | Not tested on a real phone or tablet. |
| [ ] | Tested on slow networks | To do | Not measured. |
| – | Staging environment | Not needed | Runs only on your PC. Needed once it is online. |
| [ ] | Rollback plan for bad deploys | To do | No git history. The 24 December backup in _backup_2026-12-24 is the only way back. |

## Security

| | Item | Status | Note |
|---|---|---|---|
| [x] | Auth on every endpoint | Done | One endpoint, /api/tile. It draws sample pictures and returns nothing private. |
| [x] | Secrets kept out of the project | Done | Searched for key patterns and .env files on 25 December: none found. |
| – | Leaked keys rotated | Not needed | No leaked key was found. |
| [ ] | Rate limiting | To do | /api/tile has no limit. Needed before it goes online. |
| – | Email auth (SPF, DKIM, DMARC) | Not needed | Sends no email. |

## Running it

| | Item | Status | Note |
|---|---|---|---|
| [ ] | Logging | To do | Only what Next.js prints. |
| [ ] | Error tracking | Needs you | Needs an account with an error tracking service, once it is online. |
| – | Alerting | Not needed | Nothing is running online. |
| – | Uptime monitoring | Not needed | Not online. |
| [ ] | Performance monitoring | To do | No measurements are kept. |
| – | Analytics | Not needed | Not online. |
| – | Spend caps and billing alerts | Not needed | Face search runs in the browser, so there is no bill. |
| – | Database or data backup | Not needed | No database. |
| [x] | Restore actually tested | Done | The 24 December project backup was unpacked on 25 December: all 390 files across all projects came back. Work done after that date is not in it. |
| – | Caching | Not needed | Not online. |
| – | Custom domain and SSL | Not needed | Not online. |

## AI

| | Item | Status | Note |
|---|---|---|---|
| [ ] | Evals | To do | It finds faces with a model, but there is no measured accuracy. |
| – | Prompt injection tests | Not needed | The model reads faces, not instructions. |
| – | Fallback when the model is down | Not needed | The model runs on the device. |
| – | Token limits and context overflow | Not needed | Not a language model. |

## Pages and people

| | Item | Status | Note |
|---|---|---|---|
| [ ] | 404, 500, empty and loading states | To do | No 404 or error page of its own. |
| [ ] | Accessibility | To do | No full keyboard or screen reader check. |
| [ ] | SEO and AEO (sitemap, robots.txt, structured data) | To do | No sitemap or robots.txt. |
| [ ] | OG images and favicon | To do | Has a favicon, no share image. |
| [ ] | Optimised images | To do | Not checked. |
| [ ] | Privacy policy and terms | To do | Needs a privacy page before going online, because it handles faces. |
| – | Cookie consent | Not needed | Sets no cookies. |
| – | People can delete their account and data | Not needed | No accounts. |
| – | Password reset | Not needed | No accounts. |
| – | Email verification | Not needed | No accounts. |
| [ ] | README | To do | None yet. Say how it differs from LensVeil. |
