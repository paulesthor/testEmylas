import { useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CaretLeft, CaretRight, Eye, EyeSlash, Plus, Quotes, Trash } from '@phosphor-icons/react';
import { useSite } from '../contexts/SiteContext';
import { eventTemplate } from '../data/defaultEvents';
import { removeImages } from '../lib/images';
import { Editable } from '../components/Editable';
import { EditableImage, UploadButton } from '../components/EditableImage';
import EditBar from '../components/EditBar';

const swap = (list, i, j) => list.map((item, n) => (n === i ? list[j] : n === j ? list[i] : item));
const without = (list, i) => list.filter((_, n) => n !== i);
const NEW_QUOTE = { title: 'Ce que j\'en ai <span class="highlight">retiré</span>', text: '<p>Votre conclusion.</p>' };

function ItemTools({ index, count, onMove, onDelete, label, horizontal }) {
    const [Before, After] = horizontal ? [ArrowLeft, ArrowRight] : [ArrowUp, ArrowDown];
    return (
        <div className="item-tools">
            {onMove && index > 0 && <button type="button" className="edit-btn" aria-label={`Déplacer avant : ${label}`} onClick={() => onMove(index, index - 1)}><Before weight="bold" /></button>}
            {onMove && index < count - 1 && <button type="button" className="edit-btn" aria-label={`Déplacer après : ${label}`} onClick={() => onMove(index, index + 1)}><After weight="bold" /></button>}
            <button type="button" className="edit-btn danger" aria-label={`Supprimer : ${label}`} onClick={() => window.confirm(`Supprimer ${label} ?`) && onDelete(index)}><Trash weight="fill" /></button>
        </div>
    );
}

function Gallery({ images, title, editMode, setContent }) {
    const carousel = useRef(null);
    const scroll = (direction) => {
        const el = carousel.current;
        const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 10;
        const atStart = el.scrollLeft <= 10;
        if (direction > 0 && atEnd) el.scrollTo({ left: 0, behavior: 'smooth' });
        else if (direction < 0 && atStart) el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
        else el.scrollBy({ left: 350 * direction, behavior: 'smooth' });
    };
    const remove = async (i) => {
        if (await setContent((c) => ({ gallery: without(c.gallery, i) }))) removeImages([images[i]]);
    };

    if (!images.length && !editMode) return null;
    return (
        <div className="project-gallery">
            <h3>Galerie Souvenirs</h3>
            {images.length > 0 && (
                <div className="carousel-wrapper">
                    <button type="button" className="carousel-btn prev" aria-label="Précédent" onClick={() => scroll(-1)}><CaretLeft /></button>
                    <div className="gallery-carousel" ref={carousel}>
                        <div className="carousel-track">
                            {images.map((src, i) => {
                                const img = <img key={src} src={src} alt={`${title}, photo ${i + 1}`} />;
                                return editMode ? (
                                    <div key={src} className="gallery-item">
                                        {img}
                                        <ItemTools horizontal index={i} count={images.length} label={`la photo ${i + 1}`}
                                            onMove={(a, b) => setContent((c) => ({ gallery: swap(c.gallery, a, b) }))} onDelete={remove} />
                                    </div>
                                ) : img;
                            })}
                        </div>
                    </div>
                    <button type="button" className="carousel-btn next" aria-label="Suivant" onClick={() => scroll(1)}><CaretRight /></button>
                </div>
            )}
            {editMode && (
                <div className="add-row">
                    <UploadButton multiple onUploaded={(urls) => setContent((c) => ({ gallery: [...c.gallery, ...urls] }))}>Ajouter des photos</UploadButton>
                </div>
            )}
        </div>
    );
}

