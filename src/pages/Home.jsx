import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { House, ImageSquare, Lightning, PaperPlaneRight, User } from '@phosphor-icons/react';
import { useSite } from '../contexts/SiteContext';
import { eventPath } from '../lib/meta';
import { Text } from '../components/Editable';
import { Photo } from '../components/EditableImage';
import ContactForm from '../components/ContactForm';
import EditBar from '../components/EditBar';
import NewEvent from '../components/NewEvent';

const NAV = [
    { id: 'home', label: 'Accueil', Icon: House },
    { id: 'story', label: 'A Propos', Icon: User },
    { id: 'services', label: 'Services', Icon: Lightning },
    { id: 'portfolio', label: 'Réalisations', Icon: ImageSquare },
    { id: 'contact', label: 'Devis', Icon: PaperPlaneRight },
];

const STORY = [
    {
        className: 'text-block',
        title: 'Maxime – <br><span class="highlight">Speaker sportif</span>',
        text: '<p>À 22 ans, je suis un pur produit du monde associatif sportif. Ancien gymnaste de niveau national, j’ai grandi dans les gymnases, au rythme des entraînements, des compétitions et de l’adrénaline des grands rendez-vous.</p><p>Très tôt, j’ai compris que ce qui me passionnait allait au-delà de la performance elle-même : c’était l’énergie, l’émotion et l’intensité qui naissent autour de chaque exploit. Naturellement, j’ai troqué la magnésie pour le micro. De sportif sur le tapis, je suis devenu la voix qui valorise les performances, capte l’instant et fait vibrer le public.</p>',
    },
    {
        className: 'text-block align-right',
        title: 'L’Énergie Emylas : <br><span class="highlight">Quand la Voix Rencontre l\'Acrobatie</span>',
        text: '<p>Avez-vous déjà rêvé d’un speaker capable de défier la gravité pour électriser votre audience ? Un animateur qui ne se contente pas de parler, mais qui engage son corps et son énergie pour transformer chaque seconde en un souvenir indélébile ?</p><p>Mon histoire avec le public ne commence pas derrière un micro, mais sur les parquets de Pro A. En tant que mascotte pour un club de basket professionnel, j’ai appris l’exigence du haut niveau et l’art de captiver une foule sans dire un seul mot. Cette expérience, couplée à mon parcours de gymnaste, m’a forgé une discipline de fer et un sens du spectacle hors du commun. Je connais les codes de l’élite, les attentes des partenaires et l\'adrénaline des spectateurs.</p><p>Aujourd\'hui, avec Emylas, j\'ai décidé de fusionner ces mondes. Prêt à tout donner, celui qui comprend la rigueur du conducteur de match tout en sachant improviser pour faire basculer une salle dans l’euphorie. Mon but est simple : faire vibrer le public pour que vos événements et vos shows ne soient pas de simples dates sur un calendrier, mais des moments dont on se souvient toute une vie.</p>',
    },
    {
        className: 'text-block align-left',
        title: 'L\'Œil de <br><span class="highlight">l\'Organisateur.</span>',
        text: '<p>Co-créateur du Meeting Chaussette, je connais parfaitement les exigences et le stress liés à l’organisation d’un événement. Lorsque j’anime, mon objectif est clair : vous simplifier la vie.</p><p>Présent pour assurer le bon déroulement de la manifestation, je gère les imprévus, maintiens le rythme et fais le lien entre le terrain, les équipes et le public.</p><p>Par ailleurs, mon expérience en tant que chef de projet sur des compétitions de gymnastique me permet d’anticiper les besoins, de comprendre les enjeux techniques et de m’intégrer naturellement à votre organisation.</p>',
    },
];

const unsplash = (id) => `https://images.unsplash.com/${id}?q=80&w=1200&auto=format&fit=crop`;
const SERVICES = [
    { image: unsplash('photo-1461896836934-ffe607ba8211'), title: "Dynamiseur d'ambiance", text: "Je connais les codes pour lever les foules et gérer les temps morts sans jamais perdre l'attention du public." },
    { image: unsplash('photo-1551818255-e6e10975bc17'), title: 'Valorisation des acteurs', text: 'Plébisciter le public et le mettre en lumière au sein de votre événement.' },
    { image: unsplash('photo-1511632765486-a01980e01a18'), title: 'Fan experience', text: 'Créer une connexion intime et festive avec votre public.' },
];

const STATS = ['100% PASSION', 'SPEAKER & ORGA', 'LYON / Rhone-Alpes'];

