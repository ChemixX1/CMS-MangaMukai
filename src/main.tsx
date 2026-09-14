import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { addCollection } from '@iconify/react'
import fa6Solid from '@iconify-json/fa6-solid/icons.json'
import { mangaFilterIcons } from './assets/filter-icons'
import './fonts.css'
import './index.css'
import App from './App.tsx'

// Iconos empaquetados con la app: no hace falta red para resolverlos.
addCollection(fa6Solid)
addCollection(mangaFilterIcons)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
