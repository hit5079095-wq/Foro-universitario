import { obtenerStore, siguienteId } from '../../database/memoria/store.js';
import { comparar } from './comun.js';

function enriquecer(anuncio) {
    const store = obtenerStore();
    const categoria = anuncio.categoriaId ? store.categorias.find((c) => c.id === anuncio.categoriaId) : null;
    const autor = store.usuarios.find((u) => u.id === anuncio.autorId);
    return {
        ...anuncio,
        categoria: categoria ? { id: categoria.id, nombre: categoria.nombre } : null,
        autor: { nombre: autor ? autor.nombre : 'Usuario' }
    };
}

const recientes = (a, b) => comparar(a.creadoEn.getTime(), b.creadoEn.getTime(), 'desc') || b.id - a.id;

export default {
    async listarVigentes({ categoriaId, ahora = new Date() } = {}) {
        return obtenerStore().anuncios
            .filter((a) => a.activo && (!a.expiraEn || a.expiraEn > ahora) &&
                (a.categoriaId === null || (categoriaId && a.categoriaId === categoriaId)))
            .sort(recientes)
            .map(enriquecer);
    },

    async listarTodos() {
        return [...obtenerStore().anuncios].sort(recientes).map(enriquecer);
    },

    async crear({ titulo, contenido, tipo, categoriaId, autorId, expiraEn }) {
        const anuncio = {
            id: siguienteId('anuncio'),
            titulo,
            contenido,
            tipo,
            categoriaId: categoriaId ?? null,
            autorId,
            activo: true,
            creadoEn: new Date(),
            expiraEn: expiraEn ?? null
        };
        obtenerStore().anuncios.push(anuncio);
        return enriquecer(anuncio);
    },

    async actualizarActivo(id, activo) {
        const anuncio = obtenerStore().anuncios.find((a) => a.id === id);
        if (!anuncio) return null;
        anuncio.activo = activo;
        return enriquecer(anuncio);
    },

    async eliminar(id) {
        const store = obtenerStore();
        const antes = store.anuncios.length;
        store.anuncios = store.anuncios.filter((a) => a.id !== id);
        return antes - store.anuncios.length;
    }
};
