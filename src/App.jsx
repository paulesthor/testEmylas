import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { useSite } from './contexts/SiteContext';
import { supabase } from './lib/supabase';
import { pageMeta } from './lib/meta';
import Home from './pages/Home';
import EventPage from './pages/EventPage';

const Admin = lazy(() => import('./pages/admin/Admin'));

function usePageEffects() {
    const { pathname, hash } = useLocation();
    const { events, isAdmin } = useSite();
    const { title } = pageMeta(pathname, events);

    useEffect(() => { document.title = title; }, [title]);

    useEffect(() => {
        const target = hash && document.getElementById(hash.slice(1));
        if (target) target.scrollIntoView({ behavior: 'instant' });
        else window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname, hash]);

    // Compteur de visites : le chemin seul, jamais celles de l'administrateur.
    useEffect(() => {
        if (!import.meta.env.PROD || isAdmin !== false || pathname.startsWith('/admin')) return;
        supabase.from('emylas_visits').insert({ path: pathname }).then(() => {}, () => {});
    }, [pathname, isAdmin]);
}

export default function App() {
    usePageEffects();
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/evenements/:slug" element={<EventPage />} />
            <Route path="/admin/*" element={<Suspense fallback={null}><Admin /></Suspense>} />
            <Route path="*" element={<EventPage />} />
        </Routes>
    );
}
