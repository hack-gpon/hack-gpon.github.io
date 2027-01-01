/** Anchor of the header of the pages (PageHeader.vue): the results of the search need one. */
export const pageTitleAnchor = 'page-title';

const escapeHtml = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * HTML of a page for the search index. VitePress only indexes what is below a heading, but the title of our pages is in
 * the frontmatter: it is added as the first heading, and the headings of the page are moved one level below it.
 */
export function withPageTitle(html, { title, alias, description, header } = {}) {
    if (!title || header === false) return html;
    const intro = [alias, description].filter(Boolean).map((text) => `<p>${escapeHtml(text)}</p>\n`).join('');
    const body = html.replace(/<(\/?)h([1-6])(?=[\s>])/gi, (_, slash, level) => `<${slash}h${Number(level) + 1}`);
    return `<h1>${escapeHtml(title)} <a href="#${pageTitleAnchor}"></a></h1>\n${intro}${body}`;
}

/**
 * Options of MiniSearch. VitePress sends these functions to the browser as text: they cannot use anything defined
 * outside of them.
 *
 * The names of the models (`G-010S-A`) have to stay in one piece: split at the hyphens, the single letters would match,
 * as prefixes, almost every page.
 */
export const searchOptions = {
    options: {
        /** Words, and also the names with hyphens from each of their parts: `g-010s-a`, `g010sa`, `010s-a`, `010sa`. */
        tokenize: (text) => {
            const words = text.split(/[\n\r\p{Z}\p{P}]+/u);
            for (const [name] of text.matchAll(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)+/gu)) {
                const parts = name.split('-');
                // the longer ones are addresses and dumps
                if (parts.length > 6 || !/\d/.test(name)) continue;
                for (let i = 0; i < parts.length - 1; i++) words.push(parts.slice(i).join('-'), parts.slice(i).join(''));
            }
            return words;
        }
    },
    searchOptions: {
        tokenize: (query) =>
            query
                .split(/[\n\r\p{Z}]+/u)
                .flatMap((word) => (/\d/.test(word) ? word.split(/(?:(?!-)\p{P})+/u) : word.split(/\p{P}+/u)))
                .map((word) => word.replace(/^-+|-+$/g, ''))
                .filter(Boolean),
        prefix: (term) => term.length > 1,
        /** The pages before their sections, and the ones of the devices before the others. */
        boostDocument: (id) => (!id.endsWith('#page-title') ? 1 : id.includes('/ont-') ? 4 : 2)
    }
};
