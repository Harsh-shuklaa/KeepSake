import React from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const CONTENT = {
  about: {
    title: 'About Keepsake',
    body: 'Keepsake is a personalized digital gifting platform built to help you turn meaningful memories, letters, and photos into interactive keepsakes for the people you love.',
  },
  contact: {
    title: 'Contact Us',
    body: 'Have a question or partnership inquiry? Reach out to our team at support@keepsake.app.',
  },
  support: {
    title: 'Help & Support',
    body: 'Need help with your surprise link, photo uploads, or Razorpay payment? Contact support@keepsake.app with your order ID for priority assistance.',
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'Your photos, letters, and personal details are stored securely using Supabase Row Level Security. Private drafts are accessible only to their creator, and published surprises can be optionally locked with a password.',
  },
  terms: {
    title: 'Terms of Service',
    body: 'By creating and publishing a surprise on Keepsake, you confirm you hold rights to the uploaded media and agree not to upload unlawful or abusive content.',
  },
  refund: {
    title: 'Refund & Cancellation Policy',
    body: 'Because digital surprises are personalized and delivered instantly upon payment verification, refunds are generally not issued after publishing unless a technical failure prevents access and cannot be resolved within 48 hours.',
  },
};

const InfoPage = () => {
  const { page } = useParams();
  const item = CONTENT[page] || CONTENT.about;

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-16 w-full">
        <div className="saas-card p-8 sm:p-12 space-y-4">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal">{item.title}</h1>
          <p className="text-mutedInk leading-relaxed text-sm sm:text-base">{item.body}</p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default InfoPage;
