import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Importar scripts de verificación en desarrollo
if (import.meta.env.DEV) {
  // Scripts de verificación simplificados
  import('./services/simple-test');
  import('./services/verification');
  import('./services/compare-queries');
  import('./services/final-test');
}

// Renderizar inmediatamente - la inicialización de la DB se maneja en AuthContext
createRoot(document.getElementById("root")!).render(<App />);
