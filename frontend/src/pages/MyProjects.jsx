
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FolderOpen, Plus, ExternalLink } from 'lucide-react'

const API_URL = 'http://localhost:8000/api'

function MyProjects() {
    const [user, setUser] = useState(null)
    const [projects, setProjects] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const isPremium = user?.is_premium === true

    useEffect(() => {
        const fetchData = async () => {
            try {
                const userResponse = await fetch(
                    `${API_URL}/accounts/me/`,
                    { credentials: 'include' }
                )

                const userData = await userResponse.json()

                if (!userResponse.ok) {
                    throw new Error(
                        userData.detail || 'Unable to load account information.'
                    )
                }

                setUser(userData)

                const projectsResponse = await fetch(
                    `${API_URL}/projects/mine/`,
                    { credentials: 'include' }
                )

                const projectsData = await projectsResponse.json()

                if (!projectsResponse.ok) {
                    throw new Error(
                        projectsData.detail || 'Unable to load your projects.'
                    )
                }

                setProjects(projectsData)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    const categoryNames = {
        web: 'Web Development',
        mobile: 'Mobile Development',
        ai: 'Artificial Intelligence',
        data: 'Data Science',
        desktop: 'Desktop Applications',
        other: 'Other'
    }

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString()
    }

    if (loading) {
        return (
            <main
                className="container-fluid py-5 text-center"
                style={{
                    minHeight: '100vh',
                    backgroundColor: '#100B08'
                }}
            >
                <div
                    className="spinner-border"
                    style={{ color: '#FAB001' }}
                />
                <p className="mt-3" style={{ color: '#D0C8C0' }}>
                    Loading your projects...
                </p>
            </main>
        )
    }

    if (error) {
        return (
            <main
                className="container-fluid py-5"
                style={{
                    minHeight: '100vh',
                    backgroundColor: '#100B08'
                }}
            >
                <div
                    className="alert alert-danger mx-auto"
                    style={{ maxWidth: '700px' }}
                >
                    {error}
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
            <div className="mx-auto" style={{ maxWidth: '1100px' }}>

                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-5">
                    <div>
                        <h1 className="display-5 fw-bold text-white">
                            My <span style={{ color: '#FAB001' }}>Projects</span>
                        </h1>

                        <p className="mb-0" style={{ color: '#A99B8D' }}>
                            Manage and showcase your development work.
                        </p>
                    </div>

                    {isPremium ? (
                        <Link
                            to="/post-project"
                            className="btn rounded-pill px-4 py-3 fw-bold d-flex align-items-center justify-content-center gap-2"
                            style={{
                                backgroundColor: '#FAB001',
                                color: '#140C06',
                                border: 'none'
                            }}
                        >
                            <Plus size={19} />
                            Post Project
                        </Link>
                    ) : (
                        <Link
                            to="/premium"
                            className="btn rounded-pill px-4 py-3 fw-bold"
                            style={{
                                backgroundColor: '#FAB001',
                                color: '#140C06',
                                border: 'none'
                            }}
                        >
                            Upgrade to Premium
                        </Link>
                    )}
                </div>

                <div className="mb-4">
                    <span style={{ color: '#A99B8D' }}>
                        Your projects: {projects.length}
                    </span>
                </div>

                {projects.length > 0 ? (
                    <div className="row g-4">
                        {projects.map((project) => (
                            <div
                                className="col-12 col-md-6 col-lg-4"
                                key={project.id}
                            >
                                <div
                                    className="h-100 rounded-4 border p-4 d-flex flex-column"
                                    style={{
                                        backgroundColor: '#261910',
                                        borderColor: '#493321'
                                    }}
                                >
                                    <div className="mb-3">
                                        <span
                                            className="badge rounded-pill px-3 py-2"
                                            style={{
                                                backgroundColor: '#3B291B',
                                                color: '#FAB001'
                                            }}
                                        >
                                            {categoryNames[project.category] || project.category}
                                        </span>
                                    </div>

                                    <h2 className="h5 fw-bold text-white mb-3">
                                        {project.title}
                                    </h2>

                                    <p
                                        className="small flex-grow-1"
                                        style={{
                                            color: '#D0C8C0',
                                            lineHeight: '1.7',
                                            whiteSpace: 'pre-wrap'
                                        }}
                                    >
                                        {project.description}
                                    </p>

                                    <div className="mb-3">
                                        <p
                                            className="small fw-semibold mb-2"
                                            style={{ color: '#FAB001' }}
                                        >
                                            Technologies
                                        </p>

                                        <div className="d-flex flex-wrap gap-2">
                                            {project.technologies
                                                .split(',')
                                                .map((technology, index) => (
                                                    <span
                                                        key={index}
                                                        className="badge rounded-pill"
                                                        style={{
                                                            backgroundColor: '#3B291B',
                                                            color: '#D0C8C0'
                                                        }}
                                                    >
                                                        {technology.trim()}
                                                    </span>
                                                ))}
                                        </div>
                                    </div>

                                    <p
                                        className="small mb-3"
                                        style={{ color: '#A99B8D' }}
                                    >
                                        Published: {formatDate(project.created_at)}
                                    </p>

                                    <div className="d-flex flex-wrap gap-3">
                                        {project.github_url && (
                                            <a
                                                href={project.github_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="small fw-semibold"
                                                style={{ color: '#FAB001' }}
                                            >
                                                GitHub <ExternalLink size={14} />
                                            </a>
                                        )}

                                        {project.live_demo_url && (
                                            <a
                                                href={project.live_demo_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="small fw-semibold"
                                                style={{ color: '#FAB001' }}
                                            >
                                                Live Demo <ExternalLink size={14} />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div
                        className="rounded-5 border p-5 text-center"
                        style={{
                            backgroundColor: '#261910',
                            borderColor: '#493321'
                        }}
                    >
                        <div
                            className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-4"
                            style={{
                                width: '85px',
                                height: '85px',
                                backgroundColor: '#3B291B'
                            }}
                        >
                            <FolderOpen size={38} color="#FAB001" />
                        </div>

                        <h2 className="h4 fw-bold text-white mb-3">
                            No Projects Yet
                        </h2>

                        <p
                            className="mx-auto mb-4"
                            style={{
                                color: '#A99B8D',
                                maxWidth: '480px',
                                lineHeight: '1.7'
                            }}
                        >
                            You haven't published any projects yet.
                            Your development work will appear here once you publish it.
                        </p>

                        {isPremium && (
                            <Link
                                to="/post-project"
                                className="btn rounded-pill px-4 py-3 fw-semibold"
                                style={{
                                    backgroundColor: '#FAB001',
                                    color: '#140C06',
                                    border: 'none'
                                }}
                            >
                                Post Your First Project
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </main>
    )
}

export default MyProjects
