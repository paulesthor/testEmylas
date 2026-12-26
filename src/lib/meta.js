export const SITE_URL = 'https://www.emylas.fr';
const DEFAULT = 'Maxime Bernard : speaker et animateur sportif';

export const eventPath = (event) => `/evenements/${event.slug}/`;

export function pageMeta(pathname, events) {
    if (pathname.startsWith('/admin')) return { title: 'Emylas Admin', description: DEFAULT };
    const event = events.find((e) => eventPath(e) === pathname.replace(/\/?$/, '/'));
    if (event) {
        return {
            title: `${event.title} | Maxime Bernard`,
            description: event.subtitle || DEFAULT,
            image: event.hero_image || event.card_image,
        };
    }
    return { title: DEFAULT, description: DEFAULT };
}
