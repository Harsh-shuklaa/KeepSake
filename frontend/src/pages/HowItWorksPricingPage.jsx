import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, Minus } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getStitchOccasionImage } from '../lib/stitchOccasionImages';
import {
  GLOBAL_PLANS,
  PLAN_COMPARISON_ROWS,
  formatInr,
} from '../lib/pricing';

const STEPS = [
  {
    desktopLabel: 'STEP ONE',
    mobileLabel: 'STEP 1',
    title: 'Pick an Occasion & Style',
    mobileTitle: 'Pick an Occasion',
    description:
      'Start with an editorial layout tailored for birthdays, anniversaries, open-when letters, or quiet gratitude.',
    mobileDescription:
      'Choose a curated layout for birthdays, anniversaries, or notes.',
    image: getStitchOccasionImage('birthday'),
  },
  {
    desktopLabel: 'STEP TWO',
    mobileLabel: 'STEP 2',
    title: 'Add Photos & Letters',
    mobileTitle: 'Personalize Memories',
    description:
      'Drop in favorite polaroids, write from the heart, pair an acoustic melody, or invite friends to contribute.',
    mobileDescription:
      'Add polaroids, heartfelt letters, and an acoustic melody.',
    image: '/images/stitch/hero-or-card-4.jpg',
  },
  {
    desktopLabel: 'STEP THREE',
    mobileLabel: 'STEP 3',
    title: 'Share With One Link',
    mobileTitle: 'Share With One Link',
    description:
      'Publish in seconds, schedule a midnight surprise, or print the QR code inside a handwritten card.',
    mobileDescription:
      'Send via WhatsApp, schedule midnight delivery, or print QR.',
    image: '/images/stitch/auth-envelopes.jpg',
  },
];

const PLANS = GLOBAL_PLANS.map((plan) => {
  const isPopular = Boolean(plan.is_recommended || plan.id === 'premium');
  return {
    id: plan.id,
    name: `${plan.name} Keepsake`,
    mobileName: plan.name,
    tagline: plan.tagline,
    mobileSummary: `Up to ${plan.max_photos} photos • ${plan.validity_days}-day link • ${plan.max_edits} edits.`,
    price: plan.price_inr,
    priceLabel: formatInr(plan.price_paise),
    cta: `Choose ${plan.name}`,
    featured: isPopular,
    badge: isPopular ? 'Most Popular' : undefined,
    mobileBadge: isPopular ? 'Popular' : undefined,
    buttonStyle: isPopular
      ? 'bg-stitchAccent text-charcoal hover:-translate-y-0.5 transition-transform'
      : plan.id === 'ultimate'
      ? 'bg-charcoal text-white hover:opacity-90'
      : 'border border-[#CCC5C0] bg-canvas text-charcoal hover:border-charcoal',
    features: plan.features || [],
  };
});

const renderCellValue = (val, plan) => {
  const resolved = typeof val === 'function' ? val(plan) : val;
  if (resolved === true) {
    return <Check size={16} className="text-charcoal mx-auto" aria-label="Included" />;
  }
  if (resolved === false) {
    return <Minus size={15} className="text-mutedInk/45 mx-auto" aria-label="Not included" />;
  }
  return <span className="text-xs font-medium text-charcoal">{resolved}</span>;
};

const FAQS = [
  {
    question: 'Does my loved one need an app or account to open the gift?',
    answer:
      'No. Keepsake gifts open directly in any phone or desktop browser via a private link.',
  },
  {
    question: 'Can I edit photos or messages after publishing?',
    answer:
      'Yes. Depending on your plan, you get 3 (Basic), 10 (Premium), or 25 (Ultimate) edits after publishing directly from My Gifts.',
  },
  {
    question: 'How long does my published gift link stay active?',
    answer:
      'Basic links remain live for 60 days, Premium for 180 days, and Ultimate for 365 days (1 full year).',
  },
];

