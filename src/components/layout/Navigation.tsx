import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Star, Crosshair, Radio, ShieldCheck, Terminal, Send, Palette } from 'lucide-react';
import { toast } from 'sonner';

type HudTheme = 'emerald' | 'gold' | 'cyan';

const HUD_THEMES: { id: HudTheme; label: string; color: string }[] = [
  { id: 'emerald', label: 'Emerald Ops', color: '#2ecc71' },
  { id: 'gold', label: 'Gold Heist', color: '#f59e0b' },
  { id: 'cyan', label: 'Vice Cyan', color: '#06b6d4' },
];

const navItems = [
  { id: 'hero', code: '01', label: 'Story', mission: 'CHARACTER SELECT' },
  { id: 'about', code: '02', label: 'Dossier', mission: 'STATS & BRIEF' },
  { id: 'tech-stack', code: '03', label: 'Arsenal', mission: 'WEAPON WHEEL' },
  { id: 'projects', code: '04', label: 'Heists', mission: 'MISSION ARCHIVE' },
  { id: 'contact', code: '05', label: 'Dispatch', mission: 'SECURE LINE' },
];

export const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [clock, setClock] = useState('');
  const [hudTheme, setHudTheme] = useState<HudTheme>('emerald');

  useEffect(() => {
    const root = document.documentElement;
    if (hudTheme === 'emerald') {
      root.removeAttribute('data-hud-theme');
    } else {
      root.setAttribute('data-hud-theme', hudTheme);
    }
  }, [hudTheme]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString('en-US', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
      const scrollPosition = window.scrollY + window.innerHeight * 0.38;

      navItems.forEach((item, index) => {
        const section = document.getElementById(item.id);
        if (section) {
          const { offsetTop, offsetHeight } = section;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveIndex(index);
          }
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let keyBuffer = '';
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'm' || e.key === 'M') {
        setIsMenuOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsMenuOpen(false);
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        keyBuffer = (keyBuffer + e.key.toLowerCase()).slice(-10);
        if (keyBuffer.endsWith('hesoyam') || keyBuffer.endsWith('respect')) {
          toast.success('CHEAT ACTIVATED // MISSION PASSED: RESPECT +', {
            description: 'Full armor, health, and maximum developer respect unlocked.',
          });
          keyBuffer = '';
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  const wantedStars = activeIndex + 1;

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#0B1115]/90 backdrop-blur-xl border-b border-[#2ecc71]/20 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)]'
            : 'bg-gradient-to-b from-[#0B1115]/90 to-transparent'
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
            {/* Left HUD Identity */}
            <button
              onClick={() => scrollToSection('hero')}
              className="flex items-center gap-3 group text-left"
            >
              <div className="w-9 h-9 bg-[#2ecc71]/15 border border-[#2ecc71]/50 gta-chamfer-sm flex items-center justify-center group-hover:bg-[#2ecc71] group-hover:text-[#0B1115] text-[#2ecc71] transition-colors">
                <Terminal size={17} />
              </div>
              <div className="hidden sm:block">
                <div className="font-display font-bold text-sm tracking-wider text-white uppercase flex items-center gap-2">
                  NEBIL<span className="text-[#2ecc71]">.ESMAEL</span>
                </div>
                <div className="font-mono text-[10px] text-gray-400 tracking-widest flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2ecc71] animate-pulse" />
                  ADAMA_ET // {clock || 'ONLINE'}
                </div>
              </div>
            </button>

            {/* Center Mission Bar */}
            <div className="hidden lg:flex items-center gap-1 bg-[#111920]/80 border border-white/10 px-2 py-1.5 gta-chamfer-sm">
              {navItems.map((item, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className={`relative px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-all duration-200 ${
                      isActive
                        ? 'text-[#0B1115] font-bold'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="gtaActiveNav"
                        className="absolute inset-0 bg-[#2ecc71] gta-chamfer-sm -z-0"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <span className={isActive ? 'opacity-70' : 'text-[#2ecc71]/70'}>
                        {item.code}
                      </span>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Wanted Stars + Palette + Tactical Menu */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* HUD Color Palette Switcher */}
              <div
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-[#111920]/85 border border-white/10 gta-chamfer-sm"
                title="Switch HUD Color Palette"
              >
                <Palette size={12} className="text-gray-400 mr-0.5" />
                {HUD_THEMES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setHudTheme(t.id)}
                    aria-label={`Switch to ${t.label} palette`}
                    title={t.label}
                    className={`w-3 h-3 rounded-full transition-transform ${
                      hudTheme === t.id ? 'scale-125 ring-2 ring-white/70' : 'opacity-60 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: t.color }}
                  />
                ))}
              </div>

              {/* Wanted Level Indicator */}
              <div
                className="hidden sm:flex items-center gap-1 px-3 py-1.5 bg-[#111920]/85 border border-white/10 gta-chamfer-sm"
                title={`Mission Progress: ${wantedStars}/5`}
              >
                {navItems.map((item, idx) => {
                  const lit = idx < wantedStars;
                  return (
                    <button
                      key={item.id}
                      onClick={() => scrollToSection(item.id)}
                      aria-label={`Jump to ${item.label}`}
                      className="p-0.5 transition-transform hover:scale-125"
                    >
                      <Star
                        size={13}
                        className={
                          lit
                            ? 'fill-[#2ecc71] text-[#2ecc71] drop-shadow-[0_0_6px_rgba(46,204,113,0.8)]'
                            : 'text-gray-600'
                        }
                      />
                    </button>
                  );
                })}
              </div>

              {/* Quick Dispatch CTA */}
              <button
                onClick={() => scrollToSection('contact')}
                className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 bg-[#2ecc71]/15 border border-[#2ecc71]/40 text-[#2ecc71] hover:bg-[#2ecc71] hover:text-[#0B1115] font-display font-bold text-xs uppercase tracking-wider gta-chamfer-sm transition-all"
              >
                <Send size={13} />
                Hire Me
              </button>

              {/* Pause Menu / Mobile Toggle */}
              <button
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3 py-2 bg-[#141E26] border border-white/15 hover:border-[#2ecc71]/60 text-white font-mono text-xs uppercase tracking-wider gta-chamfer-sm transition-colors"
                aria-label="Toggle Tactical Menu"
              >
                {isMenuOpen ? <X size={16} className="text-[#2ecc71]" /> : <Menu size={16} className="text-[#2ecc71]" />}
                <span className="hidden sm:inline text-gray-300">[M]</span>
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* GTA Pause Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-[#0B1115]/95 backdrop-blur-2xl flex items-center justify-center p-6"
          >
            <div className="absolute inset-0 gta-grid opacity-40 pointer-events-none" />
            <div className="absolute inset-0 gta-scanlines opacity-20 pointer-events-none" />

            <motion.div
              initial={{ scale: 0.96, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 16 }}
              className="relative z-10 w-full max-w-3xl hud-panel gta-chamfer p-6 sm:p-10"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-5 mb-6">
                <div>
                  <span className="hud-tag mb-2">
                    <Radio size={12} className="animate-pulse" />
                    TACTICAL PAUSE MENU
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-display font-bold text-white uppercase">
                    Select Mission Sector
                  </h2>
                </div>
                <button
                  onClick={() => setIsMenuOpen(false)}
                  className="p-2.5 border border-white/15 hover:border-[#2ecc71] text-gray-300 hover:text-[#2ecc71] gta-chamfer-sm transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {navItems.map((item, idx) => {
                  const isActive = activeIndex === idx;
                  return (
                    <button
                      key={item.id}
                      onClick={() => scrollToSection(item.id)}
                      className={`group flex items-center justify-between p-4 border text-left gta-chamfer-sm transition-all ${
                        isActive
                          ? 'bg-[#2ecc71]/15 border-[#2ecc71] text-white'
                          : 'bg-[#0D1419]/80 border-white/10 hover:border-[#2ecc71]/50 text-gray-300 hover:text-white'
                      }`}
                    >
                      <div>
                        <div className="font-mono text-[11px] text-[#2ecc71] tracking-widest uppercase">
                          SECTOR {item.code} // {item.mission}
                        </div>
                        <div className="font-display font-bold text-xl uppercase mt-0.5">
                          {item.label}
                        </div>
                      </div>
                      <Crosshair
                        size={18}
                        className={`transition-transform duration-300 group-hover:rotate-90 ${
                          isActive ? 'text-[#2ecc71]' : 'text-gray-600 group-hover:text-[#2ecc71]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-gray-400">
                <span className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-[#2ecc71]" />
                  STATUS: AVAILABLE FOR FULL-TIME & FREELANCE
                </span>
                <span>PRESS [ESC] TO RESUME</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
