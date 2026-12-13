
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Login({ onLogin }) {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        identifier: '',
        password: ''
    })

    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const getCSRFToken = () => {
        const csrfCookie = document.cookie
            .split(';')
            .find(cookie => cookie.trim().startsWith('csrftoken='))

        return csrfCookie
            ? csrfCookie.trim().substring('csrftoken='.length)
            : ''
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')
        setLoading(true)

        try {
            const csrfResponse = await fetch(
                'http://localhost:8000/api/accounts/csrf/',
                {
                    credentials: 'include'
                }
            )

            if (!csrfResponse.ok) {
                throw new Error(
                    `Could not initialize login. Server returned ${csrfResponse.status}.`
                )
            }

            const csrfToken = getCSRFToken()

            if (!csrfToken) {
                throw new Error(
                    'CSRF token unavailable. Check Django CSRF settings.'
                )
            }

            const response = await fetch(
                'http://localhost:8000/api/accounts/login/',
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': csrfToken
                    },
                    body: JSON.stringify(formData)
                }
            )

            const responseText = await response.text()

            let data

            try {
                data = JSON.parse(responseText)
            } catch {
                throw new Error(
                    `Server returned HTML instead of JSON (HTTP ${response.status}). Check the Django terminal for details.`
                )
            }

            if (!response.ok) {
                throw new Error(
                    data.detail || 'Invalid email/username or password.'
                )
            }

            if (!data.user) {
                throw new Error(
                    'Login succeeded, but user information was not returned.'
                )
            }

            // Update global authentication state immediately.
            onLogin(data.user)

            // Navigate without refreshing the website.
            navigate('/')

        } catch (err) {
            setError(
                err.message || 'Something went wrong. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <main
            className="container-fluid d-flex align-items-center justify-content-center py-5"
            style={{
                minHeight: '100vh',
                backgroundColor: '#100B08',
                color: '#D0C8C0'
            }}
        >
            <div className="w-100" style={{ maxWidth: '460px' }}>

                <div className="text-center mb-4">
                    <h1 className="fw-bold text-white display-6">
                        Welcome <span style={{ color: '#FAB001' }}>Back</span>
                    </h1>

                    <p className="mt-3">
                        Login to continue building and showcasing your work.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="p-4 p-md-5 rounded-4 border"
                    style={{
                        backgroundColor: '#261910',
                        borderColor: '#493321'
                    }}
                >
                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    <div className="mb-4">
                        <label
                            htmlFor="identifier"
                            className="form-label fw-semibold text-white"
                        >
                            Email Address or Username
                        </label>

                        <input
                            type="text"
                            id="identifier"
                            name="identifier"
                            value={formData.identifier}
                            onChange={handleChange}
                            placeholder="Enter your email or username"
                            className="form-control"
                            autoComplete="username"
                            required
                            style={{
                                backgroundColor: '#140C06',
                                borderColor: '#493321',
                                color: '#FFFFFF'
                            }}
                        />
                    </div>

                    <div className="mb-4">
                        <label
                            htmlFor="password"
                            className="form-label fw-semibold text-white"
                        >
                            Password
                        </label>

                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            className="form-control"
                            autoComplete="current-password"
                            required
                            style={{
                                backgroundColor: '#140C06',
                                borderColor: '#493321',
                                color: '#FFFFFF'
                            }}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn w-100 fw-bold py-3"
                        style={{
                            backgroundColor: '#FAB001',
                            color: '#140C06',
                            border: 'none'
                        }}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>

                    <p className="text-center mt-4 mb-0">
                        Don't have an account?{' '}
                        <Link
                            to="/signup"
                            className="fw-semibold text-decoration-none"
                            style={{ color: '#FAB001' }}
                        >
                            Register
                        </Link>
                    </p>
                </form>
            </div>
        </main>
    )
}

export default Login
