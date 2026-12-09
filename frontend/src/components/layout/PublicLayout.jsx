import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShieldCheck, X } from 'lucide-react';
import BloodConnectLogo from '../common/BloodConnectLogo';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPathForRole } from '../common/ProtectedRoute';

export default function PublicLayout({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [legalModal, setLegalModal] = useState(null); // 'privacy' | 'terms' | null

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/about', label: 'About Us' },
    { to: '/contact', label: 'Contact Us' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-medical-bg text-medical-charcoal">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" aria-label="BloodConnect Home">
            <BloodConnectLogo />
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive ? 'text-medical-red' : 'text-slate-600 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <Link to={getDashboardPathForRole(user?.role)} className="btn-primary">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">
                  Log In
                </Link>
                <Link to="/register" className="btn-primary">
                  Register Now
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive ? 'bg-red-50 text-medical-red' : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                {isAuthenticated ? (
                  <Link
                    to={getDashboardPathForRole(user?.role)}
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-primary w-full"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-secondary w-full"
                    >
                      Log In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-primary w-full"
                    >
                      Register Now
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Page Body */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <BloodConnectLogo />
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                Real-time emergency blood donor coordination platform built to help hospitals and
                receivers connect rapidly with compatible nearby voluntary donors.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                <ShieldCheck className="h-4 w-4 text-medical-red" />
                <span>Coordination platform — medical screening performed by blood banks</span>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Platform</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>
                  <Link to="/how-it-works" className="hover:text-medical-red">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-medical-red">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/register?role=donor" className="hover:text-medical-red">
                    Become a Donor
                  </Link>
                </li>
                <li>
                  <Link to="/register?role=receiver" className="hover:text-medical-red">
                    Find Blood Donors
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900">Support & Legal</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>
                  <Link to="/contact" className="hover:text-medical-red">
                    Contact Support
                  </Link>
                </li>
                <li>Email: emergency@bloodconnect.org</li>
                <li>Helpline: +91 1800 202 5500 (Demo)</li>
                <li className="flex gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => setLegalModal('privacy')}
                    className="text-xs font-medium text-medical-red hover:underline"
                  >
                    Privacy Policy
                  </button>
                  <button
                    type="button"
                    onClick={() => setLegalModal('terms')}
                    className="text-xs font-medium text-medical-red hover:underline"
                  >
                    Terms of Use
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-slate-100 pt-6 flex flex-col items-center justify-between gap-2 text-xs text-slate-500 sm:flex-row">
            <p>&copy; {new Date().getFullYear()} BloodConnect Healthcare Coordination System.</p>
            <p>Designed for Web &amp; Future Flutter Mobile Integration.</p>
          </div>
        </div>
      </footer>

      {/* Privacy & Terms Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-w-lg w-full rounded-2xl bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {legalModal === 'privacy' ? 'Location & Data Privacy Policy' : 'Platform Terms of Use'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              {legalModal === 'privacy' ? (
                <>
                  <p>
                    <strong>Consent-Based Location:</strong> Donors explicitly opt in before
                    sharing coordinates. You may withdraw consent or mark yourself unavailable at
                    any time.
                  </p>
                  <p>
                    <strong>Approximate Distance Only:</strong> Receivers never see a donor&apos;s
                    exact residential address or precise coordinates. Only approximate distance and
                    a privacy-offset zone are displayed.
                  </p>
                  <p>
                    <strong>Contact Protection:</strong> Donor phone numbers remain hidden until a
                    donor voluntarily accepts a specific emergency request.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>Coordination Only:</strong> BloodConnect connects receivers with
                    nearby potential donors. It does not provide medical advice, laboratory
                    testing, or blood banking services.
                  </p>
                  <p>
                    <strong>Clinical Verification:</strong> All ABO/Rh blood grouping, infectious
                    screening, donor eligibility checks, and crossmatching must be conducted by
                    certified blood bank professionals at the receiving hospital.
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button type="button" onClick={() => setLegalModal(null)} className="btn-primary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
