import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';

/**
 * Render a Markdown fragment to HTML at build time.
 *
 * The procedure page cannot use Astro's `<Content />` component, because it has
 * to split one body into sections and swap the `Dokumen kena bawa` section for
 * a checklist. So it renders each remaining section through Astro's own
 * Markdown processor here instead. The processor is expensive to construct
 * (it boots the syntax highlighter), so it is built once per process and
 * reused across every page.
 *
 * Caveat worth knowing: this call does not read `markdown.*` from
 * `astro.config.ts`. If that config ever grows plugins, they must be passed in
 * here too or procedure bodies will render differently from other Markdown.
 */
let processor: ReturnType<typeof createSatteriMarkdownProcessor> | undefined;

export async function renderMarkdown(markdown: string): Promise<string> {
  processor ??= createSatteriMarkdownProcessor();
  const { code } = await (await processor).render(markdown);
  return code;
}
