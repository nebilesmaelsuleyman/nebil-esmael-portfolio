import { Github, Linkedin, Mail, ShieldCheck } from 'lucide-react';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="py-10 bg-[#080D10] border-t border-white/10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Emblem */}
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-lg tracking-wider text-white uppercase">
              <span className="text-[#2ecc71]">{'<'}</span>
              NEBIL.ESMAEL
              <span className="text-[#2ecc71]">{'/>'}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] text-[#2ecc71] px-2.5 py-0.5 bg-[#2ecc71]/10 border border-[#2ecc71]/25">
              <ShieldCheck size={12} />
              SYSTEM OPERATIONAL
            </span>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/nebilesmaelsuleyman"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="p-2 bg-[#111920] border border-white/10 text-gray-400 hover:text-[#2ecc71] hover:border-[#2ecc71]/50 gta-chamfer-sm transition-all"
            >
              <Github size={18} />
            </a>
            <a
              href="https://www.linkedin.com/in/nebil-esmael-85846b2b8/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="p-2 bg-[#111920] border border-white/10 text-gray-400 hover:text-[#2ecc71] hover:border-[#2ecc71]/50 gta-chamfer-sm transition-all"
            >
              <Linkedin size={18} />
            </a>
            <a
              href="mailto:nebilesmaelsuleyman@gmail.com"
              aria-label="Email"
              className="p-2 bg-[#111920] border border-white/10 text-gray-400 hover:text-[#2ecc71] hover:border-[#2ecc71]/50 gta-chamfer-sm transition-all"
            >
              <Mail size={18} />
            </a>
          </div>

          {/* Copyright */}
          <p className="font-mono text-xs text-gray-500 uppercase tracking-wider">
            © {currentYear} NEBIL ESMAEL // ALL RIGHTS RESERVED
          </p>
        </div>
      </div>
    </footer>
  );
};
