const MAX_TERMS = 8;
const TITLE_WEIGHT = 3;

/** Lower case, without accents or Arabic vowel marks: "Été" and "ete" are the same word. */
const fold = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/**
 * What a search reads of a page: its title, a line break, its description. The
 * build stores it in agents.json, because folding every page takes more than
 * half of the 10 ms that a free Worker has for a request.
 */
export const searchTextOf = ({ title, description }) => fold(`${title}\n${description}`);

const termsOf = (query) => [...new Set(fold(query).split(/[^\p{L}\p{N}]+/u).filter((term) => term.length > 1))].slice(0, MAX_TERMS);

/** Without a language, the script of the question chooses: Arabic, or French and English. */
function languagesFor(query, language) {
  if (language) return [language];
  return /\p{Script=Arabic}/u.test(query) ? ["ar"] : ["fr", "en"];
}

/** Pages whose title or description holds the words, those with the most of them first. */
export function searchPages(site, { query, language, limit = 10 }) {
  const terms = termsOf(query);
  const languages = languagesFor(query, language);
  return site.pages
    .filter(({ lang }) => languages.includes(lang))
    .map((page) => {
      const titleEnd = page.search.indexOf("\n");
      const places = terms.map((term) => page.search.indexOf(term)).filter((place) => place >= 0);
      const inTitle = places.filter((place) => place < titleEnd).length;
      const found = places.length;
      return { page, score: found * terms.length + inTitle * TITLE_WEIGHT, found };
    })
    .filter(({ found }) => found > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ page }) => ({ title: page.title, description: page.description, language: page.lang, url: `${site.url}${page.path}` }));
}
