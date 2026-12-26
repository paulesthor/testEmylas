import { useEffect, useState } from 'react';
import { EnvelopeSimple, Phone, Trash } from '@phosphor-icons/react';
import { supabase } from '../../lib/supabase';
import { useSite } from '../../contexts/SiteContext';

const STATUS = { new: 'Nouvelle', read: 'Lue', replied: 'Répondue' };

export default function Requests() {
    const { notify } = useSite();
    const [requests, setRequests] = useState(null);

    useEffect(() => {
        supabase.from('emylas_requests').select('*').order('created_at', { ascending: false }).then(({ data, error }) => {
            if (error) notify(`Chargement impossible : ${error.message}`, 'error');
            setRequests(data ?? []);
        });
    }, [notify]);

    const setStatus = async (id, status) => {
        const { error } = await supabase.from('emylas_requests').update({ status }).eq('id', id);
        if (error) notify(`Non enregistré : ${error.message}`, 'error');
        else setRequests((list) => list.map((r) => (r.id === id ? { ...r, status } : r)));
    };

    const remove = async (id) => {
        if (!window.confirm('Supprimer cette demande ?')) return;
        const { error } = await supabase.from('emylas_requests').delete().eq('id', id);
        if (error) notify(`Suppression impossible : ${error.message}`, 'error');
        else setRequests((list) => list.filter((r) => r.id !== id));
    };

    return (
        <>
            <h1>Demandes de devis</h1>
            {!requests ? <p>Chargement…</p> : !requests.length && <p className="muted">Aucune demande pour le moment.</p>}
            <ul className="admin-list">
                {requests?.map((r) => (
                    <li key={r.id} className="admin-card">
                        <details onToggle={(e) => e.currentTarget.open && r.status === 'new' && setStatus(r.id, 'read')}>
                            <summary>
                                <strong>{r.structure}</strong>
                                <span className={r.status === 'new' ? 'status on' : 'status'}>{STATUS[r.status]}</span>
                                <span className="muted">{new Date(r.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} · {r.place}{r.people != null && ` · ${r.people} pers.`}</span>
                            </summary>
                            <p className="request-message">{r.message || 'Aucun détail fourni.'}</p>
                            <div className="event-actions">
                                <a className="edit-btn primary" href={`mailto:${encodeURIComponent(r.email)}?subject=${encodeURIComponent('Votre demande de devis — Emylas')}`} onClick={() => setStatus(r.id, 'replied')}><EnvelopeSimple weight="fill" /> Répondre</a>
                                <a className="edit-btn" href={`tel:${r.phone.replace(/[^+\d]/g, '')}`}><Phone weight="fill" /> {r.phone}</a>
                                <button type="button" className="edit-btn danger" aria-label="Supprimer la demande" onClick={() => remove(r.id)}><Trash weight="fill" /></button>
                            </div>
                        </details>
                    </li>
                ))}
            </ul>
        </>
    );
}
