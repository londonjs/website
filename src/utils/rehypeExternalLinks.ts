import { isExternalHref, NEW_TAB_TEXT } from './externalLinks';

/**
 * Rehype plugin: links to other websites open in a new tab and tell
 * screen reader users so, matching the links built by the site's components.
 */
type Node = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

function walk(node: Node): void {
  if (node.type === 'element' && node.tagName === 'a' && isExternalHref(node.properties?.href)) {
    node.properties = { ...node.properties, target: '_blank', rel: ['noopener', 'noreferrer'] };
    node.children = [
      ...(node.children ?? []),
      {
        type: 'element',
        tagName: 'span',
        properties: { className: ['sr-only'] },
        children: [{ type: 'text', value: NEW_TAB_TEXT }],
      },
    ];
    return;
  }
  for (const child of node.children ?? []) walk(child);
}

export default function rehypeExternalLinks() {
  return (tree: Node) => walk(tree);
}
