import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './layouts/AppShell'
import { AttributesPage } from './pages/AttributesPage'
import { CharacterPage } from './pages/CharacterPage'
import { DashboardPage } from './pages/DashboardPage'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { QuestJournalPage } from './pages/QuestJournalPage'

// Dev-only 3D studio — code-split and tree-shaken out of production builds.
const CharacterStudioPage = lazy(() => import('./pages/CharacterStudioPage'))

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/character" element={<CharacterPage />} />
          <Route path="/quests" element={<QuestJournalPage />} />
          <Route path="/attributes" element={<AttributesPage />} />
          <Route
            path="/achievements"
            element={<PlaceholderPage title="Achievements" />}
          />
          <Route
            path="/settings"
            element={<PlaceholderPage title="Profile / Settings" />}
          />
          {import.meta.env.DEV && (
            <Route
              path="/dev/character-studio"
              element={
                <Suspense fallback={null}>
                  <CharacterStudioPage />
                </Suspense>
              }
            />
          )}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
