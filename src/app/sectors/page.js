import Link from 'next/link';
import { sectors } from '@/data/sectors';

export const metadata = {
  title: "Legal Sectors & Practice Areas in Nigeria | D. C. Denwigwe SAN",
  description:
    "Explore the industries and legal sectors served by D. C. Denwigwe SAN and Associates across litigation, corporate law, banking, energy, and real estate in Owerri, Port Harcourt, Lagos, and Abuja.",
  alternates: {
    canonical: "/sectors",
  },
  openGraph: {
    title: "Legal Sectors & Practice Areas in Nigeria | D. C. Denwigwe SAN",
    description:
      "Explore the industries and legal sectors served by D. C. Denwigwe SAN and Associates across litigation, corporate law, banking, energy, and real estate in Owerri, Port Harcourt, Lagos, and Abuja.",
    url: "/sectors",
    type: "website",
  },
};

export default function SectorsPage() {
  return (
    <main>
      {/* Header Section */}
      <header className="subpage-header sector">
        <div className="container p-0">
          <h1 className="display-3 fw-bold mb-3 hero-reveal" style={{ fontFamily: 'Tahoma, sans-serif' }}>
            Sectors We Serve
          </h1>
          <p className="lead fw-normal text-golden opacity-100 fs-4 mb-0 hero-reveal hero-delay-1" style={{ color: '#ccb68e' }}>
            Comprehensive legal solutions across all sectors of Nigerian law.
          </p>
        </div>
      </header>

      {/* Intro Section */}
      <section className="py-5 bg-white">
        <div className="container p-0 py-lg-4 reveal-up">
          <div className="row">
              <h2 className="display-5 fw-bold mb-4" style={{ fontFamily: 'Tahoma, sans-serif' }}>Our Practice Areas</h2>
              <p className="lead text-muted fs-5 lh-lg">
                D. C. Denwigwe SAN and Associates offers authoritative, client-focused legal representation across a wide spectrum of legal sectors. Our multi-disciplinary approach ensures that our clients receive specialized expertise tailored to their unique legal needs.
              </p>
              <div className="ms-3 mt-2" style={{ width: '80px', height: '4px', backgroundColor: '#996515' }}></div>
          </div>
        </div>
      </section>

      {/* Sector Grid Section */}
      <section className="py-5 bg-light">
        <div className="container p-0 py-lg-4">
          <div className="row g-4 justify-content-center">
            {sectors.map((sector, index) => (
              <div key={sector.slug || index} className={`col-lg-4 col-md-6 reveal-up ${['', 'delay-1', 'delay-2'][index % 3]}`.trim()}>
                <Link href={`/sectors/${sector.slug}`} className="text-decoration-none text-dark d-block h-100">
                  <div className="card h-100 border-0 shadow-sm rounded-4 p-4 p-xl-5 transition-all hover-lift bg-white">
                    <div className="mb-4">
                      <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '70px', height: '70px', backgroundColor: 'rgba(153, 101, 21, 0.1)' }}>
                        <i className={`fa-solid ${sector.icon} fs-2`} style={{ color: '#996515' }}></i>
                      </div>
                    </div>
                    <h3 className="h4 fw-bold mb-3">{sector.title}</h3>
                    <p className="text-muted lh-base mb-0">
                      {sector.description}
                    </p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-5 bg-dark text-white text-center position-relative overflow-hidden">
        <div className="position-absolute top-0 start-0 w-100 h-100 opacity-25" style={{ 
          backgroundImage: 'radial-gradient(#996515 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        }}></div>
        <div className="container position-relative z-index-1 py-4">
          <h2 className="display-5 fw-bold mb-4 reveal-up">Need Specialized Legal Counsel?</h2>
          <p className="lead mb-5 opacity-75 reveal-up delay-1">Our team of experts is ready to navigate your legal challenges with precision and devotion.</p>
          <div className="reveal-up delay-2">
            <Link href="/contact" className="btn btn-primary btn-lg px-5 py-3 fw-bold rounded-pill shadow-lg text-uppercase">
              Schedule a Consultation
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
