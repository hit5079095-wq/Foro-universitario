import { useState } from 'react';
import { useForo } from '../../context/ForoContext.jsx';
import { cambiarEstadoAnuncio, crearAnuncio, eliminarAnuncio, listarAnunciosAdmin } from '../../api/admin.js';
import { useAccionAdmin, useCargaAdmin } from '../../hooks/useCargaAdmin.js';
import { useConfirmar } from '../../hooks/useConfirmar.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import { formatFechaHora } from '../../utils/formato.js';
import { Cargando, ErrorCarga, INPUT_ADMIN, Panel } from '../../components/admin/ui.jsx';
import { ESTILO_ANUNCIO, estiloAnuncio } from '../../components/anuncios/estilos.js';
import { Encabezado } from './AdminLayout.jsx';

const VACIO = { titulo: '', contenido: '', tipo: 'info', categoriaId: '', expiraEn: '' };

export default function AdminAnunciosPage() {
  const { categorias } = useForo();
  const showToast = useToast();
  const accion = useAccionAdmin();
  const confirmar = useConfirmar();
  const carga = useCargaAdmin(listarAnunciosAdmin);
  const [form, setForm] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const campo = (nombre) => (e) => setForm((f) => ({ ...f, [nombre]: e.target.value }));

  async function publicar(e) {
    e.preventDefault();
    setEnviando(true);
    setErrores({});
    try {
      const { json } = await crearAnuncio({
        ...form,
        // datetime-local no lleva zona: se interpreta en la hora local del navegador.
        expiraEn: form.expiraEn ? new Date(form.expiraEn).toISOString() : ''
      });
      if (json.status === 'success') {
        showToast('Anuncio publicado', 'success');
        setForm(VACIO);
        carga.recargar();
      } else {
        setErrores(json.data?.errores || {});
        showToast(json.message || 'No se pudo publicar', 'error');
      }
    } catch {
      showToast('Error de conexión', 'error');
    } finally {
      setEnviando(false);
    }
  }

  async function alternar(a) {
    if (await accion(() => cambiarEstadoAnuncio(a.id, !a.activo))) carga.recargar();
  }

  async function eliminar(a) {
    const confirmado = await confirmar({
      titulo: `¿Eliminar el anuncio «${a.titulo}»?`,
      textoConfirmar: 'Eliminar anuncio',
      peligro: true
    });
    if (confirmado && (await accion(() => eliminarAnuncio(a.id)))) carga.recargar();
  }

  const error = (nombre) => errores[nombre] && <p className="text-[11px] text-rose-600 mt-1">{errores[nombre][0]}</p>;
  const expirado = (a) => a.expiraEn && new Date(a.expiraEn) <= new Date();

  return (
    <>
      <Encabezado titulo="Anuncios" descripcion="Publica avisos para toda la comunidad o solo para quienes consultan un sector concreto." />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Panel titulo="Nuevo anuncio" className="lg:col-span-2 self-start">
          <form onSubmit={publicar} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1" htmlFor="anuncioTitulo">Título</label>
              <input id="anuncioTitulo" required minLength={3} maxLength={120} value={form.titulo} onChange={campo('titulo')} className={`${INPUT_ADMIN} w-full`} />
              {error('titulo')}
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1" htmlFor="anuncioContenido">Mensaje</label>
              <textarea id="anuncioContenido" required minLength={5} maxLength={1000} rows={4} value={form.contenido} onChange={campo('contenido')} className={`${INPUT_ADMIN} w-full resize-y`} />
              {error('contenido')}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1" htmlFor="anuncioTipo">Tipo</label>
                <select id="anuncioTipo" value={form.tipo} onChange={campo('tipo')} className={`${INPUT_ADMIN} w-full`}>
                  {Object.entries(ESTILO_ANUNCIO).map(([valor, e]) => <option key={valor} value={valor}>{e.etiqueta}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1" htmlFor="anuncioSector">Destino</label>
                <select id="anuncioSector" value={form.categoriaId} onChange={campo('categoriaId')} className={`${INPUT_ADMIN} w-full`}>
                  <option value="">🌐 Global (todos)</option>
                  {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
                {error('categoriaId')}
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1" htmlFor="anuncioExpira">Expira (opcional)</label>
              <input id="anuncioExpira" type="datetime-local" value={form.expiraEn} onChange={campo('expiraEn')} className={`${INPUT_ADMIN} w-full`} />
              {error('expiraEn')}
            </div>
            <button type="submit" disabled={enviando}
              className="w-full bg-iush-teal hover:bg-iush-teal-hover disabled:opacity-60 text-white font-bold py-2.5 rounded-lg transition-colors">
              <i className="fa-solid fa-paper-plane mr-1.5"></i>{enviando ? 'Publicando…' : 'Publicar anuncio'}
            </button>
          </form>
        </Panel>

        <Panel titulo="Anuncios publicados" className="lg:col-span-3">
          {carga.estado === 'cargando' && <Cargando />}
          {carga.estado === 'error' && <ErrorCarga mensaje={carga.mensaje} onReintentar={carga.recargar} />}
          {carga.estado === 'ok' && !carga.datos.length && <p className="text-sm text-slate-400 py-10 text-center">Aún no hay anuncios.</p>}
          {carga.estado === 'ok' && (
            <ul className="space-y-3">
              {carga.datos.map((a) => {
                const e = estiloAnuncio(a.tipo);
                const visible = a.activo && !expirado(a);
                return (
                  <li key={a.id} className={`border rounded-xl p-3 ${visible ? e.clase : 'bg-slate-50 border-slate-200 text-slate-500'}`}>
                    <div className="flex items-start gap-3">
                      <i className={`${e.icono} ${visible ? e.acento : ''} mt-0.5`}></i>
                      <div className="flex-1 min-w-0 text-xs">
                        <strong className="text-sm block">{a.titulo}</strong>
                        <p className="mt-0.5 whitespace-pre-line">{a.contenido}</p>
                        <p className="mt-2 opacity-75">
                          {e.etiqueta} · {a.categoria ? a.categoria.nombre : 'Global'} · por {a.autor} · {formatFechaHora(a.creadoEn)}
                          {a.expiraEn && ` · ${expirado(a) ? 'expiró' : 'expira'} ${formatFechaHora(a.expiraEn)}`}
                          {!a.activo && ' · desactivado'}
                        </p>
                      </div>
                      <div className="flex shrink-0">
                        <button onClick={() => alternar(a)} className="px-2 py-1 rounded hover:bg-white/60" title={a.activo ? 'Desactivar' : 'Activar'}>
                          <i className={a.activo ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'}></i>
                        </button>
                        <button onClick={() => eliminar(a)} className="px-2 py-1 rounded hover:bg-white/60 hover:text-rose-600" title="Eliminar">
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
