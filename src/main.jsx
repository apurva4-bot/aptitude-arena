import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import Safe from './components/Safe.jsx'
import './index.css'
createRoot(document.getElementById('root')).render(<Safe><App /></Safe>)
// Works offline after the first visit. Not used inside Claude or on a developer machine.
if ('serviceWorker' in navigator && import.meta.env.PROD && isSecureContext && !/claude/.test(location.hostname)) addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => { }))
