
import Logo from './logo'

function Footer() {
    return (
        <footer
            className="w-100 border-top text-white"
            style={{
                backgroundColor: '#140C06',
                borderColor: '#38291D'
            }}
        >
            <div
                className="container-fluid d-flex flex-wrap align-items-center justify-content-between gap-4 px-4 py-4"
                style={{ maxWidth: '1500px' }}
            >
                {/* Brand */}
                <div className="d-flex align-items-center gap-3">
                    <Logo size={30} />
                    <span className="fs-5 fw-bold">SPOONECT</span>
                </div>

                {/* Motto */}
                <p className="small fw-semibold mb-0" style={{ letterSpacing: '1px' }}>
                    Build it. <span style={{ color: '#FAB001' }}>Showcase it.</span> Own it.
                </p>

                {/* Copyright */}
                <p className="small mb-0" style={{ color: '#A99B8D' }}>
                    © {new Date().getFullYear()} SPOONECT. All rights reserved.
                </p>
            </div>
        </footer>
    )
}

export default Footer
