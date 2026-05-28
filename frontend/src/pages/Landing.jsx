import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiZap, FiMail, FiLinkedin, FiUsers, FiArrowRight, FiCheck, FiStar, FiGlobe, FiCpu, FiShield } from 'react-icons/fi';

const FEATURES = [
  { icon: FiCpu,      title: '3 AI Blog Posts',     desc: 'Every generation produces three unique, publication-ready blog articles crafted by Gemini or GPT-4o.',                                        color: 'violet' },
  { icon: FiMail,     title: 'Automated Email',      desc: 'A personalized outreach email is drafted and dispatched to your recipient via SMTP in the same pipeline run.',                                color: 'rose'   },
  { icon: FiLinkedin, title: 'LinkedIn Publishing',  desc: 'Blog posts auto-publish to your connected LinkedIn account simultaneously — no copy-paste needed.',                                          color: 'blue'   },
  { icon: FiShield,   title: 'Multi-Tenant SaaS',    desc: 'Manage multiple enterprise clients, each with their own employees, settings, and isolated workspaces.',                                     color: 'emerald'},
];

const STEPS = [
  { num: '01', title: 'Enter Your Topic',         desc: 'Type a campaign topic or paste a document for context. Our AI reads your brief and plans the content strategy.' },
  { num: '02', title: 'AI Generates Everything',  desc: 'Gemini AI writes 3 professional blog posts and a tailored outreach email — all in under 30 seconds.'            },
  { num: '03', title: 'Distribute in One Click',  desc: 'Content is published to LinkedIn, sent to email, and pushed to your webhook API — completely hands-free.'       },
];

const colorMap = {
  violet:  { bg: 'bg-violet-100',  text: 'text-violet-700',  border: 'border-violet-200'  },
  rose:    { bg: 'bg-rose-100',    text: 'text-rose-700',    border: 'border-rose-200'    },
  blue:    { bg: 'bg-blue-100',    text: 'text-blue-700',    border: 'border-blue-200'    },
  emerald: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
};

// Shared easing — fast-start, smooth-settle (expo out)
const EASE = [0.16, 1, 0.3, 1];

// Blur fade-up for hero (plays on mount, not scroll)
const heroReveal = (delay = 0, y = 44) => ({
  initial:    { opacity: 0, y, filter: 'blur(14px)' },
  animate:    { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.9, ease: EASE, delay },
});

