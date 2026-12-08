# AI Readiness Audit

[![Project Status: Unsupported](https://www.repostatus.org/badges/latest/unsupported.svg)](https://www.repostatus.org/#project-statuses)

The AI Readiness Audit was a 10-click check of whether an organization was ready for AI agents. It asked ten questions across five areas, drew the answers as a radar chart, and offered a short plan in return for an email address. Sam Rogers built it at Snap Synapse in September 2025, announced it on October 13, 2025, and took it off the site on March 26, 2026. It ended officially in December 2026.

This repository is the record. Nothing here is maintained, and the hosted version doesn't run any more.

![A radar chart from the AI Readiness Audit, with ten axes from Data-Access to Strategic-Outcomes and an emoji marking each answer](assets/radar.png)

## What it was

- Ten questions, two each in Data Health, Workflow Integrity, Human Capability, Governance and Safety, and Strategic Alignment.
- Each answer was one click on a five-step scale, scored 0 to 4, with an emoji for each step.
- The results page plotted the answers on a radar chart drawn in plain SVG, then listed one recommendation per area, weakest area first. The recommendations stayed blurred until the visitor entered an email address.
- It lived at snapsynapse.com/ai-audit, titled "SNAP Audit: AI Organizational Readiness Assessment", and was announced in [Signals & Subtractions issue 020](https://sigsub.show/newsletter/turbulent-measures/).

## Contents

| Path | What it is |
|---|---|
| `source/2025-09-29-v1.jsx` | First version of the React app |
| `source/2025-10-07-v3.jsx` | The version the deployed build was made from, before the email step was wired to the server |
| `source/draft-long-labels.jsx` | An undated draft with longer, more playful answer labels; not the one deployed |
| `site/` | The deployed build as it was served: `index.html`, the compiled JavaScript and CSS, and `submit.php` |
| `docs/deployment-notes.md` | Deployment and troubleshooting notes, September 2025 |
| `docs/site-tool-page.md` | The SNAP Audit page on snapsynapse.com that launched the tool |
| `assets/radar.png` | A results chart, October 2025 |

The compiled build differs from `source/2025-10-07-v3.jsx` in two ways: it posts the email and answers to `submit.php`, and its header links to Signals & Subtractions, CAIO Copilot and AIdeation. The source for those changes wasn't kept.

`submit.php` emailed each submission to Snap Synapse and appended it to a CSV log. The log and the rate-limit files held visitors' email and IP addresses, so they aren't in this repository.

Email addresses in `docs/` and `submit.php` were changed to snapsynapse@gmail.com in December 2026. The originals were Snap Synapse role addresses.

## Why it ended

It was meant to bring potential clients to Snap Synapse and to help sort out which were a good fit. Very few people took it seriously, probably because of its tongue-in-cheek style. The approach carried on in the PAICE.work portfolio, in [PAICE](https://paice.work/) and most directly in [AI Posture](https://aiposture.org/).

It was never officially ended. It came off the site in March 2026, when its address was pointed at the Snap Synapse archive page, and the remaining tool page sent people to PAICE.work instead. The record post makes the ending official.

The record post: https://sam-rogers.com/ai-readiness-audit-for-the-record

## License

Code (`source/`, `site/`) is under the [MIT License](LICENSE). Text and images are under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Part of a season of pruning at [Snap Synapse](https://snapsynapse.com/).
