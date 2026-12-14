
import { useEffect, useState } from 'react'

import { API_URL, API_BASE_URL } from '../config'

const initialForm = {
    full_name: '',
    headline: '',
    bio: '',
    location: '',
    skills: '',
    github_url: '',
    linkedin_url: '',
    portfolio_url: ''
}

function Profile() {
    const [user, setUser] = useState(null)
    const [form, setForm] = useState(initialForm)
    const [profilePicture, setProfilePicture] = useState(null)
    const [picturePreview, setPicturePreview] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const [showPasswordForm, setShowPasswordForm] = useState(false)
    const [showDeleteForm, setShowDeleteForm] = useState(false)
    const [passwordForm, setPasswordForm] = useState({
        current_password: '',
        new_password: '',
        confirm_password: ''
    })
    const [deletePassword, setDeletePassword] = useState('')
    const [securityLoading, setSecurityLoading] = useState(false)
    const [securityError, setSecurityError] = useState('')
    const [securityMessage, setSecurityMessage] = useState('')

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await fetch(`${API_URL}/accounts/me/`, {
                    credentials: 'include'
                })

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.detail || 'Unable to load profile.')
                }

                setUser(data)

                setForm({
                    full_name: data.full_name || '',
                    headline: data.headline || '',
                    bio: data.bio || '',
                    location: data.location || '',
                    skills: data.skills || '',
                    github_url: data.github_url || '',
                    linkedin_url: data.linkedin_url || '',
                    portfolio_url: data.portfolio_url || ''
                })

                if (data.profile_picture) {
                    setPicturePreview(
                        data.profile_picture.startsWith('http')
                            ? data.profile_picture
                            : `${API_BASE_URL}${data.profile_picture}`
                    )
                }
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        fetchProfile()
    }, [])

    const handleChange = (e) => {
        const { name, value } = e.target

        setForm(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handlePictureChange = (e) => {
        const file = e.target.files[0]

        if (!file) return

        if (!file.type.startsWith('image/')) {
            setError('Please select a valid image file.')
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('Profile picture must not exceed 5 MB.')
            return
        }

        setError('')
        setProfilePicture(file)
        setPicturePreview(URL.createObjectURL(file))
    }

    const handleSaveProfile = async (e) => {
        e.preventDefault()

        setSaving(true)
        setError('')
        setMessage('')

        try {
            const csrfResponse = await fetch(`${API_URL}/accounts/csrf/`, {
                credentials: 'include'
            })

            if (!csrfResponse.ok) {
                throw new Error('Could not initialize profile update.')
            }

            const csrfCookie = document.cookie
                .split(';')
                .find(cookie => cookie.trim().startsWith('csrftoken='))

            const csrfToken = csrfCookie
                ? csrfCookie.trim().substring('csrftoken='.length)
                : ''

            if (!csrfToken) {
                throw new Error('CSRF token unavailable. Please refresh the page.')
            }

            const formData = new FormData()

            Object.entries(form).forEach(([key, value]) => {
                formData.append(key, value)
            })

            if (profilePicture) {
                formData.append('profile_picture', profilePicture)
            }

            const response = await fetch(`${API_URL}/accounts/profile/`, {
                method: 'PATCH',
                credentials: 'include',
                headers: {
                    'X-CSRFToken': csrfToken
                },
                body: formData
            })

            const data = await response.json()

            if (!response.ok) {
                const errorMessage = data.detail ||
                    Object.entries(data)
                        .map(([field, errors]) =>
                            `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`
                        )
                        .join('\n')

                throw new Error(errorMessage || 'Unable to update profile.')
            }

            setForm({
                full_name: data.profile.full_name || '',
                headline: data.profile.headline || '',
                bio: data.profile.bio || '',
                location: data.profile.location || '',
                skills: data.profile.skills || '',
                github_url: data.profile.github_url || '',
                linkedin_url: data.profile.linkedin_url || '',
                portfolio_url: data.profile.portfolio_url || ''
            })

            setUser(prev => ({
                ...prev,
                ...data.profile
            }))

            if (data.profile.profile_picture) {
                setPicturePreview(
                    data.profile.profile_picture.startsWith('http')
                        ? data.profile.profile_picture
                        : `${API_BASE_URL}${data.profile.profile_picture}`
                )
            }

            setProfilePicture(null)
            setMessage('Your professional profile has been updated successfully.')
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    const getCsrfToken = async () => {
        const csrfResponse = await fetch(`${API_URL}/accounts/csrf/`, {
            credentials: 'include'
        })

        if (!csrfResponse.ok) {
            throw new Error('Could not initialize the security request.')
        }

        const csrfCookie = document.cookie
            .split(';')
            .find(cookie => cookie.trim().startsWith('csrftoken='))

        const csrfToken = csrfCookie
            ? csrfCookie.trim().substring('csrftoken='.length)
            : ''

        if (!csrfToken) {
            throw new Error('CSRF token unavailable. Please refresh the page.')
        }

        return csrfToken
    }

    const handlePasswordFieldChange = (e) => {
        const { name, value } = e.target
        setPasswordForm(prev => ({ ...prev, [name]: value }))
    }

    const handleChangePassword = async (e) => {
        e.preventDefault()
        setSecurityLoading(true)
        setSecurityError('')
        setSecurityMessage('')

        try {
            const csrfToken = await getCsrfToken()
            const response = await fetch(`${API_URL}/accounts/change-password/`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': csrfToken
                },
                body: JSON.stringify(passwordForm)
            })

            const data = await response.json()
            if (!response.ok) {
                const detail = Array.isArray(data.detail)
                    ? data.detail.join(' ')
                    : data.detail
                throw new Error(detail || 'Unable to change password.')
            }

            setPasswordForm({
                current_password: '',
                new_password: '',
                confirm_password: ''
            })
            setShowPasswordForm(false)
            setSecurityMessage(data.detail || 'Password changed successfully.')
        } catch (err) {
            setSecurityError(err.message)
        } finally {
            setSecurityLoading(false)
        }
    }

    const handleDeleteAccount = async (e) => {
        e.preventDefault()

        const confirmed = window.confirm(
            'This will permanently delete your SPOONECT account and associated account data. This action cannot be undone. Continue?'
        )

        if (!confirmed) return

        setSecurityLoading(true)
        setSecurityError('')
        setSecurityMessage('')

        try {
            const csrfToken = await getCsrfToken()
            const response = await fetch(`${API_URL}/accounts/delete-account/`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': csrfToken
                },
                body: JSON.stringify({ password: deletePassword })
            })

            const data = await response.json()
            if (!response.ok) {
                throw new Error(data.detail || 'Unable to delete account.')
            }

            window.location.assign('/login')
        } catch (err) {
            setSecurityError(err.message)
            setSecurityLoading(false)
        }
    }

    if (loading) {
        return (
            <main
                className="container-fluid py-5 text-center"
                style={{ minHeight: '100vh', backgroundColor: '#100B08' }}
            >
                <div className="spinner-border" style={{ color: '#FAB001' }} />
                <p className="mt-3" style={{ color: '#D0C8C0' }}>
                    Loading profile...
                </p>
            </main>
        )
    }

    if (error && !user) {
        return (
            <main
                className="container-fluid py-5"
                style={{ minHeight: '100vh', backgroundColor: '#100B08' }}
            >
                <div className="alert alert-danger mx-auto" style={{ maxWidth: '700px' }}>
                    {error}
                </div>
            </main>
        )
    }

    const isDeveloper = user.account_type === 'developer'
    const displayName = user.full_name || user.company_name || user.username

    const inputStyle = {
        backgroundColor: '#1A100A',
        borderColor: '#493321',
        color: '#D0C8C0'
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
            <div className="mx-auto" style={{ maxWidth: '900px' }}>

                <div className="mb-5">
                    <h1 className="display-5 fw-bold text-white">
                        My <span style={{ color: '#FAB001' }}>Profile</span>
                    </h1>
                    <p style={{ color: '#A99B8D' }}>
                        Manage your account information and settings.
                    </p>
                </div>

                {/* Account information */}
                <section
                    className="rounded-5 border p-4 p-lg-5 mb-4"
                    style={{
                        backgroundColor: '#261910',
                        borderColor: '#493321'
                    }}
                >
                    <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-3 mb-4">
                        {isDeveloper && picturePreview ? (
                            <img
                                src={picturePreview}
                                alt="Profile"
                                className="rounded-circle"
                                style={{
                                    width: '75px',
                                    height: '75px',
                                    objectFit: 'cover'
                                }}
                            />
                        ) : (
                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                                style={{
                                    width: '75px',
                                    height: '75px',
                                    backgroundColor: '#493321',
                                    color: '#FAB001',
                                    fontSize: '28px'
                                }}
                            >
                                {displayName?.charAt(0)?.toUpperCase()}
                            </div>
                        )}

                        <div>
                            <h2 className="h4 fw-bold text-white mb-1">
                                {displayName}
                            </h2>
                            <p className="mb-0" style={{ color: '#A99B8D' }}>
                                @{user.username}
                            </p>
                        </div>
                    </div>

                    <hr style={{ borderColor: '#493321' }} />

                    <h3 className="h5 fw-bold text-white mb-4">
                        Account Information
                    </h3>

                    <div className="row g-4">
                        <ProfileField label="Full name" value={user.full_name || 'Not provided'} />
                        <ProfileField label="Username" value={user.username} />
                        <ProfileField label="Email address" value={user.email} />
                        <ProfileField
                            label="Account type"
                            value={isDeveloper ? 'Developer' : 'Organization'}
                        />

                        {!isDeveloper && (
                            <ProfileField
                                label="Organization type"
                                value={user.organization_type || 'Not specified'}
                            />
                        )}

                        {!isDeveloper && user.company_name && (
                            <ProfileField
                                label="Company name"
                                value={user.company_name}
                            />
                        )}
                    </div>
                </section>

                {/* Developer professional profile editor */}
                {isDeveloper && (
                    <section
                        className="rounded-5 border p-4 p-lg-5 mb-4"
                        style={{
                            backgroundColor: '#261910',
                            borderColor: '#493321'
                        }}
                    >
                        <h3 className="h5 fw-bold text-white mb-2">
                            Professional Profile
                        </h3>

                        <p className="small mb-4" style={{ color: '#A99B8D' }}>
                            Add information that organizations and other developers
                            can see when they visit your public profile.
                        </p>

                        {error && (
                            <div className="alert alert-danger">
                                {error}
                            </div>
                        )}

                        {message && (
                            <div className="alert alert-success">
                                {message}
                            </div>
                        )}

                        <form onSubmit={handleSaveProfile}>
                            {/* Profile picture */}
                            <div className="mb-4">
                                <label className="form-label fw-semibold text-white">
                                    Profile Picture
                                </label>

                                <div className="d-flex align-items-center gap-3 flex-wrap">
                                    {picturePreview && (
                                        <img
                                            src={picturePreview}
                                            alt="Profile preview"
                                            className="rounded-circle"
                                            style={{
                                                width: '85px',
                                                height: '85px',
                                                objectFit: 'cover'
                                            }}
                                        />
                                    )}

                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="form-control"
                                        style={{ ...inputStyle, maxWidth: '400px' }}
                                        onChange={handlePictureChange}
                                    />
                                </div>

                                <small style={{ color: '#A99B8D' }}>
                                    Maximum file size: 5 MB.
                                </small>
                            </div>

                            {/* Headline */}
                            <div className="mb-4">
                                <label className="form-label fw-semibold text-white">
                                    Professional Headline
                                </label>

                                <input
                                    type="text"
                                    name="headline"
                                    maxLength="200"
                                    className="form-control"
                                    style={inputStyle}
                                    placeholder="e.g. Full-Stack Developer"
                                    value={form.headline}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Bio */}
                            <div className="mb-4">
                                <label className="form-label fw-semibold text-white">
                                    Short Bio
                                </label>

                                <textarea
                                    name="bio"
                                    maxLength="500"
                                    rows="4"
                                    className="form-control"
                                    style={inputStyle}
                                    placeholder="Introduce yourself, your interests and what you build..."
                                    value={form.bio}
                                    onChange={handleChange}
                                />

                                <small style={{ color: '#A99B8D' }}>
                                    {form.bio.length}/500 characters
                                </small>
                            </div>

                            {/* Location */}
                            <div className="mb-4">
                                <label className="form-label fw-semibold text-white">
                                    Location
                                </label>

                                <input
                                    type="text"
                                    name="location"
                                    maxLength="150"
                                    className="form-control"
                                    style={inputStyle}
                                    placeholder="e.g. Nairobi, Kenya"
                                    value={form.location}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* Skills */}
                            <div className="mb-4">
                                <label className="form-label fw-semibold text-white">
                                    Skills and Technologies
                                </label>

                                <textarea
                                    name="skills"
                                    rows="3"
                                    className="form-control"
                                    style={inputStyle}
                                    placeholder="React, Python, Django, PostgreSQL"
                                    value={form.skills}
                                    onChange={handleChange}
                                />

                                <small style={{ color: '#A99B8D' }}>
                                    Separate each skill with a comma.
                                </small>
                            </div>

                            {/* Professional links */}
                            <h4 className="h6 fw-bold text-white mt-4 mb-3">
                                Professional Links
                            </h4>

                            {[
                                { name: 'github_url', label: 'GitHub URL', placeholder: 'https://github.com/username' },
                                { name: 'linkedin_url', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/in/username' },
                                { name: 'portfolio_url', label: 'Portfolio URL', placeholder: 'https://yourportfolio.com' }
                            ].map(field => (
                                <div className="mb-3" key={field.name}>
                                    <label className="form-label fw-semibold text-white">
                                        {field.label}
                                    </label>

                                    <input
                                        type="url"
                                        name={field.name}
                                        className="form-control"
                                        style={inputStyle}
                                        placeholder={field.placeholder}
                                        value={form[field.name]}
                                        onChange={handleChange}
                                    />
                                </div>
                            ))}

                            <button
                                type="submit"
                                disabled={saving}
                                className="btn rounded-pill px-5 py-2 fw-bold mt-3"
                                style={{
                                    backgroundColor: '#FAB001',
                                    color: '#140C06',
                                    border: 'none'
                                }}
                            >
                                {saving ? 'Saving...' : 'Save Professional Profile'}
                            </button>
                        </form>
                    </section>
                )}

                {/* Membership information */}
                {isDeveloper && (
                    <section
                        className="rounded-5 border p-4 p-lg-5 mb-4"
                        style={{
                            backgroundColor: '#261910',
                            borderColor: '#493321'
                        }}
                    >
                        <h3 className="h5 fw-bold text-white mb-4">
                            Membership
                        </h3>

                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                            <div>
                                <p className="small mb-1" style={{ color: '#A99B8D' }}>
                                    Current plan
                                </p>
                                <h4 className="h4 fw-bold mb-0" style={{ color: '#FAB001' }}>
                                    {user.is_premium ? 'Premium' : 'Free'}
                                </h4>
                            </div>

                            <span
                                className="badge rounded-pill px-3 py-2"
                                style={{
                                    backgroundColor: user.is_premium ? '#FAB001' : '#493321',
                                    color: user.is_premium ? '#140C06' : '#D0C8C0'
                                }}
                            >
                                {user.is_premium ? 'Active' : 'Free account'}
                            </span>
                        </div>

                        <hr style={{ borderColor: '#493321' }} />

                        <p className="small mb-0" style={{ color: '#A99B8D' }}>
                            Premium membership costs KSh 300 and lasts six months
                            after successful payment.
                        </p>
                    </section>
                )}

                {/* Account settings */}
                <section
                    className="rounded-5 border p-4 p-lg-5"
                    style={{
                        backgroundColor: '#261910',
                        borderColor: '#493321'
                    }}
                >
                    <h3 className="h5 fw-bold text-white mb-4">
                        Account Settings
                    </h3>

                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
                        <div>
                            <h4 className="h6 fw-semibold text-white mb-1">
                                Password and security
                            </h4>
                            <p className="small mb-0" style={{ color: '#A99B8D' }}>
                                Change your account password.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="btn rounded-pill px-4 fw-semibold"
                            style={{
                                border: '1px solid #FAB001',
                                color: '#FAB001'
                            }}
                            onClick={() => {
                                setShowPasswordForm(prev => !prev)
                                setSecurityError('')
                                setSecurityMessage('')
                            }}
                        >
                            {showPasswordForm ? 'Cancel' : 'Change Password'}
                        </button>
                    </div>

                    {showPasswordForm && (
                        <form onSubmit={handleChangePassword} className="mt-4">
                            <div className="row g-3">
                                {[
                                    { name: 'current_password', label: 'Current password' },
                                    { name: 'new_password', label: 'New password' },
                                    { name: 'confirm_password', label: 'Confirm new password' }
                                ].map(field => (
                                    <div className="col-12 col-md-6" key={field.name}>
                                        <label className="form-label fw-semibold text-white">
                                            {field.label}
                                        </label>
                                        <input
                                            type="password"
                                            name={field.name}
                                            autoComplete="new-password"
                                            className="form-control"
                                            style={inputStyle}
                                            value={passwordForm[field.name]}
                                            onChange={handlePasswordFieldChange}
                                            required
                                        />
                                    </div>
                                ))}
                            </div>
                            <p className="small mt-3 mb-3" style={{ color: '#A99B8D' }}>
                                Use a strong password that meets the site's password requirements.
                            </p>
                            <button
                                type="submit"
                                disabled={securityLoading}
                                className="btn rounded-pill px-4 fw-bold"
                                style={{ backgroundColor: '#FAB001', color: '#140C06', border: 'none' }}
                            >
                                {securityLoading ? 'Updating...' : 'Update Password'}
                            </button>
                        </form>
                    )}

                    <hr style={{ borderColor: '#493321' }} />

                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
                        <div>
                            <h4 className="h6 fw-semibold text-white mb-1">
                                Delete account
                            </h4>
                            <p className="small mb-0" style={{ color: '#A99B8D' }}>
                                Permanently remove your SPOONECT account.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="btn rounded-pill px-4 fw-semibold"
                            style={{
                                border: '1px solid #dc3545',
                                color: '#dc3545'
                            }}
                            onClick={() => {
                                setShowDeleteForm(prev => !prev)
                                setSecurityError('')
                                setSecurityMessage('')
                            }}
                        >
                            {showDeleteForm ? 'Cancel' : 'Delete Account'}
                        </button>
                    </div>

                    {showDeleteForm && (
                        <form onSubmit={handleDeleteAccount} className="mt-4">
                            <div className="alert alert-danger">
                                <strong>Warning:</strong> Account deletion is permanent.
                                Your account and related records may be removed.
                            </div>
                            <label className="form-label fw-semibold text-white">
                                Enter your current password to confirm
                            </label>
                            <input
                                type="password"
                                className="form-control mb-3"
                                style={inputStyle}
                                value={deletePassword}
                                onChange={e => setDeletePassword(e.target.value)}
                                autoComplete="current-password"
                                required
                            />
                            <button
                                type="submit"
                                disabled={securityLoading}
                                className="btn btn-danger rounded-pill px-4 fw-semibold"
                            >
                                {securityLoading ? 'Deleting account...' : 'Permanently Delete Account'}
                            </button>
                        </form>
                    )}

                    {securityError && (
                        <div className="alert alert-danger mt-4 mb-0">
                            {securityError}
                        </div>
                    )}
                    {securityMessage && (
                        <div className="alert alert-success mt-4 mb-0">
                            {securityMessage}
                        </div>
                    )}
                </section>

            </div>
        </main>
    )
}

function ProfileField({ label, value }) {
    return (
        <div className="col-12 col-md-6">
            <p className="small mb-1" style={{ color: '#A99B8D' }}>
                {label}
            </p>
            <p className="fw-semibold text-white mb-0">
                {value}
            </p>
        </div>
    )
}

export default Profile
