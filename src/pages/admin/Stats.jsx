import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useSite } from '../../contexts/SiteContext';
import { eventPath } from '../../lib/meta';

const RANGES = [7, 30, 90];
const format = (day, options) => new Date(`${day}T12:00:00`).toLocaleDateString('fr-FR', options);

function Chart({ days }) {
    const [hovered, setHovered] = useState(null);
    const max = Math.max(1, ...days.map((d) => d.visits));
    const shown = hovered ?? days.at(-1);

    return (
        <figure className="admin-card chart">
            <figcaption>
                Visites par jour
                <span className="muted">{format(shown.day, { weekday: 'long', day: 'numeric', month: 'long' })} : <strong>{shown.visits}</strong></span>
            </figcaption>
            <div className="chart-plot">
                <span className="chart-max muted">{max}</span>
                <div className="bars" onPointerLeave={() => setHovered(null)}>
                    {days.map((d) => (
                        <div key={d.day} className={d === hovered ? 'bar-hit hovered' : 'bar-hit'} onPointerEnter={() => setHovered(d)} onPointerDown={() => setHovered(d)}>
                            <div className="bar" style={{ height: `${(d.visits / max) * 100}%` }} />
                        </div>
                    ))}
                </div>
            </div>
            <div className="chart-axis muted">
                <span>{format(days[0].day, { day: 'numeric', month: 'short' })}</span>
                <span>{format(days.at(-1).day, { day: 'numeric', month: 'short' })}</span>
            </div>
            <details>
                <summary className="muted">Voir le détail</summary>
                <table><tbody>{[...days].reverse().map((d) => <tr key={d.day}><td>{format(d.day, { day: 'numeric', month: 'long' })}</td><td>{d.visits}</td></tr>)}</tbody></table>
            </details>
        </figure>
    );
}

export default function Stats() {
    const { events, notify } = useSite();
    const [range, setRange] = useState(30);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        let cancelled = false;
        supabase.rpc('emylas_stats', { p_days: range }).then(({ data, error }) => {
            if (cancelled) return;
            if (error) notify(`Chargement impossible : ${error.message}`, 'error');
            else setStats(data);
        });
        return () => { cancelled = true; };
    }, [range, notify]);

    const pageName = (path) => (path === '/' ? 'Accueil' : events.find((e) => eventPath(e) === path.replace(/\/?$/, '/'))?.title ?? path);

    return (
        <>
            <h1>Statistiques</h1>
            <div className="ranges">
                {RANGES.map((n) => <button key={n} type="button" aria-pressed={n === range} className={n === range ? 'edit-btn primary' : 'edit-btn'} onClick={() => setRange(n)}>{n} jours</button>)}
            </div>
            {!stats ? <p>Chargement…</p> : (
                <>
                    <div className="tiles">
                        <div className="admin-card"><span className="muted">Pages vues</span><strong>{stats.total}</strong></div>
                        <div className="admin-card"><span className="muted">Demandes de devis</span><strong>{stats.requests}</strong></div>
                    </div>
                    <Chart days={stats.days} />
                    <div className="admin-card">
                        <h2>Pages les plus vues</h2>
                        {stats.pages.length ? (
                            <table><tbody>{stats.pages.map((p) => <tr key={p.path}><td>{pageName(p.path)}</td><td>{p.visits}</td></tr>)}</tbody></table>
                        ) : <p className="muted">Aucune visite sur cette période.</p>}
                    </div>
                </>
            )}
        </>
    );
}
