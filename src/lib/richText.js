// Mise en forme autorisée : gras, italique, vert (span.highlight), retours à
// la ligne et paragraphes. Tout le reste est retiré, à l'enregistrement comme
// à l'affichage.
const TAG = /^<(\/?)(strong|em|br|p|span)\b([^>]*)>$/i;

export const escapeHtml = (text) =>
    String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function sanitizeHtml(html = '') {
    return String(html).replace(/<[^>]*>?/g, (tag) => {
        const match = tag.match(TAG);
        if (!match) return '';
        const [, slash, name, attrs] = match;
        const isHighlight = !slash && name.toLowerCase() === 'span' && /class="highlight"/.test(attrs);
        return `<${slash}${name.toLowerCase()}${isHighlight ? ' class="highlight"' : ''}>`;
    });
}

function inline(node) {
    if (node.nodeType === 3) return escapeHtml(node.data.replace(/\u00a0/g, ' '));
    if (node.nodeType !== 1) return '';
    const inner = [...node.childNodes].map(inline).join('');
    if (node.tagName === 'BR') return '<br>';
    if (!inner) return '';
    if (/^(B|STRONG)$/.test(node.tagName)) return `<strong>${inner}</strong>`;
    if (/^(I|EM)$/.test(node.tagName)) return `<em>${inner}</em>`;
    if (node.classList.contains('highlight')) return `<span class="highlight">${inner}</span>`;
    return inner;
}

const trimBreaks = (html) => html.replace(/^(\s|<br>)+|(\s|<br>)+$/g, '');

// Convertit le contenu d'un élément édité en valeur à enregistrer.
export function serialize(el, mode) {
    if (mode === 'plain') return el.textContent.replace(/\s+/g, ' ').trim();
    if (mode === 'line') return trimBreaks(inline(el));

    const paragraphs = [''];
    for (const node of el.childNodes) {
        if (/^(P|DIV)$/.test(node.nodeName)) paragraphs.push(inline(node), '');
        else paragraphs[paragraphs.length - 1] += inline(node);
    }
    return paragraphs.map(trimBreaks).filter(Boolean).map((p) => `<p>${p}</p>`).join('');
}

// Passe la sélection en vert, ou retire le vert si elle y est déjà.
export function toggleHighlight(root) {
    const selection = window.getSelection();
    if (!selection.rangeCount || selection.isCollapsed) return 'Sélectionnez d\'abord les mots à colorer.';
    const range = selection.getRangeAt(0);
    if (!root.contains(range.commonAncestorContainer)) return null;

    const element = (node) => (node.nodeType === 1 ? node : node.parentElement);
    const current = element(range.commonAncestorContainer).closest('.highlight');
    if (current && root.contains(current)) {
        current.replaceWith(...current.childNodes);
        return null;
    }
    if (element(range.startContainer).closest('p') !== element(range.endContainer).closest('p')) {
        return 'Colorez un paragraphe à la fois.';
    }
    const span = document.createElement('span');
    span.className = 'highlight';
    span.append(range.extractContents());
    span.querySelectorAll('.highlight').forEach((el) => el.replaceWith(...el.childNodes));
    range.insertNode(span);
    selection.selectAllChildren(span);
    return null;
}
