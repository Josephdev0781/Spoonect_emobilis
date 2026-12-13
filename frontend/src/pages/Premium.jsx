
import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'

const API_URL = 'http://localhost:8000/api'

function Premium() {
    const [loading, setLoading] = useState(false)
    const [user, setUser] = useState(null)
    const [phoneNumber, setPhoneNumber] = useState('')
    const [payment, setPayment] = useState(null)
    const [message, setMessage] = useState('')
    const [messageType, setMessageType] = useState('')

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/accounts/me/`,
                    { credentials: 'include' }
                )

                if (response.ok) {
                    setUser(await response.json())
                }
            } catch (error) {
                console.error('Could not fetch user:', error)
            }
        }

        fetchUser()
    }, [])

    const getCsrfToken = async () => {
        const response = await fetch(
            `${API_URL}/accounts/csrf/`,
            { credentials: 'include' }
        )

        if (!response.ok) {
            throw new Error('Could not initialize the payment request.')
        }

        const csrfCookie = document.cookie
            .split(';')
            .find(cookie => cookie.trim().startsWith('csrftoken='))

        const csrfToken = csrfCookie
            ? csrfCookie.trim().substring('csrftoken='.length)
            : ''

        if (!csrfToken) {
            throw new Error('CSRF token unavailable. Please try again.')
        }

        return csrfToken
    }

    const handleSubscribe = async () => {
        if (!user) {
            setMessage('Please log in before subscribing to Premium.')
            setMessageType('danger')
            return
        }

        if (user.account_type !== 'developer') {
            setMessage('Only developer accounts can subscribe to Premium.')
            setMessageType('danger')
            return
        }

        if (user.is_premium) {
            setMessage('You already have an active Premium membership.')
            setMessageType('success')
            return
        }

        if (!phoneNumber.trim()) {
            setMessage('Please enter your M-Pesa phone number.')
            setMessageType('danger')
            return
        }

        setLoading(true)
        setMessage('')
        setPayment(null)

        try {
            const csrfToken = await getCsrfToken()

            const response = await fetch(
                `${API_URL}/memberships/subscribe/`,
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': csrfToken
                    },
                    body: JSON.stringify({
                        phone_number: phoneNumber.trim()
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.detail || 'Could not create demo payment.')
            }

            setPayment(data)
            setMessage('')
        } catch (error) {
            setMessage(error.message || 'Something went wrong.')
            setMessageType('danger')
        } finally {
            setLoading(false)
        }
    }

    const handleConfirmPayment = async () => {
        if (!payment?.payment_id || loading) return

        setLoading(true)
        setMessage('Processing simulated payment...')
        setMessageType('info')

        try {
            const csrfToken = await getCsrfToken()

            const response = await fetch(
                `${API_URL}/memberships/confirm/${payment.payment_id}/`,
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': csrfToken
                    }
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.detail || 'Payment confirmation failed.')
            }

            setUser(previous => ({
                ...previous,
                is_premium: true
            }))

            setPayment(null)
            setMessage(
                'Demo payment successful! Your Premium membership is now active for six months.'
            )
            setMessageType('success')

            // Refresh account details without a full page reload.
            const userResponse = await fetch(
                `${API_URL}/accounts/me/`,
                { credentials: 'include' }
            )

            if (userResponse.ok) {
                setUser(await userResponse.json())
            }

        } catch (error) {
            setMessage(error.message || 'Could not confirm payment.')
            setMessageType('danger')
        } finally {
            setLoading(false)
        }
    }

    const freeBenefits = [
        'Discover and explore projects',
        'View developer profiles',
        'Explore technologies and skills',
        'Browse available project demonstrations'
    ]

    const premiumBenefits = [
        'Everything included in the Free plan',
        'Publish development projects',
        'Showcase GitHub repositories and live demos',
        'Display your work to organizations and investors',
        'Edit and manage your published projects'
    ]

    const PlanItem = ({ children }) => (
        <li className="d-flex align-items-start gap-3 mb-3">
            <Check
                size={19}
                className="flex-shrink-0 mt-1"
                color="#FAB001"
            />
            <span style={{ color: '#D0C8C0' }}>
                {children}
            </span>
        </li>
    )

    return (
        <main
            className="container-fluid py-5 px-3"
            style={{
                minHeight: '100vh',
                backgroundColor: '#100B08',
                color: '#D0C8C0'
            }}
        >
            <div className="mx-auto" style={{ maxWidth: '1050px' }}>

                <div className="text-center mb-5">
                    <h1 className="display-5 fw-bold text-white">
                        Choose Your{' '}
                        <span style={{ color: '#FAB001' }}>Plan</span>
                    </h1>

                    <p className="mx-auto mt-3" style={{ maxWidth: '650px' }}>
                        Start exploring SPOONECT for free or upgrade
                        to showcase your development projects to the world.
                    </p>
                </div>

                {message && (
                    <div
                        className={`alert alert-${messageType} text-center`}
                        role="alert"
                    >
                        {message}
                    </div>
                )}

                <div className="row g-4 justify-content-center">

                    {/* Free plan */}
                    <div className="col-12 col-md-6">
                        <div
                            className="h-100 rounded-5 border p-4 p-lg-5"
                            style={{
                                backgroundColor: '#261910',
                                borderColor: '#493321'
                            }}
                        >
                            <div className="mb-4">
                                <span
                                    className="badge rounded-pill px-3 py-2"
                                    style={{
                                        backgroundColor: '#493321',
                                        color: '#D0C8C0'
                                    }}
                                >
                                    FREE PLAN
                                </span>

                                <h2 className="display-5 fw-bold text-white mt-4">
                                    KSh 0
                                </h2>

                                <p style={{ color: '#A99B8D' }}>
                                    Free forever
                                </p>
                            </div>

                            <hr style={{ borderColor: '#493321' }} />

                            <h3 className="h6 fw-bold text-white mb-4">
                                What's included
                            </h3>

                            <ul className="list-unstyled mb-4">
                                {freeBenefits.map(benefit => (
                                    <PlanItem key={benefit}>
                                        {benefit}
                                    </PlanItem>
                                ))}
                            </ul>

                            <div
                                className="mt-auto p-3 rounded-4"
                                style={{
                                    backgroundColor: '#140C06',
                                    border: '1px solid #493321'
                                }}
                            >
                                <p className="mb-0 small">
                                    Free accounts can explore projects but
                                    cannot publish their own projects.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Premium plan */}
                    <div className="col-12 col-md-6">
                        <div
                            className="h-100 rounded-5 border p-4 p-lg-5"
                            style={{
                                backgroundColor: '#261910',
                                borderColor: '#FAB001',
                                boxShadow: '0 0 25px rgba(250,176,1,0.08)'
                            }}
                        >
                            <div className="mb-4">
                                <span
                                    className="badge rounded-pill px-3 py-2"
                                    style={{
                                        backgroundColor: '#FAB001',
                                        color: '#140C06'
                                    }}
                                >
                                    PREMIUM PLAN
                                </span>

                                <h2 className="display-5 fw-bold text-white mt-4">
                                    KSh 300
                                </h2>

                                <p style={{ color: '#A99B8D' }}>
                                    Valid for six months
                                </p>
                            </div>

                            <hr style={{ borderColor: '#493321' }} />

                            <h3 className="h6 fw-bold text-white mb-4">
                                Everything in Free, plus
                            </h3>

                            <ul className="list-unstyled mb-4">
                                {premiumBenefits.map(benefit => (
                                    <PlanItem key={benefit}>
                                        {benefit}
                                    </PlanItem>
                                ))}
                            </ul>

                            {!user?.is_premium && (
                                <>
                                    {!payment ? (
                                        <>
                                            <div className="mb-3">
                                                <label
                                                    htmlFor="mpesa-phone"
                                                    className="form-label text-white fw-semibold"
                                                >
                                                    M-Pesa Phone Number
                                                </label>

                                                <input
                                                    id="mpesa-phone"
                                                    type="tel"
                                                    className="form-control rounded-3 py-3"
                                                    placeholder="e.g. 0712345678"
                                                    value={phoneNumber}
                                                    onChange={event =>
                                                        setPhoneNumber(event.target.value)
                                                    }
                                                    disabled={loading}
                                                    style={{
                                                        backgroundColor: '#140C06',
                                                        borderColor: '#493321',
                                                        color: '#F5F0EA'
                                                    }}
                                                />

                                                <small style={{ color: '#A99B8D' }}>
                                                    Enter your M-Pesa phone number.
                                                </small>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={handleSubscribe}
                                                disabled={loading || !user}
                                                className="btn w-100 rounded-pill fw-bold py-3 mt-auto"
                                                style={{
                                                    backgroundColor: '#FAB001',
                                                    color: '#140C06',
                                                    border: 'none',
                                                    minHeight: '52px'
                                                }}
                                            >
                                                {loading
                                                    ? 'Please wait...'
                                                    : !user
                                                        ? 'Loading Account...'
                                                        : 'Simulate Payment'}
                                            </button>
                                        </>
                                    ) : (
                                        <div
                                            className="rounded-4 p-4"
                                            style={{
                                                backgroundColor: '#140C06',
                                                border: '1px solid #493321'
                                            }}
                                        >
                                            <div className="text-center mb-3">
                                                <h4 className="fw-bold text-white">
                                                    M-PESA
                                                </h4>
                                                <p
                                                    className="small mb-0"
                                                    style={{ color: '#FAB001' }}
                                                >
                                                    SPOONECT DEMO PAYMENT
                                                </p>
                                            </div>

                                            <hr style={{ borderColor: '#493321' }} />

                                            <div className="d-flex justify-content-between mb-2">
                                                <span>Phone number</span>
                                                <strong className="text-white">
                                                    {payment.phone_number}
                                                </strong>
                                            </div>

                                            <div className="d-flex justify-content-between mb-3">
                                                <span>Amount</span>
                                                <strong className="text-white">
                                                    KSh 300
                                                </strong>
                                            </div>

                                            <p className="small text-center mb-3">
                                                This is a demonstration only.
                                                No real money will be deducted.
                                            </p>

                                            <button
                                                type="button"
                                                onClick={handleConfirmPayment}
                                                disabled={loading}
                                                className="btn w-100 rounded-pill fw-bold py-3"
                                                style={{
                                                    backgroundColor: '#FAB001',
                                                    color: '#140C06',
                                                    border: 'none'
                                                }}
                                            >
                                                {loading
                                                    ? 'Confirming...'
                                                    : 'Confirm Payment'}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setPayment(null)}
                                                disabled={loading}
                                                className="btn btn-outline-light w-100 rounded-pill mt-2"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}

                            {user?.is_premium && (
                                <div
                                    className="rounded-4 p-3 text-center"
                                    style={{
                                        backgroundColor: '#140C06',
                                        border: '1px solid #FAB001'
                                    }}
                                >
                                    <h5 className="text-white fw-bold mb-1">
                                        Premium Active
                                    </h5>
                                    <p className="mb-0 small">
                                        You already have an active Premium membership.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <p
                    className="text-center small mt-5"
                    style={{ color: '#A99B8D' }}
                >
                    Premium membership automatically expires six months
                    after successful payment.
                </p>

                <p
                    className="text-center small"
                    style={{ color: '#A99B8D' }}
                >
                    Payment simulation for demonstration purposes only.
                </p>
            </div>
        </main>
    )
}

export default Premium
