const words = (t) =>
  t.toLowerCase().match(/[\p{L}\d][\p{L}\d+#]*(?:\.[\p{L}\d]+)*/gu) || [];
const ignore = new Set(
  words(
    "the a and or of is are with our team have an to in you your this on will for must be can we as at by from candidate candidates job description requirements required responsibilities strong skills work working experience ability knowledge preferred years year role looking join needs need who that related using including minimum least able excellent should other plus qualifications position company successful proven",
  ),
);
const terms = (t) => [
  ...new Set(words(t).filter((w) => !ignore.has(w) && w.length > 1)),
];
function relevance(t, keys) {
  let set = new Set(words(t));
  return keys.filter((k) => set.has(k)).length;
}
function score() {
  if (!plain() || !terms(d.job).length)
    return toast("Add a CV and a job description with specific terms.");
  const cv = new Set(words(plain())),
    keys = terms(d.job),
    hit = (k) => cv.has(k),
    matched = keys.filter(hit),
    missing = keys.filter((k) => !hit(k)),
    partial = missing.filter(
      (k) =>
        k.length > 3 &&
        (hit(k + "s") || (k.endsWith("s") && hit(k.slice(0, -1)))),
    );
  let groups = {
    Keywords: keys,
    "Technical skills": terms(
      "python java javascript react excel sql aws azure html css docker figma data linux git tableau c++ c# salesforce analytics engineering design software cloud accounting marketing typescript power bi node.js",
    ).filter((k) => keys.includes(k)),
    "Soft skills": terms(
      "leadership communication teamwork collaboration empathy mentoring negotiation adaptable organization problem solving presentation interpersonal management",
    ).filter((k) => keys.includes(k)),
  };
  let lines = d.job.split(/[\n;.!?]+\s+/);
  let html = "";
  for (let [title, re] of Object.entries({
    "Title & seniority": /senior|junior|manager|director|lead|intern/i,
    Experience: /year|experience/i,
    Education: /degree|bachelor|master|university|diploma|phd/i,
    Certification: /certif|licen|pmp|cpa/i,
    Required: /must|require|essential/i,
    Preferred: /prefer|desir|bonus/i,
    Responsibilities: /responsib|deliver|manage|develop|build|maintain/i,
  })) {
    let ls = lines.filter(
      (x, i) => re.test(x) || (title === "Title & seniority" && !i),
    );
    groups[title] = terms(ls.join(" "));
    if (ls.length)
      html +=
        "<details><summary>" +
        title +
        " · verify manually</summary>" +
        esc(ls.join(" • ")) +
        "</details>";
  }
  const pct = (g) =>
    g.length
      ? Math.round((g.filter(hit).length * 100) / g.length) + "%"
      : "No terms detected";
  let phrases = [
    ...new Set(
      d.job
        .toLowerCase()
        .match(
          /\b(?:project management|customer service|data analysis|machine learning|problem solving|attention to detail|time management|business development|product design|team leadership|digital marketing|business intelligence|stakeholder management|continuous improvement|quality assurance|software development|[0-9]+\+? years?)\b/g,
        ) || [],
    ),
  ];
  let best = d.sections
    .filter((s) => s.on && [1, 5, 8, 3].includes(s.id))
    .flatMap((s) => s.items)
    .sort((a, b) => relevance(b, keys) - relevance(a, keys))[0];
  $("#result").innerHTML =
    "<h2>" +
    pct(keys) +
    " estimated match</h2><p>" +
    matched.length +
    " of " +
    keys.length +
    " distinct job terms appear in your CV. Common words are excluded. Each term counts once. Categories use the same formula on dictionary terms or flagged sentences. They do not affect the total. This measures wording only, independent of qualifications or hiring odds.</p>" +
    Object.entries(groups)
      .map(([k, v]) => "<p>" + k + " · " + pct(v) + "</p>")
      .join("") +
    "<h3>Exact terms</h3>" +
    esc(matched.join(", ") || "None") +
    "<h3>Possible variants · unscored</h3>" +
    esc(partial.join(", ") || "None") +
    "<h3>Unmatched · unverified</h3>" +
    esc(missing.join(", ") || "None") +
    "<h3>Key phrases · unscored</h3>" +
    esc(
      phrases
        .map(
          (x) =>
            x + (plain().toLowerCase().includes(x) ? " (present)" : " (check)"),
        )
        .join(", ") || "No common phrases found",
    ) +
    html +
    "<h3>Next edits</h3><p>1. Verify required qualifications and dates first. Add missing evidence only if true.</p><p>2. Lead your summary and skills with demonstrated strengths" +
    esc(matched.length ? " such as " + matched.slice(0, 4).join(", ") : "") +
    ".</p><p>3. Put relevant results before routine duties. " +
    (best && relevance(best, keys)
      ? "Consider highlighting “" + esc(best.slice(0, 250)) + "”."
      : "Show what changed as a result of your work.") +
    "</p><p>Format · Single column. " +
    (d.photo ? "Remove the photo for automated parsing. " : "") +
    (!d.email ? "Check your email field. " : "") +
    (d.custom ? "Use a conventional custom heading." : "") +
    "</p>" +
    btn("build", "Edit CV");
}
function revise(i) {
  let v = current().items[i],
    p = v
      .replace(/\bin order to\b/gi, "to")
      .replace(/\bdue to the fact that\b/gi, "because")
      .replace(/\butilized\b/gi, "used")
      .replace(/\b(\w+) +\1\b/gi, "$1")
      .replace(/ {2,}/g, " ")
      .trim();
  dialog(
    "Review wording",
    "<p>Original</p><pre>" +
      esc(v) +
      "</pre><p>" +
      (v === p
        ? "No automatic edits found. "
        : "Check the proposed edits for accuracy. ") +
      tips[current().id] +
      '</p><label>Proposed text<textarea id="proposal" maxlength="100000">' +
      esc(p) +
      "</textarea></label>" +
      row(btn("close", "Reject"), btn("apply:" + i, "Accept changes")),
  );
}
function generate() {
  if (d.target === "Job-specific" && !d.job.trim())
    return toast("Paste a job description first.");
  if (d.letter && !confirm("Replace the current letter with a new draft?"))
    return;
  const keys = d.target === "Job-specific" ? terms(d.job) : [];
  const active = (id) =>
    d.sections
      .find((s) => s.id === id && s.on)
      ?.items.filter((v) => v.trim()) || [];
  const rank = (a, b) => relevance(b, keys) - relevance(a, keys);
  const sentences = (t) =>
    t
      .split(/\n+/)
      .map((x) => x.replace(/^[•*–-]\s*/, "").trim())
      .filter(Boolean);
  const end = (t) => t && (/[.!?]$/.test(t) ? t : t + ".");
  const narrative = (t) => {
    if (
      /^(led|built|created|managed|increased|improved|reduced|coordinated|organized|developed|delivered|designed|implemented|supported|wrote|launched|worked|trained|oversaw|maintained|collaborated|simplified|used|achieved|directed|drove|conducted|provided|helped|analyzed|mentored|planned|tested|saved|streamlined|prepared|grew|introduced)\b/i.test(
        t,
      )
    )
      return end("I " + t[0].toLowerCase() + t.slice(1));
    if (/^(I |My |We |As |In |At |During |While |This |The )/i.test(t))
      return end(t);
    return "";
  };
  let examples = [5, 1, 8, 0]
    .flatMap((id) => active(id).flatMap(sentences))
    .map(narrative)
    .filter(Boolean)
    .sort(rank);
  const skills = [3, 4]
    .flatMap((id) => active(id).flatMap((t) => t.split(/[,;\n]+/)))
    .map((x) => x.trim())
    .filter(Boolean)
    .sort(rank)
    .slice(0, 3);
  const skillLine = skills.length
    ? end(
        "My skills include " +
          (skills.length === 1
            ? skills[0]
            : skills.slice(0, -1).join(", ") + " and " + skills.at(-1)),
      )
    : "";
  let evidence = [
    ...new Set(
      [...examples.slice(0, 1), skillLine, ...examples.slice(1)].filter(
        Boolean,
      ),
    ),
  ];
  if (!evidence.length && d.title)
    evidence.push(end("My professional focus is " + d.title));
  let role =
    (d.position
      ? "the " + d.position + " position"
      : "available opportunities") + (d.company ? " at " + d.company : "");
  let opening =
    {
      Formal: "I am writing to apply for ",
      Confident: "I would like to bring my experience to ",
      Approachable: "I’m interested in learning more about ",
    }[d.tone] || "I am interested in ";
  d.letter = [
    (d.tone === "Approachable" ? "Hello " : "Dear ") +
      (d.recipient || "Hiring Manager") +
      ",",
    d.opening || opening + role + ".",
    end(d.motivation),
    ...evidence.slice(
      0,
      d.length === "Short" ? 1 : d.length === "Detailed" ? 4 : 2,
    ),
    d.closing ||
      "Thank you for considering my application. I would welcome the opportunity to discuss how my background fits your needs.",
    (d.tone === "Formal" ? "Yours sincerely," : "Best regards,") +
      "\n" +
      d.name,
  ]
    .filter(Boolean)
    .join("\n\n");
  save();
  render();
  $("[data-field=letter]").focus();
  toast("Review your CV excerpts and polish the draft before sending.");
}
