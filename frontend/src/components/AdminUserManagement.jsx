
import { useEffect, useState } from 'react'
import { API_URL } from '../config'

const ACCOUNTS_API_URL = `${API_URL}/accounts`

const colors = {
    card: '#261910',
    border: '#493321',
    accent: '#FAB001',
    text: '#F5F0EA',
    muted: '#A99B8D',
    green: '#39B980',
    red: '#E56B6F'
}

function getCsrfToken() {
    const cookie = document.cookie
        .split('; ')
        .find(row => row.startsWith('csrftoken='))

    return cookie ? decodeURIComponent(cookie.split('=')[1]) : ''
}

function AdminUserManagement() {
    const [users, setUsers] = useState([])
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('all')
    const [loading, setLoading] = useState(true)
    const [actionLoading, setActionLoading] = useState(null)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const fetchUsers = async () => {
        setLoading(true)
        setError('')

        try {
            const params = new URLSearchParams({
                search,
                account_type: filter
            })

            const response = await fetch(
                `${ACCOUNTS_API_URL}/admin/users/?${params.toString()}`,
                { credentials: 'include' }
            )

            if (!response.ok) {
                throw new Error(
                    response.status === 403
                        ? 'You do not have permission to manage users.'
                        : 'Unable to retrieve users.'
                )
            }

            const data = await response.json()
            setUsers(data.users || [])
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchUsers()
    }, [filter])

    const handleSearch = (event) => {
        event.preventDefault()
        fetchUsers()
    }

    const toggleStatus = async (user) => {
        const action = user.is_active ? 'deactivate' : 'activate'

        if (!window.confirm(
            `Are you sure you want to ${action} ${user.username}?`
        )) return

        setActionLoading(user.id)
        setError('')
        setSuccess('')

        try {
            const response = await fetch(
                `${ACCOUNTS_API_URL}/admin/users/${user.id}/`,
                {
                    method: 'PATCH',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': getCsrfToken()
                    },
                    body: JSON.stringify({
                        is_active: !user.is_active
                    })
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.detail || 'Unable to update account.')
            }

            setSuccess(`Account ${action}d successfully.`)
            await fetchUsers()
        } catch (err) {
            setError(err.message)
        } finally {
            setActionLoading(null)
        }
    }

    const deleteUser = async (user) => {
        if (!window.confirm(
            `Permanently delete ${user.username}? This action cannot be undone.`
        )) return

        setActionLoading(user.id)
        setError('')
        setSuccess('')

        try {
            const response = await fetch(
                `${ACCOUNTS_API_URL}/admin/users/${user.id}/`,
                {
                    method: 'DELETE',
                    credentials: 'include',
                    headers: {
                        'X-CSRFToken': getCsrfToken()
                    }
                }
            )

            if (!response.ok) {
                let message = 'Unable to delete this account.'

                try {
                    const data = await response.json()
                    message = data.detail || message
                } catch {
                    // Keep the default error message.
                }

                throw new Error(message)
            }

            setSuccess('User account deleted successfully.')
            await fetchUsers()
        } catch (err) {
            setError(err.message)
        } finally {
            setActionLoading(null)
        }
    }

    const accountLabel = (type) => {
        const labels = {
            developer: 'Developer',
            company: 'Company',
            investor: 'Investor',
            admin: 'Admin'
        }

        return labels[type] || type || 'Unknown'
    }

    return (
        <section
            id="user-management"
            className="rounded-3 overflow-hidden mb-4"
            style={{
                background: colors.card,
                border: `1px solid ${colors.border}`
            }}
        >
            <div className="p-3 p-lg-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                    <div>
                        <h5 className="fw-semibold mb-1" style={{ color: colors.text }}>
                            User management
                        </h5>
                        <small style={{ color: colors.muted }}>
                            Review and manage registered SPOONECT accounts.
                        </small>
                    </div>

                    <div className="px-3 py-2 rounded-3"
                        style={{
                            background: '#3A2910',
                            color: colors.accent
                        }}>
                        {users.length} users
                    </div>
                </div>

                <form
                    onSubmit={handleSearch}
                    className="row g-2 mb-3"
                >
                    <div className="col-lg-6">
                        <input
                            type="search"
                            className="form-control"
                            placeholder="Search username, email or name..."
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                            style={{
                                background: '#100B08',
                                border: `1px solid ${colors.border}`,
                                color: colors.text
                            }}
                        />
                    </div>

                    <div className="col-sm-6 col-lg-3">
                        <select
                            className="form-select"
                            value={filter}
                            onChange={event => setFilter(event.target.value)}
                            style={{
                                backgroundColor: '#100B08',
                                border: `1px solid ${colors.border}`,
                                color: colors.text
                            }}
                        >
                            <option value="all">All accounts</option>
                            <option value="developer">Developers</option>
                            <option value="company">Companies</option>
                            <option value="investor">Investors</option>
                            <option value="admin">Admins</option>
                        </select>
                    </div>

                    <div className="col-sm-6 col-lg-3">
                        <button
                            type="submit"
                            className="btn w-100 fw-semibold"
                            style={{
                                background: colors.accent,
                                color: '#140C06'
                            }}
                        >
                            Search users
                        </button>
                    </div>
                </form>

                {error && (
                    <div className="alert alert-danger py-2">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success py-2">
                        {success}
                    </div>
                )}

                {loading ? (
                    <div className="text-center py-5"
                        style={{ color: colors.muted }}>
                        Loading users...
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table
                            className="table table-dark table-hover align-middle mb-0"
                            style={{ '--bs-table-bg': 'transparent' }}
                        >
                            <thead>
                                <tr style={{ color: colors.muted }}>
                                    <th className="px-3 py-3">User</th>
                                    <th>Account type</th>
                                    <th>Membership</th>
                                    <th>Status</th>
                                    <th className="text-end px-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users.map(user => {
                                    const protectedAccount =
                                        user.is_staff || user.is_superuser

                                    return (
                                        <tr key={user.id}>
                                            <td className="px-3 py-3">
                                                <div className="fw-semibold"
                                                    style={{ color: colors.text }}>
                                                    {user.display_name || user.username}
                                                </div>
                                                <small style={{ color: colors.muted }}>
                                                    @{user.username}
                                                </small>
                                                <div>
                                                    <small style={{ color: colors.muted }}>
                                                        {user.email}
                                                    </small>
                                                </div>
                                            </td>

                                            <td>
                                                <span style={{ color: colors.text }}>
                                                    {accountLabel(user.account_type)}
                                                </span>
                                                {protectedAccount && (
                                                    <div>
                                                        <small style={{ color: colors.accent }}>
                                                            Privileged account
                                                        </small>
                                                    </div>
                                                )}
                                            </td>

                                            <td>
                                                <span style={{
                                                    color: user.is_premium
                                                        ? colors.accent
                                                        : colors.muted
                                                }}>
                                                    {user.is_premium ? 'Premium' : 'Free'}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className="px-2 py-1 rounded small"
                                                    style={{
                                                        color: user.is_active
                                                            ? colors.green
                                                            : colors.red,
                                                        background: user.is_active
                                                            ? '#173529'
                                                            : '#3B2020'
                                                    }}
                                                >
                                                    {user.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>

                                            <td className="text-end px-3">
                                                {protectedAccount ? (
                                                    <small style={{ color: colors.muted }}>
                                                        Protected
                                                    </small>
                                                ) : (
                                                    <div className="d-flex justify-content-end gap-2 flex-wrap">
                                                        <button
                                                            className="btn btn-sm"
                                                            disabled={actionLoading === user.id}
                                                            onClick={() => toggleStatus(user)}
                                                            style={{
                                                                color: user.is_active
                                                                    ? colors.accent
                                                                    : colors.green,
                                                                border: `1px solid ${user.is_active
                                                                    ? colors.accent
                                                                    : colors.green}`
                                                            }}
                                                        >
                                                            {actionLoading === user.id
                                                                ? 'Please wait...'
                                                                : user.is_active
                                                                    ? 'Deactivate'
                                                                    : 'Activate'}
                                                        </button>

                                                        <button
                                                            className="btn btn-sm"
                                                            disabled={actionLoading === user.id}
                                                            onClick={() => deleteUser(user)}
                                                            style={{
                                                                color: colors.red,
                                                                border: `1px solid ${colors.red}`
                                                            }}
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    )
                                })}

                                {users.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan="5"
                                            className="text-center py-5"
                                            style={{ color: colors.muted }}
                                        >
                                            No matching accounts found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    )
}

export default AdminUserManagement
