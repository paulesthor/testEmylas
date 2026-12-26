import { supabase, BUCKET } from './supabase';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIDE = 1920;

function resize(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            const ratio = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * ratio);
            canvas.height = Math.round(img.height * ratio);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Photo illisible.'))), 'image/jpeg', 0.8);
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Photo illisible.')); };
        img.src = url;
    });
}

export async function uploadImage(file) {
    if (!TYPES.includes(file.type)) throw new Error('Format non pris en charge : utilisez JPG, PNG ou WebP.');
    const path = `${crypto.randomUUID()}.jpg`;
    const { error } = await supabase.storage.from(BUCKET)
        .upload(path, await resize(file), { contentType: 'image/jpeg', cacheControl: '31536000' });
    if (error) throw new Error(`Envoi de la photo impossible : ${error.message}`);
    return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

// Ignore les photos d'origine du site, qui ne sont pas dans le stockage.
export async function removeImages(urls) {
    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const paths = urls.filter((u) => u?.includes(marker)).map((u) => u.split(marker)[1]);
    if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
}

export const eventImages = (event) => [
    event.card_image, event.hero_image, ...event.content.gallery, ...event.content.blocks.map((b) => b.image),
];
