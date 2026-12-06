import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdminPage } from './pages/AdminPage'
import { CreateRoomPage } from './pages/CreateRoomPage'
import { GalaPage } from './pages/GalaPage'
import { HomePage } from './pages/HomePage'
import { JoinRoomPage } from './pages/JoinRoomPage'
import { LobbyPage } from './pages/LobbyPage'
import { ResultsPage } from './pages/ResultsPage'
import { ThanksPage } from './pages/ThanksPage'
import { VotingPage } from './pages/VotingPage'

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/crear" element={<CreateRoomPage />} />
                <Route path="/sala/:slug" element={<JoinRoomPage />} />
                <Route path="/sala/:slug/lobby" element={<LobbyPage />} />
                <Route path="/sala/:slug/votar" element={<VotingPage />} />
                <Route path="/sala/:slug/gracias" element={<ThanksPage />} />
                <Route path="/sala/:slug/admin" element={<AdminPage />} />
                <Route path="/sala/:slug/gala" element={<GalaPage />} />
                <Route path="/sala/:slug/resultados" element={<ResultsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    )
}
