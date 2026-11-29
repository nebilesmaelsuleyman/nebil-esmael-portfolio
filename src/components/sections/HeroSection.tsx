import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Github, Linkedin, Mail, Crosshair, Code2, UserCheck, Zap, Volume2, Square } from 'lucide-react';
import developerPhoto from '@/assets/insuit.webp';
import { optimizeDeliveryUrl } from '@/lib/imageOptimization';

const statBars = [
  { label: 'Frontend Architecture', value: 95 },
  { label: 'Backend & APIs', value: 92 },
  { label: 'Database & Scale', value: 90 },
  { label: 'DevOps & Cloud', value: 86 },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export const HeroSection = () => {
  const [rightMode, setRightMode] = useState<'dossier' | 'terminal'>('dossier');
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [headline, setHeadline] = useState<string | null>(null);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);

  useEffect(() => {
    const onVoiceState = (e: Event) => {
      const custom = e as CustomEvent<{ isPlaying: boolean }>;
      setIsVoicePlaying(Boolean(custom.detail?.isPlaying));
    };
    window.addEventListener('nebil-voice-state', onVoiceState);
    return () => window.removeEventListener('nebil-voice-state', onVoiceState);
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/profiles`);
        if (res.ok) {
          const data = await res.json();
          if (data?.photo_url) setProfilePhoto(optimizeDeliveryUrl(data.photo_url, 900));
          if (data?.headline) setHeadline(data.headline);
        }
      } catch {
        // Fallback to local asset
      }
    };
    fetchProfile();
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0B1115] pt-24 pb-16"
    >
      {/* Tactical Map Grid & Ambient Glows */}
      <div className="absolute inset-0 gta-grid opacity-60 pointer-events-none" />
      <div className="absolute inset-0 gta-scanlines opacity-20 pointer-events-none" />
      <div className="absolute -top-32 -left-32 w-[520px] h-[520px] bg-[#2ecc71]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-32 -right-24 w-[460px] h-[460px] bg-[#3b82f6]/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column — Character Brief & Stats */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 flex flex-col items-start"
          >
            {/* Status Tag */}
            <motion.div variants={itemVariants} className="mb-5 flex flex-wrap items-center gap-3">
              <span className="hud-tag gta-chamfer-sm">
                <span className="w-2 h-2 rounded-full bg-[#2ecc71] animate-pulse" />
                AVAILABLE FOR MISSION
              </span>
              <span className="font-mono text-xs text-gray-400 tracking-widest uppercase">
                // FULL-STACK OPERATIVE
              </span>
            </motion.div>

            {/* Giant GTA Poster Name */}
            <motion.h1
              variants={itemVariants}
              className="font-poster text-6xl sm:text-7xl md:text-8xl xl:text-[104px] leading-[0.88] tracking-wide text-white uppercase mb-4 select-none"
            >
              NEBIL{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2ecc71] via-[#4ef093] to-[#27ae60] drop-shadow-[0_0_24px_rgba(46,204,113,0.28)]">
                ESMAEL
              </span>
            </motion.h1>

            {/* Role Subtitle */}
            <motion.div
              variants={itemVariants}
              className="flex items-center gap-3 mb-5"
            >
              <div className="h-[2px] w-10 bg-[#2ecc71]" />
              <p className="font-display text-lg sm:text-2xl font-semibold text-gray-200 uppercase tracking-wider">
                Full-Stack Developer &amp; System Architect
              </p>
            </motion.div>

            {/* Mission Headline */}
            <motion.p
              variants={itemVariants}
              className="text-base sm:text-lg text-gray-400 leading-relaxed mb-8 max-w-xl"
            >
              {headline || (
                <>
                  I architect high-performance web applications with{' '}
                  <span className="text-white font-medium">clean code</span>,{' '}
                  <span className="text-[#2ecc71] font-medium">scalable systems</span>, and{' '}
                  <span className="text-white font-medium">unforgettable interfaces</span>.
                </>
              )}
            </motion.p>

            {/* GTA Character Stat Bars */}
            <motion.div
              variants={itemVariants}
              className="w-full max-w-xl hud-panel gta-chamfer-sm p-4 sm:p-5 mb-8"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#2ecc71] flex items-center gap-1.5">
                  <Zap size={12} />
                  CHARACTER ATTRIBUTES
                </span>
                <span className="font-mono text-[11px] text-gray-400">LVL 03+ EXP</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
                {statBars.map((stat, idx) => (
                  <div key={stat.label}>
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span className="text-gray-300 uppercase">{stat.label}</span>
                      <span className="text-[#2ecc71] font-bold">{stat.value}%</span>
                    </div>
                    <div className="h-2 bg-[#0B1115] border border-white/10 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stat.value}%` }}
                        transition={{ duration: 0.9, delay: 0.35 + idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full bg-gradient-to-r from-[#27ae60] to-[#2ecc71] shadow-[0_0_10px_rgba(46,204,113,0.6)]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* CTA Buttons & Socials */}
            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3.5">
              <button onClick={() => scrollTo('projects')} className="btn-gta">
                <Crosshair size={16} />
                Launch Heists
              </button>
              <button
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent('nebil-voice-play', { detail: { key: 'welcome' } })
                  )
                }
                className={`inline-flex items-center gap-2 px-5 py-3.5 font-display font-bold uppercase tracking-wider text-sm gta-chamfer-sm border transition-all ${
                  isVoicePlaying
                    ? 'bg-[#f59e0b] text-[#0B1115] border-[#f59e0b] shadow-[0_0_24px_-4px_rgba(245,158,11,0.65)]'
                    : 'bg-[#141E26]/90 text-[#f59e0b] border-[#f59e0b]/50 hover:bg-[#f59e0b] hover:text-[#0B1115]'
                }`}
              >
                {isVoicePlaying ? <Square size={14} fill="currentColor" /> : <Volume2 size={16} />}
                {isVoicePlaying ? 'Stop Briefing' : 'Hear Voice Intro'}
              </button>
              <button
                onClick={() => scrollTo('contact')}
                className="btn-luxury gta-chamfer-sm"
              >
                Open Dispatch
              </button>

              <div className="flex items-center gap-2.5 ml-1">
                <a
                  href="https://github.com/nebilesmaelsuleyman"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="p-3 bg-[#141E26] border border-white/10 text-gray-300 hover:text-[#2ecc71] hover:border-[#2ecc71]/50 gta-chamfer-sm transition-all"
                >
                  <Github size={18} />
                </a>
                <a
                  href="https://www.linkedin.com/in/nebil-esmael-85846b2b8/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="p-3 bg-[#141E26] border border-white/10 text-gray-300 hover:text-[#2ecc71] hover:border-[#2ecc71]/50 gta-chamfer-sm transition-all"
                >
                  <Linkedin size={18} />
                </a>
                <a
                  href="mailto:nebilesmaelsuleyman@gmail.com"
                  aria-label="Email"
                  className="p-3 bg-[#141E26] border border-white/10 text-gray-300 hover:text-[#2ecc71] hover:border-[#2ecc71]/50 gta-chamfer-sm transition-all"
                >
                  <Mail size={18} />
                </a>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Column — Interactive Character Dossier / Code Telemetry */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="hud-panel gta-chamfer p-3 sm:p-4 relative">
              {/* Top Mode Switcher Bar */}
              <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-[#2ecc71]" />
                  <span className="font-mono text-xs text-gray-300 uppercase tracking-widest">
                    {rightMode === 'dossier' ? 'OPERATIVE_PROFILE.IMG' : 'SYSTEM_CORE.TS'}
                  </span>
                </div>
                <div className="flex items-center gap-1 bg-[#0B1115] p-1 border border-white/10">
                  <button
                    onClick={() => setRightMode('dossier')}
                    className={`px-2.5 py-1 font-mono text-[11px] uppercase flex items-center gap-1 transition-colors ${
                      rightMode === 'dossier'
                        ? 'bg-[#2ecc71] text-[#0B1115] font-bold'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <UserCheck size={12} />
                    Dossier
                  </button>
                  <button
                    onClick={() => setRightMode('terminal')}
                    className={`px-2.5 py-1 font-mono text-[11px] uppercase flex items-center gap-1 transition-colors ${
                      rightMode === 'terminal'
                        ? 'bg-[#2ecc71] text-[#0B1115] font-bold'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <Code2 size={12} />
                    Code
                  </button>
                </div>
              </div>

              {rightMode === 'dossier' ? (
                <div className="relative aspect-[4/5] max-h-[500px] w-full overflow-hidden bg-[#0D1419] border border-white/10">
                  <img
                    src={profilePhoto || developerPhoto}
                    alt="Nebil Esmael - Full-Stack Developer"
                    className="w-full h-full object-cover object-top contrast-105"
                    width={900}
                    height={1125}
                    decoding="async"
                    fetchPriority="high"
                  />
                  {/* Emerald GTA Vignette & Scanlines */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1115] via-transparent to-[#2ecc71]/10 pointer-events-none" />
                  <div className="absolute inset-0 gta-scanlines opacity-25 pointer-events-none" />

                  {/* Corner Targeting Brackets */}
                  <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-[#2ecc71]" />
                  <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-[#2ecc71]" />
                  <div className="absolute bottom-14 left-3 w-5 h-5 border-b-2 border-l-2 border-[#2ecc71]" />
                  <div className="absolute bottom-14 right-3 w-5 h-5 border-b-2 border-r-2 border-[#2ecc71]" />

                  {/* Bottom HUD Overlay */}
                  <div className="absolute bottom-0 inset-x-0 p-4 bg-[#0B1115]/90 backdrop-blur-md border-t border-[#2ecc71]/30 flex items-center justify-between">
                    <div>
                      <div className="font-mono text-[10px] text-[#2ecc71] uppercase tracking-widest">
                        ID // NEBIL-ET-01
                      </div>
                      <div className="font-display font-bold text-base text-white uppercase">
                        ADAMA, ETHIOPIA
                      </div>
                    </div>
                    <div className="text-right font-mono text-xs">
                      <div className="text-gray-400">UPTIME</div>
                      <div className="text-[#2ecc71] font-bold">99.9%</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="aspect-[4/5] max-h-[500px] w-full bg-[#0D1419] border border-white/10 p-5 font-mono text-xs sm:text-sm leading-relaxed overflow-auto flex flex-col justify-between">
                  <div className="space-y-2 text-gray-300">
                    <div className="text-[#2ecc71]/80">// SECUROSERV STACK TELEMETRY</div>
                    <div>
                      <span className="text-[#3b82f6]">const</span>{' '}
                      <span className="text-white">operative</span> = {'{'}
                    </div>
                    <div className="pl-4">
                      name: <span className="text-[#2ecc71]">"Nebil Esmael"</span>,
                    </div>
                    <div className="pl-4">
                      role: <span className="text-[#2ecc71]">"Full-Stack Architect"</span>,
                    </div>
                    <div className="pl-4">
                      base: <span className="text-[#2ecc71]">"Adama, Ethiopia"</span>,
                    </div>
                    <div className="pl-4">
                      arsenal: [<span className="text-[#2ecc71]">"React"</span>,{' '}
                      <span className="text-[#2ecc71]">"Next.js"</span>,{' '}
                      <span className="text-[#2ecc71]">"Node.js"</span>,{' '}
                      <span className="text-[#2ecc71]">"TypeScript"</span>],
                    </div>
                    <div className="pl-4">
                      storage: <span className="text-[#2ecc71]">"Cloudinary + MongoDB"</span>,
                    </div>
                    <div className="pl-4">
                      status: <span className="text-[#2ecc71]">"READY_FOR_HIRE"</span>,
                    </div>
                    <div>{'}'};</div>
                    <div className="pt-3">
                      <span className="text-[#3b82f6]">export async function</span>{' '}
                      <span className="text-white">launchMission</span>() {'{'}
                    </div>
                    <div className="pl-4 text-gray-400">
                      return <span className="text-[#2ecc71]">"High-scale, clean, fast."</span>;
                    </div>
                    <div>{'}'}</div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-gray-400">
                    <span>BUILD: PASSING</span>
                    <span className="text-[#2ecc71]">LATENCY: 14ms</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Down Prompt */}
      <motion.button
        onClick={() => scrollTo('about')}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1 }}
        className="hidden sm:flex absolute bottom-6 left-1/2 -translate-x-1/2 flex-col items-center gap-1.5 text-gray-500 hover:text-[#2ecc71] transition-colors"
      >
        <span className="font-mono text-[10px] tracking-[0.25em] uppercase">Scroll Mission</span>
        <motion.div animate={{ y: [0, 5, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
          <ArrowDown size={15} />
        </motion.div>
      </motion.button>
    </section>
  );
};
