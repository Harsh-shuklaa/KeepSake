import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Mail, ShieldCheck, FileText, RefreshCw, HelpCircle, Heart } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const CONTENT = {
  about: {
    eyebrow: 'About Us',
    icon: Heart,
    title: 'About Keepsake',
    intro:
      'Keepsake is a personalized digital gifting platform designed to turn meaningful memories, letters, and photos into interactive experiences for the people who matter most.',
    sections: [
      {
        heading: 'Why We Built Keepsake',
        body: 'Standard text messages disappear in busy chat threads. Keepsake lets anyone craft a thoughtful, shareable mini-website—complete with photo framing, heartfelt letters, interactive reveals, and private passcode locks—in just a few minutes.',
      },
      {
        heading: 'One-Time Pricing, Zero Subscriptions',
        body: 'Preview your gift for free before paying. Publish only when it feels right, with simple one-time pricing starting at ₹49.',
      },
    ],
  },
  contact: {
    eyebrow: 'Contact',
    icon: Mail,
    title: 'Contact Us',
    intro:
      'Have a question about a gift, template, partnership, or payment? Our team typically responds within 24 hours.',
    sections: [
      {
        heading: 'Email Support',
        body: 'Reach us directly at support@keepsake.app. For payment or order-related queries, please include your Razorpay order ID or gift link so we can help faster.',
      },
      {
        heading: 'Business & Collaboration Inquiries',
        body: 'For creator partnerships, custom event templates, or bulk gifting inquiries, write to support@keepsake.app with the subject line "Partnership".',
      },
    ],
  },
  support: {
    eyebrow: 'Help Center',
    icon: HelpCircle,
    title: 'Help & Support',
    intro:
      'Need assistance with photo uploads, editing your published gift, passcode locks, or Razorpay checkout?',
    sections: [
      {
        heading: 'Editing After Publishing',
        body: 'Sign in and visit My Gifts to update text or photos. Basic includes 3 edits, Premium includes 10 edits, and Ultimate includes 25 edits after publishing.',
      },
      {
        heading: 'Payment Verified but Gift Not Live?',
        body: 'Occasionally a payment takes a few seconds to sync. Refresh My Gifts or contact support@keepsake.app with your payment ID and we will activate your link promptly.',
      },
    ],
  },
  privacy: {
    eyebrow: 'Legal · Updated 2026',
    icon: ShieldCheck,
    title: 'Privacy Policy',
    intro:
      'We take the privacy of your personal photos, letters, and account information seriously.',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'We collect your email address and optional display name for authentication, along with the messages, photos, and customization settings you explicitly upload when creating a gift.',
      },
      {
        heading: 'Storage & Access Controls',
        body: 'Data is stored securely with Supabase and protected by Row Level Security policies. Draft gifts are private to their creator. Published gifts are accessible via their unique link and may be optionally protected with a passcode.',
      },
      {
        heading: 'Payment Information',
        body: 'All payments are processed securely by Razorpay. Keepsake never stores your credit/debit card number, CVV, or UPI PIN.',
      },
      {
        heading: 'Data Deletion Requests',
        body: 'You may delete your drafts from your account or request full account/data removal by emailing support@keepsake.app.',
      },
    ],
  },
  terms: {
    eyebrow: 'Legal · Updated 2026',
    icon: FileText,
    title: 'Terms & Conditions',
    intro:
      'By accessing or purchasing a digital gift on Keepsake, you agree to the following terms.',
    sections: [
      {
        heading: 'User Content & Rights',
        body: 'You retain ownership of the photos and messages you upload. You confirm that you hold the necessary rights to share uploaded content and agree not to upload unlawful, harmful, abusive, or copyright-infringing material.',
      },
      {
        heading: 'Link Validity & Availability',
        body: 'Published links remain active for the duration specified by your selected plan (60 days for Basic, 180 days for Premium, and 365 days for Ultimate). We strive for high uptime while performing occasional maintenance.',
      },
      {
        heading: 'Acceptable Use',
        body: 'Keepsake reserves the right to unpublish or remove content that violates applicable law or abuses platform resources.',
      },
    ],
  },
  refund: {
    eyebrow: 'Legal · Updated 2026',
    icon: RefreshCw,
    title: 'Refund & Cancellation Policy',
    intro:
      'We want you to feel confident when creating and publishing a Keepsake gift.',
    sections: [
      {
        heading: 'Digital Delivery Nature',
        body: 'Because Keepsake gifts are personalized digital experiences delivered immediately upon payment verification, completed orders are generally non-refundable once published.',
      },
      {
        heading: 'When Refunds Apply',
        body: 'If you were charged twice, if a payment succeeded without unlocking your gift, or if a verified technical issue prevents access and cannot be resolved within 48 hours, we will issue a full refund to the original payment method.',
      },
      {
        heading: 'How to Request Support',
        body: 'Email support@keepsake.app within 7 days of the transaction with your Razorpay Payment ID and registered email address.',
      },
    ],
  },
};

const NAV_LINKS = [
  { slug: 'about', label: 'About' },
  { slug: 'contact', label: 'Contact' },
  { slug: 'support', label: 'Help Center' },
  { slug: 'privacy', label: 'Privacy' },
  { slug: 'terms', label: 'Terms' },
  { slug: 'refund', label: 'Refunds' },
];

const InfoPage = () => {
  const { page } = useParams();
  const activeKey = CONTENT[page] ? page : 'about';
  const item = CONTENT[activeKey];
  const Icon = item.icon;

  useEffect(() => {
    document.title = `${item.title} — Keepsake`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [item.title]);

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-16 w-full space-y-8">
        <nav aria-label="Information pages" className="flex flex-wrap gap-2">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.slug}
              to={`/info/${link.slug}`}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${
                activeKey === link.slug
                  ? 'bg-charcoal text-white'
                  : 'bg-white border border-borderWarm text-mutedInk hover:text-charcoal'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <article className="editorial-card p-8 sm:p-12 space-y-8">
          <header className="space-y-3 border-b border-borderWarm pb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-stitchSecondary px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-charcoal">
              <Icon size={13} aria-hidden="true" />
              {item.eyebrow}
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-medium text-charcoal">
              {item.title}
            </h1>
            <p className="text-mutedInk leading-relaxed text-base max-w-2xl">
              {item.intro}
            </p>
          </header>

          <div className="space-y-6">
            {item.sections.map((section) => (
              <section key={section.heading} className="space-y-2">
                <h2 className="font-serif text-xl sm:text-2xl font-medium text-charcoal">
                  {section.heading}
                </h2>
                <p className="text-mutedInk leading-relaxed text-sm sm:text-base">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <footer className="pt-6 border-t border-borderWarm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-mutedInk">
              Still have questions? Write to{' '}
              <a
                href="mailto:support@keepsake.app"
                className="font-semibold text-charcoal underline underline-offset-4 hover:text-mutedInk"
              >
                support@keepsake.app
              </a>
            </p>
            <Link
              to="/explore"
              className="inline-flex items-center justify-center rounded-full bg-stitchAccent text-charcoal px-6 py-2.5 text-sm font-medium hover:-translate-y-0.5 transition-transform"
            >
              Explore Templates
            </Link>
          </footer>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default InfoPage;
