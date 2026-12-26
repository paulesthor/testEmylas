import { useRef, useState } from 'react';
import { Camera } from '@phosphor-icons/react';
import { useSite } from '../contexts/SiteContext';
import { removeImages, uploadImage } from '../lib/images';

// Bouton qui choisit, réduit et envoie une ou plusieurs photos.
export function UploadButton({ onUploaded, multiple = false, className = 'edit-btn', children }) {
    const { notify } = useSite();
    const input = useRef(null);
    const [busy, setBusy] = useState(false);

    const onChange = async (e) => {
        const files = [...e.target.files];
        e.target.value = '';
        if (!files.length) return;
        setBusy(true);
        const urls = [];
        try {
            for (const file of files) urls.push(await uploadImage(file));
        } catch (err) { notify(err.message, 'error'); }
        if (urls.length && !(await onUploaded(urls))) await removeImages(urls);
        setBusy(false);
    };

    return (
        <>
            <button type="button" className={className} disabled={busy} onClick={(e) => { e.preventDefault(); input.current.click(); }}>
                <Camera weight="fill" /> {busy ? 'Envoi…' : children}
            </button>
            <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} hidden onChange={onChange} />
        </>
    );
}

export function EditableImage({ src, alt, className, onSave, lazy = true }) {
    const { editMode } = useSite();

    const replace = async ([url]) => {
        const saved = await onSave(url);
        if (saved) await removeImages([src]);
        return saved;
    };

    return (
        <>
            {src ? <img src={src} alt={alt} className={className} loading={lazy ? 'lazy' : undefined} />
                : editMode && <div className={`photo-empty ${className ?? ''}`} />}
            {editMode && (
                <UploadButton className="edit-btn on-photo" onUploaded={replace}>
                    {src ? 'Changer la photo' : 'Ajouter une photo'}
                </UploadButton>
            )}
        </>
    );
}

export function Photo({ k, src, ...props }) {
    const { content, saveContent } = useSite();
    return <EditableImage src={content[k] ?? src} onSave={(url) => saveContent(k, url)} {...props} />;
}
