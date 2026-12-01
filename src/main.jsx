import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

// StrictMode is intentionally omitted: its double-invoked effects in development
// would double-count the scripted popup timers used in the demo.
createRoot(document.getElementById('root')).render(<App />);
