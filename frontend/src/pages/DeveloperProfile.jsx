
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'

import { API_URL, API_BASE_URL } from '../config'

function DeveloperProfile() {
    const { userId } = useParams()

    const [developer, setDeveloper] = useState(null)
    const [projects, setProjects] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const [profileResponse, projectsResponse] = await Promise.all([
                    fetch(`${API_URL}/accounts/developers/${userId}/`),
                    fetch(`${API_URL}/projects/`)
                ])

                if (!profileResponse.ok) {
                    throw new Error('Developer profile could not be found.')
                }

                if (!projectsResponse.ok) {
                    throw new Error('Could not load developer projects.')
                }

                const profileData = await profileResponse.json()
                const projectsData = await projectsResponse.json()

                setDeveloper(profileData)

                setProjects(
                    projectsData.filter(
                        project => project.developer_id === profileData.developer_id
                    )
                )
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        fetchProfile()
    }, [userId])

    if (loading) {
        return (
            <main
                className="container-fluid py-5 text-center"
                style={{ minHeight: '80vh', backgroundColor: '#100B08' }}
            >
                <div className="spinner-border" style={{ color: '#FAB001' }} />
                <p className="mt-3" style={{ color: '#D0C8C0' }}>
                    Loading developer profile...
                </p>
            </main>
        )
    }

    if (error || !developer) {
        return (
            <main
                className="container-fluid py-5 text-center"
                style={{ minHeight: '80vh', backgroundColor: '#100B08' }}
            >
                <h3 className="text-white">Profile unavailable</h3>
                <p style={{ color: '#A99B8D' }}>
                    {error || 'Developer profile could not be found.'}
                </p>
            </main>
        )
    }

    const skills = developer.skills
        ? developer.skills.split(',').map(skill => skill.trim()).filter(Boolean)
        : []

    const profilePictureUrl = developer.profile_picture
        ? developer.profile_picture.startsWith('http')
            ? developer.profile_picture
            : `${API_BASE_URL}${developer.profile_picture}`
        : ''

    const profileLinks = [
        { label: 'GitHub', url: developer.github_url },
        { label: 'LinkedIn', url: developer.linkedin_url },
        { label: 'Portfolio', url: developer.portfolio_url }
    ]

    const cardStyle = {
        background: '#261910',
        backgroundColor: '#261910',
        '--bs-card-bg': '#261910',
        borderColor: '#493321',
        color: '#D0C8C0'
    }

    return (
        <main
            className="container-fluid py-5 px-3"
            style={{
                minHeight: '80vh',
                backgroundColor: '#100B08',
                color: '#D0C8C0'
            }}
        >
            <div className="mx-auto" style={{ maxWidth: '1100px' }}>

                {/* Developer information */}
                <section
                    className="card border rounded-4 p-4 p-md-5 mb-5"
                    style={cardStyle}
                >
                    <div className="d-flex flex-column flex-md-row align-items-center align-items-md-start gap-4">

                        {profilePictureUrl ? (
                            <img
                                src={profilePictureUrl}
                                alt={developer.full_name || developer.username}
                                className="rounded-circle flex-shrink-0"
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none'
                                }}
                                style={{
                                    width: '130px',
                                    height: '130px',
                                    objectFit: 'cover',
                                    border: '2px solid #493321'
                                }}
                            />
                        ) : (
                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                                style={{
                                    width: '130px',
                                    height: '130px',
                                    backgroundColor: '#493321',
                                    color: '#FAB001',
                                    fontSize: '40px'
                                }}
                            >
                                {(developer.full_name || developer.username)
                                    .charAt(0).toUpperCase()}
                            </div>
                        )}

                        <div className="text-center text-md-start flex-grow-1">
                            <h1 className="h2 fw-bold text-white mb-2">
                                {developer.full_name || developer.username}
                            </h1>

                            {developer.headline && (
                                <h2 className="h6 mb-3" style={{ color: '#FAB001' }}>
                                    {developer.headline}
                                </h2>
                            )}

                            <p className="small mb-2" style={{ color: '#A99B8D' }}>
                                @{developer.username}
                            </p>

                            {developer.location && (
                                <p className="small mb-3">
                                    {developer.location}
                                </p>
                            )}

                            {developer.bio && (
                                <p className="mb-0" style={{ lineHeight: '1.8' }}>
                                    {developer.bio}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Skills */}
                    {skills.length > 0 && (
                        <div
                            className="mt-4 pt-4 border-top"
                            style={{ borderColor: '#493321' }}
                        >
                            <h3 className="h6 fw-bold text-white mb-3">
                                Skills and Technologies
                            </h3>

                            <div className="d-flex flex-wrap gap-2">
                                {skills.map((skill, index) => (
                                    <span
                                        key={`${skill}-${index}`}
                                        className="badge rounded-pill px-3 py-2 fw-normal"
                                        style={{
                                            backgroundColor: '#3B291B',
                                            color: '#FAB001'
                                        }}
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Professional links */}
                    {profileLinks.some(link => link.url) && (
                        <div
                            className="d-flex flex-wrap gap-3 mt-4 pt-4 border-top"
                            style={{ borderColor: '#493321' }}
                        >
                            {profileLinks.map(link => (
                                link.url && (
                                    <a
                                        key={link.label}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-sm rounded-pill px-3 d-flex align-items-center gap-2"
                                        style={{
                                            border: '1px solid #493321',
                                            color: '#FAB001'
                                        }}
                                    >
                                        {link.label}
                                        <ExternalLink size={14} />
                                    </a>
                                )
                            ))}
                        </div>
                    )}
                </section>

                {/* Published projects */}
                <section>
                    <h2 className="h4 fw-bold text-white mb-4">
                        Published Projects
                    </h2>

                    {projects.length === 0 ? (
                        <p style={{ color: '#A99B8D' }}>
                            This developer has not published any projects yet.
                        </p>
                    ) : (
                        <div className="row g-4">
                            {projects.map(project => (
                                <div className="col-md-6 col-lg-4" key={project.id}>
                                    <div
                                        className="card h-100 border rounded-4 p-4"
                                        style={cardStyle}
                                    >
                                        <h3 className="h5 fw-bold text-white">
                                            {project.title}
                                        </h3>

                                        <p
                                            className="small mt-2"
                                            style={{
                                                color: '#D0C8C0',
                                                lineHeight: '1.7'
                                            }}
                                        >
                                            {project.description}
                                        </p>

                                        <p
                                            className="small mt-auto mb-3"
                                            style={{ color: '#FAB001' }}
                                        >
                                            {project.category}
                                        </p>

                                        <div className="d-flex flex-wrap gap-2">
                                            {project.live_demo_url && (
                                                <a
                                                    href={project.live_demo_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="btn btn-sm rounded-pill"
                                                    style={{
                                                        backgroundColor: '#FAB001',
                                                        color: '#140C06',
                                                        border: 'none'
                                                    }}
                                                >
                                                    Live Demo
                                                </a>
                                            )}

                                            {project.github_url && (
                                                <a
                                                    href={project.github_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="btn btn-sm rounded-pill"
                                                    style={{
                                                        border: '1px solid #493321',
                                                        color: '#D0C8C0'
                                                    }}
                                                >
                                                    GitHub
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

            </div>
        </main>
    )
}

export default DeveloperProfile