const HowItWorksPricingPage = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === '/pricing' || location.hash === '#pricing') {
      const el = document.getElementById('pricing');
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    } else if (location.hash === '#how-it-works') {
      const el = document.getElementById('how-it-works');
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash]);

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-canvas text-charcoal font-sans antialiased selection:bg-stitchAccent/30">
      <Navbar />

      <main id="top" className="flex-1">
        {/* Editorial Hero */}
        <section className="max-w-[1320px] mx-auto px-5 md:px-8 pt-6 md:pt-12 pb-6 md:pb-8 text-center flex flex-col items-center gap-3 md:gap-4">
          <span
            className="inline-flex items-center rounded-full bg-stitchSecondary text-charcoal px-3.5 md:px-4 py-1 md:py-1.5 text-[12px] font-semibold uppercase tracking-[0.8px]"
          >
            HOW IT WORKS &amp; PRICING
          </span>

          <h1 className="font-serif text-[36px] leading-[42px] tracking-[-0.5px] md:text-[60px] md:leading-[68px] md:tracking-[-0.8px] font-medium text-charcoal text-balance max-w-3xl">
            <span className="md:hidden">
              From a Note to a <em className="italic font-normal">Lasting Keepsake</em>
            </span>
            <span className="hidden md:inline">
              From a Thoughtful Note to a <em className="italic font-normal">Lasting Keepsake</em>
            </span>
          </h1>

          <p className="text-[16px] leading-[24px] md:text-[18px] md:leading-[28px] text-mutedInk max-w-prose text-pretty">
            <span className="md:hidden">
              Craft a personal digital gift website in minutes—no subscriptions, just one simple link.
            </span>
            <span className="hidden md:inline">
              Craft a personal digital gift website in minutes—no design skills needed, no subscriptions, just one memorable link.
            </span>
          </p>
        </section>

        {/* How It Works (3 Steps) */}
        <section
          id="how-it-works"
          className="max-w-[1320px] mx-auto px-5 md:px-8 py-4 md:py-8"
        >
          {/* Mobile Horizontal Cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {STEPS.map((step) => (
              <article
                key={step.mobileLabel}
                className="rounded-2xl bg-white border border-borderWarm p-4 flex items-center gap-4"
              >
                <img
                  src={step.image}
                  alt={step.title}
                  className="w-16 h-16 rounded-lg object-cover shrink-0"
                />
                <div className="flex flex-col gap-0.5">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
                    {step.mobileLabel}
                  </span>
                  <h2 className="font-serif text-[20px] leading-[28px] font-medium text-charcoal">
                    {step.mobileTitle}
                  </h2>
                  <p className="text-[14px] leading-[20px] text-mutedInk">
                    {step.mobileDescription}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Desktop 3-Column Editorial Row */}
          <div className="hidden md:grid grid-cols-3 gap-8 items-stretch">
            {STEPS.map((step) => (
              <article
                key={step.desktopLabel}
                className="h-full rounded-2xl bg-white border border-borderWarm overflow-hidden flex flex-col"
              >
                <div className="h-52 overflow-hidden bg-surfaceLow">
                  <img
                    src={step.image}
                    alt={step.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
                    {step.desktopLabel}
                  </span>
                  <h2 className="font-serif text-[24px] leading-[32px] font-medium text-charcoal">
                    {step.title}
                  </h2>
                  <p className="text-[14px] leading-[20px] text-mutedInk text-pretty">
                    {step.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Simple Transparent Pricing */}
        <section
          id="pricing"
          className="max-w-[1320px] mx-auto px-5 md:px-8 py-8 md:py-12"
        >
          <div className="flex flex-col items-center text-center gap-1.5 md:gap-2 pb-6 md:pb-8">
            <span className="hidden md:inline text-[12px] font-semibold uppercase tracking-[0.8px] text-mutedInk">
              TRANSPARENT PRICING
            </span>
            <h2 className="font-serif text-[28px] leading-[34px] md:text-[48px] md:leading-[56px] md:tracking-[-0.6px] font-medium text-charcoal text-balance">
              <span className="md:hidden">Simple One-Time Pricing</span>
              <span className="hidden md:inline">
                One-Time Payment, <em className="italic font-normal">Zero Subscriptions</em>
              </span>
            </h2>
            <p className="text-[14px] md:text-[16px] text-mutedInk max-w-prose">
              <span className="md:hidden">Preview free. Pay only when you publish.</span>
              <span className="hidden md:inline">
                Preview your entire gift website for free. Pay only when you are ready to publish.
              </span>
            </p>
          </div>

          {/* Mobile Compact Tier Cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-2xl bg-white p-5 flex flex-col gap-2.5 ${
                  plan.featured
                    ? 'border-2 border-charcoal'
                    : 'border border-borderWarm'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-serif text-[20px] leading-[28px] font-medium text-charcoal">
                      {plan.mobileName}
                    </h3>
                    {plan.mobileBadge && (
                      <span className="rounded-full bg-stitchGold text-charcoal px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.8px]">
                        {plan.mobileBadge}
                      </span>
                    )}
                  </div>
                  <span className="font-serif text-[28px] leading-[34px] font-medium text-charcoal tabular-nums">
                    ₹{plan.price}
                  </span>
                </div>
                <p className="text-[14px] text-mutedInk">{plan.mobileSummary}</p>
                <Link
                  to={`/explore?tier=${plan.id}`}
                  className={`w-full inline-flex items-center justify-center rounded-full py-2.5 text-[13px] font-medium transition ${plan.buttonStyle}`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>

          {/* Desktop 3-Column Pricing Grid */}
          <div className="hidden md:grid grid-cols-3 gap-8 items-stretch">
            {PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`h-full rounded-2xl bg-white p-8 flex flex-col justify-between gap-8 ${
                  plan.featured
                    ? 'border-2 border-charcoal shadow-sm'
                    : 'border border-borderWarm'
                }`}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-[24px] leading-[32px] font-medium text-charcoal">
                      {plan.name}
                    </h3>
                    {plan.badge && (
                      <span className="rounded-full bg-stitchGold text-charcoal px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.8px] shrink-0">
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[14px] text-mutedInk -mt-2">{plan.tagline}</p>

                  <div className="flex items-baseline gap-1.5">
                    <span className="font-serif text-[48px] leading-[56px] font-medium text-charcoal tabular-nums">
                      ₹{plan.price}
                    </span>
                    <span className="text-[14px] text-mutedInk">/ one-time</span>
                  </div>

                  <ul
                    className={`flex flex-col gap-2 pt-4 border-t border-borderWarm text-[14px] ${
                      plan.featured ? 'text-charcoal' : 'text-mutedInk'
                    }`}
                  >
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check
                          size={16}
                          className="text-charcoal shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={`/explore?tier=${plan.id}`}
                  className={`w-full inline-flex items-center justify-center rounded-full py-3 text-[15px] font-medium transition ${plan.buttonStyle}`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>

          {/* Detailed Feature Comparison Matrix (Desktop) */}
          <div className="hidden md:block mt-12 rounded-3xl bg-white border border-borderWarm overflow-hidden shadow-sm">
            <div className="px-8 py-5 border-b border-borderWarm bg-surfaceLow/60">
              <h3 className="font-serif text-xl font-medium text-charcoal">
                Compare Plans Side-by-Side
              </h3>
              <p className="text-xs text-mutedInk mt-0.5">
                Signature interactive editions (such as ₹149 milestone templates) are priced separately and shown clearly before checkout.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-borderWarm text-xs uppercase tracking-wider text-mutedInk">
                    <th className="px-8 py-4 font-semibold">Feature</th>
                    {GLOBAL_PLANS.map((plan) => (
                      <th key={plan.id} className="px-6 py-4 text-center font-semibold text-charcoal">
                        {plan.name} · {formatInr(plan.price_paise)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderWarm/70 text-sm">
                  {PLAN_COMPARISON_ROWS.map((row) => (
                    <tr key={row.label} className="hover:bg-canvas/60 transition-colors">
                      <td className="px-8 py-3.5 text-charcoal font-medium">{row.label}</td>
                      {GLOBAL_PLANS.map((plan) => (
                        <td key={plan.id} className="px-6 py-3.5 text-center">
                          {renderCellValue(row[plan.id], plan)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Common Questions (FAQs — Desktop) */}
        <section className="hidden md:flex max-w-[820px] mx-auto px-8 pb-20 pt-4 flex-col gap-6">
          <h2 className="font-serif text-[36px] leading-[44px] font-medium text-charcoal text-center">
            Common Questions
          </h2>

          <div className="flex flex-col divide-y divide-borderWarm rounded-2xl bg-white border border-borderWarm px-8">
            {FAQS.map((faq) => (
              <div key={faq.question} className="py-6 flex flex-col gap-1.5">
                <h3 className="font-serif text-[20px] leading-[28px] font-medium text-charcoal">
                  {faq.question}
                </h3>
                <p className="text-[14px] leading-[20px] text-mutedInk text-pretty">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default HowItWorksPricingPage;
