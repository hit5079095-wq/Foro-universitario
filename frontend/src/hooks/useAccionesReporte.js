import { useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useForo } from '../context/ForoContext.jsx';
import { useToast } from './useToast.jsx';
import { useAbrirModal } from './useModalRuta.js';
import { cambiarEstado, quitarVoto, votar } from '../api/reportes.js';

// Acciones sobre reportes compartidas por el feed y el perfil.
export function useAccionesReporte() {
  const { token, user } = useAuth();
  const { refrescarTodo } = useForo();
  const showToast = useToast();
  const abrirModal = useAbrirModal();

  const isAdmin = Boolean(user && user.rol === 'admin');

  const abrirDetalle = useCallback((reporteId) => abrirModal(`/reportes/${reporteId}`), [abrirModal]);

  const nuevoReporte = useCallback(() => {
    if (!token) {
      abrirModal('/login');
      showToast('Inicia sesión o regístrate para publicar tu reporte', 'info');
      return;
    }
    abrirModal('/reportes/nuevo');
  }, [token, abrirModal, showToast]);

  const handleVotar = useCallback(
    async (reporteId, currentlyVoted) => {
      if (!token) {
        abrirModal('/login');
        showToast('Inicia sesión para votar por esta inconformidad', 'info');
        return;
      }

      try {
        const { status, json } = currentlyVoted ? await quitarVoto(reporteId) : await votar(reporteId);
        if (status === 201) {
          showToast('¡Voto registrado! Aportaste relevancia a este caso', 'success');
          refrescarTodo();
        } else if (status === 200 && currentlyVoted) {
          showToast('Voto eliminado', 'info');
          refrescarTodo();
        } else if (status === 409) {
          showToast('Ya habías votado por este reporte', 'info');
        } else {
          showToast(json.message || 'Error al procesar voto', 'error');
        }
      } catch (err) {
        console.error('Error votando:', err);
        showToast('Error de conexión', 'error');
      }
    },
    [token, abrirModal, showToast, refrescarTodo]
  );

  // Selector visible solo para admin
  const handleCambiarEstado = useCallback(
    async (reporteId, nuevoEstado) => {
      if (!token) return;
      try {
        const { json } = await cambiarEstado(reporteId, nuevoEstado);
        if (json.status === 'success') {
          showToast(`Estado actualizado a: ${nuevoEstado}`, 'success');
          refrescarTodo();
        } else {
          showToast(json.message || 'Error al actualizar estado', 'error');
        }
      } catch {
        showToast('Error de conexión', 'error');
      }
    },
    [token, showToast, refrescarTodo]
  );

  return { isAdmin, abrirDetalle, nuevoReporte, votar: handleVotar, cambiarEstado: handleCambiarEstado };
}
