import React, { useState } from "react";
import fahad from "../assets/fahad.jpg";
import afaq from "../assets/afaq.jpg";
import ab6 from "../assets/ab6.webp";
import banner4 from "../assets/banner4.jpg";
import { Link } from "react-router-dom";

// inside About component:

import {
  Award,
  Globe,
  GitBranch,
  Zap,
  ChevronDown,
  ChevronUp,
  Star,
  Phone,
  Mail,
  MapPin,
  Gift,
} from "react-feather";

// TEAM DATA (Maqbool removed)
const team = [
  {
    name: "Fahad Maqbool",
    role: "Head of Fragrance Development",
    image: fahad,
    bio: "Specialized in modern scent compositions and sustainable ingredient sourcing.",
  },
  {
    name: "Afaq Ahmad",
    role: "Creative Director",
    image: afaq,
    bio: "Creates immersive brand experiences and visual storytelling for our fragrance collections.",
  },
];

// TESTIMONIALS
const testimonials = [
  {
    name: "Ahmad",
    role: "Perfume Collector",
    feedback:
      "The oud collection is absolutely mesmerizing! Long-lasting and truly authentic Middle Eastern scents.",
    rating: 5,
  },
  {
    name: "Hamza Tariq",
    role: "Luxury Retailer",
    feedback:
      "As a retailer, I appreciate their attention to detail and consistent quality across all fragrance lines.",
    rating: 5,
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80",
  },
  {
    name: "Hmmad Khan",
    role: "Beauty Influencer",
    feedback:
      "Their rose attar is the most authentic I've ever experienced. The scent evolves beautifully throughout the day.",
    rating: 5,
  },
];

// FAQ DATA
const faqs = [
  {
    question: "How long do your perfumes typically last?",
    answer:
      "Our concentrated perfumes last 8-12 hours on skin. Oud and musk-based scents usually last the longest.",
  },
  {
    question: "Do you use natural ingredients?",
    answer:
      "We blend natural essential oils with premium synthetics to ensure consistency and creativity.",
  },
  {
    question: "What is the difference between attar and perfume?",
    answer:
      "Attars are oil-based and alcohol-free, while perfumes use alcohol bases for different projection and longevity.",
  },
  {
    question: "Are your fragrances cruelty-free?",
    answer: "Yes. We never test on animals or use animal-derived ingredients.",
  },
];

// WHATSAPP CONSULTATION HANDLER
const handleConsultation = () => {
  const phone = "923294856302";
  const message =
    "Hello! I'd like to book a fragrance consultation. Please let me know the available time slots.";
  const link = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  window.open(link, "_blank");
};

// Inline marquee animation
const styles = `
  @keyframes marquee {
    0% { transform: translateX(0); }
    100% { transform: translateX(-50%); }
  }
  .marquee-container {
    overflow: hidden;
    white-space: nowrap;
    position: relative;
  }
  .marquee-content {
    display: inline-flex;
    animation: marquee 25s linear infinite;
    will-change: transform;
  }
  .marquee-content:hover {
    animation-play-state: paused;
  }
  .testimonial-card {
    flex: 0 0 auto;
    margin-right: 2rem;
  }
`;
const styleSheet = document.createElement("style");
styleSheet.innerText = styles;
document.head.appendChild(styleSheet);

