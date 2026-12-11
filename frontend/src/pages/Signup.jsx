
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Code2, Building2 } from 'lucide-react'

function Signup() {
    const navigate = useNavigate()

    const [accountType, setAccountType] = useState('developer')
    const [organizationType, setOrganizationType] = useState('')

    const [formData, setFormData] = useState({
        full_name: '',
        username: '',
        company_name: '',
        email: '',
        password: '',
        confirmPassword: ''
    })

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData(prev => ({
            ...prev,
            [name]: value
        }))

        setError('')
    }

    const handleAccountTypeChange = (type) => {
        setAccountType(type)
        setOrganizationType('')

        setFormData({
            full_name: '',
            username: '',
            company_name: '',
            email: '',
            password: '',
            confirmPassword: ''
        })

        setError('')
        setSuccess('')
    }

    const handleOrganizationTypeChange = (type) => {
        setOrganizationType(type)

        setFormData(prev => ({
            ...prev,
            full_name: '',
            username: '',
            company_name: ''
        }))

        setError('')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')
        setSuccess('')

        if (accountType === 'organization' && !organizationType) {
            setError('Please select whether you are a company or investor.')
            return
        }

        if (formData.password.length < 8) {
            setError('Password must contain at least 8 characters.')
            return
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match.')
            return
        }

        const registrationData = {
            account_type: accountType,

            ...(accountType === 'organization' && {
                organization_type: organizationType
            }),

            ...(accountType === 'developer' && {
                full_name: formData.full_name,
                username: formData.username
            }),

            ...(accountType === 'organization' && organizationType === 'company' && {
                company_name: formData.company_name
            }),

            ...(accountType === 'organization' && organizationType === 'investor' && {
                full_name: formData.full_name
            }),

            email: formData.email,
            password: formData.password
        }

        try {
            setLoading(true)

            const response = await fetch(
                'http://127.0.0.1:8000/api/accounts/register/',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    credentials: 'include',
                    body: JSON.stringify(registrationData)
                }
            )

            const data = await response.json()

            if (!response.ok) {
                const errorMessages = Object.entries(data)
                    .map(([field, messages]) => {
                        const message = Array.isArray(messages)
                            ? messages.join(' ')
                            : messages

                        return `${field}: ${message}`
                    })

                throw new Error(
                    errorMessages.join(' ') || 'Registration failed.'
                )
            }

            setSuccess('Your account has been created successfully.')

            setFormData({
                full_name: '',
                username: '',
                company_name: '',
                email: '',
                password: '',
                confirmPassword: ''
            })

            setTimeout(() => {
                navigate('/login')
            }, 1500)

        } catch (err) {
            setError(
                err.message === 'Failed to fetch'
                    ? 'Unable to connect to the server. Please check that Django is running.'
                    : err.message
            )
        } finally {
            setLoading(false)
        }
    }

    const inputStyle = {
        backgroundColor: '#140C06',
        border: '1px solid #493321',
        color: '#FFFFFF',
        borderRadius: '8px',
        padding: '12px 14px'
    }

    const labelStyle = {
        color: '#E8DED3',
        fontWeight: '600',
        fontSize: '14px'
    }

    const accountCardStyle = (selected) => ({
        backgroundColor: selected ? '#352414' : '#140C06',
        border: `1px solid ${selected ? '#FAB001' : '#493321'}`,
        borderRadius: '12px',
        cursor: 'pointer',
        transition: 'all 0.2s ease'
    })

    return (
        <main
            className="container-fluid d-flex justify-content-center align-items-center py-5 px-3"
            style={{
                minHeight: '100vh',
                backgroundColor: '#100B08',
                color: '#FFFFFF'
            }}
        >
            <div className="w-100" style={{ maxWidth: '580px' }}>

                <div className="text-center mb-4">
                    <h1 className="fw-bold mb-2">
                        Join <span style={{ color: '#FAB001' }}>SPOONECT</span>
                    </h1>

                    <p className="mb-0" style={{ color: '#D0C8C0' }}>
                        Create your account and become part of the innovation community.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="p-4 p-md-5 rounded-4 shadow-lg"
                    style={{
                        backgroundColor: '#261910',
                        border: '1px solid #493321'
                    }}
                >

                    {/* Account type */}
                    <div className="mb-4">
                        <label className="form-label fw-bold mb-3">
                            01. Choose your account type
                        </label>

                        <div className="row g-3">

                            <div className="col-6">
                                <label
                                    className="d-block p-3 h-100"
                                    style={accountCardStyle(accountType === 'developer')}
                                >
                                    <input
                                        type="radio"
                                        name="accountType"
                                        value="developer"
                                        checked={accountType === 'developer'}
                                        onChange={() => handleAccountTypeChange('developer')}
                                        className="visually-hidden"
                                    />

                                    <div className="text-center">
                                        <Code2
                                            size={30}
                                            strokeWidth={1.8}
                                            style={{ color: '#FAB001' }}
                                            className="mb-2"
                                        />

                                        <div className="fw-bold">Developer</div>

                                        <small style={{ color: '#B9A99A' }}>
                                            Showcase your projects and skills.
                                        </small>
                                    </div>
                                </label>
                            </div>

                            <div className="col-6">
                                <label
                                    className="d-block p-3 h-100"
                                    style={accountCardStyle(accountType === 'organization')}
                                >
                                    <input
                                        type="radio"
                                        name="accountType"
                                        value="organization"
                                        checked={accountType === 'organization'}
                                        onChange={() => handleAccountTypeChange('organization')}
                                        className="visually-hidden"
                                    />

                                    <div className="text-center">
                                        <Building2
                                            size={30}
                                            strokeWidth={1.8}
                                            style={{ color: '#FAB001' }}
                                            className="mb-2"
                                        />

                                        <div className="fw-bold">Organization</div>

                                        <small style={{ color: '#B9A99A' }}>
                                            Discover developers and projects.
                                        </small>
                                    </div>
                                </label>
                            </div>

                        </div>
                    </div>

                    {/* Organization category */}
                    {accountType === 'organization' && (
                        <div className="mb-4">
                            <label className="form-label fw-bold mb-3">
                                02. Organization category
                            </label>

                            <div className="row g-3">
                                {[
                                    {
                                        value: 'company',
                                        label: 'Company',
                                        description: 'Business or recruitment organization'
                                    },
                                    {
                                        value: 'investor',
                                        label: 'Investor',
                                        description: 'Individual or investment representative'
                                    }
                                ].map(option => (
                                    <div className="col-6" key={option.value}>
                                        <label
                                            className="d-block p-3 h-100"
                                            style={accountCardStyle(organizationType === option.value)}
                                        >
                                            <input
                                                type="radio"
                                                name="organizationType"
                                                value={option.value}
                                                checked={organizationType === option.value}
                                                onChange={() => handleOrganizationTypeChange(option.value)}
                                                className="visually-hidden"
                                            />

                                            <div className="fw-bold">{option.label}</div>

                                            <small style={{ color: '#B9A99A' }}>
                                                {option.description}
                                            </small>
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Personal / company details */}
                    <div className="mb-4">
                        <label className="form-label fw-bold mb-3">
                            {accountType === 'developer' || organizationType === 'investor'
                                ? '03. Personal details'
                                : '03. Company details'}
                        </label>

                        {(accountType === 'developer' || organizationType === 'investor') && (
                            <div className="mb-3">
                                <label className="form-label" style={labelStyle}>
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    name="full_name"
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    className="form-control"
                                    style={inputStyle}
                                    required
                                />
                            </div>
                        )}

                        {accountType === 'developer' && (
                            <div className="mb-3">
                                <label className="form-label" style={labelStyle}>
                                    Username
                                </label>

                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    placeholder="Choose a username"
                                    className="form-control"
                                    style={inputStyle}
                                    required
                                />
                            </div>
                        )}

                        {accountType === 'organization' && organizationType === 'company' && (
                            <div className="mb-3">
                                <label className="form-label" style={labelStyle}>
                                    Company Name
                                </label>

                                <input
                                    type="text"
                                    name="company_name"
                                    value={formData.company_name}
                                    onChange={handleChange}
                                    placeholder="Enter your company name"
                                    className="form-control"
                                    style={inputStyle}
                                    required
                                />
                            </div>
                        )}

                        <div className="mb-3">
                            <label className="form-label" style={labelStyle}>
                                Email Address
                            </label>

                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email address"
                                className="form-control"
                                style={inputStyle}
                                required
                            />
                        </div>
                    </div>

                    {/* Password details */}
                    <div className="mb-4">
                        <label className="form-label fw-bold mb-3">
                            04. Security
                        </label>

                        <div className="mb-3">
                            <label className="form-label" style={labelStyle}>
                                Password
                            </label>

                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Create a password"
                                minLength={8}
                                className="form-control"
                                style={inputStyle}
                                required
                            />

                            <small style={{ color: '#A99B8D' }}>
                                Use at least 8 characters.
                            </small>
                        </div>

                        <div>
                            <label className="form-label" style={labelStyle}>
                                Confirm Password
                            </label>

                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Confirm your password"
                                className="form-control"
                                style={inputStyle}
                                required
                            />
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="alert alert-danger py-2">
                            {error}
                        </div>
                    )}

                    {/* Success */}
                    {success && (
                        <div className="alert alert-success py-2">
                            {success}
                        </div>
                    )}

                    {/* Submit */}
                    <button
                        type="submit"
                        className="btn w-100 fw-bold py-3"
                        disabled={loading}
                        style={{
                            backgroundColor: '#FAB001',
                            color: '#140C06',
                            border: 'none',
                            borderRadius: '8px',
                            opacity: loading ? 0.7 : 1
                        }}
                    >
                        {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
                    </button>

                    <p
                        className="text-center mt-4 mb-0"
                        style={{ color: '#D0C8C0', fontSize: '14px' }}
                    >
                        Already have an account?{' '}

                        <Link
                            to="/login"
                            className="fw-semibold text-decoration-none"
                            style={{ color: '#FAB001' }}
                        >
                            Login
                        </Link>
                    </p>

                </form>
            </div>
        </main>
    )
}

export default Signup
