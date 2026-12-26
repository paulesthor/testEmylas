import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { SiteProvider } from './contexts/SiteContext';
import { defaultEvents } from './data/defaultEvents';
import './style.css';
import './edit.css';

// Contenu figé au dernier déploiement, affiché avant la réponse de la base.
const embedded = document.getElementById('snapshot');
const snapshot = embedded ? JSON.parse(embedded.textContent) : { content: {}, events: defaultEvents };

const root = document.getElementById('root');
const app = (
    <StrictMode>
        <BrowserRouter>
            <SiteProvider snapshot={snapshot}><App /></SiteProvider>
        </BrowserRouter>
    </StrictMode>
);

if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
