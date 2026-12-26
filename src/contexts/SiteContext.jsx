import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { eventImages, removeImages } from '../lib/images';
import { eventTemplate } from '../data/defaultEvents';

const SiteContext = createContext(null);
export const useSite = () => useContext(SiteContext);

const EDIT_KEY = 'emylas_edit_mode';
const byOrder = (a, b) => a.sort_order - b.sort_order;

function slugify(title, taken) {
    const base = title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        .replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'evenement';
    let slug = base;
    for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`;
    return slug;
}

export function SiteProvider({ snapshot, children }) {
    const [content, setContent] = useState(snapshot.content);
    const [events, setEventsState] = useState(snapshot.events);
    const [ready, setReady] = useState(false);
    // null tant que la session n'est pas vérifiée
    const [isAdmin, setIsAdmin] = useState(null);
    const [editMode, setEditModeState] = useState(false);
    const [toast, setToast] = useState(null);
    const eventsRef = useRef(events);
    const queue = useRef(Promise.resolve());

    const setEvents = useCallback((next) => {
        eventsRef.current = [...next].sort(byOrder);
        setEventsState(eventsRef.current);
    }, []);

    const notify = useCallback((message, type = 'success') => setToast({ message, type }), []);
    useEffect(() => {
        if (!toast) return undefined;
        const timer = setTimeout(() => setToast(null), 4000);
        return () => clearTimeout(timer);
    }, [toast]);

    // La base vérifie elle-même chaque écriture : isAdmin ne pilote que l'affichage.
    useEffect(() => {
        const check = async (session) => {
            if (!session) return setIsAdmin(false);
            const { data } = await supabase.rpc('emylas_is_admin');
            return setIsAdmin(data === true);
        };
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            // Hors du callback : supabase-js y bloque les appels à la base.
            if (event !== 'TOKEN_REFRESHED') setTimeout(() => check(session), 0);
        });
        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (isAdmin === null) return;
        setEditModeState(isAdmin && sessionStorage.getItem(EDIT_KEY) === 'true');
        Promise.all([
            supabase.from('emylas_content').select('key, value'),
            supabase.from('emylas_events').select('*'),
        ]).then(([texts, list]) => {
            if (texts.data) setContent(Object.fromEntries(texts.data.map((r) => [r.key, r.value])));
            if (list.data) setEvents(list.data);
            setReady(true);
        });
    }, [isAdmin, setEvents]);

    const setEditMode = (value) => {
        setEditModeState(value);
        sessionStorage.setItem(EDIT_KEY, String(value));
    };

    // Écritures en file d'attente : deux modifications rapides ne peuvent pas
    // arriver dans le désordre.
    const enqueue = (write) => {
        const result = queue.current.then(async () => {
            const { data, error } = await write();
            if (error) throw error;
            return data;
        });
        queue.current = result.catch(() => {});
        return result;
    };

    const fail = (err) => notify(`Non enregistré : ${err.message}`, 'error');

    const saveContent = async (key, value) => {
        try {
            await enqueue(() => supabase.from('emylas_content').upsert({ key, value, updated_at: new Date().toISOString() }));
            setContent((prev) => ({ ...prev, [key]: value }));
            notify('Enregistré');
            return true;
        } catch (err) { fail(err); return false; }
    };

    // change : (événement) => champs modifiés
    const updateEvent = async (id, change) => {
        const before = eventsRef.current.find((e) => e.id === id);
        const patch = change(before);
        setEvents(eventsRef.current.map((e) => (e.id === id ? { ...e, ...patch } : e)));
        try {
            await enqueue(() => supabase.from('emylas_events').update(patch).eq('id', id).select('id').single());
            notify('Enregistré');
            return true;
        } catch (err) {
            fail(err);
            // Repart de l'état réel de la base.
            const { data } = await supabase.from('emylas_events').select('*');
            if (data) setEvents(data);
            return false;
        }
    };

    const createEvent = async (title) => {
        const list = eventsRef.current;
        try {
            const created = await enqueue(() => supabase.from('emylas_events').insert({
                title,
                slug: slugify(title, list.map((e) => e.slug)),
                category: 'Catégorie',
                subtitle: 'Une phrase pour résumer cet événement.',
                summary: 'Texte affiché sur la carte de la page d\'accueil.',
                content: eventTemplate,
                sort_order: Math.min(0, ...list.map((e) => e.sort_order)) - 1,
            }).select().single());
            setEvents([...list, created]);
            return created;
        } catch (err) { fail(err); return null; }
    };

    const deleteEvent = async (event) => {
        try {
            await enqueue(() => supabase.from('emylas_events').delete().eq('id', event.id).select('id').single());
            setEvents(eventsRef.current.filter((e) => e.id !== event.id));
            await removeImages(eventImages(event));
            notify('Événement supprimé');
            return true;
        } catch (err) { fail(err); return false; }
    };

    const moveEvent = async (index, delta) => {
        const list = [...eventsRef.current];
        [list[index], list[index + delta]] = [list[index + delta], list[index]];
        const changed = list.map((e, i) => ({ ...e, sort_order: i }))
            .filter((e) => e.sort_order !== eventsRef.current.find((x) => x.id === e.id).sort_order);
        await Promise.all(changed.map((e) => updateEvent(e.id, () => ({ sort_order: e.sort_order }))));
    };

    return (
        <SiteContext.Provider value={{
            content, events, ready, isAdmin, editMode: isAdmin === true && editMode, setEditMode, notify,
            saveContent, updateEvent, createEvent, deleteEvent, moveEvent,
        }}>
            {children}
            {toast && <div role="status" className={`toast ${toast.type}`}>{toast.message}</div>}
        </SiteContext.Provider>
    );
}
