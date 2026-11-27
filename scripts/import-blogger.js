#!/usr/bin/env node

// Import published Blogger posts. Editor-only markup is removed; article text stays intact.
const fs = require("fs");
const path = require("path");
const [source, destination] = process.argv.slice(2);
if (!source || !destination) throw new Error("Usage: import-blogger.js FEED.atom CONTENT_DIR");

const imageForTitle = {
  "Qué hacer en Capadocia en 4 días: guía completa de viaje": "images/capadocia_en_4_dias.png",
  "Itinerario completo de 3 días en Capadocia: qué ver, hacer y comer": "images/tres_dias_en_capadocia.png",
  "Curiosidades de Capadocia: secretos escondidos en el corazón de Turquía": "images/capadocia_curiosidades.png",
  "Los mejores lugares y experiencias en Capadocia: guía completa para tu viaje": "images/capadocia.png",
  "Descubre la magia de Capadocia: el destino más sorprendente de Turquía": "images/se_vive_capadocia.png",
  "Capadocia: un paisaje que parece de otro mundo": "images/se_vive_capadocia.png",
};
const decode = (value) => value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&quot;/g, "\"").replace(/&apos;/g, "'").replace(/&nbsp;/g, " ");
const slugify = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function cleanHtml(value) {
  let html = decode(value);
  html = html.replace(/<img\b[^>]*>/gi, "").replace(/<a\b[^>]*>|<\/a>/gi, "");
  html = html.replace(/<\/?(?:div|section|span)\b[^>]*>/gi, "");
  html = html.replace(/<(p|h[1-6]|ul|ol|li|strong|em|hr|br)\b[^>]*>/gi, "<$1>");
  html = html.replace(/<\/?h1>/gi, (tag) => tag === "<h1>" ? "<h2>" : "</h2>");
  html = html.replace(/<\/p>[^<]*data-testid=[\s\S]*?(?=<hr>)/gi, "</p>");
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  return html.replace(/<p>\s*(?:<br>)?\s*<\/p>/gi, "").replace(/(?:<br>\s*){2,}/gi, "").trim();
}

const xml = fs.readFileSync(source, "utf8");
const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((match) => match[1]);
fs.mkdirSync(destination, { recursive: true });
for (const entry of entries) {
  const field = (name) => (entry.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`)) || [])[1] || "";
  const title = decode(field("title")).trim();
  const published = field("published").slice(0, 10);
  const body = cleanHtml(field("content"));
  const description = body.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 180);
  const frontMatter = ["---", `title: ${JSON.stringify(title)}`, `date: ${published}`, `description: ${JSON.stringify(description)}`,
    ...(imageForTitle[title] ? [`featureImage: ${JSON.stringify(imageForTitle[title])}`] : []), "---", ""].join("\n");
  fs.writeFileSync(path.join(destination, `${slugify(title)}.md`), frontMatter + body + "\n");
}
