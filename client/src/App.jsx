import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import HostNew from './pages/HostNew.jsx'
import HostRoom from './pages/HostRoom.jsx'
import PlayerJoin from './pages/PlayerJoin.jsx'
import PlayerRoom from './pages/PlayerRoom.jsx'
import About from './pages/About.jsx'
import Footer from './components/Footer.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/host" element={<HostNew />} />
        <Route path="/host/:code" element={<HostRoom />} />
        <Route path="/join" element={<PlayerJoin />} />
        <Route path="/join/:code" element={<PlayerJoin />} />
        <Route path="/play/:code" element={<PlayerRoom />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  )
}
