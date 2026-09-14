import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppShell } from '@/layout/AppShell'
import { MangasPage } from '@/pages/MangasPage'
import { MangaDetailPage } from '@/pages/MangaDetailPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { InicioPage } from '@/pages/InicioPage'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/inicio" replace />} />
          <Route path="inicio" element={<InicioPage />} />
          <Route path="mangas" element={<MangasPage />} />
          <Route path="mangas/:id" element={<MangaDetailPage />} />
          <Route path="capitulos" element={<PlaceholderPage title="Capítulos" />} />
          <Route path="anuncios" element={<PlaceholderPage title="Anuncios" />} />
          <Route path="monedas" element={<PlaceholderPage title="Monedas" />} />
          <Route path="suscripcion" element={<PlaceholderPage title="Suscripción" />} />
          <Route path="tienda" element={<PlaceholderPage title="Tienda" />} />
          <Route path="almanaque" element={<PlaceholderPage title="Almanaque" />} />
          <Route path="mukai-music" element={<PlaceholderPage title="Mukai-Music" />} />
          <Route path="*" element={<Navigate to="/mangas" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
