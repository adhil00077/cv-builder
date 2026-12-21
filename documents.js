function docx() {
  const w = "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
    rel =
      "http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument";
  let body = blocks()
    .map(([i, t]) =>
      t
        .split("\n")
        .map(
          (line) =>
            "<w:p><w:pPr>" +
            (i ? "<w:keepNext/>" : "") +
            '<w:spacing w:before="' +
            (i === 3 ? 180 : 0) +
            '" w:after="80" w:line="' +
            Math.round(240 * d.spacing) +
            '"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="' +
            d.font +
            '" w:hAnsi="' +
            d.font +
            '"/>' +
            (i ? '<w:b/><w:color w:val="' + accent().slice(1) + '"/>' : "") +
            '<w:sz w:val="' +
            (d.size * 2 + (i === 1 ? 20 : i === 3 ? 3 : 0)) +
            '"/></w:rPr><w:t xml:space="preserve">' +
            esc(line) +
            "</w:t></w:r></w:p>",
        )
        .join(""),
    )
    .join("");
  let enc = fflate.strToU8;
  return fflate.zipSync({
    "[Content_Types].xml": enc(
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    ),
    "_rels/.rels": enc(
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' +
        rel +
        '" Target="word/document.xml"/></Relationships>',
    ),
    "word/document.xml": enc(
      '<w:document xmlns:w="' +
        w +
        '"><w:body>' +
        body +
        '<w:sectPr><w:pgMar w:top="1080" w:bottom="1080" w:left="1080" w:right="1080"/></w:sectPr></w:body></w:document>',
    ),
  });
}
function download(a) {
  if (a !== "json" && !(page === "letter" ? d.letter.trim() : plain()))
    return toast("Add content before downloading.");
  if (a === "print") return print();
  let link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(
      [a === "json" ? JSON.stringify(d) : a === "txt" ? plain() : docx()],
      {
        type:
          a === "docx"
            ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            : a === "txt"
              ? "text/plain"
              : "application/json",
      },
    ),
  );
  link.download =
    (a === "json" ? "project" : page === "letter" ? "cover-letter" : "cv") +
    "." +
    a;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
let pending;
async function readFile(file, type) {
  let busy = $("#busy"),
    state = d;
  try {
    if (type === "photo") {
      if (file.size > 750000 || !/^image\/(jpeg|png|webp)$/.test(file.type))
        throw Error();
      let r = new FileReader();
      r.onload = async () => {
        let img = new Image();
        img.src = r.result;
        try {
          await img.decode();
          if (state === d) {
            d.photo = r.result;
            save();
            render();
          }
        } catch {
          toast("Invalid image");
        }
      };
      return r.readAsDataURL(file);
    }
    if (file.size > 5e6) throw Error();
    busy.textContent = "Reading on your device…";
    let ext = file.name.split(".").pop().toLowerCase(),
      t = "";
    if (ext === "json") {
      let project = validate(JSON.parse(await file.text()));
      if (
        state === d &&
        confirm("Replace your current project with the selected backup?")
      ) {
        d = project;
        step = 0;
        save();
        go("build");
      }
      return;
    }
    if (ext === "txt") t = await file.text();
    else if (ext === "docx") {
      let files = fflate.unzipSync(new Uint8Array(await file.arrayBuffer()), {
        filter: (f) =>
          f.name === "word/document.xml" &&
          f.originalSize > 0 &&
          f.originalSize < 3000000,
      });
      let xml = fflate.strFromU8(files["word/document.xml"]);
      if (/<!DOCTYPE/i.test(xml)) throw Error();
      let doc = new DOMParser().parseFromString(xml, "application/xml");
      t = Array.from(
        doc.getElementsByTagNameNS("*", "p"),
        (p) => p.textContent,
      ).join("\n");
    } else if (ext === "pdf") {
      if (!window.pdf)
        await new Promise((res, rej) => {
          let s = document.createElement("script");
          s.src = "pdf.js";
          s.onload = res;
          s.onerror = rej;
          document.head.append(s);
        });
      let task = pdf.getDocument({
        data: new Uint8Array(await file.arrayBuffer()),
        isEvalSupported: false,
        useWorkerFetch: false,
        disableFontFace: true,
        maxImageSize: 1000000,
      });
      try {
        let doc = await task.promise;
        if (doc.numPages > 40) throw Error();
        for (let i = 1; i <= doc.numPages; i++) {
          if (!busy.isConnected) return;
          busy.textContent =
            "Reading page " +
            i +
            " of " +
            doc.numPages +
            " · Leave this tool to cancel";
          let content = await (await doc.getPage(i)).getTextContent();
          t +=
            content.items.map((x) => x.str + (x.hasEOL ? "\n" : "")).join("") +
            "\n";
          if (t.length > 100000) throw Error();
        }
      } finally {
        await task.destroy();
      }
    } else throw Error();
    if (!t.trim() || t.length > 100000 || t.includes("\0")) throw Error();
    if (
      busy.isConnected &&
      (!d.source || confirm("Replace your pasted text?"))
    ) {
      d.source = t;
      save();
      render();
      review();
    }
  } catch {
    toast("Unable to read file. Check format and size, or paste plain text.");
  } finally {
    if (busy) busy.textContent = "";
  }
}
function review() {
  if (!d.source.trim()) return toast("Paste a CV or choose a file first.");
  let b = blank(),
    id = -1,
    lines = d.source.trim().split(/\r?\n/),
    aliases = {
      summary: 0,
      profile: 0,
      experience: 1,
      "professional experience": 1,
      "employment history": 1,
      skills: 3,
      certifications: 6,
      volunteering: 11,
    };
  for (let line of lines) {
    let k = line.trim().toLowerCase().replace(/:$/, "");
    if (!k) continue;
    let j = Object.hasOwn(aliases, k)
      ? aliases[k]
      : labels.findIndex((l) => l.toLowerCase() === k);
    if (j >= 0) {
      id = j;
      continue;
    }
    if (id < 0 && !b.name) {
      b.name = line;
      continue;
    }
    if (id < 0 && line.includes("@") && !b.email && /^\S+@\S+$/.test(k)) {
      b.email = line;
      continue;
    }
    if (id < 0 && !b.title) {
      b.title = line;
      continue;
    }
    b.sections[Math.max(0, id)].items[0] += line + "\n";
  }
  pending = b;
  $("#review").innerHTML =
    "<h3>Check extracted sections</h3><p>Unknown headings stay with the preceding section. Correct the text above and review again if needed.</p>" +
    [
      ...fields.map((k) => [k, b[k]]),
      ...b.sections.map((s) => [heading(s), s.items[0]]),
    ]
      .filter((x) => x[1])
      .map(([k, v]) => "<b>" + esc(k) + "</b><pre>" + esc(v) + "</pre>")
      .join("") +
    btn("accept", "Use these sections", "check", "primary");
  $("#review").scrollIntoView();
}
function accept() {
  if (!confirm("Replace current CV fields and photo with these sections?"))
    return;
  let { source, letter, job, company, position, motivation, recipient } = d;
  d = {
    ...pending,
    source,
    original: source,
    letter,
    job,
    company,
    position,
    motivation,
    recipient,
  };
  step = 0;
  save();
  go("build");
}