// Section visible à l'écran, pour le menu flottant.
function useActiveSection() {
    const [active, setActive] = useState('home');
    useEffect(() => {
        const onScroll = () => {
            let current = 'home';
            for (const { id } of NAV) {
                const el = document.getElementById(id);
                if (el && window.scrollY >= el.offsetTop - el.clientHeight / 3) current = id;
            }
            setActive(current);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);
    return active;
}

export default function Home() {
    const { events, editMode } = useSite();
    const active = useActiveSection();
    const video = useRef(null);

    // Certains navigateurs refusent la lecture auto si "muted" n'est pas posé en JS.
    useEffect(() => {
        video.current.muted = true;
        video.current.play().catch(() => {});
    }, []);

    return (
        <>
            <EditBar />
            <a href="#home" className="logo-fixed"><img src="/media/logo.webp" alt="Emylas Logo" style={{ width: 150 }} /></a>

            <div className="nav-dock-container">
                <nav className="nav-dock">
                    {NAV.map(({ id, label, Icon }) => (
                        <a key={id} href={`#${id}`} aria-label={label} className={`nav-item ${active === id ? 'active' : ''}`}
                            style={id === 'contact' ? { background: 'var(--off-white)', color: 'var(--dark)' } : undefined}>
                            <Icon weight="fill" /> <span>{label}</span>
                        </a>
                    ))}
                </nav>
            </div>

            <section id="home" className="hero-wrapper">
                <video ref={video} src="/media/hero.mp4" className="hero-bg" autoPlay loop muted playsInline poster="/media/poster.jpg" />
                <div className="hero-content">
                    <Text k="hero.tagline" className="tagline">Speaker • Animateur Sportif</Text>
                    <h1>
                        <Text k="hero.line1" as="div">DONNEZ DE LA VOIX</Text>
                        <Text k="hero.line2">À VOS ÉVÉNEMENTS</Text>
                    </h1>
                    <Text k="hero.intro" as="p" className="hero-intro">
                        Que ce soit pour un tournoi, un gala ou une soirée d'entreprise, l'animation est la clé d'un événement réussi.
                    </Text>
                </div>
            </section>

            <div id="story" className="sticky-wrapper">
                <div className="sticky-visual">
                    <Photo k="story.image" src="/media/story.webp" alt="Homme au micro sur scène" />
                </div>
                <div className="scrolling-content">
                    {STORY.map((block, i) => (
                        <div key={i} className={block.className}>
                            <Text k={`story.${i}.title`} as="h2" mode="line">{block.title}</Text>
                            <Text k={`story.${i}.text`} as="div" mode="rich">{block.text}</Text>
                        </div>
                    ))}
                </div>
            </div>

            <section id="services" className="services-section">
                <div className="section-header">
                    <Text k="services.title" as="h2" mode="line">{'PLUS QU\'UNE VOIX, UNE <span class="highlight">SOLUTION</span>'}</Text>
                    <Text k="services.subtitle" as="p">Une expertise 360° pour tous vos formats.</Text>
                </div>
                <div className="services-grid">
                    {SERVICES.map((service, i) => (
                        <article key={i} className="service-card">
                            <Photo k={`services.${i}.image`} src={service.image} alt="" />
                            <div className="card-content">
                                <Text k={`services.${i}.title`} as="h3">{service.title}</Text>
                                <ul style={{ marginTop: 15 }}>
                                    <Text k={`services.${i}.text`} as="li">{service.text}</Text>
                                </ul>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <div className="stats-bar">
                {STATS.map((stat, i) => <Text key={i} k={`stats.${i}`} as="div" className="stat-item">{stat}</Text>)}
            </div>

            <section id="portfolio" className="portfolio-section">
                <div className="section-header">
                    <Text k="portfolio.title" as="h2" mode="line" style={{ color: 'white' }}>{'Mes <span class="highlight">Réalisations</span>'}</Text>
                </div>
                {editMode && <NewEvent />}
                <div className="portfolio-grid">
                    {events.filter((e) => e.published || editMode).map((event) => (
                        <Link key={event.slug} to={eventPath(event)} className="project-card">
                            {event.card_image && <img src={event.card_image} alt={event.title} loading="lazy" />}
                            {!event.published && <span className="badge">Brouillon</span>}
                            <div className="project-info">
                                <span className="project-cat">{event.category}</span>
                                <h3 className="project-title">{event.title}</h3>
                                <p style={{ color: '#bbb', fontSize: '0.9rem' }}>{event.summary}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            <section id="contact" className="contact-section">
                <div className="form-box">
                    <Text k="contact.title" as="h2" mode="line" className="contact-title">{'Demande de <span class="highlight">Devis</span>'}</Text>
                    <Text k="contact.subtitle" as="p" style={{ color: '#888', marginBottom: 40 }}>Parlez-moi de vos attentes, des dates prévues...</Text>
                    <ContactForm />
                </div>
            </section>

            <footer className="site-footer">
                <Text k="footer.text" as="p">Basé à Lyon. Mobile en région Auvergne-Rhône-Alpes. Site réalisé par Esthor Solutions</Text>
                <div style={{ margin: '15px 0' }}>
                    <a href="https://www.instagram.com/emylas.speak/" target="_blank" rel="noopener" style={{ color: '#aaa', margin: '0 10px' }}>Instagram</a> •
                    <a href="#" style={{ color: '#aaa', margin: '0 10px' }}>LinkedIn</a>
                </div>
                <p>© 2025 - Emylas Animation</p>
            </footer>
        </>
    );
}
