import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Github, ChevronLeft, ChevronRight, Crosshair, FolderGit2 } from 'lucide-react';
import { optimizeDeliveryUrl } from '@/lib/imageOptimization';
import { getApiBaseUrl, normalizeAssetUrl } from '@/lib/api';

interface Project {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  liveUrl?: string;
  githubUrl?: string;
  imageUrl?: string;
}

export const ProjectsSection = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  const handleImageError = useCallback((projectId: string) => {
    setImageErrors((prev) => ({ ...prev, [projectId]: true }));
  }, []);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await fetch(
          `${getApiBaseUrl()}/api/projects?is_visible=true`
        );
        if (!res.ok) throw new Error('Failed to fetch projects');
        const data = await res.json();

        if (Array.isArray(data) && data.length > 0) {
          const mappedProjects: Project[] = data.map((p: any) => ({
            id: p.id,
            title: p.title,
            description: p.description,
            techStack: p.tech_stack || [],
            liveUrl: p.live_url || undefined,
            githubUrl: p.github_url || undefined,
            imageUrl: p.image_url ? optimizeDeliveryUrl(normalizeAssetUrl(p.image_url)!, 1200) : undefined,
          }));
          setProjects(mappedProjects);
        }
      } catch (err) {
        console.error('Failed to fetch projects:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const activeProject = projects[activeIndex];

  const handlePrev = () => {
    if (projects.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + projects.length) % projects.length);
  };

  const handleNext = () => {
    if (projects.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % projects.length);
  };

  return (
    <section
      id="projects"
      className="py-24 lg:py-32 relative overflow-hidden bg-[#0D1419] border-t border-white/5"
    >
      <div className="absolute inset-0 gta-grid opacity-35 pointer-events-none" />
      <div className="absolute top-1/4 right-1/4 w-[420px] h-[420px] bg-[#2ecc71]/5 rounded-full blur-[130px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="hud-tag gta-chamfer-sm mb-3">SECTOR 04 // HEIST BOARD</span>
            <h2 className="section-title text-white">
              FEATURED <span className="text-gradient">MISSIONS</span>
            </h2>
          </div>

          {projects.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrev}
                aria-label="Previous mission"
                className="p-3 bg-[#111920] border border-white/15 hover:border-[#2ecc71] text-gray-300 hover:text-[#2ecc71] gta-chamfer-sm transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="px-4 py-2.5 bg-[#111920] border border-white/10 font-mono text-xs text-gray-300">
                <span className="text-[#2ecc71] font-bold">
                  {String(activeIndex + 1).padStart(2, '0')}
                </span>{' '}
                / {String(projects.length).padStart(2, '0')}
              </div>
              <button
                onClick={handleNext}
                aria-label="Next mission"
                className="p-3 bg-[#111920] border border-white/15 hover:border-[#2ecc71] text-gray-300 hover:text-[#2ecc71] gta-chamfer-sm transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="hud-panel gta-chamfer p-12 flex flex-col items-center justify-center min-h-[380px]">
            <div className="w-10 h-10 border-2 border-[#2ecc71]/30 border-t-[#2ecc71] rounded-full animate-spin mb-4" />
            <p className="font-mono text-xs uppercase tracking-widest text-gray-400">
              DECRYPTING MISSION FILES...
            </p>
          </div>
        ) : projects.length === 0 ? (
          <div className="hud-panel gta-chamfer p-12 text-center min-h-[300px] flex flex-col items-center justify-center">
            <FolderGit2 size={36} className="text-[#2ecc71] mb-3" />
            <h3 className="font-display text-xl text-white uppercase">No Active Missions</h3>
            <p className="text-gray-400 text-sm mt-1">
              Add visible projects in the Admin Command Center to display them here.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Active Heist Briefing */}
            <AnimatePresence mode="wait">
              {activeProject && (
                <motion.div
                  key={activeProject.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="hud-panel gta-chamfer p-5 sm:p-8 lg:p-10"
                >
                  <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                    {/* Mission Visual */}
                    <div className="lg:col-span-6">
                      <div className="relative aspect-[16/10] bg-[#0B1115] border border-white/10 overflow-hidden group">
                        {activeProject.imageUrl && !imageErrors[activeProject.id] ? (
                          <img
                            src={activeProject.imageUrl}
                            alt={activeProject.title}
                            loading="lazy"
                            decoding="async"
                            onError={() => handleImageError(activeProject.id)}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-[#0B1115] text-gray-500">
                            <Crosshair size={32} className="text-[#2ecc71]/60 mb-2" />
                            <span className="font-mono text-xs uppercase tracking-widest">
                              PREVIEW UNAVAILABLE
                            </span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1115]/80 via-transparent to-transparent pointer-events-none" />
                        <div className="absolute inset-0 gta-scanlines opacity-20 pointer-events-none" />

                        {/* Corner HUD Reticles */}
                        <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-[#2ecc71]" />
                        <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-[#2ecc71]" />
                        <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-[#2ecc71]" />
                        <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-[#2ecc71]" />

                        <div className="absolute top-3 right-6 px-2.5 py-0.5 bg-[#0B1115]/85 border border-[#2ecc71]/40 font-mono text-[10px] text-[#2ecc71] uppercase">
                          STATUS // DEPLOYED
                        </div>
                      </div>
                    </div>

                    {/* Mission Details */}
                    <div className="lg:col-span-6 space-y-6">
                      <div className="flex items-center gap-3">
                        <span className="font-poster text-5xl text-[#2ecc71]/30 leading-none">
                          {String(activeIndex + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <div className="font-mono text-[11px] text-[#2ecc71] uppercase tracking-[0.2em]">
                            MISSION BRIEFING
                          </div>
                          <h3 className="font-display font-bold text-2xl sm:text-4xl text-white uppercase">
                            {activeProject.title}
                          </h3>
                        </div>
                      </div>

                      <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                        {activeProject.description}
                      </p>

                      <div>
                        <div className="font-mono text-[11px] text-gray-400 uppercase tracking-widest mb-2.5">
                          TECH LOADOUT
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {activeProject.techStack.map((tech) => (
                            <span key={tech} className="tech-badge gta-chamfer-sm">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 pt-2">
                        {activeProject.liveUrl && (
                          <a
                            href={activeProject.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-gta"
                          >
                            <ExternalLink size={16} />
                            Launch Live
                          </a>
                        )}
                        {activeProject.githubUrl && (
                          <a
                            href={activeProject.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-luxury gta-chamfer-sm"
                          >
                            <Github size={16} />
                            Source Code
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quick Mission Selector Strip */}
            {projects.length > 1 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {projects.map((proj, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={proj.id}
                      onClick={() => setActiveIndex(idx)}
                      className={`p-3.5 text-left border transition-all gta-chamfer-sm ${
                        isActive
                          ? 'bg-[#2ecc71]/15 border-[#2ecc71] text-white'
                          : 'bg-[#111920]/70 border-white/10 text-gray-400 hover:text-white hover:border-[#2ecc71]/40'
                      }`}
                    >
                      <div className="font-mono text-[10px] text-[#2ecc71] uppercase tracking-widest">
                        MISSION {String(idx + 1).padStart(2, '0')}
                      </div>
                      <div className="font-display font-bold text-sm uppercase truncate mt-1">
                        {proj.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
