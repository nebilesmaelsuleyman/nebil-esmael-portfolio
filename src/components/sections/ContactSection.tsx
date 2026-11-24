import { useState, useRef, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import { Send, Download, Mail, MapPin, CheckCircle, Radio } from 'lucide-react';
import { z } from 'zod';
import { toast } from 'sonner';

const contactSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name is too long'),
  email: z.string().trim().email('Invalid email address').max(255, 'Email is too long'),
  message: z.string().trim().min(1, 'Message is required').max(2000, 'Message is too long'),
});

type ContactFormData = z.infer<typeof contactSchema>;

export const ContactSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const [cvUrl, setCvUrl] = useState<string | null>(null);
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const fetchCV = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/cv`);
        if (res.ok) {
          const data = await res.json();
          if (data?.file_url) setCvUrl(data.file_url);
        }
      } catch {
        // Non-critical
      }
    };
    fetchCV();
  }, []);

  const handleDownloadCV = () => {
    if (!cvUrl) {
      toast.info('CV is not available yet. Check back soon!');
      return;
    }
    window.open(cvUrl, '_blank', 'noopener,noreferrer');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof ContactFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = contactSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof ContactFormData, string>> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as keyof ContactFormData] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: result.data.name,
          email: result.data.email,
          message: result.data.message,
        }),
      });

      if (!res.ok) throw new Error('Failed to send message');

      setIsSuccess(true);
      setFormData({ name: '', email: '', message: '' });
      toast.success('Transmission sent successfully!');
      setTimeout(() => setIsSuccess(false), 3500);
    } catch (error) {
      console.error('Error submitting contact form:', error);
      toast.error('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-24 lg:py-32 relative overflow-hidden bg-[#0B1115] border-t border-white/5"
    >
      <div className="absolute inset-0 gta-grid opacity-35 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#2ecc71]/5 rounded-full blur-[130px] pointer-events-none" />

      <div ref={ref} className="container mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Direct Comms & CV Dossier */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.65 }}
            className="lg:col-span-5 space-y-7"
          >
            <div>
              <span className="hud-tag gta-chamfer-sm mb-3">
                <Radio size={12} className="animate-pulse" />
                SECTOR 05 // ENCRYPTED DISPATCH
              </span>
              <h2 className="section-title text-white">
                LET&apos;S BUILD <span className="text-gradient">GREATNESS</span>
              </h2>
            </div>

            <p className="text-gray-300 text-base sm:text-lg leading-relaxed">
              Have a high-stakes project, product idea, or engineering role in mind? Open a direct
              line below and let&apos;s ship something unforgettable.
            </p>

            <div className="space-y-3">
              <div className="hud-panel gta-chamfer-sm p-4 flex items-center gap-4">
                <div className="w-11 h-11 bg-[#2ecc71]/15 border border-[#2ecc71]/40 flex items-center justify-center shrink-0 gta-chamfer-sm">
                  <Mail className="w-5 h-5 text-[#2ecc71]" />
                </div>
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-gray-400 uppercase tracking-widest">
                    DIRECT EMAIL
                  </p>
                  <a
                    href="mailto:nebilesmaelsuleyman@gmail.com"
                    className="text-white hover:text-[#2ecc71] transition-colors text-sm sm:text-base font-medium truncate block"
                  >
                    nebilesmaelsuleyman@gmail.com
                  </a>
                </div>
              </div>

              <div className="hud-panel gta-chamfer-sm p-4 flex items-center gap-4">
                <div className="w-11 h-11 bg-[#2ecc71]/15 border border-[#2ecc71]/40 flex items-center justify-center shrink-0 gta-chamfer-sm">
                  <MapPin className="w-5 h-5 text-[#2ecc71]" />
                </div>
                <div>
                  <p className="font-mono text-[11px] text-gray-400 uppercase tracking-widest">
                    BASE OF OPERATIONS
                  </p>
                  <p className="text-white text-sm sm:text-base font-medium">Adama, Ethiopia</p>
                </div>
              </div>
            </div>

            <div>
              <button
                onClick={handleDownloadCV}
                className="btn-luxury gta-chamfer-sm"
                title={cvUrl ? 'Download Nebil Esmael CV' : 'CV coming soon'}
              >
                <Download size={17} />
                {cvUrl ? 'Download Dossier (CV)' : 'CV Coming Soon'}
              </button>
            </div>
          </motion.div>

          {/* Right: Dispatch Form */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.65, delay: 0.15 }}
            className="lg:col-span-7"
          >
            <div className="hud-panel gta-chamfer p-6 sm:p-8 lg:p-10">
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <span className="font-mono text-xs text-[#2ecc71] uppercase tracking-[0.2em]">
                  SECUROSERV // MESSAGE TERMINAL
                </span>
                <span className="font-mono text-[11px] text-gray-400">256-BIT CHANNEL</span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="name"
                      className="block font-mono text-xs uppercase tracking-wider text-gray-300 mb-2"
                    >
                      Operative Name
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className={`input-luxury ${errors.name ? 'border-destructive' : ''}`}
                    />
                    {errors.name && (
                      <p className="mt-1.5 font-mono text-xs text-destructive">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block font-mono text-xs uppercase tracking-wider text-gray-300 mb-2"
                    >
                      Return Frequency (Email)
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className={`input-luxury ${errors.email ? 'border-destructive' : ''}`}
                    />
                    {errors.email && (
                      <p className="mt-1.5 font-mono text-xs text-destructive">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block font-mono text-xs uppercase tracking-wider text-gray-300 mb-2"
                  >
                    Mission Brief
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell me about your project, timeline, or opportunity..."
                    className={`input-luxury resize-none ${errors.message ? 'border-destructive' : ''}`}
                  />
                  {errors.message && (
                    <p className="mt-1.5 font-mono text-xs text-destructive">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-gta w-full justify-center disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-[#0B1115]/30 border-t-[#0B1115] rounded-full animate-spin" />
                      Transmitting...
                    </>
                  ) : isSuccess ? (
                    <>
                      <CheckCircle size={18} />
                      Transmission Confirmed (10-4)
                    </>
                  ) : (
                    <>
                      <Send size={17} />
                      Send Transmission
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
