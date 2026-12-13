
import { useEffect, useState } from 'react'
import AdminUserManagement from '../components/AdminUserManagement'

const API_URL = 'http://localhost:8000/api/accounts'

const colors = {
    background: '#100B08',
    panel: '#1B120D',
    card: '#261910',
    border: '#493321',
    accent: '#FAB001',
    text: '#F5F0EA',
    muted: '#A99B8D',
    green: '#39B980',
    red: '#E56B6F',
    blue: '#639BE8',
    purple: '#A78BFA'
}

function StatCard({ title, value, description, icon, accent }) {
    return (
        <div className="h-100 p-3 rounded-3"
            style={{
                background: colors.card,
                border: `1px solid ${colors.border}`
            }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <span style={{ color: colors.muted, fontSize: '13px' }}>
                    {title}
                </span>
                <span style={{ color: accent, fontSize: '19px' }}>
                    {icon}
                </span>
            </div>

            <h3 className="fw-bold mb-1" style={{ color: colors.text }}>
                {Number(value || 0).toLocaleString()}
            </h3>

            <small style={{ color: colors.muted }}>
                {description}
            </small>
        </div>
    )
}

function SectionTitle({ title, description }) {
    return (
        <div className="mb-3">
            <h5 className="fw-semibold mb-1" style={{ color: colors.text }}>
                {title}
            </h5>
            {description && (
                <small style={{ color: colors.muted }}>
                    {description}
                </small>
            )}
        </div>
    )
}

function RegistrationChart({ data = [] }) {
    const width = 760
    const height = 240
    const padding = { top: 20, right: 20, bottom: 35, left: 35 }

    const values = data.map(item => Number(item.registrations || 0))
    const maxValue = Math.max(...values, 1)

    const points = values.map((value, index) => {
        const x = padding.left +
            (index / Math.max(values.length - 1, 1)) *
            (width - padding.left - padding.right)

        const y = height - padding.bottom -
            (value / maxValue) *
            (height - padding.top - padding.bottom)

        return { x, y, value }
    })

    const line = points
        .map((point, index) =>
            `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
        )
        .join(' ')

    const area = points.length
        ? `${line} L ${points[points.length - 1].x} ${height - padding.bottom} L ${points[0].x} ${height - padding.bottom} Z`
        : ''

    return (
        <div className="p-3 rounded-3 h-100"
            style={{
                background: colors.card,
                border: `1px solid ${colors.border}`
            }}>

            <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                    <h6 className="fw-semibold mb-1" style={{ color: colors.text }}>
                        User registrations
                    </h6>
                    <small style={{ color: colors.muted }}>
                        Registration activity over the last six months
                    </small>
                </div>

                <span className="small px-2 py-1 rounded"
                    style={{
                        color: colors.accent,
                        background: '#3A2910'
                    }}>
                    6 months
                </span>
            </div>

            {data.length === 0 ? (
                <div className="d-flex align-items-center justify-content-center"
                    style={{ height: 230, color: colors.muted }}>
                    No registration data available yet.
                </div>
            ) : (
                <>
                    <svg
                        viewBox={`0 0 ${width} ${height}`}
                        width="100%"
                        role="img"
                        aria-label="User registrations over the last six months"
                    >
                        {[0, 1, 2, 3].map(index => {
                            const y = padding.top +
                                index * (height - padding.top - padding.bottom) / 3

                            return (
                                <line
                                    key={index}
                                    x1={padding.left}
                                    x2={width - padding.right}
                                    y1={y}
                                    y2={y}
                                    stroke={colors.border}
                                    strokeDasharray="4 5"
                                />
                            )
                        })}

                        {area && (
                            <path
                                d={area}
                                fill={colors.accent}
                                opacity="0.12"
                            />
                        )}

                        {line && (
                            <path
                                d={line}
                                fill="none"
                                stroke={colors.accent}
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        )}

                        {points.map((point, index) => (
                            <g key={index}>
                                <circle
                                    cx={point.x}
                                    cy={point.y}
                                    r="5"
                                    fill={colors.accent}
                                    stroke={colors.card}
                                    strokeWidth="2"
                                />
                                <text
                                    x={point.x}
                                    y={height - 10}
                                    fill={colors.muted}
                                    fontSize="11"
                                    textAnchor="middle"
                                >
                                    {data[index].month}
                                </text>
                            </g>
                        ))}
                    </svg>

                    <div className="d-flex align-items-center gap-2 mt-2">
                        <span
                            style={{
                                width: 9,
                                height: 9,
                                borderRadius: '50%',
                                background: colors.accent
                            }}
                        />
                        <small style={{ color: colors.muted }}>
                            Monthly registrations
                        </small>
                    </div>
                </>
            )}
        </div>
    )
}

function CategoryChart({ data = [] }) {
    const total = data.reduce(
        (sum, item) => sum + Number(item.total || 0), 0
    )

    const categoryColors = [
        colors.accent,
        colors.blue,
        colors.green,
        colors.purple,
        '#E58D58',
        '#55B8B2'
    ]

    let current = 0

    const segments = data.map((item, index) => {
        const percentage = total
            ? (Number(item.total || 0) / total) * 100
            : 0

        const start = current
        current += percentage

        return {
            ...item,
            percentage,
            color: categoryColors[index % categoryColors.length],
            start,
            end: current
        }
    })

    const gradient = segments.length
        ? `conic-gradient(${segments.map(item =>
            `${item.color} ${item.start}% ${item.end}%`
        ).join(', ')})`
        : colors.border

    return (
        <div className="p-3 rounded-3 h-100"
            style={{
                background: colors.card,
                border: `1px solid ${colors.border}`
            }}>

            <h6 className="fw-semibold mb-1" style={{ color: colors.text }}>
                Project categories
            </h6>

            <small style={{ color: colors.muted }}>
                Distribution of published projects
            </small>

            <div className="d-flex flex-column align-items-center my-4">
                <div
                    style={{
                        width: 155,
                        height: 155,
                        borderRadius: '50%',
                        background: gradient,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <div
                        className="rounded-circle d-flex flex-column align-items-center justify-content-center"
                        style={{
                            width: 105,
                            height: 105,
                            background: colors.card
                        }}
                    >
                        <h3 className="fw-bold mb-0" style={{ color: colors.text }}>
                            {total}
                        </h3>
                        <small style={{ color: colors.muted }}>
                            Projects
                        </small>
                    </div>
                </div>
            </div>

            <div className="d-flex flex-column gap-3">
                {segments.map((item, index) => (
                    <div key={index}>
                        <div className="d-flex justify-content-between mb-1">
                            <div className="d-flex align-items-center gap-2">
                                <span
                                    style={{
                                        width: 9,
                                        height: 9,
                                        borderRadius: 2,
                                        background: item.color
                                    }}
                                />
                                <small style={{ color: colors.muted }}>
                                    {item.category}
                                </small>
                            </div>

                            <small style={{ color: colors.text }}>
                                {item.total} ({Math.round(item.percentage)}%)
                            </small>
                        </div>

                        <div
                            className="rounded-pill overflow-hidden"
                            style={{ height: 5, background: colors.border }}
                        >
                            <div
                                style={{
                                    width: `${item.percentage}%`,
                                    height: '100%',
                                    background: item.color
                                }}
                            />
                        </div>
                    </div>
                ))}

                {data.length === 0 && (
                    <small style={{ color: colors.muted }}>
                        No project category data available.
                    </small>
                )}
            </div>
        </div>
    )
}

function AdminDashboard() {
    const [dashboard, setDashboard] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/admin/dashboard/`,
                    { credentials: 'include' }
                )

                if (!response.ok) {
                    throw new Error(
                        response.status === 403
                            ? 'You do not have permission to access this dashboard.'
                            : 'Unable to load dashboard information.'
                    )
                }

                const data = await response.json()
                setDashboard(data)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        fetchDashboard()
    }, [])

    if (loading) {
        return (
            <main
                className="min-vh-100 d-flex align-items-center justify-content-center"
                style={{
                    backgroundColor: colors.background,
                    color: colors.text
                }}
            >
                <div className="text-center">
                    <div
                        className="spinner-border mb-3"
                        role="status"
                        style={{ color: colors.accent }}
                    />

                    <h6 className="fw-semibold">
                        Loading Admin Dashboard
                    </h6>

                    <small style={{ color: colors.muted }}>
                        Preparing platform analytics and administration...
                    </small>
                </div>
            </main>
        )
    }

    if (error) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger">{error}</div>
            </div>
        )
    }

    const overview = dashboard?.overview || {}
    const memberships = dashboard?.memberships || {}
    const users = dashboard?.recent_users || []
    const projects = dashboard?.recent_projects || []

    const membershipItems = [
        { label: 'Active', value: memberships.active, color: colors.green },
        { label: 'Expired', value: memberships.expired, color: colors.red },
        { label: 'Pending', value: memberships.pending, color: colors.accent },
        { label: 'Failed', value: memberships.failed, color: colors.purple }
    ]

    const managementItems = [
        {
            title: 'User management',
            description: 'Review registered developers and organizations.',
            icon: 'U',
            path: '#user-management'
        },
        {
            title: 'Project management',
            description: 'Review projects published on SPOONECT.',
            icon: 'P',
            path: '#projects'
        },
        {
            title: 'Membership management',
            description: 'Monitor premium membership records and payments.',
            icon: 'M',
            path: '#memberships'
        }
    ]

    return (
        <main
            className="min-vh-100 py-4"
            style={{
                background: colors.background,
                color: colors.text
            }}
        >
            <div className="container-fluid px-3 px-lg-4"
                style={{ maxWidth: 1500 }}>

                {/* Dashboard heading */}
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                    <div>
                        <div className="small mb-2" style={{ color: colors.accent }}>
                            SPOONECT / ADMINISTRATION
                        </div>

                        <h2 className="fw-bold mb-1">
                            Admin Dashboard
                        </h2>

                        <p className="mb-0" style={{ color: colors.muted }}>
                            Platform overview, performance and administration.
                        </p>
                    </div>

                    <div className="px-3 py-2 rounded-3"
                        style={{
                            background: colors.card,
                            border: `1px solid ${colors.border}`
                        }}>
                        <small style={{ color: colors.green }}>
                            System overview
                        </small>
                    </div>
                </div>

                {/* Key statistics */}
                <SectionTitle
                    title="Platform overview"
                    description="A summary of the current SPOONECT platform."
                />

                <div className="row g-3 mb-4">
                    <div className="col-6 col-xl-3">
                        <StatCard
                            title="Total users"
                            value={overview.total_users}
                            description="All registered accounts"
                            icon="U"
                            accent={colors.accent}
                        />
                    </div>

                    <div className="col-6 col-xl-3">
                        <StatCard
                            title="Developers"
                            value={overview.total_developers}
                            description="Registered developers"
                            icon="D"
                            accent={colors.blue}
                        />
                    </div>

                    <div className="col-6 col-xl-3">
                        <StatCard
                            title="Organizations"
                            value={overview.total_organizations}
                            description={`${overview.total_companies || 0} companies · ${overview.total_investors || 0} investors`}
                            icon="O"
                            accent={colors.green}
                        />
                    </div>

                    <div className="col-6 col-xl-3">
                        <StatCard
                            title="Total projects"
                            value={overview.total_projects}
                            description="Projects on the platform"
                            icon="P"
                            accent={colors.purple}
                        />
                    </div>
                </div>

                {/* Analytics */}
                <SectionTitle
                    title="Platform analytics"
                    description="Visual insights into registrations and project activity."
                />

                <div className="row g-3 mb-4">
                    <div className="col-lg-8">
                        <RegistrationChart
                            data={dashboard?.registration_trends || []}
                        />
                    </div>

                    <div className="col-lg-4">
                        <CategoryChart
                            data={dashboard?.project_categories || []}
                        />
                    </div>
                </div>

                {/* Membership analytics */}
                <div
                    id="memberships"
                    className="p-3 p-lg-4 rounded-3 mb-4"
                    style={{
                        background: colors.panel,
                        border: `1px solid ${colors.border}`
                    }}
                >
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                        <div>
                            <h5 className="fw-semibold mb-1">
                                Membership overview
                            </h5>
                            <small style={{ color: colors.muted }}>
                                Premium subscription status
                            </small>
                        </div>

                        <h3 className="fw-bold mb-0" style={{ color: colors.accent }}>
                            {memberships.total || 0}
                            <small className="fs-6 ms-2" style={{ color: colors.muted }}>
                                Total memberships
                            </small>
                        </h3>
                    </div>

                    <div className="row g-3">
                        {membershipItems.map(item => (
                            <div className="col-6 col-lg-3" key={item.label}>
                                <div
                                    className="p-3 rounded-3 h-100"
                                    style={{
                                        background: colors.card,
                                        border: `1px solid ${colors.border}`
                                    }}
                                >
                                    <div className="d-flex align-items-center gap-2 mb-2">
                                        <span
                                            style={{
                                                width: 9,
                                                height: 9,
                                                borderRadius: '50%',
                                                background: item.color
                                            }}
                                        />
                                        <small style={{ color: colors.muted }}>
                                            {item.label}
                                        </small>
                                    </div>

                                    <h3 className="fw-bold mb-0">
                                        {item.value || 0}
                                    </h3>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Admin controls */}
                <SectionTitle
                    title="Administration"
                    description="Platform management areas."
                />

                <div className="row g-3 mb-4">
                    {managementItems.map(item => (
                        <div className="col-md-4" key={item.title}>
                            <a
                                href={item.path}
                                className="text-decoration-none d-block h-100"
                            >
                                <div
                                    className="p-3 rounded-3 h-100"
                                    style={{
                                        background: colors.card,
                                        border: `1px solid ${colors.border}`,
                                        transition: 'border-color 0.2s'
                                    }}
                                >
                                    <div
                                        className="d-flex align-items-center justify-content-center rounded-3 mb-3"
                                        style={{
                                            width: 42,
                                            height: 42,
                                            background: '#3A2910',
                                            color: colors.accent,
                                            fontWeight: 700
                                        }}
                                    >
                                        {item.icon}
                                    </div>

                                    <h6 className="fw-semibold mb-2"
                                        style={{ color: colors.text }}>
                                        {item.title}
                                    </h6>

                                    <p className="small mb-0"
                                        style={{ color: colors.muted }}>
                                        {item.description}
                                    </p>
                                </div>
                            </a>
                        </div>
                    ))}
                </div>

                {/* Recent users */}
                {/* User management */}
                  <AdminUserManagement />

                {/* Recent projects */}
                <div
                    id="projects"
                    className="rounded-3 overflow-hidden"
                    style={{
                        background: colors.card,
                        border: `1px solid ${colors.border}`
                    }}
                >
                    <div className="p-3 border-bottom"
                        style={{ borderColor: `${colors.border} !important` }}>
                        <h5 className="fw-semibold mb-1">Recent projects</h5>
                        <small style={{ color: colors.muted }}>
                            Latest projects published by developers
                        </small>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-dark table-hover align-middle mb-0"
                            style={{ '--bs-table-bg': 'transparent' }}>
                            <thead>
                                <tr style={{ color: colors.muted }}>
                                    <th className="px-3 py-3">Project</th>
                                    <th>Developer</th>
                                    <th>Category</th>
                                    <th>Date published</th>
                                </tr>
                            </thead>

                            <tbody>
                                {projects.map(project => (
                                    <tr key={project.id}>
                                        <td className="px-3 py-3 fw-semibold">
                                            {project.title}
                                        </td>

                                        <td>{project.developer}</td>

                                        <td className="text-capitalize">
                                            {project.category}
                                        </td>

                                        <td>
                                            {project.created_at
                                                ? new Date(project.created_at).toLocaleDateString()
                                                : '—'}
                                        </td>
                                    </tr>
                                ))}

                                {projects.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="text-center py-4"
                                            style={{ color: colors.muted }}>
                                            No projects available.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </main>
    )
}

export default AdminDashboard
