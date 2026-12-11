
import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import ProjectCard from '../components/ProjectCard'

const API_URL = 'http://localhost:8000/api'

const categories = [
    'All Projects',
    'Web Development',
    'Mobile Development',
    'Artificial Intelligence',
    'Data Science',
    'Desktop Applications',
    'Other'
]

const categoryNames = {
    web: 'Web Development',
    mobile: 'Mobile Development',
    ai: 'Artificial Intelligence',
    data: 'Data Science',
    desktop: 'Desktop Applications',
    other: 'Other'
}

function Discover() {
    const [projects, setProjects] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All Projects')

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await fetch(`${API_URL}/projects/`)
                const data = await response.json()

                if (!response.ok) {
                    throw new Error(data.detail || 'Unable to load projects.')
                }

                setProjects(data)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        fetchProjects()
    }, [])

    const filteredProjects = projects.filter((project) => {
        const search = searchTerm.toLowerCase()

        const developer = project.developer_name || ''

        const technologies = project.technologies
            .split(',')
            .map(tech => tech.trim())

        const matchesSearch =
            project.title.toLowerCase().includes(search) ||
            project.description.toLowerCase().includes(search) ||
            developer.toLowerCase().includes(search) ||
            technologies.some(tech => tech.toLowerCase().includes(search))

        const projectCategory = categoryNames[project.category] || project.category

        const matchesCategory =
            selectedCategory === 'All Projects' ||
            projectCategory === selectedCategory

        return matchesSearch && matchesCategory
    })

    return (
        <main
            className="container-fluid py-5 px-3 px-md-4"
            style={{
                minHeight: '100vh',
                backgroundColor: '#100B08',
                color: '#D0C8C0'
            }}
        >
            <div className="mx-auto" style={{ maxWidth: '1500px' }}>

                <div className="text-center mb-5">
                    <h1 className="display-4 fw-bold text-white">
                        Discover{' '}
                        <span style={{ color: '#FAB001' }}>
                            Projects
                        </span>
                    </h1>

                    <p
                        className="lead mx-auto mt-3"
                        style={{
                            color: '#D0C8C0',
                            maxWidth: '650px'
                        }}
                    >
                        Explore innovative projects, discover talented developers,
                        and find ideas worth building on.
                    </p>
                </div>

                <div
                    className="mx-auto mb-5"
                    style={{ maxWidth: '800px' }}
                >
                    <div
                        className="d-flex align-items-center gap-3 p-2 rounded-pill border"
                        style={{
                            backgroundColor: '#261910',
                            borderColor: '#493321'
                        }}
                    >
                        <Search
                            size={22}
                            className="ms-3 flex-shrink-0"
                            color="#FAB001"
                        />

                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search projects, technologies or developers..."
                            className="form-control border-0 shadow-none"
                            style={{
                                backgroundColor: 'transparent',
                                color: '#FFFFFF'
                            }}
                        />

                        <button
                            type="button"
                            onClick={() => setSearchTerm(searchTerm.trim())}
                            className="btn rounded-pill px-4 fw-semibold"
                            style={{
                                backgroundColor: '#FAB001',
                                color: '#140C06',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            Search
                        </button>
                    </div>
                </div>

                <div className="d-flex flex-wrap justify-content-center gap-2 mb-5">
                    {categories.map((category) => {
                        const active = selectedCategory === category

                        return (
                            <button
                                key={category}
                                type="button"
                                onClick={() => setSelectedCategory(category)}
                                className="btn rounded-pill px-3 py-2 fw-medium"
                                style={{
                                    backgroundColor: active
                                        ? '#FAB001'
                                        : 'transparent',
                                    color: active
                                        ? '#140C06'
                                        : '#D0C8C0',
                                    border: `1px solid ${active ? '#FAB001' : '#493321'}`
                                }}
                            >
                                {category}
                            </button>
                        )
                    })}
                </div>

                {loading ? (
                    <div className="text-center py-5">
                        <div
                            className="spinner-border"
                            style={{ color: '#FAB001' }}
                        />
                        <p className="mt-3">Loading projects...</p>
                    </div>
                ) : error ? (
                    <div className="alert alert-danger text-center">
                        {error}
                    </div>
                ) : filteredProjects.length > 0 ? (
                    <div className="row g-4">
                        {filteredProjects.map((project) => (
                            <div
                                key={project.id}
                                className="col-12 col-md-6 col-lg-4"
                            >
                                <ProjectCard
                                    project={{
                                        ...project,
                                        developer: project.developer_name,
                                        category: categoryNames[project.category] || project.category,
                                        technologies: project.technologies
                                            .split(',')
                                            .map(tech => tech.trim())
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-5">
                        <Search
                            size={42}
                            color="#FAB001"
                            className="mb-3"
                        />

                        <h2 className="h3 fw-bold text-white">
                            {projects.length === 0
                                ? 'No Projects Published Yet'
                                : 'No Projects Found'}
                        </h2>

                        <p style={{ color: '#D0C8C0' }}>
                            {projects.length === 0
                                ? 'Published projects will appear here for everyone to discover.'
                                : 'Try another search term or select a different category.'}
                        </p>

                        <button
                            type="button"
                            onClick={() => {
                                setSearchTerm('')
                                setSelectedCategory('All Projects')
                            }}
                            className="btn fw-semibold px-4 py-2 mt-3"
                            style={{
                                backgroundColor: '#FAB001',
                                color: '#140C06'
                            }}
                        >
                            Clear Filters
                        </button>
                    </div>
                )}

            </div>
        </main>
    )
}

export default Discover
