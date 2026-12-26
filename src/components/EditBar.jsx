import { useNavigate } from 'react-router-dom';
import { PencilSimple, SquaresFour, X } from '@phosphor-icons/react';
import { useSite } from '../contexts/SiteContext';
import { useUnsavedGuard } from './Editable';

// Barre visible uniquement par l'administrateur connecté, sur les pages publiques.
export default function EditBar({ children }) {
    const { isAdmin, editMode, setEditMode } = useSite();
    const navigate = useNavigate();
    useUnsavedGuard();
    if (!isAdmin) return null;

    return (
        <div className="edit-bar">
            {editMode && children}
            <button type="button" className="edit-btn" aria-label="Admin" onClick={() => navigate('/admin/')}><SquaresFour weight="fill" /> <span>Admin</span></button>
            <button type="button" className="edit-btn primary" onClick={() => setEditMode(!editMode)}>
                {editMode ? <><X weight="bold" /> Terminer</> : <><PencilSimple weight="fill" /> Modifier</>}
            </button>
        </div>
    );
}
