import { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Crosshair, ShieldCheck, Layers } from 'lucide-react';

interface ArsenalItem {
  name: string;
  category: string;
  mastery: number;
  role: string;
  icon: string;
}

const techArsenal: ArsenalItem[] = [
  {
    name: 'React',
    category: 'FRONTEND CORE',
    mastery: 96,
    role: 'Component architecture, custom hooks, concurrent UI & state orchestration.',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg',
  },
  {
    name: 'Next.js',
    category: 'FULL-STACK SSR',
    mastery: 93,
    role: 'App Router, server actions, edge rendering & SEO-first web apps.',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg',
  },
  {
    name: 'TypeScript',
    category: 'TYPE SAFETY',
    mastery: 94,
    role: 'End-to-end strict typing, schema validation & maintainable codebases.',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg',
  },
  {
    name: 'Tailwind CSS',
    category: 'UI SYSTEM',
    mastery: 97,
    role: 'Rapid bespoke design systems, responsive grids & micro-interactions.',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg',
  },
  {
    name: 'Node.js',
    category: 'RUNTIME ENGINE',
    mastery: 94,
    role: 'High-throughput async APIs, microservices & real-time WebSockets.',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg',
  },
  {
    name: 'Express.js',
    category: 'API FRAMEWORK',
    mastery: 93,
    role: 'RESTful gateways, auth middleware, file pipelines & cloud integrations.',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg',
  },
  {
    name: 'MongoDB',
    category: 'NOSQL DATA',
    mastery: 93,
    role: 'Flexible document schemas, aggregation pipelines & Atlas clusters.',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg',
  },
  {
    name: 'PostgreSQL',
    category: 'RELATIONAL DB',
    mastery: 90,
    role: 'ACID transactions, relational modeling, indexing & query tuning.',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg',
  },
  {
    name: 'Prisma',
    category: 'ORM LAYER',
    mastery: 91,
    role: 'Type-safe database migrations, relations & high-velocity queries.',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/prisma/prisma-original.svg',
  },
  {
    name: 'Mongoose',
    category: 'ODM ENGINE',
    mastery: 92,
    role: 'Structured MongoDB modeling, virtuals & lifecycle hooks.',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg',
  },
  {
    name: 'Docker',
    category: 'CONTAINERS',
    mastery: 86,
    role: 'Reproducible dev/prod environments & multi-service orchestration.',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg',
  },
  {
    name: 'Git',
    category: 'VERSION CTRL',
    mastery: 95,
    role: 'Clean branching strategies, rebasing & release discipline.',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg',
  },
  {
    name: 'GitHub',
    category: 'COLLABORATION',
    mastery: 95,
    role: 'CI/CD Actions workflows, PR reviews & automated deployments.',
    icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg',
  },
];

export const TechStackSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setSelectedIndex((prev) => (prev + 1) % techArsenal.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [isPaused]);

  const activeTech = techArsenal[selectedIndex];

  return (
    <section
      id="tech-stack"
      className="py-24 lg:py-32 relative overflow-hidden bg-[#0B1115] border-t border-white/5"
    >
      <div className="absolute inset-0 gta-grid opacity-40 pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#2ecc71]/5 rounded-full blur-[130px] pointer-events-none" />

      <div ref={ref} className="container mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div>
            <span className="hud-tag gta-chamfer-sm mb-3">SECTOR 03 // WEAPON WHEEL</span>
            <h2 className="section-title text-white">
              TACTICAL <span className="text-gradient">ARSENAL</span>
            </h2>
          </div>
          <p className="font-mono text-xs text-gray-400 uppercase tracking-widest max-w-sm">
            SELECT OR HOVER ANY SLOT TO INSPECT TECH SPECS &amp; COMBAT READINESS
          </p>
        </motion.div>

        <div
          className="grid lg:grid-cols-12 gap-8 items-start"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Left: Interactive Weapon Slots Grid */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {techArsenal.map((tech, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={tech.name}
                  onClick={() => setSelectedIndex(idx)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`group relative p-4 text-left border transition-all duration-200 gta-chamfer-sm ${
                    isSelected
                      ? 'bg-[#2ecc71]/15 border-[#2ecc71] shadow-[0_0_20px_-6px_rgba(46,204,113,0.45)]'
                      : 'bg-[#111920]/80 border-white/10 hover:border-[#2ecc71]/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-[10px] text-gray-500">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {isSelected && (
                      <Crosshair size={12} className="text-[#2ecc71] animate-pulse" />
                    )}
                  </div>
                  <div className="w-9 h-9 mb-2.5 flex items-center justify-center bg-[#0B1115] border border-white/10 p-1.5">
                    <img
                      src={tech.icon}
                      alt={tech.name}
                      className="w-full h-full object-contain dark:invert-[0.12]"
                      loading="lazy"
                    />
                  </div>
                  <div
                    className={`font-display font-bold text-sm uppercase truncate ${
                      isSelected ? 'text-[#2ecc71]' : 'text-white group-hover:text-[#2ecc71]'
                    }`}
                  >
                    {tech.name}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Live HUD Inspector */}
          <div className="lg:col-span-5">
            <motion.div
              key={activeTech.name}
              initial={{ opacity: 0.7, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="hud-panel gta-chamfer p-6 sm:p-8 sticky top-28"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <span className="font-mono text-xs text-[#2ecc71] uppercase tracking-[0.2em] flex items-center gap-2">
                  <Layers size={14} />
                  {activeTech.category}
                </span>
                <span className="font-mono text-xs text-gray-400">
                  SLOT #{String(selectedIndex + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="flex items-center gap-5 mb-6">
                <div className="w-16 h-16 bg-[#0B1115] border border-[#2ecc71]/40 p-3 flex items-center justify-center gta-chamfer-sm shrink-0">
                  <img
                    src={activeTech.icon}
                    alt={activeTech.name}
                    className="w-full h-full object-contain dark:invert-[0.1]"
                  />
                </div>
                <div>
                  <h3 className="font-poster text-4xl text-white uppercase tracking-wide leading-none">
                    {activeTech.name}
                  </h3>
                  <div className="font-mono text-xs text-[#2ecc71] mt-1.5 flex items-center gap-1.5">
                    <ShieldCheck size={13} />
                    PRODUCTION VERIFIED
                  </div>
                </div>
              </div>

              <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-6">
                {activeTech.role}
              </p>

              <div className="space-y-2">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-gray-400 uppercase">MASTERY RATING</span>
                  <span className="text-[#2ecc71] font-bold">{activeTech.mastery} / 100</span>
                </div>
                <div className="h-2.5 bg-[#0B1115] border border-white/10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${activeTech.mastery}%` }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full bg-gradient-to-r from-[#27ae60] to-[#2ecc71] shadow-[0_0_12px_rgba(46,204,113,0.6)]"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
