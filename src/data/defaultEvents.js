// Contenu d'origine des trois réalisations. Sert à générer
// supabase/emylas_seed.sql (npm run seed) et de secours tant que la base
// n'est pas installée. Ensuite, la base fait foi.
const STADE = 'https://images.unsplash.com/photo-1478147427282-58a87a120781?q=80&w=1600&auto=format&fit=crop';

export const defaultEvents = [
    {
        slug: 'meeting-chaussette',
        title: 'Le "Meeting Chaussette"',
        category: 'Athlétisme',
        subtitle: 'Comment réunir 500 personnes et des athlètes internationaux dans une ambiance de feu.',
        summary: "Co-créateur. Réunir 500 personnes et des athlètes internationaux. Gestion de l'expérience spectateur de A à Z.",
        card_image: '/media/meeting-carte.webp',
        hero_image: '/media/meeting-fond.webp',
        published: true,
        sort_order: 0,
        content: {
            infos: [
                { label: 'Rôle', value: 'Co-Organisateur & Speaker' },
                { label: 'Date', value: 'Juin 2024' },
                { label: 'Public', value: '500 Personnes' },
                { label: 'Lieu', value: 'Stade du Rhône, Lyon' },
            ],
            blocks: [
                {
                    title: 'Le <span class="highlight">Challenge</span>',
                    text: `<p>Créer un événement d'athlétisme qui casse les codes. L'athlétisme est souvent vu comme un sport individuel et silencieux. Nous voulions prouver le contraire.</p><p>Le défi était double : gérer la logistique d'une compétition officielle (juges, chronométrage) tout en assurant une "expérience spectateur" digne d'un show américain.</p>`,
                    image: '/media/meeting-max.webp',
                },
                {
                    title: 'La <span class="highlight">Performance</span>',
                    text: `<p>Au micro, mon rôle a été de vulgariser l'athlétisme pour les néophytes tout en gardant la précision pour les puristes.</p><p>Nous avons mis en place des battles de musique pour les sauts, des présentations d'athlètes avec fumigènes, et une interaction constante avec le public pour qu'aucun temps mort ne se fasse sentir.</p>`,
                    image: STADE,
                },
            ],
            quote: null,
            gallery: ['/media/meeting-1.webp', '/media/meeting-2.webp', '/media/meeting-3.webp', '/media/meeting-max.webp', STADE],
        },
    },
    {
        slug: 'ecole-de-l-invisible',
        title: "L'École de l'Invisible",
        category: 'Basket Pro A',
        subtitle: 'Mon Parcours de Mascotte Pro : Apprendre à faire vibrer les salles sans dire un seul mot.',
        summary: 'Chauffeur de salle pour un match à guichets fermés. Création de chants et battle de décibels.',
        card_image: '/media/mascotte-4.webp',
        hero_image: 'https://images.unsplash.com/photo-1505666287802-931dc83948e9?q=80&w=1920&auto=format&fit=crop',
        published: true,
        sort_order: 1,
        content: {
            infos: [
                { label: 'Rôle', value: 'Mascotte Officielle' },
                { label: 'Contexte', value: 'Championnat Pro A' },
                { label: 'Public', value: '3500 Personnes' },
                { label: 'Compétence', value: 'Body Language' },
            ],
            blocks: [
                {
                    title: 'Le <span class="highlight">Challenge</span> : <br>L’Art de l’Expression Muette',
                    text: '<p>Sans la parole, tout passe par le corps. Mon défi était d’imaginer et de créer des animations, des gestualités uniques et des shows captivants.</p><p>À travers un véritable <strong>jeu d’acteur</strong>, j’ai appris à transmettre des émotions et à fédérer un public entier par la seule force du mouvement.</p>',
                    image: '/media/mascotte-1.webp',
                },
                {
                    title: "La <span class=\"highlight\">Performance</span> : <br>L'Énergie au Service du Show",
                    text: '<p>L’animation est une discipline de précision. Entre <strong>acrobaties</strong> et respect strict du <strong>conducteur de match</strong>, ma mission était de maintenir une intensité constante.</p><p>Chaque intervention était calculée pour électriser les tribunes au moment opportun, garantissant une expérience spectateur inoubliable.</p>',
                    image: '/media/mascotte-2.webp',
                },
            ],
            quote: {
                title: 'Ce que j\'en ai <span class="highlight">retiré</span>',
                text: '<p>Cette immersion au cœur du parquet m’a permis de comprendre comment <strong>captiver une audience</strong> et de forger une aisance totale en public. Ironiquement, c’est en me taisant pendant des années que j’ai réellement saisi <strong>l’importance et le pouvoir des mots.</strong></p>',
            },
            gallery: ['/media/mascotte-1.webp', '/media/mascotte-2.webp', '/media/mascotte-3.webp', '/media/mascotte-4.webp', '/media/mascotte-5.webp'],
        },
    },
    {
        slug: 'show-de-gymnastique',
        title: 'Show de Gymnastique',
        category: 'Gala Sportif',
        subtitle: "Animation show de fin d'année. Coordination avec le son et la lumière pour un spectacle fluide.",
        summary: "Animation show de fin d'année. Coordination avec le son et la lumière pour un spectacle fluide.",
        card_image: '/media/gala-1.webp',
        hero_image: '/media/gala-fond.webp',
        published: true,
        sort_order: 2,
        content: {
            infos: [
                { label: 'Rôle', value: 'Animateur Micro' },
                { label: 'Date', value: 'Juin 2024' },
                { label: 'Public', value: '800 Personnes' },
                { label: 'Lieu', value: 'Gymnase Jean Bouin' },
            ],
            blocks: [
                {
                    title: 'Le <span class="highlight">Challenge</span>',
                    text: "<p>Animer un gala de fin d'année nécessite une précision d'horloger. Il faut coordonner l'arrivée des groupes, les changements de matériel et maintenir l'énergie du public pendant 3 heures de show.</p><p>Le but était de transformer une simple succession de démonstrations en un véritable spectacle continu, où chaque transition est un moment fort.</p>",
                    image: '/media/gala-challenge.webp',
                },
                {
                    title: 'La <span class="highlight">Performance</span>',
                    text: "<p>J'ai travaillé en étroite collaboration avec les régisseurs son et lumière pour synchroniser les annonces avec les effets scéniques.</p><p>L'ambiance est montée crescendo tout au long de la soirée, avec une participation active du public lors des temps de changement de plateau, transformant les \"temps morts\" en moments de fête.</p>",
                    image: '/media/gala-performance.webp',
                },
            ],
            quote: null,
            gallery: ['/media/gala-1.webp', '/media/gala-2.webp', '/media/gala-3.webp', '/media/gala-4.webp', '/media/gala-5.webp'],
        },
    },
];

// Modèle d'une nouvelle page événement.
export const eventTemplate = {
    infos: [
        { label: 'Rôle', value: 'Speaker' },
        { label: 'Date', value: 'À compléter' },
        { label: 'Public', value: 'À compléter' },
        { label: 'Lieu', value: 'À compléter' },
    ],
    blocks: [
        { title: 'Le <span class="highlight">Challenge</span>', text: '<p>Décrivez le contexte et les objectifs.</p>', image: '' },
        { title: 'La <span class="highlight">Performance</span>', text: '<p>Racontez votre intervention.</p>', image: '' },
    ],
    quote: null,
    gallery: [],
};
