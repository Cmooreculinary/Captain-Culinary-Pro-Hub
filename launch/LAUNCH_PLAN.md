# Pro Hub — Launch Plan

Lead: Claude (Claude Code). Last updated: 2026-12-25.

## Where we stand

| Area | State | Launch-ready? |
|---|---|---|
| Backend tests | 7 suites pass, 92% coverage (85% floor) | Yes |
| Frontend build | Builds clean (Vite, 337 kB JS) | Yes |
| Coach (Claude + Ollama) | Works locally; safety suite pinned | Yes, locally |
| Screens (Stitch redesign, 16 routes) | Done | Mostly |
| **Login** | Not built. The screen asks only for a first name, saved in the browser | **No** |
| **Payment** | Card form removed. Enrollment stays closed until a hosted checkout page is set | **No** |
| **Backend hosting** | None. README says "do not expose publicly" | **No** |
| **Backend abuse guard** | Sign-in lock built and tested; the website does not send a sign-in yet. No rate limit, no spend cap | **No** |
| Cloudflare config | Builds the app and serves every page | Yes |
| **Terms / Privacy** | 3-line placeholders | **No** |
| Coach URL | Set by `VITE_COACH_WS_URL`; shows "not switched on" until then | Yes |
| **Paid program content** | Ready: 20 classes with quizzes, 6 regions, 3 historical masters and 15 full recipe walkthroughs. Class topics come from the owner's curriculum spec and the Captain Culinary Kids lessons; class text and recipes were drafted by AI and have not been test-cooked. Text only, no video. The 16-week schedule is still titles only | **No — owner decides what is sold** |
| Famous chefs | Escoffier, Carême and Apicius, facts sourced in the app. Julia Child and living chefs are held until there is written permission | Yes |
| Made-up progress | Removed. Progress now comes only from the lesson quiz, saved in the browser | Yes |
| Sales claims | Removed: crossed-out $499, 30+ languages, certificate, graduation gift, 14-day cancel window, "Chef Marcus". Each can return once the owner confirms it | Yes |
| Open PRs | 1 Dependabot (fastapi #47) | Copilot |
| Stale issues | #25–#29, #34 (old Copilot runs) | Copilot |

### Why the card form must go

The payment screen asks for real card numbers in our own form. Even though
it sends nothing, a live app must never collect card data itself. Card entry
moves to a hosted checkout page (Stripe Checkout), so card numbers never
touch our code.

## Phases (one at a time, STOP + "go" between each)

| # | Phase | Owner | Needs operator? |
|---|---|---|---|
| 0 | This plan + agent briefs | Claude | No |
| 1 | Fix Cloudflare config, coach URL from env, remove card form | Claude | No |
| 2 | Real sign-in (hosted auth) + session token on the coach socket. Backend lock built; sign-in screen waits on the provider | Claude | Pick provider (one question) |
| 3 | Real payment: Stripe Checkout + webhook unlocks the program | Claude | Stripe account + connect Stripe |
| 4 | Host backend: rate limit, per-user daily spend cap, explicit origins | Claude | Pick host |
| 5 | Real Terms / Privacy / Refund / AI disclaimer | ChatGPT drafts, Claude wires in | **Lawyer review** |
| 6 | Second-opinion audit (security + launch readiness) | Gemini | No |
| 7 | Screen-by-screen UX + accessibility review | Astra | No |
| 8 | Launch marketing + social plan | Grok | Approve posts |
| — | Dependabot + stale issue cleanup (parallel) | Copilot | No |

Safety invariants in `CLAUDE.md` stay untouched in every phase.

## Agent briefs

Paste each file into its agent as-is. Bring results back to Claude for
checking before anything is merged or published.

- `briefs/chatgpt-legal.md` — Terms, Privacy, Refund, AI disclaimer drafts
- `briefs/gemini-audit.md` — independent security + launch audit
- `briefs/astra-ux.md` — screen-by-screen UX and accessibility review
- `briefs/grok-launch.md` — launch marketing, social, competitor pulse
- `briefs/copilot-cleanup.md` — Dependabot #47 + stale issues
