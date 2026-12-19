import { YAML } from "bun";

export function parseBlogSource(raw, filename = "Article") {
  const frontmatter = raw.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!frontmatter) throw new Error(`${filename}: expected YAML frontmatter between --- lines`);
  const data = YAML.parse(frontmatter[1]);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(`${filename}: frontmatter must be a YAML mapping`);
  }
  return { data, content: raw.slice(frontmatter[0].length) };
}