export default function EventPage() {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { events, ready, editMode, updateEvent, deleteEvent } = useSite();
    const event = events.find((e) => e.slug === slug);

    if (!event) {
        return (
            <main className="message-page">
                {ready ? <><h1>Page introuvable</h1><Link to="/#portfolio" className="btn-submit">Voir les réalisations</Link></> : <p>Chargement…</p>}
            </main>
        );
    }

    const { infos, blocks, quote, gallery } = event.content;
    const save = (field) => (value) => updateEvent(event.id, () => ({ [field]: value }));
    const setContent = (change) => updateEvent(event.id, (e) => ({ content: { ...e.content, ...change(e.content) } }));
    const setItem = (list, i, field) => (value) =>
        setContent((c) => ({ [list]: c[list].map((item, n) => (n === i ? { ...item, [field]: value } : item)) }));
    const removeBlock = async (i) => {
        if (await setContent((c) => ({ blocks: without(c.blocks, i) }))) removeImages([blocks[i].image]);
    };
    const onDelete = async () => {
        if (window.confirm(`Supprimer définitivement « ${event.title} » et ses photos ?`) && (await deleteEvent(event))) navigate('/#portfolio');
    };

    return (
        <>
            <EditBar>
                <button type="button" className="edit-btn danger" aria-label="Supprimer l'événement" onClick={onDelete}><Trash weight="fill" /></button>
                <button type="button" className="edit-btn" onClick={() => save('published')(!event.published)}>
                    {event.published ? <><EyeSlash weight="fill" /> Masquer</> : <><Eye weight="fill" /> Publier</>}
                </button>
            </EditBar>

            <Link to="/#portfolio" className="back-btn"><ArrowLeft /> Retour</Link>

            <header className="project-header">
                <EditableImage src={event.hero_image} className="project-bg" alt="" lazy={false} onSave={save('hero_image')} />
                <div className="overlay-dark" />
                <div className="project-title-box">
                    {!event.published && <span className="badge">Brouillon</span>}
                    <Editable value={event.category} onSave={save('category')} className="tag-category" label="Catégorie" />
                    <Editable value={event.title} onSave={save('title')} as="h1" label="Titre" />
                    <Editable value={event.subtitle} onSave={save('subtitle')} as="p" className="project-subtitle" label="Sous-titre" />
                </div>
            </header>

            <div className="project-infos-bar">
                {infos.map((info, i) => (
                    <div key={i} className="info-col">
                        <Editable value={info.label} onSave={setItem('infos', i, 'label')} className="label" />
                        <Editable value={info.value} onSave={setItem('infos', i, 'value')} className="value" />
                        {editMode && <ItemTools index={i} count={infos.length} label={`l'info « ${info.label} »`} onDelete={(n) => setContent((c) => ({ infos: without(c.infos, n) }))} />}
                    </div>
                ))}
                {editMode && (
                    <button type="button" className="edit-btn" onClick={() => setContent((c) => ({ infos: [...c.infos, { label: 'Intitulé', value: 'À compléter' }] }))}>
                        <Plus weight="bold" /> Info
                    </button>
                )}
            </div>

            <section className="project-content">
                {blocks.map((block, i) => (
                    <div key={i} className={`content-row ${i % 2 ? 'reverse' : ''}`}>
                        <div className="text-part">
                            <Editable value={block.title} onSave={setItem('blocks', i, 'title')} as="h2" mode="line" />
                            <Editable value={block.text} onSave={setItem('blocks', i, 'text')} as="div" mode="rich" />
                            {editMode && <ItemTools index={i} count={blocks.length} label={`le bloc ${i + 1}`} onDelete={removeBlock}
                                onMove={(a, b) => setContent((c) => ({ blocks: swap(c.blocks, a, b) }))} />}
                        </div>
                        {(block.image || editMode) && (
                            <div className="img-part">
                                <EditableImage src={block.image} alt="" onSave={setItem('blocks', i, 'image')} />
                            </div>
                        )}
                    </div>
                ))}
                {editMode && (
                    <div className="add-row">
                        <button type="button" className="edit-btn" onClick={() => setContent((c) => ({ blocks: [...c.blocks, { ...eventTemplate.blocks[0], title: 'Nouveau <span class="highlight">bloc</span>' }] }))}>
                            <Plus weight="bold" /> Bloc texte + photo
                        </button>
                        {!quote && (
                            <button type="button" className="edit-btn" onClick={() => setContent(() => ({ quote: NEW_QUOTE }))}><Plus weight="bold" /> Conclusion</button>
                        )}
                    </div>
                )}

                {quote && (
                    <div className="project-quote">
                        <Quotes weight="fill" size={48} color="var(--green)" />
                        <Editable value={quote.title} as="h3" mode="line" onSave={(title) => setContent((c) => ({ quote: { ...c.quote, title } }))} />
                        <Editable value={quote.text} as="div" mode="rich" onSave={(text) => setContent((c) => ({ quote: { ...c.quote, text } }))} />
                        {editMode && <ItemTools index={0} count={1} label="la conclusion" onDelete={() => setContent(() => ({ quote: null }))} />}
                    </div>
                )}

                <Gallery images={gallery} title={event.title} editMode={editMode} setContent={setContent} />

                {editMode && (
                    <div className="card-editor">
                        <h3>Carte sur la page d'accueil</h3>
                        <div className="project-card">
                            <EditableImage src={event.card_image} alt="" onSave={save('card_image')} />
                            <div className="project-info">
                                <span className="project-cat">{event.category}</span>
                                <h3 className="project-title">{event.title}</h3>
                                <Editable value={event.summary} onSave={save('summary')} as="p" label="Résumé" />
                            </div>
                        </div>
                    </div>
                )}
            </section>

            <footer className="site-footer" style={{ marginTop: 50 }}>
                <Link to="/#contact" className="btn-submit" style={{ display: 'inline-block', width: 'auto', marginBottom: 20 }}>Me contacter pour un projet similaire</Link>
                <p>© 2025 - Emylas Animation</p>
            </footer>
        </>
    );
}
