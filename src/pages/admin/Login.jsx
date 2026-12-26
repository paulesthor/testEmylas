import { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function Login() {
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const onSubmit = async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setBusy(true);
        setError('');
        const { error: authError } = await supabase.auth.signInWithPassword({ email: form.get('email'), password: form.get('password') });
        if (authError) {
            setError(authError.status === 400 ? 'Email ou mot de passe incorrect.' : 'Connexion impossible, réessayez.');
        } else {
            const { data, error: roleError } = await supabase.rpc('emylas_is_admin');
            if (data !== true) {
                await supabase.auth.signOut({ scope: 'local' });
                setError(roleError ? 'Connexion impossible, réessayez.' : 'Ce compte n\'a pas accès à Emylas.');
            }
        }
        setBusy(false);
    };

    return (
        <main className="message-page">
            <form className="form-box admin-login" onSubmit={onSubmit}>
                <img src="/media/logo.webp" alt="Emylas" />
                <label htmlFor="login-email">Email</label>
                <input id="login-email" name="email" type="email" autoComplete="username" required />
                <label htmlFor="login-password">Mot de passe</label>
                <input id="login-password" name="password" type="password" autoComplete="current-password" required />
                {error && <p role="alert" className="form-error">{error}</p>}
                <button type="submit" className="btn-submit" disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button>
            </form>
        </main>
    );
}
