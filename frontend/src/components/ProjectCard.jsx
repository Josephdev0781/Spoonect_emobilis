
import { ExternalLink, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

function ProjectCard({ project }) {
    const navigate = useNavigate()

    const handleViewProfile = () => {
        if (project.developer_id) {
            navigate(`/developers/${project.developer_id}`)
        }
    }

    return (
        <div
            className="card h-100 overflow-hidden border rounded-4"
            style={{
                backgroundColor: '#261910',
                borderColor: '#493321',
                transition: 'transform 0.2s ease, border-color 0.2s ease'
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)'
                e.currentTarget.style.borderColor = '#FAB001'
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.borderColor = '#493321'
            }}
        >
            <div
                className="d-flex align-items-center justify-content-center"
                style={{
                    height: '190px',
                    backgroundColor: '#1A100A'
                }}
            >
                <Search size={40} color="#FAB001" />
            </div>

            <div className="card-body p-4">
                <h3 className="h5 fw-bold text-white">
                    {project.title}
                </h3>

                <p
                    className="small mt-3 mb-0"
                    style={{
                        color: '#D0C8C0',
                        lineHeight: '1.7'
                    }}
                >
                    {project.description}
                </p>

                <div className="d-flex flex-wrap gap-2 mt-4">
                    {(project.technologies || []).map((tech) => (
                        <span
                            key={tech}
                            className="badge rounded-pill fw-normal px-3 py-2"
                            style={{
                                backgroundColor: '#3B291B',
                                color: '#FAB001'
                            }}
                        >
                            {tech}
                        </span>
                    ))}
                </div>

                <div
                    className="d-flex align-items-center justify-content-between mt-4 pt-3 border-top"
                    style={{ borderColor: '#493321' }}
                >
                    <div>
                        <p
                            className="small mb-1"
                            style={{ color: '#A99B8D' }}
                        >
                            Developed by
                        </p>

                        <p className="fw-semibold text-white mb-0">
                            {project.developer}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleViewProfile}
                        disabled={!project.developer_id}
                        className="btn btn-sm rounded-pill fw-semibold"
                        style={{
                            color: '#FAB001',
                            border: '1px solid #493321'
                        }}
                    >
                        View Profile
                    </button>
                </div>

                <div className="d-flex flex-wrap gap-2 mt-4">
                    {project.live_demo_url && (
                        <a
                            href={project.live_demo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn rounded-pill flex-fill fw-bold d-flex align-items-center justify-content-center gap-2"
                            style={{
                                backgroundColor: '#FAB001',
                                color: '#140C06',
                                border: 'none'
                            }}
                        >
                            <ExternalLink size={16} />
                            Live Demo
                        </a>
                    )}

                    {project.github_url && (
                        <a
                            href={project.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn rounded-pill flex-fill fw-semibold d-flex align-items-center justify-content-center gap-2"
                            style={{
                                border: '1px solid #493321',
                                color: '#D0C8C0'
                            }}
                        >
                            <ExternalLink size={16} />
                            GitHub
                        </a>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ProjectCard
