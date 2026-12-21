# Architecture

One static HTML entry point, CSS tokens in style.css, and classic scripts for file URL compatibility. app.js owns browser state, validation, events and escaped HTML views. documents.js builds XML and ZIP packages, reads documents and stages imports. analysis.js contains deterministic scoring, local rewrites and letter composition. The app saves plain JSON. An active template sets ordering, type and accent. Preview, export and analyzer share ordered document blocks. The print stylesheet removes the application shell.

The compact mark uses the supplied ICO. Desktop pairs it with live brand text as a temporary horizontal lockup. Replace the brand button contents in app.js with the full approved desktop image when available. The decorative illustration is an original Blender render.

## Bundled software

- Lucide 1.94.0, ISC and included notices. Copy dist/umd/lucide.min.js to icons.js.
- fflate 0.8.4, MIT. Copy umd/index.js to zip.js. Only document.xml is read from a DOCX.
- Mozilla PDF.js (pdfjs-dist 5.4.624), Apache 2.0. The lazy pdf.js bundle combines the parser and worker implementation on the main thread for offline loading. This is a modified distribution generated with esbuild 0.28.2. The input is below.

    import * as w from 'pdfjs-dist/build/pdf.worker.mjs'
    import * as pdf from 'pdfjs-dist/build/pdf.mjs'
    globalThis.pdfjsWorker = w
    globalThis.pdf = pdf

Save as entry.js outside the distribution and run npx esbuild entry.js --bundle --minify --outfile=pdf.js --define:import.meta.url=location.href with the versions above installed. Refresh NOTICE.txt with all upstream license texts on updates. No npm dependencies need installing at runtime.

## Limits and future work

English headings and rule dictionaries. No OCR, scanned or encrypted PDF support, complete font maps, image extraction, table reconstruction or guaranteed reading order. Imports use a 5 MB file ceiling, 40 PDF pages and 100,000 text characters. Large backups may exceed the import ceiling. Very complex documents may stall the browser. Prefer plain text and trusted files. Future work should isolate parsing in a worker, add resource budgets and expand multilingual fixtures.

The match percentage divides distinct exact job terms found anywhere in the CV by distinct eligible job terms. Common words and one-character tokens are excluded. Category percentages use their own subsets with the same calculation. No weighting or partial credit. Some categories share words. Sentence flags can misclassify requirements. No inference of years served or credential validity. Letter templates select existing evidence by word overlap. They do not perform semantic reasoning or general grammar correction.

Preview is continuous. Printed pages and DOCX may reflow with printer settings, font availability and word processor. Review local language requirements, text direction and page breaks. Further work includes keyboard focus restoration, independent accessibility testing, robust per-entry extraction and richer phrasing.
