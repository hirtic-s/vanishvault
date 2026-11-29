import { Link, useLocation } from 'react-router-dom'

export default function Shell({ children }) {
  const { pathname } = useLocation()
  return (
    <>
      <header className="nav">
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">Skip to content</a>
          <a className="nav__logo" href="/"><span className="mark mark--initial" aria-hidden="true">V</span>VanishVault</a>
          <div className="nav__actions app-nav__actions">
            <Link className="nav__link" to="/dashboard" aria-current={pathname === '/dashboard' ? 'page' : undefined}>Dashboard</Link>
            <Link className="btn btn--primary" to="/upload">Send a file</Link>
          </div>
        </div>
      </header>
      <main id="top" className="app-main">{children}</main>
      <footer className="wrap app-foot">
        <span>&copy; 2026 VanishVault</span>
        <nav aria-label="Footer">
          <a className="nav__link" href="/">Home</a>
          <Link className="nav__link" to="/dashboard">Dashboard</Link>
        </nav>
      </footer>
    </>
  )
}
