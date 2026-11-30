import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { ToastProvider } from './components/Toast'
import { Detail } from './pages/Detail'
import { Gallery } from './pages/Gallery'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <header className="nav">
          <Link to="/" className="logo">
            UI<span>FUN</span>
          </Link>
          <span className="nav__tag">★ copy-paste CSS ★</span>
        </header>
        <main className="container">
          <Routes>
            <Route path="/" element={<Gallery />} />
            <Route path="/c/:slug" element={<Detail />} />
          </Routes>
        </main>
        <footer className="footer">Made with thick borders & zero chill.</footer>
      </ToastProvider>
    </BrowserRouter>
  )
}
