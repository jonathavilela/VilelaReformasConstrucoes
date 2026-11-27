import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PROJECTS_DIR = path.join(ROOT, "assets", "images", "projetos");
const OUTPUT_FILE = path.join(ROOT, "assets", "data", "projects.json");

const CATEGORIES = {
  drywall: "Drywall",
  revestimentos: "Revestimentos",
  iluminacao: "Iluminação",
  estrutura: "Estrutura & Clima"
};

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const LOWER_WORDS = new Set(["e", "de", "da", "do", "das", "dos", "com", "em"]);
const UPPER_WORDS = new Map([["led", "LED"], ["art", "ART"]]);

/**
 * Converte o nome de um arquivo de imagem em um título legível.
 * Ex: "06-iluminacao-led.jpg" -> "Iluminação LED"
 */
function formatTitle(filename) {
  const stem = path.basename(filename, path.extname(filename));
  const cleaned = stem.replace(/^\d+[-_\s]*/, "").replace(/[-_]+/g, " ").trim();
  if (!cleaned) return stem;

  return cleaned
    .split(/\s+/)
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (UPPER_WORDS.has(lower)) return UPPER_WORDS.get(lower);
      if (index > 0 && LOWER_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function buildProjects() {
  const items = [];

  for (const [category, categoryLabel] of Object.entries(CATEGORIES)) {
    const dir = path.join(PROJECTS_DIR, category);
    if (!fs.existsSync(dir)) continue;

    const files = fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true }));

    for (const file of files) {
      items.push({
        file,
        src: `./assets/images/projetos/${category}/${file}`,
        title: formatTitle(file),
        category,
        categoryLabel
      });
    }
  }

  // Ordena pelo nome do arquivo para respeitar prefixos numéricos (01-, 02-, etc.) na aba Todos
  items.sort((a, b) => a.file.localeCompare(b.file, "pt-BR", { numeric: true }));

  const manifest = items.map(({ src, title, category, categoryLabel }) => ({
    src,
    title,
    category,
    categoryLabel
  }));

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  console.log(`Generated ${manifest.length} projects in ${path.relative(ROOT, OUTPUT_FILE)}`);
}

buildProjects();