const About = () => {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      {/* HERO SECTION */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${ab6})` }}
        >
          <div className="absolute inset-0 bg-black opacity-80"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto text-center px-6">
          <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-full mb-8 border border-white/20">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
            <span className="text-yellow-400 uppercase text-sm font-medium">
              Since 2018
            </span>
          </div>
          <h1 className="text-5xl md:text-7xl font-light mb-4">
            The Art of{" "}
            <span className="font-serif italic text-yellow-400">Scent</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Crafting unforgettable olfactory experiences with a blend of
            tradition and innovation.
          </p>
        </div>
      </section>

      {/* CRAFT SECTION */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative rounded-3xl overflow-hidden shadow-2xl">
            <img
              src={banner4}
              alt="Perfume Process"
              className="w-full h-[950px] object-cover opacity-90 hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
          </div>

          <div className="space-y-8">
            <div className="bg-gray-900/80 rounded-3xl p-8 border border-gray-800 hover:border-yellow-400/50 transition-all">
              <div className="w-12 h-12 bg-yellow-500/10 flex items-center justify-center rounded-2xl mb-6 border border-yellow-500/20">
                <GitBranch className="text-yellow-400" />
              </div>
              <h3 className="text-3xl font-light mb-4">
                Our{" "}
                <span className="font-serif italic text-yellow-400">Craft</span>
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Each fragrance is composed like a musical symphony — from first
                notes to lasting memory — using the finest global ingredients.
              </p>
            </div>

            <div className="bg-gray-900/80 rounded-3xl p-8 border border-gray-800 hover:border-yellow-400/50 transition-all">
              <div className="w-12 h-12 bg-yellow-500/10 flex items-center justify-center rounded-2xl mb-6 border border-yellow-500/20">
                <Zap className="text-yellow-400" />
              </div>
              <h3 className="text-3xl font-light mb-4">
                The{" "}
                <span className="font-serif italic text-yellow-400">
                  Experience
                </span>
              </h3>
              <p className="text-gray-300 leading-relaxed">
                Our perfumes evolve through the day, revealing new notes and
                emotions — designed to become part of your unique story.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TEAM SECTION */}
      <section className="py-20 bg-gray-900 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-light mb-6">
            Master{" "}
            <span className="font-serif italic text-yellow-400">Perfumers</span>
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-yellow-400 to-yellow-600 mx-auto mb-10"></div>
          <div className="grid sm:grid-cols-2 gap-8">
            {team.map((member, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-gray-800 to-gray-900 p-6 rounded-3xl shadow-lg hover:shadow-2xl border border-gray-700 transition-all"
              >
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-32 h-32 mx-auto rounded-2xl object-cover mb-6 border-2 border-gray-700"
                />
                <h4 className="text-xl font-semibold">{member.name}</h4>
                <p className="text-yellow-400 mb-3">{member.role}</p>
                <p className="text-gray-400 text-sm">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 relative overflow-hidden bg-gray-900">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-light mb-4 text-white">
            Scent{" "}
            <span className="font-serif italic text-yellow-400">Stories</span>
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-yellow-400 to-yellow-600 mx-auto mb-10"></div>

          {/* Marquee Container */}
          <div className="relative overflow-hidden">
            {/* Fade Edges */}
            <div className="pointer-events-none absolute left-0 top-0 h-full w-24 bg-gradient-to-r from-gray-900 to-transparent z-10"></div>
            <div className="pointer-events-none absolute right-0 top-0 h-full w-24 bg-gradient-to-l from-gray-900 to-transparent z-10"></div>

            {/* Marquee Content */}
            <div
              className="flex animate-[marquee_30s_linear_infinite] hover:[animation-play-state:paused]"
              style={{ willChange: "transform" }}
            >
              {[...testimonials, ...testimonials].map((t, i) => (
                <div
                  key={i}
                  className="bg-gray-900/90 backdrop-blur-sm p-8 rounded-3xl border border-gray-800 mx-4 w-[320px] flex-shrink-0 hover:border-yellow-400/50 transition-all"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <img
                      src={t.image}
                      alt={t.name}
                      className="w-16 h-16 rounded-full border-2 border-yellow-400/30 object-cover"
                    />
                    <div className="text-left">
                      <h4 className="font-semibold text-white">{t.name}</h4>
                      <p className="text-yellow-400 text-sm">{t.role}</p>
                    </div>
                  </div>
                  <div className="flex text-yellow-400 mb-3 justify-center">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} size={16} fill="currentColor" />
                    ))}
                  </div>
                  {/* Fixed overflow here */}
                  <p className="text-gray-300 italic line-clamp-4 break-words">
                    "{t.feedback}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Animation Keyframes */}
        <style>{`
    @keyframes marquee {
      0% { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }
  `}</style>
      </section>

      {/* FAQ SECTION */}
      <section className="py-20 bg-gray-900 border-t border-gray-800">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-4xl font-light text-center mb-10">
            Fragrance{" "}
            <span className="font-serif italic text-yellow-400">Guide</span>
          </h2>
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl border border-gray-700 overflow-hidden mb-4"
            >
              <button
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="w-full px-6 py-6 flex justify-between items-center text-left hover:bg-gray-800"
              >
                <span className="text-lg font-semibold">{faq.question}</span>
                {openFaq === index ? (
                  <ChevronUp className="text-yellow-400" />
                ) : (
                  <ChevronDown className="text-yellow-400" />
                )}
              </button>
              {openFaq === index && (
                <div className="px-6 pb-6 text-gray-300">{faq.answer}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-20 text-center">
        <div className="max-w-4xl mx-auto px-6 bg-gradient-to-br from-gray-900 to-black rounded-3xl p-12 border border-gray-800 shadow-2xl">
          <h3 className="text-3xl md:text-4xl font-light mb-4">
            Discover Your Signature Scent
          </h3>
          <p className="text-gray-400 text-xl mb-8">
            Explore our 120+ unique fragrances and find the one that defines
            you.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/"
              className="bg-yellow-400 text-gray-900 px-8 py-4 rounded-xl font-semibold hover:bg-yellow-300 transition-transform hover:scale-105 flex items-center justify-center gap-2"
            >
              <Gift size={20} />
              Shop Collection
            </Link>
            <button
              onClick={handleConsultation}
              className="border-2 border-yellow-400 text-yellow-400 px-8 py-4 rounded-xl font-semibold hover:bg-yellow-400 hover:text-gray-900 transition-transform hover:scale-105 flex items-center justify-center gap-2"
            >
              <Phone size={20} />
              Book Consultation
            </button>
          </div>
        </div>
      </section>

      {/* CONTACT INFO */}
      <section className="py-16 bg-gray-900 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-8 text-center">
          <div>
            <Mail className="text-yellow-400 mb-4 mx-auto" size={32} />
            <h4 className="font-semibold mb-2">Email Us</h4>
            <p className="text-gray-400">abfragrance01@gmail.com</p>
          </div>
          <div>
            <Phone className="text-yellow-400 mb-4 mx-auto" size={32} />
            <h4 className="font-semibold mb-2">Fragrance Experts</h4>
            <p className="text-gray-400">+92 329 4856302</p>
          </div>
          <div>
            <MapPin className="text-yellow-400 mb-4 mx-auto" size={32} />
            <h4 className="font-semibold mb-2">Visit Our Shop</h4>
            <p className="text-gray-400">Lahore, Pakistan</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
