# CV Builder

The CV Builder is powered by Start From Zero.

## Quick start

Extract the entire ZIP. Open index.html in a modern desktop browser. Keep the files together. No installation, API key or account is required. If your device blocks local HTML scripts, use a static host. File storage can behave differently across browsers. Make JSON backups.

1. **Build a CV** opens the current project. Fill in personal details, use Next or Jump to section, and leave unused sections empty. Use separate entries for each role. Review wording offers editable local suggestions. Hide sections without deleting them. Changing template resets section order and font. Set your final preferences in Design & export.
2. **Edit a CV** opens a text import or existing project. For reliable separation use a name on line one, a title on line two and conventional headings on separate lines. Correct the extraction, review sections and confirm replacement. Compare the original below the editor. Importing a new CV replaces the previous CV and some settings. Check any retained letter or job details.
3. **Analyze CV Match** uses your current visible CV. Paste one job description, analyze, check individual requirements, edit your evidence, then run again. Quoted terms are string matches only. A negated sentence may still count.
4. **Create a Cover Letter** uses general or job-specific rules to select first-person statements and skills. Provide motivation and check every draft for context, tone, grammar and accuracy. Edit the draft before copying or downloading. Regenerating replaces the draft after confirmation.
5. Download the CV from its editor or the letter from its own screen. Choose PDF / Print and Save as PDF, turn browser headers and footers off and inspect the page breaks. DOCX and TXT omit photos.
6. **My project** controls local autosave, manual save, JSON backups and clearing. A single project is stored per browser origin. Save a backup before switching projects. Clear all data to start over. Turning off autosave does not delete an existing save.

## Publish on GitHub Pages

Sign into GitHub. Select New repository, choose your account, name it cv-builder, select Public, and leave initialization unchecked. Extract the source ZIP. From inside the folder containing index.html, run the commands below after replacing USER with your GitHub username. Use your own authenticated Git client.

    git init -b main
    git add .
    git commit -m "Release CV Builder"
    git remote add origin https://github.com/USER/cv-builder.git
    git push -u origin main

Alternatively use GitHub's Upload files interface with the extracted contents at the repository root. In Settings → Pages → Build and deployment, choose Deploy from a branch → main → / (root) → Save. Wait for deployment and open https://USER.github.io/cv-builder/ . Verify the four tools and an import using sample data. Never commit actual CVs. A dedicated origin is best because other pages on the same origin share browser storage.

For any static host, serve the directory with index.html as the default file and standard JavaScript MIME types. No build step or redirects. For local HTTP testing run python3 -m http.server 3000 --bind 127.0.0.1 from this folder.

## Modify and contribute

The source is the deployable application. See ARCHITECTURE.md for file responsibilities, package origins and limitations. Edit the plain JS and CSS files directly. Test changes against QA.md offline and over HTTP. Submit focused pull requests with reproduction steps and synthetic examples. Do not attach personal data. Preserve the MIT notice and bundled third-party licenses when redistributing. Personal and commercial use of original code is permitted. Brand names and the supplied logo are separate rights. Replace them before distributing an unaffiliated version.

See POLICY.md, RESEARCH.md and QA.md for privacy, sources and verification scope.
