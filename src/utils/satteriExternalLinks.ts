import { defineHastPlugin } from 'satteri';
import { isExternalHref, NEW_TAB_TEXT } from './externalLinks';

/** Sätteri hast plugin for Markdown pages: same rule as rehypeExternalLinks. */
export default function satteriExternalLinks() {
  return defineHastPlugin({
    name: 'external-links',
    element: {
      filter: ['a'],
      visit(node, ctx) {
        if (!isExternalHref(node.properties?.href)) return;
        ctx.setProperty(node, 'target', '_blank');
        ctx.setProperty(node, 'rel', ['noopener', 'noreferrer']);
        ctx.appendChild(node, {
          type: 'element',
          tagName: 'span',
          properties: { className: ['sr-only'] },
          children: [{ type: 'text', value: NEW_TAB_TEXT }],
        });
      },
    },
  });
}
