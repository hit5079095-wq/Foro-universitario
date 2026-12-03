import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ToastProvider } from './hooks/useToast.jsx';
import { ConfirmarProvider } from './hooks/useConfirmar.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ForoProvider } from './context/ForoContext.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <ConfirmarProvider>
          <AuthProvider>
            <ForoProvider>
              <App />
            </ForoProvider>
          </AuthProvider>
        </ConfirmarProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>
);
