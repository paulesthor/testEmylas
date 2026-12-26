import { useState } from 'react';
import { supabase } from '../lib/supabase';

const FORMSPREE = 'https://formspree.io/f/mgooebwy';

// La demande part à la fois par email (Formspree) et dans l'admin. Le visiteur
// ne voit une erreur que si les deux envois échouent.
async function send(form) {
    const get = (name) => String(form.get(name) ?? '').trim();
    const id = crypto.randomUUID();

    const email = fetch(FORMSPREE, { method: 'POST', body: form, headers: { Accept: 'application/json' } })
        .then((res) => res.ok, () => false);
    const saved = supabase.from('emylas_requests').insert({
        id,
        structure: get('Structure'),
        email: get('Email'),
        phone: get('Telephone'),
        people: Number(get('Nombre_Personnes')) || null,
        place: get('Lieu'),
        message: get('Message'),
    }).then(({ error }) => !error);

    if (await saved) supabase.functions.invoke('emylas-notify', { body: { id } }).catch(() => {});
    return (await email) || (await saved);
}

export default function ContactForm() {
    const [status, setStatus] = useState('idle');

    const onSubmit = async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setStatus('sending');
        setStatus((await send(form)) ? 'sent' : 'error');
    };

    if (status === 'sent') {
        return <p role="status" className="form-sent">Merci, votre demande a bien été envoyée !</p>;
    }

    return (
        <form onSubmit={onSubmit}>
            <input type="hidden" name="_subject" value="Nouveau Devis Emylas" />

            <div className="form-row">
                <div>
                    <label htmlFor="structure">Nom de la structure / Boîte</label>
                    <input type="text" id="structure" name="Structure" maxLength={200} placeholder="Ex: Club, Entreprise..." required />
                </div>
                <div>
                    <label htmlFor="email">Email</label>
                    <input type="email" id="email" name="Email" maxLength={200} placeholder="votre@email.com" required />
                </div>
            </div>

            <div className="form-row">
                <div>
                    <label htmlFor="phone">Téléphone</label>
                    <input type="tel" id="phone" name="Telephone" maxLength={40} placeholder="06..." required />
                </div>
                <div>
                    <label htmlFor="people">Nombre de personnes</label>
                    <input type="number" id="people" name="Nombre_Personnes" min="0" max="1000000" placeholder="Ex: 500" required />
                </div>
            </div>

            <div style={{ marginBottom: 20 }}>
                <label htmlFor="address">Adresse / Lieu</label>
                <input type="text" id="address" name="Lieu" maxLength={300} placeholder="Ville, Gymnase, Stade..." required />
            </div>

            <div style={{ marginBottom: 20 }}>
                <label htmlFor="message">Détails du projet</label>
                <textarea id="message" name="Message" rows="5" maxLength={5000} placeholder="Décrivez votre événement..." />
            </div>

            {status === 'error' && <p role="alert" className="form-error">L'envoi a échoué. Vérifiez votre connexion et réessayez.</p>}
            <button type="submit" className="btn-submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Envoi…' : 'Envoyer ma demande'}
            </button>
        </form>
    );
}
