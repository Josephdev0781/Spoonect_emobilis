
import { useState, useEffect, useRef } from 'react'
import {
    BrowserRouter,
    Routes,
    Route,
    useNavigate,
    Navigate
} from 'react-router-dom'

import Navbar from './components/Navbar'
import Hero from './components/hero'
import About from './components/About'
import Footer from './components/Footer'

import Discover from './pages/Discover'
import PostProject from './pages/PostProject'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Premium from './pages/Premium'
import Profile from './pages/Profile'
import MyProjects from './pages/MyProjects'
import DeveloperProfile from './pages/DeveloperProfile'
import AdminDashboard from './pages/AdminDashboard'

import { API_URL } from './config'

const ACCOUNTS_API_URL = `${API_URL}/accounts`

function AppContent() {
    const navigate = useNavigate()

    const [user, setUser] = useState(null)
    const [authLoading, setAuthLoading] = useState(true)

    // Prevent an old authentication check from overwriting
    // a newer login or logout action.
    const authChanged = useRef(false)

    useEffect(() => {
        let active = true

        const checkAuthentication = async () => {
            try {
                const response = await fetch(`${ACCOUNTS_API_URL}/me/`, {
                    method: 'GET',
                    credentials: 'include'
                })

                if (!active || authChanged.current) return

                if (!response.ok) {
                    setUser(null)
                    return
                }

                const data = await response.json()

                if (active && !authChanged.current) {
                    setUser(data)
                }

            } catch (error) {
                console.error('Authentication check failed:', error)

                if (active && !authChanged.current) {
                    setUser(null)
                }

            } finally {
                if (active) {
                    setAuthLoading(false)
                }
            }
        }

        checkAuthentication()

        return () => {
            active = false
        }
    }, [])

    // Called immediately after successful login.
    const handleLogin = (authenticatedUser) => {
        authChanged.current = true
        setUser(authenticatedUser)
        setAuthLoading(false)
    }

    const handleLogout = async () => {
        try {
            const csrfResponse = await fetch(`${ACCOUNTS_API_URL}/csrf/`, {
                credentials: 'include'
            })

            if (!csrfResponse.ok) {
                throw new Error('Could not initialize logout.')
            }

            const csrfCookie = document.cookie
                .split(';')
                .find(cookie => cookie.trim().startsWith('csrftoken='))

            const csrfToken = csrfCookie
                ? csrfCookie.trim().substring('csrftoken='.length)
                : ''

            if (!csrfToken) {
                throw new Error('CSRF token unavailable.')
            }

            const response = await fetch(`${ACCOUNTS_API_URL}/logout/`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'X-CSRFToken': csrfToken
                }
            })

            if (!response.ok) {
                throw new Error('Logout failed. Please try again.')
            }

            authChanged.current = true
            setUser(null)
            navigate('/login')

        } catch (error) {
            console.error('Logout error:', error)
            alert(error.message)
        }
    }

    return (
        <>
            {!authLoading && (
                <Navbar
                    user={user}
                    onLogout={handleLogout}
                />
            )}

            <Routes>
                <Route
                    path="/"
                    element={
                        <>
                            <Hero />
                            <About />
                        </>
                    }
                />

                <Route path="/discover" element={<Discover />} />
                <Route path="/post-project" element={<PostProject />} />

                <Route
                    path="/login"
                    element={<Login onLogin={handleLogin} />}
                />

                <Route path="/signup" element={<Signup />} />
                <Route path="/premium" element={<Premium />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/my-projects" element={<MyProjects />} />

                <Route
                    path="/developers/:userId"
                    element={<DeveloperProfile />}
                />

                <Route
                    path="/admin-dashboard"
                    element={
                        authLoading ? (
                            <div
                                className="min-vh-100 d-flex align-items-center justify-content-center"
                                style={{ backgroundColor: '#100B08', color: '#D0C8C0' }}
                            >
                                Loading...
                            </div>
                        ) : user?.is_staff ? (
                            <AdminDashboard />
                        ) : (
                            <Navigate
                                to={user ? '/' : '/login'}
                                replace
                            />
                        )
                    }
                />
            </Routes>

            <Footer />
        </>
    )
}

function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    )
}

export default App
