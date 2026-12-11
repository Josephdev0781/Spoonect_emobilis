
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Logo from './logo'

function Navbar({ user = null, onLogout }) {
    const [menuOpen, setMenuOpen] = useState(false)
    const location = useLocation()

    const isLoggedIn = Boolean(user)
    const isDeveloper = user?.account_type === 'developer'
    const isOrganization = user?.account_type === 'organization'
    const isAdmin = user?.is_staff === true

    const navLinks = (links) => links.map((item) => {
        const isActive = location.pathname === item.path

        return (
            <Link
                key={item.label}
                to={item.path}
                className="nav-link px-2"
                onClick={() => setMenuOpen(false)}
                style={{
                    color: isActive ? '#FAB001' : '#D0C8C0',
                    fontSize: '13px',
                    fontWeight: '600',
                    textDecoration: 'none',
                    letterSpacing: '0.4px',
                    borderBottom: isActive
                        ? '2px solid #FAB001'
                        : '2px solid transparent',
                    transition: 'color 0.2s ease, border-color 0.2s ease'
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#FAB001'
                    e.currentTarget.style.borderBottomColor = '#FAB001'
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.color = isActive
                        ? '#FAB001'
                        : '#D0C8C0'

                    e.currentTarget.style.borderBottomColor = isActive
                        ? '#FAB001'
                        : 'transparent'
                }}
            >
                {item.label}
            </Link>
        )
    })

    let links = []

    if (isLoggedIn) {
        links = [{ label: 'HOME', path: '/' }]

        if (isAdmin) {
            links.push({ label: 'ADMIN DASHBOARD', path: '/admin-dashboard' })
        } else if (isDeveloper) {
            links.push(
                { label: 'DISCOVER', path: '/discover' },
                { label: 'MY PROJECTS', path: '/my-projects' },
                { label: 'POST PROJECT', path: '/post-project' },
                { label: 'PREMIUM', path: '/premium' }
            )
        } else if (isOrganization) {
            links.push({ label: 'DISCOVER', path: '/discover' })
        }

        if (!isAdmin) {
            links.push({ label: 'PROFILE', path: '/profile' })
        }
    }

    return (
        <header
            className="navbar navbar-expand-lg"
            style={{
                backgroundColor: '#140C06',
                borderBottom: '1px solid #38291D'
            }}
        >
            <nav
                className="container-fluid px-4 py-2"
                style={{ maxWidth: '1600px' }}
            >
                <Link
                    to="/"
                    className="navbar-brand d-flex align-items-center gap-2"
                    onClick={() => setMenuOpen(false)}
                    style={{ color: 'white', textDecoration: 'none' }}
                >
                    <Logo size={34} />
                    <span className="fw-bold fs-4 text-white">
                        SPOONECT
                    </span>
                </Link>

                <button
                    className="navbar-toggler"
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-expanded={menuOpen}
                    aria-label="Toggle navigation"
                    style={{
                        borderColor: '#FAB001',
                        color: '#FAB001'
                    }}
                >
                    <span
                        className="navbar-toggler-icon"
                        style={{
                            filter: 'invert(74%) sepia(99%) saturate(1000%) hue-rotate(358deg)'
                        }}
                    />
                </button>

                <div className={`navbar-collapse ${menuOpen ? 'd-flex' : 'd-none'} d-lg-flex`}>
                    <div className="navbar-nav mx-auto align-items-lg-center gap-lg-3 py-3 py-lg-0">
                        {isLoggedIn && navLinks(links)}
                    </div>

                    <div className="d-flex align-items-center gap-3 pb-3 pb-lg-0">
                        {!isLoggedIn ? (
                            <>
                                <Link
                                    to="/login"
                                    className="text-decoration-none fw-semibold"
                                    style={{
                                        color: 'white',
                                        fontSize: '13px',
                                        transition: 'color 0.2s ease'
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.color = '#FAB001'
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.color = 'white'
                                    }}
                                    onClick={() => setMenuOpen(false)}
                                >
                                    LOGIN
                                </Link>

                                <Link
                                    to="/signup"
                                    className="btn rounded-pill fw-bold px-4 py-2"
                                    style={{
                                        backgroundColor: '#FAB001',
                                        color: '#140C06',
                                        fontSize: '13px',
                                        border: 'none'
                                    }}
                                    onClick={() => setMenuOpen(false)}
                                >
                                    SIGN UP
                                </Link>
                            </>
                        ) : (
                            <button
                                type="button"
                                className="btn rounded-pill px-4 btn-outline-warning btn-sm fw-semibold"
                                onClick={() => {
                                    setMenuOpen(false)
                                    onLogout?.()
                                }}
                            >
                                LOGOUT
                            </button>
                        )}
                    </div>
                </div>
            </nav>
        </header>
    )
}

export default Navbar
