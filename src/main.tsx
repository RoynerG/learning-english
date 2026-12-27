import '@fontsource-variable/baloo-2/wght.css'
import '@fontsource-variable/nunito/wght.css'
import './styles.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { startSync } from './lib/api'

startSync()
void navigator.storage?.persist?.()
createRoot(document.getElementById('root')!).render(<App />)
