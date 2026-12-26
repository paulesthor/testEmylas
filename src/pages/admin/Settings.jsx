import { useEffect, useState } from 'react';
import { Bell, BellSlash, SignOut } from '@phosphor-icons/react';
import { supabase } from '../../lib/supabase';
import { useSite } from '../../contexts/SiteContext';

// Clé publique associée aux clés VAPID du projet Supabase partagé.
const VAPID_PUBLIC_KEY = 'BB3NKxbXKZYftqM_oCd0F7Zh2JYKkjOIq0NxKLNAFMkamT_oxv0zGnmKiVKx-j6dUL7b-GBXlzr7h6kzY562peY';

const decodeKey = (key) => Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

const MESSAGES = {
    unsupported: 'Non disponible sur ce navigateur. Sur iPhone, ajoutez d\'abord le site à l\'écran d\'accueil.',
    denied: 'Bloquées : autorisez-les dans les réglages du téléphone ou du navigateur.',
    off: 'Recevez une alerte à chaque demande de devis.',
    on: 'Activées sur cet appareil.',
};

export default function Settings() {
    const { notify } = useSite();
    const [push, setPush] = useState('unsupported');

    useEffect(() => {
        if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
        if (Notification.permission === 'denied') { setPush('denied'); return; }
        setPush('off');
        navigator.serviceWorker.ready.then((reg) => reg.pushManager.getSubscription()).then((sub) => sub && setPush('on'));
    }, []);

    const toggle = async () => {
        try {
            const reg = await navigator.serviceWorker.ready;
            if (push === 'on') {
                const sub = await reg.pushManager.getSubscription();
                const { error } = await supabase.from('emylas_push_subscriptions').delete().eq('endpoint', sub.endpoint);
                if (error) throw error;
                await sub.unsubscribe();
                setPush('off');
                return;
            }
            const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodeKey(VAPID_PUBLIC_KEY) });
            const { endpoint, keys } = sub.toJSON();
            const { error } = await supabase.from('emylas_push_subscriptions').upsert({ endpoint, ...keys });
            if (error) { await sub.unsubscribe(); throw error; }
            setPush('on');
        } catch (err) {
            if (Notification.permission === 'denied') setPush('denied');
            else notify(`Notifications : ${err.message}`, 'error');
        }
    };

    return (
        <>
            <h1>Réglages</h1>
            <div className="admin-card">
                <h2>Notifications</h2>
                <p className="muted">{MESSAGES[push]}</p>
                {(push === 'on' || push === 'off') && (
                    <button type="button" className="edit-btn primary" onClick={toggle}>
                        {push === 'on' ? <><BellSlash weight="fill" /> Désactiver</> : <><Bell weight="fill" /> Activer</>}
                    </button>
                )}
            </div>
            <button type="button" className="edit-btn" onClick={() => supabase.auth.signOut({ scope: 'local' })}><SignOut weight="bold" /> Se déconnecter</button>
            <p className="muted" style={{ marginTop: 30 }}>Version {import.meta.env.VITE_APP_VERSION}</p>
        </>
    );
}
