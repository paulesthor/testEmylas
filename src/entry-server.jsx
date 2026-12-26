import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { SiteProvider } from './contexts/SiteContext';

export { defaultEvents } from './data/defaultEvents';
export { SITE_URL, eventPath, pageMeta } from './lib/meta';

export const render = (url, snapshot) => renderToString(
    <StrictMode>
        <StaticRouter location={url}>
            <SiteProvider snapshot={snapshot}><App /></SiteProvider>
        </StaticRouter>
    </StrictMode>
);
