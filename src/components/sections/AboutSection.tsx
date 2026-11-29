import { useRef, useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { Shield, Cpu, Database, Wrench, Award } from 'lucide-react';
import developerPhoto from '@/assets/insuit2.webp';
import { optimizeDeliveryUrl } from '@/lib/imageOptimization';

type SkillCategory = 'frontend' | 'backend' | 'database' | 'tools';

const skillCategories: Record<
  SkillCategory,
  { label: string; icon: React.ReactNode; items: { name: string; level: number }[] }
> = {
  frontend: {
    label: 'Frontend',
    icon: <Cpu size={14} />,
    items: [
      { name: 'React', level: 96 },
      { name: 'Next.js', level: 93 },
      { name: 'TypeScript', level: 94 },
      { name: 'Tailwind CSS', level: 97 },
    ],
  },
  backend: {
    label: 'Backend',
    icon: <Shield size={14} />,
    items: [
      { name: 'Node.js', level: 94 },
      { name: 'Express.js', level: 93 },
      { name: 'NestJS', level: 88 },
      { name: 'ElysiaJS', level: 85 },
    ],
  },
  database: {
    label: 'Database',
    icon: <Database size={14} />,
    items: [
      { name: 'PostgreSQL', level: 90 },
      { name: 'MongoDB', level: 93 },
      { name: 'Prisma', level: 91 },
      { name: 'Redis', level: 84 },
    ],
  },
  tools: {
    label: 'DevOps & Tools',
    icon: <Wrench size={14} />,
    items: [
      { name: 'Git & GitHub', level: 95 },
      { name: 'Docker', level: 86 },
      { name: 'CI/CD', level: 85 },
      { name: 'Vercel / Cloud', level: 92 },
    ],
  },
};

export const AboutSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const [activeTab, setActiveTab] = useState<SkillCategory>('frontend');
  const [bio, setBio] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/profiles`);
        if (res.ok) {
          const data = await res.json();
          if (data?.bio) setBio(data.bio);
          if (data?.photo_url) setPhotoUrl(optimizeDeliveryUrl(data.photo_url, 900));
        }
      } catch {
        // Non-critical fallback
      }
    };
    fetchProfile();
  }, []);

  const currentSkills = skillCategories[activeTab];

  return (
    <section
      id="about"
      className="py-24 lg:py-32 relative overflow-hidden bg-[#0D1419] border-t border-white/5"
    >
      <div className="absolute inset-0 gta-grid opacity-30 pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-96 h-96 bg-[#2ecc71]/5 rounded-full blur-[120px] pointer-events-none" />

      <div ref={ref} className="container mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-14"
        >
          <span className="hud-tag gta-chamfer-sm mb-3">SECTOR 02 // CHARACTER DOSSIER</span>
          <h2 className="section-title text-white">
            CRAFTING DIGITAL <span className="text-gradient">EXCELLENCE</span>
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Tactical Character Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5"
          >
            <div className="hud-panel gta-chamfer p-3">
              <div className="relative aspect-[4/5] overflow-hidden bg-[#0B1115] border border-white/10">
                <img
                  src={photoUrl || developerPhoto}
                  alt="Nebil Esmael - Full-Stack Developer"
                  className="w-full h-full object-cover object-top"
                  width={900}
                  height={1125}
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1115] via-transparent to-transparent" />
                <div className="absolute inset-0 gta-scanlines opacity-20 pointer-events-none" />

                {/* Top Corner Tag */}
                <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#0B1115]/85 border border-[#2ecc71]/40 font-mono text-[10px] text-[#2ecc71] uppercase tracking-widest">
                  RANK: SENIOR BUILDER
                </div>

                {/* Bottom Dossier Strip */}
                <div className="absolute bottom-3 inset-x-3 p-3.5 bg-[#0B1115]/90 border border-white/10 gta-chamfer-sm grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="font-poster text-2xl text-[#2ecc71] leading-none">3+</div>
                    <div className="font-mono text-[10px] text-gray-400 uppercase mt-1">Years Exp</div>
                  </div>
                  <div className="border-x border-white/10">
                    <div className="font-poster text-2xl text-white leading-none">20+</div>
                    <div className="font-mono text-[10px] text-gray-400 uppercase mt-1">Missions</div>
                  </div>
                  <div>
                    <div className="font-poster text-2xl text-[#2ecc71] leading-none">100%</div>
                    <div className="font-mono text-[10px] text-gray-400 uppercase mt-1">Delivery</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Mission Bio + Interactive Skill Loadout */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="lg:col-span-7 space-y-8"
          >
            <div className="hud-panel gta-chamfer-sm p-6 sm:p-8 space-y-4 text-gray-300 text-base sm:text-lg leading-relaxed">
              <div className="flex items-center gap-2 font-mono text-xs text-[#2ecc71] uppercase tracking-widest mb-2">
                <Award size={14} />
                OPERATIVE BRIEFING
              </div>
              {bio ? (
                <p className="whitespace-pre-line">{bio}</p>
              ) : (
                <>
                  <p>
                    With over <span className="text-white font-semibold">3 years of experience</span> in
                    full-stack development, I specialize in engineering high-performance web applications
                    that scale cleanly under real-world pressure.
                  </p>
                  <p>
                    I architect systems with clean, maintainable code at their core — focusing on
                    speed optimization, security best practices, and resilient backend infrastructure.
                  </p>
                  <p>
                    From agile startups to complex SaaS and real-time platforms, I turn ambitious ideas
                    into reliable, production-grade software.
                  </p>
                </>
              )}
            </div>

            {/* Interactive Skill Loadout Tabs */}
            <div className="hud-panel gta-chamfer-sm p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#2ecc71]">
                  SKILL LOADOUT // SELECT CATEGORY
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.keys(skillCategories) as SkillCategory[]).map((cat) => {
                    const active = activeTab === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setActiveTab(cat)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs uppercase transition-all gta-chamfer-sm ${
                          active
                            ? 'bg-[#2ecc71] text-[#0B1115] font-bold'
                            : 'bg-[#0B1115] border border-white/10 text-gray-400 hover:text-white hover:border-[#2ecc71]/40'
                        }`}
                      >
                        {skillCategories[cat].icon}
                        {skillCategories[cat].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {currentSkills.items.map((skill, idx) => (
                  <motion.div
                    key={`${activeTab}-${skill.name}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.05 }}
                    className="p-3.5 bg-[#0B1115]/90 border border-white/10 hover:border-[#2ecc71]/40 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-display font-semibold text-sm text-white uppercase">
                        {skill.name}
                      </span>
                      <span className="font-mono text-xs text-[#2ecc71] font-bold">
                        {skill.level}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/5 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${skill.level}%` }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full bg-gradient-to-r from-[#27ae60] to-[#2ecc71]"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
