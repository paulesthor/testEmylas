import { useEffect } from 'react';
import { NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { CalendarDots, ChartBar, EnvelopeSimple, Gear, PencilSimple } from '@phosphor-icons/react';
import { useSite } from '../../contexts/SiteContext';
import Login from './Login';
import Events from './Events';
import Requests from './Requests';
import Stats from './Stats';
import Settings from './Settings';
import './admin.css';

const TABS = [
    { to: '/admin/', end: true, label: 'Événements', Icon: CalendarDots },
    { to: '/admin/demandes/', label: 'Demandes', Icon: EnvelopeSimple },
    { to: '/admin/stats/', label: 'Stats', Icon: ChartBar },
    { to: '/admin/reglages/', label: 'Réglages', Icon: Gear },
];

export default function Admin() {
    const { isAdmin, setEditMode } = useSite();
    const navigate = useNavigate();

    useEffect(() => {
        if (import.meta.env.PROD) navigator.serviceWorker?.register('/sw.js').catch(() => {});
    }, []);

    if (isAdmin === null) return <main className="message-page"><p>Chargement…</p></main>;
    if (!isAdmin) return <Login />;

    return (
        <div className="admin">
            <main>
                <Routes>
                    <Route index element={<Events />} />
                    <Route path="demandes" element={<Requests />} />
                    <Route path="stats" element={<Stats />} />
                    <Route path="reglages" element={<Settings />} />
                    <Route path="*" element={<Navigate to="/admin/" replace />} />
                </Routes>
            </main>
            <nav className="admin-tabs">
                {TABS.map(({ to, end, label, Icon }) => (
                    <NavLink key={to} to={to} end={end}><Icon size={24} weight="fill" /> {label}</NavLink>
                ))}
                <button type="button" onClick={() => { setEditMode(true); navigate('/'); }}><PencilSimple size={24} weight="fill" /> Modifier</button>
            </nav>
        </div>
    );
}
