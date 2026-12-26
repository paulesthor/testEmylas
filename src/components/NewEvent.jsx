import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from '@phosphor-icons/react';
import { useSite } from '../contexts/SiteContext';
import { eventPath } from '../lib/meta';

// Un titre suffit : la page est créée en brouillon et s'ouvre en édition.
export default function NewEvent() {
    const { createEvent, setEditMode } = useSite();
    const navigate = useNavigate();
    const [busy, setBusy] = useState(false);

    const onSubmit = async (e) => {
        e.preventDefault();
        const title = new FormData(e.currentTarget).get('title').trim();
        if (!title) return;
        setBusy(true);
        const event = await createEvent(title);
        setBusy(false);
        if (event) {
            setEditMode(true);
            navigate(eventPath(event));
        }
    };

    return (
        <form className="new-event" onSubmit={onSubmit}>
            <input name="title" aria-label="Titre du nouvel événement" placeholder="Titre du nouvel événement" maxLength={120} required />
            <button type="submit" className="edit-btn primary" disabled={busy}><Plus weight="bold" /> {busy ? 'Création…' : 'Créer'}</button>
        </form>
    );
}
