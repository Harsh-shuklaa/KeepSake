import React from 'react';
import { Link } from 'react-router-dom';
import { KeepsakeLogoMark } from './Navbar';

const Footer = () => {
  return (
    <footer className="bg-charcoal text-white py-12 md:py-16">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-8 md:gap-10 pb-10 md:pb-12 border-b border-white/15">
          <div className="col-span-2 md:col-span-4 flex flex-col gap-3">
            <Link to="/" className="flex items-center gap-2">
              <KeepsakeLogoMark dark size={26} />
              <span className="font-serif text-2xl font-medium text-white">Keepsake</span>
            </Link>
            <p className="text-sm text-white/75 max-w-xs leading-relaxed">
              Some Feelings Deserve More Than Just a Message.
            </p>
          </div>

          <div className="col-span-1 md:col-span-2 flex flex-col gap-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stitchGold">Explore</h4>
            <Link to="/occasions" className="text-sm text-white/80 hover:text-white transition">Occasions</Link>
            <Link to="/explore" className="text-sm text-white/80 hover:text-white transition">Templates</Link>
            <Link to="/#pricing" className="text-sm text-white/80 hover:text-white transition">Pricing</Link>
            <Link to="/#how-it-works" className="text-sm text-white/80 hover:text-white transition">How It Works</Link>
          </div>

          <div className="col-span-1 md:col-span-2 flex flex-col gap-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stitchGold">Support</h4>
            <Link to="/info/about" className="text-sm text-white/80 hover:text-white transition">About</Link>
            <Link to="/info/contact" className="text-sm text-white/80 hover:text-white transition">Contact Us</Link>
            <Link to="/info/support" className="text-sm text-white/80 hover:text-white transition">Help Center</Link>
          </div>

          <div className="col-span-1 md:col-span-2 flex flex-col gap-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stitchGold">Legal</h4>
            <Link to="/info/privacy" className="text-sm text-white/80 hover:text-white transition">Privacy Policy</Link>
            <Link to="/info/terms" className="text-sm text-white/80 hover:text-white transition">Terms and Conditions</Link>
            <Link to="/info/refund" className="text-sm text-white/80 hover:text-white transition">Refund Policy</Link>
          </div>

          <div className="col-span-1 md:col-span-2 flex flex-col gap-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stitchGold">Follow</h4>
            <div className="flex items-center gap-4 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="text-white/80 hover:text-stitchAccent transition"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
              </a>
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pinterest"
                className="text-white/80 hover:text-stitchAccent transition"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9 19l2-7.5M10 14.5c.8.8 2.2 1 3.3.3 1.4-.9 1.9-2.8 1.2-4.3-.8-1.6-2.9-2.2-4.6-1.4-1.5.7-2.2 2.4-1.6 3.9" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60">
          <p>© {new Date().getFullYear()} Keepsake. Crafted for moments that stay.</p>
          <p>Secured by Razorpay &amp; Supabase</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
