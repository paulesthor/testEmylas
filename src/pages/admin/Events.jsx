import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, Eye, EyeSlash, PencilSimple, Trash } from '@phosphor-icons/react';
import { useSite } from '../../contexts/SiteContext';
import { eventPath } from '../../lib/meta';
import NewEvent from '../../components/NewEvent';

export default function Events() {
    const { events, setEditMode, updateEvent, deleteEvent, moveEvent } = useSite();
    const navigate = useNavigate();

    return (
        <>
            <h1>Événements</h1>
            <NewEvent />
            <ul className="admin-list">
                {events.map((event, i) => (
                    <li key={event.id} className="admin-card event-row">
                        {event.card_image ? <img src={event.card_image} alt="" /> : <div className="photo-empty" />}
                        <div className="event-main">
                            <strong>{event.title}</strong>
                            <span className={event.published ? 'status on' : 'status'}>{event.published ? 'En ligne' : 'Brouillon'}</span>
                        </div>
                        <div className="event-actions">
                            <button type="button" className="edit-btn primary" onClick={() => { setEditMode(true); navigate(eventPath(event)); }}><PencilSimple weight="fill" /> Modifier</button>
                            <button type="button" className="edit-btn" onClick={() => updateEvent(event.id, (e) => ({ published: !e.published }))}>
                                {event.published ? <><EyeSlash weight="fill" /> Masquer</> : <><Eye weight="fill" /> Publier</>}
                            </button>
                            <button type="button" className="edit-btn" aria-label={`Monter ${event.title}`} disabled={i === 0} onClick={() => moveEvent(i, -1)}><ArrowUp weight="bold" /></button>
                            <button type="button" className="edit-btn" aria-label={`Descendre ${event.title}`} disabled={i === events.length - 1} onClick={() => moveEvent(i, 1)}><ArrowDown weight="bold" /></button>
                            <button type="button" className="edit-btn danger" aria-label={`Supprimer ${event.title}`}
                                onClick={() => window.confirm(`Supprimer définitivement « ${event.title} » et ses photos ?`) && deleteEvent(event)}><Trash weight="fill" /></button>
                        </div>
                    </li>
                ))}
            </ul>
        </>
    );
}
