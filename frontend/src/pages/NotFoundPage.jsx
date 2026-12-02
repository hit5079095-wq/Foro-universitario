import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-20 flex flex-col items-center text-center">
      <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 text-slate-400 text-2xl">
        <i className="fa-solid fa-map-signs"></i>
      </div>
      <span className="font-display text-5xl font-extrabold text-iush-navy mb-2">404</span>
      <h1 className="font-display font-bold text-slate-900 text-lg mb-1">Página no encontrada</h1>
      <p className="text-sm text-slate-500 max-w-sm mb-6">
        La dirección que buscas no existe o fue movida.
      </p>
      <Link
        to="/"
        className="bg-iush-teal hover:bg-iush-teal-hover text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors flex items-center gap-2"
      >
        <i className="fa-solid fa-house text-xs"></i>
        <span>Volver al foro</span>
      </Link>
    </main>
  );
}
