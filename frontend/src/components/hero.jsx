
function Hero() {
    return (
        <section
            className="container-fluid text-white py-5 px-3"
            style={{ backgroundColor: '#100B08' }}
        >
            <div
                className="container-fluid mx-auto"
                style={{ maxWidth: '1500px' }}
            >
                <div className="row align-items-center g-5 py-lg-4">

                    {/* Left content */}
                    <div className="col-12 col-lg-6">
                        <h1 className="display-1 fw-bold lh-sm">
                            Welcome to
                            <span
                                className="d-block"
                                style={{ color: '#FAB001' }}
                            >
                                SPOONECT
                            </span>
                        </h1>

                        <p
                            className="fs-5 mt-4"
                            style={{
                                color: '#D0C8C0',
                                lineHeight: '1.8',
                                maxWidth: '650px'
                            }}
                        >
                            SPOONECT is a platform where developers showcase
                            their projects, explore what others are building,
                            and get feedback. Companies, businesses and
                            investors can discover talent, verify skills,
                            and support innovation.
                        </p>

                        {/* Motto */}
                        <div
                            className="mt-4 ps-4 py-2 fw-bold fs-3"
                            style={{
                                borderLeft: '6px solid #FAB001'
                            }}
                        >
                            Build it.{' '}
                            <span style={{ color: '#FAB001' }}>
                                Showcase it.
                            </span>{' '}
                            Own it.
                        </div>
                    </div>

                    {/* Right artwork */}
                    <div className="col-12 col-lg-6">
                        <div className="d-flex align-items-center justify-content-center">
                            <img
                                src="/src/assets/spoonect-hero-art.png"
                                alt="SPOONECT laptop artwork"
                                className="img-fluid"
                                style={{
                                    width: '100%',
                                    maxWidth: '750px',
                                    objectFit: 'contain'
                                }}
                            />
                        </div>
                    </div>

                </div>
            </div>
        </section>
    )
}

export default Hero
