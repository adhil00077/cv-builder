# Verification report

Automated browser checks used synthetic data.

| Check | Result |
| --- | --- |
| Static HTTP in Chromium and local index.html in Playwright Firefox | Passed the four workflows, theme switch, save/reload, template change, simple wording review and clear storage |
| PDF, DOCX and TXT | Recovered sample name and content in import review in both environments. PDF generated with Chromium print engine. python-docx independently read the exported paragraphs in order |
| JSON | Reopened project in each browser |
| Scoring | Two of four unique job terms produced 50% |
| Mobile and tablet | No horizontal document overflow detected on the five screens at 375 and 768 CSS pixels. Desktop checked at 1360 pixels |
| Privacy | Observed only local resource requests during the scripted flows. HTML-like input appeared as text |
| Additional Chromium cases | Invalid email blocked advancement. Invalid JSON rejected. Photo add/remove, entry duplication, moving, hiding, deleting, custom spacing, manual text review and acceptance passed |
| Job-specific drafting | Included a supplied achievement and excluded a job-only Python skill |
| PDF text | Extracted Zoë Chen and body text in order. Four-page stress fixture retained 120 repeated lines |
| Dependency review | npm audit reported no known vulnerabilities at test time. License texts bundled |

Not verified on Safari, Edge, branded Chrome, physical phones, assistive technology, commercial ATS products or Microsoft Word. Managed Chromium blocked file navigation. Firefox handled the local-file checks. No exhaustive interaction, security, adversarial file, language coverage or WCAG conformance audit. GitHub rejected repository creation. No deployment verified. Treat this as a release candidate pending broader QA.
