
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const API_URL = 'http://localhost:8000/api'

function PostProject() {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        technologies: '',
        github_url: '',
        live_demo_url: ''
    })

    const [message, setMessage] = useState('')
    const [messageType, setMessageType] = useState('success')

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await fetch(`${API_URL}/accounts/me/`, {
                    credentials: 'include'
                })

                if (response.ok) {
                    const data = await response.json()
                    setUser(data)
                }
            } catch (error) {
                console.error('Could not fetch user:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchUser()
    }, [])

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData(prev => ({
            ...prev,
            [name]: value
        }))

        setMessage('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setSubmitting(true)
        setMessage('')

        try {
            // Get CSRF cookie
            const csrfResponse = await fetch(`${API_URL}/accounts/csrf/`, {
                credentials: 'include'
            })

            if (!csrfResponse.ok) {
                throw new Error('Could not initialize secure submission.')
            }

            const csrfCookie = document.cookie
                .split(';')
                .find(cookie => cookie.trim().startsWith('csrftoken='))

            const csrfToken = csrfCookie
                ? csrfCookie.trim().substring('csrftoken='.length)
                : ''

            if (!csrfToken) {
                throw new Error('CSRF token unavailable. Please refresh and try again.')
            }

            // Submit project to Django
            const response = await fetch(`${API_URL}/projects/`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': csrfToken
                },
                body: JSON.stringify(formData)
            })

            const data = await response.json()

            if (!response.ok) {
                const errorMessage = data.detail ||
                    Object.values(data).flat().join(' ') ||
                    'Could not publish your project.'

                throw new Error(errorMessage)
            }

            setMessage('Your project has been published successfully!')
            setMessageType('success')

            setFormData({
                title: '',
                description: '',
                category: '',
                technologies: '',
                github_url: '',
                live_demo_url: ''
            })

        } catch (error) {
            setMessage(error.message || 'Something went wrong. Please try again.')
            setMessageType('danger')
        } finally {
            setSubmitting(false)
        }
    }

    const inputStyle = {
        backgroundColor: '#140C06',
        borderColor: '#493321',
        color: '#FFFFFF'
    }

    const labelStyle = {
        color: '#FFFFFF',
        fontWeight: '600'
    }

    if (loading) {
        return (
            <main
                className="container-fluid d-flex justify-content-center align-items-center"
                style={{
                    minHeight: '100vh',
                    backgroundColor: '#100B08',
                    color: '#D0C8C0'
                }}
            >
                Checking your membership...
            </main>
        )
    }

    if (!user) {
        return (
            <main
                className="container-fluid d-flex justify-content-center align-items-center text-center px-3"
                style={{
                    minHeight: '100vh',
                    backgroundColor: '#100B08',
                    color: '#D0C8C0'
                }}
            >
                <div>
                    <h2 className="text-white fw-bold">Login Required</h2>
                    <p>Please log in to access project publishing.</p>
                    <Link
                        to="/login"
                        className="btn rounded-pill px-4 fw-bold"
                        style={{ backgroundColor: '#FAB001', color: '#140C06' }}
                    >
                        Login
                    </Link>
                </div>
            </main>
        )
    }

    if (user.account_type !== 'developer') {
        return (
            <main
                className="container-fluid d-flex justify-content-center align-items-center text-center px-3"
                style={{
                    minHeight: '100vh',
                    backgroundColor: '#100B08',
                    color: '#D0C8C0'
                }}
            >
                <div>
                    <h2 className="text-white fw-bold">Access Restricted</h2>
                    <p>Only developer accounts can publish projects.</p>
                    <Link
                        to="/discover"
                        className="btn rounded-pill px-4"
                        style={{ backgroundColor: '#FAB001', color: '#140C06' }}
                    >
                        Explore Projects
                    </Link>
                </div>
            </main>
        )
    }

    if (user.is_premium !== true) {
        return (
            <main
                className="container-fluid d-flex justify-content-center align-items-center text-center px-3 py-5"
                style={{
                    minHeight: '100vh',
                    backgroundColor: '#100B08',
                    color: '#D0C8C0'
                }}
            >
                <div
                    className="p-4 p-md-5 rounded-4 border"
                    style={{
                        maxWidth: '600px',
                        backgroundColor: '#261910',
                        borderColor: '#493321'
                    }}
                >
                    <h1 className="fw-bold text-white mb-3">
                        Premium Required
                    </h1>

                    <p className="mb-4">
                        Publishing projects is available to Premium members.
                        Upgrade your membership to showcase your work to
                        companies and investors.
                    </p>

                    <Link
                        to="/premium"
                        className="btn rounded-pill fw-bold px-5 py-3"
                        style={{
                            backgroundColor: '#FAB001',
                            color: '#140C06',
                            border: 'none'
                        }}
                    >
                        Upgrade to Premium
                    </Link>

                    <div className="mt-3">
                        <Link to="/my-projects" style={{ color: '#A99B8D' }}>
                            Back to My Projects
                        </Link>
                    </div>
                </div>
            </main>
        )
    }

    return (
        <main
            className="container-fluid py-5 px-3"
            style={{
                minHeight: '100vh',
                backgroundColor: '#100B08',
                color: '#D0C8C0'
            }}
        >
            <div className="mx-auto" style={{ maxWidth: '850px' }}>
                <div className="text-center mb-5">
                    <h1 className="display-5 fw-bold text-white">
                        Showcase Your{' '}
                        <span style={{ color: '#FAB001' }}>Project</span>
                    </h1>

                    <p className="mt-3">
                        Share what you've built and let the world discover your work.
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
                    {message && (
                        <div className={`alert alert-${messageType}`} role="alert">
                            {message}
                        </div>
                    )}

                    <div className="mb-4">
                        <label htmlFor="title" className="form-label" style={labelStyle}>
                            Project Title
                        </label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter your project name"
                            required
                            className="form-control"
                            style={inputStyle}
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="description" className="form-label" style={labelStyle}>
                            Project Description
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe what your project does..."
                            rows={5}
                            required
                            className="form-control"
                            style={inputStyle}
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="category" className="form-label" style={labelStyle}>
                            Project Category
                        </label>
                        <select
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            required
                            className="form-select"
                            style={inputStyle}
                        >
                            <option value="">Select a category</option>
                            <option value="web">Web Development</option>
                            <option value="mobile">Mobile Development</option>
                            <option value="ai">Artificial Intelligence</option>
                            <option value="data">Data Science</option>
                            <option value="desktop">Desktop Applications</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div className="mb-4">
                        <label htmlFor="technologies" className="form-label" style={labelStyle}>
                            Technologies Used
                        </label>
                        <input
                            type="text"
                            id="technologies"
                            name="technologies"
                            value={formData.technologies}
                            onChange={handleChange}
                            placeholder="React, Django, PostgreSQL"
                            required
                            className="form-control"
                            style={inputStyle}
                        />
                        <div className="form-text" style={{ color: '#A99B8D' }}>
                            Separate technologies using commas.
                        </div>
                    </div>

                    <div className="mb-4">
                        <label htmlFor="github_url" className="form-label" style={labelStyle}>
                            GitHub Repository URL
                        </label>
                        <input
                            type="url"
                            id="github_url"
                            name="github_url"
                            value={formData.github_url}
                            onChange={handleChange}
                            placeholder="https://github.com/username/project"
                            className="form-control"
                            style={inputStyle}
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="live_demo_url" className="form-label" style={labelStyle}>
                            Live Demo URL
                        </label>
                        <input
                            type="url"
                            id="live_demo_url"
                            name="live_demo_url"
                            value={formData.live_demo_url}
                            onChange={handleChange}
                            placeholder="https://yourproject.com"
                            className="form-control"
                            style={inputStyle}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="btn w-100 fw-bold py-3 mt-2 rounded-pill"
                        style={{
                            backgroundColor: '#FAB001',
                            color: '#140C06',
                            border: 'none',
                            opacity: submitting ? 0.7 : 1
                        }}
                    >
                        {submitting ? 'Publishing...' : 'Publish Project'}
                    </button>
                </form>
            </div>
        </main>
    )
}

export default PostProject
