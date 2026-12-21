const $ = (s) => document.querySelector(s),
  main = $("main"),
  modal = $("dialog"),
  esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (x) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[x],
    );
const icon = (n) => (n ? '<i data-lucide="' + n + '"></i>' : ""),
  btn = (a, t, n = "", c = "") =>
    '<button data-a="' +
    a +
    '" class="' +
    c +
    '" ' +
    (!t ? 'title="' + n + '" aria-label="' + n + '"' : "") +
    ">" +
    icon(n) +
    t +
    "</button>",
  row = (...x) => '<div class="row">' + x.join("") + "</div>";
const labels = [
  "Professional summary",
  "Work experience",
  "Education",
  "Technical skills",
  "Soft skills",
  "Achievements",
  "Certifications and licenses",
  "Training",
  "Projects",
  "Languages",
  "Awards",
  "Volunteer experience",
  "Publications",
  "Memberships",
  "References",
  "Custom section",
];
const tips = [
  "Aim for two sentences on your focus and strongest evidence. Career changers can highlight transferable skills.",
  "List recent roles first. Include employer, location and dates. Start each bullet with an action and show the outcome.",
  "Include degree, school and dates. Students can add relevant coursework.",
  "Prioritize tools you can demonstrate.",
  "Connect each strength to a real example.",
  "Senior applicants can show scope, decisions and verified results.",
  "Give issuer and validity dates.",
  "Include provider and completion date.",
  "New graduates can link a portfolio and describe their individual contribution.",
  "Include your proficiency level.",
  "Name the granting body and year.",
  "Describe your role and its impact.",
  "Include title, publisher and date.",
  "List organization and role.",
  "Include contact details only with consent.",
  "Choose a clear, conventional heading.",
];
const templates = ["Classic", "Graduate", "Skills first"],
  fonts = ["Arial", "Georgia", "Verdana"],
  fields = ["name", "title", "email", "phone", "location", "link"];
function blank() {
  return Object.fromEntries(
    [
      ...fields,
      "photo",
      "job",
      "source",
      "original",
      "letter",
      "company",
      "position",
      "recipient",
      "motivation",
      "opening",
      "closing",
      "target",
      "tone",
      "length",
      "person",
      "required",
      "custom",
    ]
      .map((k) => [k, ""])
      .concat([
        ["template", "Classic"],
        ["font", "Georgia"],
        ["size", "11"],
        ["spacing", "1.45"],
        ["sections", labels.map((_, i) => ({ id: i, on: true, items: [""] }))],
      ]),
  );
}
let d = blank(),
  page = "home",
  step = 0,
  theme = "",
  auto = true,
  timer;
const key = "zero-cv-v1";
function validate(x) {
  let b = blank();
  for (let k in b)
    if (
      k !== "sections" &&
      (typeof x[k] !== "string" ||
        x[k].length > (k === "photo" ? 1100000 : 100000))
    )
      throw Error();
  if (
    x.photo &&
    !/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(x.photo)
  )
    throw Error();
  if (
    !Array.isArray(x.sections) ||
    x.sections.length !== labels.length ||
    new Set(x.sections.map((s) => s.id)).size !== labels.length ||
    x.sections.some(
      (s) =>
        !Number.isInteger(s.id) ||
        !labels[s.id] ||
        typeof s.on !== "boolean" ||
        !Array.isArray(s.items) ||
        !s.items.length ||
        s.items.length > 500 ||
        s.items.some((i) => typeof i !== "string" || i.length > 100000),
    )
  )
    throw Error();
  if (
    !templates.includes(x.template) ||
    !fonts.includes(x.font) ||
    !["10", "11", "12"].includes(x.size) ||
    !["1.25", "1.45", "1.65"].includes(x.spacing)
  )
    throw Error();
  return x;
}
function toast(t) {
  clearTimeout(timer);
  $("#toast").textContent = t;
  timer = setTimeout(() => ($("#toast").textContent = ""), 4000);
}
try {
  theme = localStorage.theme || "";
  auto = localStorage.auto !== "off";
  if (localStorage[key]) d = validate(JSON.parse(localStorage[key]));
} catch {
  toast("Could not restore local data. Check browser storage.");
}
function save(force = false) {
  if (!auto && !force) return;
  try {
    localStorage[key] = JSON.stringify(d);
    if (force) toast("Saved on this device");
  } catch {
    toast("Storage unavailable. Download a JSON backup.");
  }
}
const current = () => d.sections[step - 1],
  heading = (s) => (s.id === 15 && d.custom ? d.custom : labels[s.id]);
