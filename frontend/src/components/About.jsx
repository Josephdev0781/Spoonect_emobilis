
import { Code2, Building2, Rocket } from 'lucide-react'

function About() {
    return (
        <section
            className="container-fluid px-3 py-5 text-white"
            style={{ backgroundColor: '#100B08' }}
        >
            {/* Section heading */}
            <div className="d-flex align-items-center justify-content-center gap-3 gap-md-4 mb-5">
                <div
                    className="flex-grow-1"
                    style={{
                        height: '3px',
                        maxWidth: '190px',
                        backgroundColor: '#FAB001'
                    }}
                />

                <h2 className="h2 fw-bold text-center mb-0">
                    How SPOONECT Works
                </h2>

                <div
                    className="flex-grow-1"
                    style={{
                        height: '3px',
                        maxWidth: '190px',
                        backgroundColor: '#FAB001'
                    }}
                />
            </div>

            {/* Feature cards */}
            <div className="container-fluid" style={{ maxWidth: '1450px' }}>
                <div className="row g-4">

                    <FeatureCard
                        icon={Code2}
                        title="For Developers"
                        description="Post your projects, showcase your skills, and get valuable feedback from other developers."
                    />

                    <FeatureCard
                        icon={Building2}
                        title="For Companies & Investors"
                        description="Discover talented developers, explore their projects, and find the right talent or innovation to support."
                    />

                    <FeatureCard
                        icon={Rocket}
                        title="Drive Innovation"
                        description="Bridge the gap between developers and opportunities. Together we build a stronger tech community."
                    />

                </div>
            </div>
        </section>
    )
}

function FeatureCard({ icon: Icon, title, description }) {
    return (
        <div className="col-12 col-md-6 col-lg-4">
            <div
                className="d-flex align-items-center gap-4 rounded-5 p-4 h-100"
                style={{
                    backgroundColor: '#261910',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                    transition: 'transform 0.2s ease'
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-5px)'
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                }}
            >
                <div
                    className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                    style={{
                        width: '75px',
                        height: '75px',
                        backgroundColor: '#FAB001',
                        color: '#140C06'
                    }}
                >
                    <Icon size={36} strokeWidth={2.2} />
                </div>

                <div>
                    <h3 className="h5 fw-bold text-white mb-2">
                        {title}
                    </h3>

                    <p
                        className="mb-0"
                        style={{
                            color: '#D0C8C0',
                            lineHeight: '1.7'
                        }}
                    >
                        {description}
                    </p>
                </div>
            </div>
        </div>
    )
}

export default About
