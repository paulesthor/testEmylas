import { useEffect, useRef, useState } from 'react';
import { TextB } from '@phosphor-icons/react';
import { useSite } from '../contexts/SiteContext';
import { escapeHtml, sanitizeHtml, serialize, toggleHighlight } from '../lib/richText';

// Texte modifiable sur place en mode édition : on clique, on écrit, on clique
// ailleurs pour enregistrer (Échap pour annuler).
// mode : "plain" (texte seul), "line" (titre avec vert), "rich" (paragraphes)
export function Editable({ value, onSave, as: Tag = 'span', mode = 'plain', className, style, label }) {
    const { editMode, notify } = useSite();
    const ref = useRef(null);
    const [focused, setFocused] = useState(false);
    const html = mode === 'plain' ? escapeHtml(value) : sanitizeHtml(value);

    if (!editMode) return <Tag className={className} style={style} dangerouslySetInnerHTML={{ __html: html }} />;

    const save = async () => {
        setFocused(false);
        const next = serialize(ref.current, mode);
        const isEmpty = !next.replace(/<[^>]*>/g, '').trim();
        if (isEmpty) notify('Ce texte ne peut pas être vide.', 'error');
        if (isEmpty || next === serialize(Object.assign(document.createElement('div'), { innerHTML: html }), mode) || !(await onSave(next))) {
            if (ref.current) ref.current.innerHTML = html;
        }
    };

    const onKeyDown = (e) => {
        if (e.key === 'Escape') {
            ref.current.innerHTML = html;
            ref.current.blur();
        } else if (e.key === 'Enter' && mode !== 'rich') {
            e.preventDefault();
            if (mode === 'line') document.execCommand('insertLineBreak');
            else ref.current.blur();
        }
    };

    const onPaste = (e) => {
        e.preventDefault();
        document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
    };

    const format = (action) => (e) => {
        e.preventDefault(); // garde la sélection dans le texte
        const message = action(ref.current);
        if (message) notify(message, 'error');
    };

    const onFocus = () => {
        document.execCommand('defaultParagraphSeparator', false, 'p');
        document.execCommand('styleWithCSS', false, false);
        setFocused(true);
    };

    return (
        <>
            <Tag
                ref={ref}
                className={`${className ?? ''} editable`}
                style={style}
                contentEditable
                role="textbox"
                aria-label={label ?? 'Texte modifiable'}
                onFocus={onFocus}
                onBlur={save}
                onKeyDown={onKeyDown}
                onPaste={onPaste}
                dangerouslySetInnerHTML={{ __html: html }}
            />
            {focused && (
                <span className="format-bar">
                    {mode !== 'plain' && (
                        <>
                            {mode === 'rich' && <button type="button" aria-label="Gras" onPointerDown={format(() => { document.execCommand('bold'); })}><TextB weight="bold" /></button>}
                            <button type="button" className="green" onPointerDown={format(toggleHighlight)}>Vert</button>
                        </>
                    )}
                    <button type="button" onPointerDown={(e) => { e.preventDefault(); ref.current.blur(); }}>Enregistrer</button>
                </span>
            )}
        </>
    );
}

// Texte de la page d'accueil, identifié par une clé.
export function Text({ k, children, ...props }) {
    const { content, saveContent } = useSite();
    return <Editable value={content[k] ?? children} onSave={(value) => saveContent(k, value)} {...props} />;
}

// Évite de quitter la page pendant un enregistrement non terminé.
export function useUnsavedGuard() {
    const { editMode } = useSite();
    useEffect(() => {
        if (!editMode) return undefined;
        const guard = (e) => {
            if (document.activeElement?.isContentEditable) {
                document.activeElement.blur();
                e.preventDefault();
            }
        };
        window.addEventListener('beforeunload', guard);
        return () => window.removeEventListener('beforeunload', guard);
    }, [editMode]);
}
