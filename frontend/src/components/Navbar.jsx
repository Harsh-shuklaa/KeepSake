import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const KeepsakeLogoMark = ({ dark = false, size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <rect
      x="2"
      y="4"
      width="24"
      height="20"
      rx="4"
      stroke={dark ? '#FFFFFF' : '#25221F'}
      strokeWidth="1.5"
      fill={dark ? 'transparent' : '#FFFFFF'}
    />
    <path
      d="M14 19.2C14 19.2 8.5 15.6 8.5 12.1C8.5 10.5 9.8 9.3 11.3 9.3C12.4 9.3 13.4 9.9 14 10.8C14.6 9.9 15.6 9.3 16.7 9.3C18.2 9.3 19.5 10.5 19.5 12.1C19.5 15.6 14 19.2 14 19.2Z"
      fill="#DFAE9F"
      stroke={dark ? '#DFAE9F' : '#25221F'}
      strokeWidth={dark ? '0' : '1.2'}
    />
  </svg>
);

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Explore Occasions', to: '/occasions' },
    { label: 'How It Works', to: '/how-it-works' },
    { label: 'Pricing', to: '/pricing' },
  ];

  const handleNavClick = (e, item) => {
    if (!item.hash) {
      setMobileOpen(false);
      return;
    }
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname === '/') {
      document.getElementById(item.hash)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`/#${item.hash}`);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-canvas/95 backdrop-blur-md border-b border-borderWarm">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-6">
        {/* Left: Brand Logo */}
        <Link to="/" className="flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-charcoal rounded-sm">
          <KeepsakeLogoMark size={26} />
          <span className="font-serif text-xl md:text-2xl font-medium tracking-tight text-charcoal">
            Keepsake
          </span>
        </Link>

        {/* Center: Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              aria-current={isActive(item.to) ? 'page' : undefined}
              onClick={(e) => handleNavClick(e, item)}
              className={`text-[15px] font-medium transition-colors duration-150 ${
                isActive(item.to)
                  ? 'text-charcoal underline underline-offset-8 decoration-stitchAccent decoration-2'
                  : 'text-mutedInk hover:text-charcoal'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right: Desktop Actions */}
        <div className="hidden lg:flex items-center gap-6">
          <Link
            to={user ? '/my-gifts' : '/auth?redirect=/my-gifts'}
            aria-current={isActive('/my-gifts') ? 'page' : undefined}
            className={`text-[15px] font-medium transition-colors ${
              isActive('/my-gifts')
                ? 'text-charcoal underline underline-offset-8 decoration-stitchAccent decoration-2'
                : 'text-mutedInk hover:text-charcoal'
            }`}
          >
            My Gifts
          </Link>

          {user ? (
            <div className="flex items-center gap-3">
              {user.isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border border-borderWarm text-charcoal hover:bg-white transition"
                >
                  <Shield size={13} className="text-lavenderAccent" /> Admin
                </Link>
              )}
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 text-[15px] font-medium text-charcoal hover:text-mutedInk transition"
              >
                <User size={15} /> Account
              </Link>
            </div>
          ) : (
            <Link
              to="/auth"
              className="text-[15px] font-medium text-charcoal hover:text-mutedInk transition-colors"
            >
              Sign In
            </Link>
          )}

          <Link
            to="/create"
            className="inline-flex items-center justify-center rounded-full bg-stitchAccent text-charcoal px-6 py-2.5 text-[15px] font-medium transition-transform duration-150 hover:-translate-y-0.5 shadow-sm"
          >
            Create a Gift
          </Link>
        </div>

        {/* Mobile Right: Primary CTA + Menu Toggle */}
        <div className="flex lg:hidden items-center gap-2.5">
          <Link
            to="/create"
            className="inline-flex items-center justify-center rounded-full bg-stitchAccent text-charcoal px-4 py-2 text-[13px] font-medium"
          >
            Create a Gift
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-borderWarm bg-white text-charcoal"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden px-5 py-4 bg-white border-t border-borderWarm flex flex-col gap-3.5"
        >
          {navLinks.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={(e) => handleNavClick(e, item)}
              className={`text-[15px] font-medium ${
                isActive(item.to) ? 'text-charcoal font-semibold' : 'text-mutedInk'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-borderWarm flex items-center justify-between">
            <Link
              to={user ? '/my-gifts' : '/auth?redirect=/my-gifts'}
              aria-current={isActive('/my-gifts') ? 'page' : undefined}
              onClick={() => setMobileOpen(false)}
              className={`text-sm font-medium ${
                isActive('/my-gifts') ? 'text-charcoal font-semibold' : 'text-mutedInk'
              }`}
            >
              My Gifts
            </Link>
            {user ? (
              <Link
                to={user.isAdmin ? '/admin' : '/dashboard'}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-semibold text-charcoal"
              >
                {user.isAdmin ? 'Admin Panel' : 'Dashboard'}
              </Link>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-semibold text-charcoal"
              >
                Sign In
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