function blocks() {
  let list = [
    [1, d.name],
    [2, d.title],
    [
      0,
      fields
        .slice(2)
        .map((k) => d[k])
        .filter(Boolean)
        .join("  •  "),
    ],
  ];
  if (page === "letter") list.push([0, d.letter]);
  else
    for (let s of d.sections)
      if (s.on && s.items.some((v) => v.trim()))
        list.push([3, heading(s)], ...s.items.map((v) => [0, v]));
  return list.filter(([_, v]) => v.trim());
}
function plain() {
  return blocks()
    .map((x) => x[1])
    .join("\n\n");
}
function preview() {
  if (!$("article")) return;
  const a = $("article");
  a.style.fontFamily = d.font;
  a.style.fontSize = d.size + "pt";
  a.style.lineHeight = d.spacing;
  a.style.textAlign = "left";
  a.innerHTML =
    (d.photo ? '<img alt="Profile" src="' + d.photo + '">' : "") +
    blocks()
      .map(([i, t]) => {
        let tag = ["p", "h1", "strong", "h3"][i];
        return (
          "<" +
          tag +
          ' style="display:block;' +
          (i === 1 || i === 3 ? "color:" + accent() + ";" : "") +
          (i === 3 && d.template === "Skills first"
            ? "text-transform:uppercase;"
            : "") +
          '">' +
          esc(t) +
          "</" +
          tag +
          ">"
        );
      })
      .join("");
  if (!a.innerHTML)
    a.innerHTML = "<small>Start typing to see your document here.</small>";
}
function accent() {
  return ["#192232", "#15596a", "#79351e"][templates.indexOf(d.template)];
}
function field(k, t, type = "", hint = "") {
  let v = k.startsWith("@") ? current().items[+k.slice(1)] : d[k],
    attrs =
      ' data-field="' +
      k +
      '" maxlength="100000" placeholder="' +
      esc(hint) +
      '"';
  return (
    "<label>" +
    t +
    (Array.isArray(type)
      ? "<select" +
        attrs +
        ">" +
        type
          .map(
            (x) =>
              "<option " +
              (x === v ? "selected" : "") +
              ">" +
              esc(x) +
              "</option>",
          )
          .join("") +
        "</select>"
      : type === "area"
        ? "<textarea" + attrs + ">" + esc(v) + "</textarea>"
        : '<input type="' +
          (type || "text") +
          '"' +
          attrs +
          ' value="' +
          esc(v) +
          '">') +
    "</label>"
  );
}
const tools = [
  [
    "build",
    "Build a CV",
    "Create a new CV with step-by-step guidance.",
    "file-plus-2",
  ],
  ["edit", "Edit a CV", "Import and improve an existing CV.", "file-pen-line"],
  [
    "letter",
    "Create a Cover Letter",
    "Write a letter tailored to your next role.",
    "mail",
  ],
  [
    "match",
    "Analyze CV Match",
    "Compare your CV against a job description.",
    "scan-search",
  ],
];
function home() {
  return (
    '<div class="hero"><div class="eyebrow">START FROM ZERO</div><h1>CV Builder<span>.</span></h1><p>Build a professional CV, write a cover letter, and see how you match a job. All in one place.</p>' +
    row(
      btn("build", plain() ? "Continue CV" : "Build a CV", "plus", "primary"),
      btn("edit", "Import CV", "upload"),
    ) +
    '<img src="art.webp" alt=""></div><h2>Your tools</h2><div class="grid">' +
    tools
      .map(([a, t, p, n]) =>
        btn(
          a,
          icon(n) +
            icon("arrow-up-right") +
            "<b>" +
            t +
            "</b><small>" +
            p +
            "</small>",
          "",
          "card",
        ),
      )
      .join("") +
    "</div>"
  );
}
function builder() {
  let names = [
      "Personal details",
      ...d.sections.map(heading),
      "Design & export",
    ],
    s = current();
  return (
    "<small>Step " +
    (step + 1) +
    " of " +
    names.length +
    '</small><progress value="' +
    (step + 1) +
    '" max="' +
    names.length +
    '"></progress><label>Jump to section<select id="jump">' +
    names
      .map(
        (x, i) =>
          "<option " +
          (i === step ? "selected" : "") +
          ">" +
          esc(x) +
          "</option>",
      )
      .join("") +
    "</select></label>" +
    (!step
      ? "<p>Use a professional email and a city or region. Leave any optional fields blank.</p>" +
        fields
          .map((k, i) =>
            field(
              k,
              [
                "Full name",
                "Professional title",
                "Email",
                "Phone",
                "Location",
                "Portfolio or LinkedIn",
              ][i],
              i === 2 ? "email" : "",
              ["Alex Chen", "Product Designer", "alex@example.com"][i],
            ),
          )
          .join("") +
        '<label>Optional photo · PNG, JPEG or WebP up to 750 KB<input id="photo" type="file" accept="image/jpeg,image/png,image/webp"></label><small>Omit photos for automated screening. Adding a photo includes it in print and PDF only.</small>' +
        (d.photo ? btn("removePhoto", "Remove photo") : "")
      : s
        ? "<p>" +
          tips[s.id] +
          "</p>" +
          row(
            btn("toggle", s.on ? "Hide section" : "Show section"),
            step > 1 ? btn("earlier", "Move up") : "",
            step < d.sections.length ? btn("later", "Move down") : "",
          ) +
          (s.on
            ? (s.id === 15 ? field("custom", "Section heading") : "") +
              s.items
                .map(
                  (v, i) =>
                    field(
                      "@" + i,
                      "Entry " + (i + 1),
                      "area",
                      [
                        "Product designer focused on accessible mobile tools.",
                        "Designer · Studio A | 2022 – Present\n• Simplified the checkout flow.",
                        "BA Design · University | 2024",
                        "Figma, CSS",
                      ][s.id] || "Add details here",
                    ) +
                    row(
                      btn("dup:" + i, "Duplicate"),
                      i ? btn("up:" + i, "", "arrow-up") : "",
                      i < s.items.length - 1
                        ? btn("down:" + i, "", "arrow-down")
                        : "",
                      btn("del:" + i, "", "trash-2"),
                      btn("rev:" + i, "Review wording"),
                    ),
                )
                .join("") +
              "<br>" +
              btn("add", "Add entry", "plus")
            : "")
        : field("font", "Font", fonts) +
          field("size", "Text size (pt)", ["10", "11", "12"]) +
          field("spacing", "Line spacing", ["1.25", "1.45", "1.65"]) +
          btn("export", "Download CV", "download", "primary")) +
    "<hr>" +
    row(
      step ? btn("prev", "Back") : "",
      step < names.length - 1
        ? btn("next", "Next section", "arrow-right", "primary")
        : "",
      step < names.length - 1 ? btn("finish", "Design & export") : "",
    ) +
    (d.original
      ? "<details><summary>Compare with original</summary><pre>" +
        esc(d.original) +
        "</pre></details>"
      : "")
  );
}
function editor() {
  return (
    '<h3>Open a document</h3><p>Choose a text-based PDF, DOCX, TXT or project JSON up to 5 MB. Scans, protected files and complex layouts may need manual entry.</p><input aria-label="Import CV" id="file" type="file" accept=".txt,.pdf,.docx,.json"><div id="busy"></div>' +
    field(
      "source",
      "Paste or correct the extracted text",
      "area",
      "Your name on the first line, then contact information and section headings",
    ) +
    row(
      btn("parse", "Review sections", "arrow-right", "primary"),
      btn("build", "Edit current CV"),
    ) +
    '<div id="review"></div>'
  );
}
function letter() {
  return (
    field("target", "Letter type", ["General", "Job-specific"]) +
    field("recipient", "Recipient", "text", "Hiring Manager") +
    field("company", "Company") +
    field("position", "Position") +
    (d.target === "Job-specific"
      ? field("job", "Job description", "area")
      : "") +
    field("motivation", "Why are you applying?", "area") +
    field("tone", "Tone", [
      "Professional",
      "Formal",
      "Confident",
      "Approachable",
    ]) +
    field("length", "Length", ["Standard", "Short", "Detailed"]) +
    field("opening", "Custom opening") +
    field("closing", "Custom closing") +
    btn("generate", "Draft letter", "pen-line", "primary") +
    field("letter", "Edit your letter", "area") +
    btn("copy", "Copy letter", "copy")
  );
}
function match() {
  return (
    "<p>Uses your current CV. Add or import one first, then paste the job posting below.</p>" +
    row(btn("build", "Edit current CV"), btn("edit", "Import CV")) +
    field("job", "Job description", "area") +
    btn("score", "Analyze match", "scan-search", "primary") +
    '<div id="result"></div>'
  );
}
function refresh() {
  lucide.createIcons();
}
function render() {
  let light = theme
    ? theme === "light"
    : matchMedia("(prefers-color-scheme:light)").matches;
  document.documentElement.classList.toggle("light", light);
  $("nav").innerHTML =
    btn(
      "home",
      '<img alt="Start From Zero" src="favicon.ico"><span aria-hidden="true">Start From Zero</span>',
      "",
      "brand",
    ) +
    '<div class="push"></div><div class="badge">' +
    icon("shield-check") +
    "Private by design</div>" +
    btn("settings", "My project", "folder") +
    btn("theme", "", light ? "moon" : "sun").replace(
      /(title|aria-label)="(moon|sun)"/g,
      '$1="Switch to ' + (light ? "dark" : "light") + ' theme"',
    );
  main.innerHTML =
    page === "home"
      ? home()
      : row(
          btn("home", "", "arrow-left"),
          "<h1>" + tools.find((t) => t[0] === page)[1] + "</h1>",
          '<div class="push"></div>',
          btn("save", "Save", "save"),
          btn("export", "Download", "download", "primary"),
        ) +
        '<div class="split"><section>' +
        { build: builder, edit: editor, letter, match }[page]() +
        "</section><aside>" +
        row(
          "<b>Live preview</b>",
          btn("build", "CV"),
          btn("letter", "Letter"),
          btn("match", "Match"),
        ) +
        field("template", "Template", templates) +
        "<article></article></aside></div>";
  preview();
  refresh();
}
function dialog(title, content) {
  modal.innerHTML =
    row(
      '<h2 style="margin:0">' + title + "</h2>",
      '<div class="push"></div>',
      btn("close", "", "x"),
    ) +
    "<hr>" +
    content;
  modal.showModal();
  refresh();
}
function go(p) {
  page = p;
  modal.close();
  render();
  main.focus();
  scrollTo(0, 0);
}
document.oninput = (e) => {
  let k = e.target.dataset.field;
  if (!k) return;
  let v = e.target.value;
  if (k.startsWith("@")) current().items[+k.slice(1)] = v;
  else d[k] = v;
  if (k === "template") {
    let active = current()?.id;
    let order =
      v === "Graduate"
        ? [0, 2, 8, 1]
        : v === "Skills first"
          ? [0, 3, 4, 5, 1]
          : [0, 1, 2];
    let rank = (id) => (order.includes(id) ? order.indexOf(id) : 20 + id);
    d.sections.sort((a, b) => rank(a.id) - rank(b.id));
    if (active !== undefined)
      step = d.sections.findIndex((s) => s.id === active) + 1;
    d.font = v === "Classic" ? "Georgia" : "Arial";
  }
  save();
  if (k === "target" || (k === "template" && page === "build")) render();
  else preview();
  if (k === "job" && $("#result")) $("#result").innerHTML = "";
  if (k === "source" && $("#review")) $("#review").innerHTML = "";
};
document.onchange = (e) => {
  let t = e.target;
  if (t.id === "jump") {
    step = t.selectedIndex;
    render();
  }
  if (t.files?.length) readFile(t.files[0], t.id);
};
document.onclick = async (e) => {
  let el = e.target.closest("button");
  if (!el) return;
  let [a, num] = el.dataset.a.split(":"),
    i = +num,
    s = current(),
    items = s?.items;
  if (a === "build" && page === "home" && step > 0 && !plain()) step = 0;
  if (["home", "build", "edit", "match", "letter"].includes(a)) return go(a);
  switch (a) {
    case "theme":
      theme = document.documentElement.classList.contains("light")
        ? "dark"
        : "light";
      try {
        localStorage.theme = theme;
      } catch {}
      return render();
    case "settings":
      return dialog(
        "My project",
        "<p>One project per browser profile. Export a JSON backup before switching projects or clearing site data. Local storage is unencrypted.</p>" +
          row(
            btn("save", "Save locally"),
            btn("auto", "Autosave " + (auto ? "on" : "off")),
            btn("json", "Export JSON"),
            btn("edit", "Open a file"),
            btn("clear", "Clear all data"),
          ),
      );
    case "auto":
      auto = !auto;
      try {
        localStorage.auto = auto ? "on" : "off";
      } catch {}
      save();
      modal.close();
      return toast("Autosave " + (auto ? "on" : "off"));
    case "clear":
      if (
        confirm("Permanently clear this project, saved data and preferences?")
      ) {
        try {
          for (let k of [key, "auto", "theme"]) localStorage.removeItem(k);
        } catch {
          alert("Cannot access storage");
        }
        d = blank();
        step = 0;
        theme = "";
        auto = true;
        go("home");
      }
      return;
    case "save":
      modal.close();
      return save(true);
    case "close":
      return modal.close();
    case "about":
      return dialog(
        "About CV Builder",
        '<p>The CV Builder is powered by Start From Zero. Free document preparation using local rules.</p><h3>Privacy Policy</h3><p>Documents stay in this browser. No analytics or accounts. Hosting providers may log page requests. Manage local storage in My project. Downloads, clipboard and print copies remain under your control.</p><h3>Terms of Use & Disclaimer</h3><p>Review every suggestion and ensure your claims are true. Matching is an estimate. No ATS, interview or employment outcome is guaranteed. Provided as is, without warranties or liability to the extent permitted by law.</p><h3>Copyright & licenses</h3>© 2026 Start From Zero contributors. Brand assets excluded from the software license.<p><a href="LICENSE.txt">MIT License</a> · <a href="NOTICE.txt">Third-party licenses</a></p>',
      );
    case "export":
      return dialog(
        "Download",
        row(
          btn("print", "PDF / Print"),
          btn("docx", "DOCX"),
          btn("txt", "Text"),
          btn("json", "Project JSON"),
        ) +
          "<p>Choose Save as PDF in print settings and disable browser headers and footers. JSON includes all project data.</p>",
      );
    case "json":
    case "docx":
    case "txt":
    case "print":
      modal.close();
      return download(a);
    case "parse":
      return review();
    case "accept":
      return accept();
    case "score":
      return score();
    case "generate":
      return generate();
    case "copy":
      try {
        await navigator.clipboard.writeText(d.letter);
        toast("Copied");
      } catch {
        $("[data-field=letter]").select();
        toast("Use your device’s copy command");
      }
      return;
    case "rev":
      return revise(i);
    case "apply":
      items[i] = $("#proposal").value;
      modal.close();
      break;
    case "next":
      if (!step && !$("section").querySelector("[type=email]").reportValidity())
        return;
      step++;
      break;
    case "prev":
      step--;
      break;
    case "finish":
      step = d.sections.length + 1;
      break;
    case "removePhoto":
      if (confirm("Remove photo?")) d.photo = "";
      break;
    case "toggle":
      s.on = !s.on;
      break;
    case "earlier":
    case "later":
      d.sections.splice(step - 1, 1);
      step += a === "earlier" ? -1 : 1;
      d.sections.splice(step - 1, 0, s);
      break;
    case "add":
      if (items.length >= 500) return toast("This section is full.");
      items.push("");
      break;
    case "dup":
      if (items.length >= 500) return toast("This section is full.");
      items.splice(i, 0, items[i]);
      break;
    case "del":
      if (confirm("Delete entry?")) items.splice(i, 1);
      if (!items.length) items.push("");
      break;
    case "up":
    case "down":
      items.splice(i + (a === "up" ? -1 : 1), 0, ...items.splice(i, 1));
      break;
  }
  save();
  render();
  if (["next", "prev", "finish"].includes(a)) go("build");
  if (a === "add") $('[data-field="@' + (items.length - 1) + '"]').focus();
};
render();