// Blur fade-up for below-fold sections (plays when element enters viewport)
const inViewReveal = (delay = 0, y = 28) => ({
  initial:    { opacity: 0, y, filter: 'blur(8px)' },
  whileInView:{ opacity: 1, y: 0, filter: 'blur(0px)' },
  viewport:   { once: true, margin: '-60px' },
  transition: { duration: 0.7, ease: EASE, delay },
});

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white text-slate-800 font-[Outfit,Inter,sans-serif]">

      {/* ── Navbar ── */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center font-black text-white text-xs shadow-lg shadow-violet-200">AC</div>
            <span className="font-extrabold text-slate-900 tracking-tight">AutoContent<span className="gradient-text">.AI</span></span>
          </div>
          <div className="hidden md:flex items-center space-x-8 text-sm font-semibold text-slate-500">
            <a href="#features" className="hover:text-violet-600 transition-colors">Features</a>
            <a href="#how"      className="hover:text-violet-600 transition-colors">How It Works</a>
            <a href="#pricing"  className="hover:text-violet-600 transition-colors">Pricing</a>
          </div>
          <div className="flex items-center space-x-3">
            <button onClick={() => navigate('/login')}
              className="text-sm font-semibold text-slate-600 hover:text-violet-700 transition-colors px-4 py-2 rounded-xl hover:bg-violet-50 cursor-pointer">
              Log In
            </button>
            <button onClick={() => navigate('/login')}
              className="glow-btn text-sm font-bold text-white px-5 py-2.5 rounded-xl cursor-pointer">
              Get Started Free
            </button>
          </div>
        </div>
      </nav>

      {/* ══════════════════════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-violet-700 via-purple-700 to-fuchsia-700 text-white">

        {/* Animated orbs */}
        <motion.div
          className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none"
          animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-0 right-1/4 w-80 h-80 bg-fuchsia-400/10 rounded-full blur-3xl pointer-events-none"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
        <motion.div
          className="absolute top-1/2 left-10 w-48 h-48 bg-violet-300/10 rounded-full blur-2xl pointer-events-none"
          animate={{ y: [0, -30, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        />

        <div className="relative max-w-7xl mx-auto px-6 pt-24 pb-20 text-center">

          {/* Badge */}
          <motion.div
            {...heroReveal(0, 20)}
            className="inline-flex items-center space-x-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-xs font-semibold mb-8 backdrop-blur-sm"
          >
            <FiZap className="w-3.5 h-3.5 text-amber-300" />
            <span>Powered by Google Gemini &amp; GPT-4o</span>
          </motion.div>

          {/* ── THE HEADING — stagger word reveal + blur fade-up + float ── */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          >
            <h1 className="font-black tracking-tight leading-[1.1] mb-6">

              {/* Line 1: Generate AI Content */}
              <span className="flex flex-wrap items-baseline justify-center gap-x-[0.2em] gap-y-1">

                {/* "Generate" */}
                <motion.span
                  className="inline-block text-5xl md:text-7xl text-white"
                  initial={{ opacity: 0, y: 50, filter: 'blur(14px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
                >
                  Generate
                </motion.span>

                {/* "AI Content" — animated gradient + periodic brightness pulse */}
                <motion.span
                  className="inline-flex items-baseline gap-x-[0.2em]"
                  animate={{ filter: ['brightness(1)', 'brightness(1.35)', 'brightness(1)'] }}
                  transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3.5, ease: 'easeInOut', delay: 2.2 }}
                >
                  <motion.span
                    className="inline-block text-5xl md:text-7xl hero-ai-text"
                    initial={{ opacity: 0, y: 50, filter: 'blur(14px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.24 }}
                  >
                    AI
                  </motion.span>
                  <motion.span
                    className="inline-block text-5xl md:text-7xl hero-ai-text"
                    initial={{ opacity: 0, y: 50, filter: 'blur(14px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.38 }}
                  >
                    Content
                  </motion.span>
                </motion.span>

              </span>

              {/* Line 2: At Scale. */}
              <span className="flex flex-wrap items-baseline justify-center gap-x-[0.2em] gap-y-1 mt-1">
                <motion.span
                  className="inline-block text-5xl md:text-7xl text-amber-300"
                  initial={{ opacity: 0, y: 50, filter: 'blur(14px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.52 }}
                >
                  At
                </motion.span>
                <motion.span
                  className="inline-block text-5xl md:text-7xl text-amber-300"
                  initial={{ opacity: 0, y: 50, filter: 'blur(14px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.66 }}
                >
                  Scale.
                </motion.span>
              </span>

            </h1>
          </motion.div>

          {/* Paragraph */}
          <motion.p
            {...heroReveal(0.84, 24)}
            className="text-lg md:text-xl text-white/75 max-w-2xl mx-auto leading-relaxed mb-10"
          >
            One prompt creates 3 professional blog posts, a personalised outreach email, and LinkedIn posts — all published automatically in under 30 seconds.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            {...heroReveal(1.02, 20)}
            className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4"
          >
            <button onClick={() => navigate('/login')}
              className="w-full sm:w-auto bg-white text-violet-700 font-extrabold px-8 py-4 rounded-2xl hover:bg-violet-50 transition-all shadow-2xl shadow-violet-900/30 flex items-center justify-center space-x-2 cursor-pointer text-sm">
              <span>Start Generating Free</span>
              <FiArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => document.getElementById('how').scrollIntoView({ behavior: 'smooth' })}
              className="w-full sm:w-auto border border-white/30 text-white font-bold px-8 py-4 rounded-2xl hover:bg-white/10 transition-all backdrop-blur-sm cursor-pointer text-sm">
              See How It Works
            </button>
          </motion.div>

          {/* Stats — staggered card reveal */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {[
              { num: '3×',    label: 'Blog Posts per Run' },
              { num: '< 30s', label: 'Generation Time'    },
              { num: '4',     label: 'Automation Channels'},
              { num: '∞',     label: 'Enterprise Clients' },
            ].map(({ num, label }, i) => (
              <motion.div
                key={label}
                className="bg-white/10 border border-white/15 rounded-2xl p-4 backdrop-blur-sm"
                initial={{ opacity: 0, y: 28, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.65, ease: EASE, delay: 1.15 + i * 0.1 }}
              >
                <div className="text-3xl font-black text-amber-300 mb-1">{num}</div>
                <div className="text-xs text-white/70 font-semibold">{label}</div>
              </motion.div>
            ))}
          </div>

        </div>

        {/* Wave divider */}
        <div className="relative h-16 overflow-hidden">
          <svg viewBox="0 0 1440 64" className="absolute bottom-0 w-full" preserveAspectRatio="none">
            <path d="M0,32 C360,64 1080,0 1440,32 L1440,64 L0,64 Z" fill="#F8F7FF" />
          </svg>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="bg-[#F8F7FF] py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div {...inViewReveal()} className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 bg-violet-100 text-violet-700 text-xs font-bold rounded-full uppercase tracking-wider mb-4">What You Get</span>
            <h2 className="text-4xl font-black text-slate-900 mb-4">Everything. In One Click.</h2>
            <p className="text-slate-500 max-w-xl mx-auto text-base">No switching tabs, no copy-paste. Every run triggers a full content pipeline across all your channels simultaneously.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, color }, i) => {
              const c = colorMap[color];
              return (
                <motion.div
                  key={title}
                  {...inViewReveal(i * 0.1)}
                  className="bg-white rounded-2xl p-6 border border-slate-100 hover:border-violet-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-100 transition-all duration-200 group"
                >
                  <div className={`w-12 h-12 ${c.bg} ${c.border} border rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-5 h-5 ${c.text}`} />
                  </div>
                  <h3 className="font-extrabold text-slate-900 mb-2 text-base">{title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how" className="bg-white py-24">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div {...inViewReveal()} className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 bg-rose-100 text-rose-700 text-xs font-bold rounded-full uppercase tracking-wider mb-4">Simple Process</span>
            <h2 className="text-4xl font-black text-slate-900 mb-4">How AutoContent.AI Works</h2>
            <p className="text-slate-500 max-w-xl mx-auto text-base">From brief to distributed content in three effortless steps.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map(({ num, title, desc }, i) => (
              <motion.div
                key={num}
                {...inViewReveal(i * 0.15)}
                className="relative"
              >
                <div className="text-8xl font-black text-violet-50 mb-4 leading-none select-none">{num}</div>
                <div className="-mt-10 pl-2">
                  <h3 className="text-xl font-extrabold text-slate-900 mb-3">{title}</h3>
                  <p className="text-slate-500 leading-relaxed text-sm">{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Social Proof / Highlights ── */}
      <section className="bg-[#F8F7FF] py-20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: FiGlobe, title: 'Multi-Tenant Architecture', desc: 'Super Admin can spin up isolated enterprise workspaces with custom limits and settings instantly.' },
              { icon: FiUsers, title: 'Team Collaboration',        desc: 'Enterprise Admins onboard employees, configure email & WhatsApp channels, and manage access.'     },
              { icon: FiStar,  title: 'AI Model Flexibility',      desc: 'Switch between Gemini 1.5 Flash, GPT-4o, and Claude from the SuperAdmin panel without code changes.' },
            ].map(({ icon: Icon, title, desc }, i) => (
              <motion.div
                key={title}
                {...inViewReveal(i * 0.12)}
                className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-purple-700 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-violet-200">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-extrabold text-slate-900 mb-2">{title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section id="pricing" className="py-24 bg-gradient-to-r from-violet-700 to-purple-700">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.h2 {...inViewReveal()} className="text-4xl md:text-5xl font-black text-white mb-6 leading-tight">
            Ready to Automate<br />Your Content?
          </motion.h2>
          <motion.p {...inViewReveal(0.12)} className="text-white/70 text-lg mb-10 max-w-xl mx-auto">
            Log in to start generating. If your company is already on AutoContent.AI, use your enterprise credentials below.
          </motion.p>
          <motion.div
            {...inViewReveal(0.24)}
            className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4 mb-12"
          >
            <button onClick={() => navigate('/login')}
              className="bg-white text-violet-700 font-extrabold px-8 py-4 rounded-2xl hover:bg-violet-50 transition-all shadow-2xl shadow-violet-900/30 flex items-center space-x-2 cursor-pointer text-sm">
              <span>Login to Dashboard</span>
              <FiArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-white/60 text-sm">
            {['3 AI Blogs per Run', 'LinkedIn Auto-Post', 'Email Automation', 'Multi-Tenant Workspace'].map((f) => (
              <div key={f} className="flex items-center space-x-1.5">
                <FiCheck className="w-3.5 h-3.5 text-amber-300" />
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center font-black text-white text-[10px]">AC</div>
            <span className="font-bold text-white text-sm">AutoContent.AI</span>
            <span className="text-xs text-slate-600">— AI Content Automation Platform</span>
          </div>
          <div className="text-xs text-slate-600">© {new Date().getFullYear()} AutoContent.AI · All rights reserved</div>
        </div>
      </footer>

    </div>
  );
}
