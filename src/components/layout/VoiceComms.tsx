import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Play, Square, Radio, ChevronDown, ChevronUp, Mic, SkipForward } from 'lucide-react';

interface VoiceLine {
  key: string;
  label: string;
  script: string;
  audio_url?: string;
}

interface VoiceConfig {
  enabled: boolean;
  voice_id: string;
  speaking_rate: string;
  lines: VoiceLine[];
}

const FALLBACK_CONFIG: VoiceConfig = {
  enabled: true,
  voice_id: 'en-US-AvaMultilingualNeural',
  speaking_rate: '-3%',
  lines: [
    {
      key: 'welcome',
      label: 'Welcome Briefing',
      script:
        "Hey there, welcome! I'm Nebil — a full-stack developer who loves turning ideas into real, working products.",
    },
    {
      key: 'about',
      label: 'Character Dossier',
      script:
        "I've been building web apps for over three years now. My go-to stack? React, Next.js, Node, and TypeScript.",
    },
    {
      key: 'projects',
      label: 'Heist Board',
      script:
        "Here's where the fun stuff lives — these are real projects I've built and shipped.",
    },
    {
      key: 'contact',
      label: 'Secure Dispatch',
      script:
        "Got an idea or a project in mind? I'd love to hear about it. Drop me a message below.",
    },
  ],
};

export const VoiceComms = () => {
  const [config, setConfig] = useState<VoiceConfig>(FALLBACK_CONFIG);
  const [selectedKey, setSelectedKey] = useState<string>('welcome');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true); // Changed to true by default - show all lines
  const [autoPlayNext, setAutoPlayNext] = useState(true); // New: auto-play next line
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchVoice = async () => {
      try {
        const res = await fetch(`${apiBase}/api/voice`);
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.lines) && data.lines.length > 0) {
            setConfig(data);
            setSelectedKey(data.lines[0].key);
          }
        }
      } catch {
        // Fallback config already set
      }
    };
    fetchVoice();
  }, [apiBase]);

  const stopPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsLoadingAudio(false);
  }, []);

  const speakWithBrowserFallback = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => /natural|neural|google us english|andrew|brian|aria/i.test(v.name)) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferred) utterance.voice = preferred;
    utterance.rate = 0.96;
    utterance.pitch = 0.98;
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  }, []);

  const playLine = useCallback(
    (line: VoiceLine) => {
      stopPlayback();
      if (isMuted) return;

      const audioSrc =
        line.audio_url || `${apiBase}/api/voice/stream?key=${encodeURIComponent(line.key)}`;

      setIsLoadingAudio(true);
      const audio = new Audio(audioSrc);
      audioRef.current = audio;

      audio.oncanplay = () => {
        setIsLoadingAudio(false);
      };
      audio.onended = () => {
        setIsPlaying(false);
        setIsLoadingAudio(false);
        // Auto-play next line if enabled and there's a next line
        if (autoPlayNext) {
          const currentIndex = config.lines.findIndex((l) => l.key === line.key);
          const nextIndex = currentIndex + 1;
          if (nextIndex < config.lines.length) {
            const nextLine = config.lines[nextIndex];
            setSelectedKey(nextLine.key);
            playLine(nextLine);
            return;
          }
        }
      };
      audio.onerror = () => {
        setIsLoadingAudio(false);
        setIsPlaying(false);
        speakWithBrowserFallback(line.script);
      };

      setIsPlaying(true);
      audio.play().catch(() => {
        setIsLoadingAudio(false);
        setIsPlaying(false);
      });
    },
    [apiBase, isMuted, speakWithBrowserFallback, stopPlayback, autoPlayNext, config.lines]
  );

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('nebil-voice-state', {
        detail: { isPlaying, activeKey: selectedKey },
      })
    );
  }, [isPlaying, selectedKey]);

  useEffect(() => {
    const onExternalPlay = (e: Event) => {
      const custom = e as CustomEvent<{ key?: string }>;
      const targetKey = custom.detail?.key || selectedKey;
      const targetLine = config.lines.find((l) => l.key === targetKey) || config.lines[0];
      if (!targetLine) return;

      if (isPlaying && selectedKey === targetLine.key) {
        stopPlayback();
      } else {
        setSelectedKey(targetLine.key);
        setIsExpanded(true);
        playLine(targetLine);
      }
    };

    window.addEventListener('nebil-voice-play', onExternalPlay);
    return () => window.removeEventListener('nebil-voice-play', onExternalPlay);
  }, [config.lines, isPlaying, playLine, selectedKey, stopPlayback]);

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [stopPlayback]);

  if (!config.enabled || config.lines.length === 0) return null;

  const activeLine = config.lines.find((l) => l.key === selectedKey) || config.lines[0];
  const isLastLine = config.lines.findIndex((l) => l.key === selectedKey) === config.lines.length - 1;

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      playLine(activeLine);
    }
  };

  const handleSelectLine = (key: string) => {
    setSelectedKey(key);
    const nextLine = config.lines.find((l) => l.key === key);
    if (nextLine) {
      playLine(nextLine);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 max-w-[380px]">
      <div className="relative hud-panel gta-chamfer-sm border-[#2ecc71]/50 bg-[#0B1115]/95 shadow-[0_0_30px_-6px_rgba(46,204,113,0.4)]">
        {/* Attention Pulse Glow when idle */}
        {!isPlaying && (
          <span className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2ecc71] opacity-75" />
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#2ecc71]" />
          </span>
        )}

        {/* Main Interactive Pill */}
        <div className="flex items-center gap-3 px-3.5 py-3">
          <button
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Stop voice briefing' : 'Play voice briefing'}
            className={`w-10 h-10 flex items-center justify-center gta-chamfer-sm transition-all shrink-0 ${
              isPlaying
                ? 'bg-[#2ecc71] text-[#0B1115] shadow-[0_0_16px_rgba(46,204,113,0.6)]'
                : 'bg-[#2ecc71]/20 border border-[#2ecc71]/60 text-[#2ecc71] hover:bg-[#2ecc71] hover:text-[#0B1115]'
            }`}
          >
            {isLoadingAudio ? (
              <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : isPlaying ? (
              <Square size={14} fill="currentColor" />
            ) : (
              <Play size={15} fill="currentColor" />
            )}
          </button>

          <button
            onClick={() => setIsExpanded((prev) => !prev)}
            className="min-w-0 flex-1 text-left"
          >
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#2ecc71] uppercase tracking-widest">
              <Mic size={11} className={isPlaying ? 'animate-pulse' : ''} />
              {isPlaying ? 'LIVE BRIEFING' : "HEAR NEBIL'S BRIEFING"}
            </div>
            <div className="font-display font-bold text-sm text-white uppercase truncate">
              {activeLine.label}
            </div>
          </button>

          {/* Animated Equalizer */}
          <div className="flex items-end gap-0.5 h-5 px-1">
            {[0.45, 0.95, 0.65, 1, 0.55].map((h, i) => (
              <motion.span
                key={i}
                animate={
                  isPlaying
                    ? { scaleY: [0.3, h, 0.25, h * 0.85, 0.3] }
                    : { scaleY: 0.28 }
                }
                transition={
                  isPlaying
                    ? { duration: 0.6, repeat: Infinity, delay: i * 0.09 }
                    : { duration: 0.2 }
                }
                className="w-0.5 h-full bg-[#2ecc71] origin-bottom"
              />
            ))}
          </div>

          <button
            onClick={() => {
              if (!isMuted && isPlaying) stopPlayback();
              setIsMuted((prev) => !prev);
            }}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            className="p-1.5 text-gray-400 hover:text-white transition-colors"
          >
            {isMuted ? <VolumeX size={15} className="text-red-400" /> : <Volume2 size={15} />}
          </button>

          {/* Auto-play next toggle */}
          <button
            onClick={() => setAutoPlayNext((prev) => !prev)}
            aria-label={autoPlayNext ? 'Disable auto-play next' : 'Enable auto-play next'}
            className={`p-1.5 transition-colors ${
              autoPlayNext
                ? 'text-[#2ecc71] hover:text-[#2ecc71]/80'
                : 'text-gray-400 hover:text-white'
            }`}
            title={autoPlayNext ? 'Auto-play next: ON' : 'Auto-play next: OFF'}
          >
            <SkipForward size={15} className={autoPlayNext ? 'text-[#2ecc71]' : 'text-gray-400'} />
          </button>

          <button
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-label="Toggle voice channels"
            className="p-1 text-gray-400 hover:text-[#2ecc71] transition-colors"
          >
            {isExpanded ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </button>
        </div>

        {/* Expandable Channel Selector */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-white/10"
            >
              <div className="p-3 space-y-1.5">
                <div className="font-mono text-[10px] text-gray-400 uppercase tracking-widest px-1 flex items-center gap-1.5">
                  <Radio size={10} className="text-[#2ecc71]" />
                  SELECT BRIEFING CHANNEL
                </div>
                {config.lines.map((line) => {
                  const active = line.key === activeLine.key;
                  return (
                    <button
                      key={line.key}
                      onClick={() => handleSelectLine(line.key)}
                      className={`w-full text-left px-3 py-2 text-xs font-mono uppercase flex items-center justify-between transition-colors ${
                        active
                          ? 'bg-[#2ecc71]/15 text-[#2ecc71] border border-[#2ecc71]/40'
                          : 'text-gray-300 hover:bg-white/5'
                      }`}
                    >
                      <span className="truncate">{line.label}</span>
                      <span className="text-[9px] text-[#38bdf8] ml-2 shrink-0">NEURAL</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Show all lines inline when not expanded - always visible list */}
        {!isExpanded && (
          <div className="border-t border-white/10 p-3 space-y-1.5 max-h-60 overflow-y-auto">
            <div className="font-mono text-[10px] text-gray-400 uppercase tracking-widest px-1 flex items-center gap-1.5">
              <Radio size={10} className="text-[#2ecc71]" />
              ALL CHANNELS
            </div>
            {config.lines.map((line) => {
              const active = line.key === activeLine.key;
              return (
                <button
                  key={line.key}
                  onClick={() => handleSelectLine(line.key)}
                  className={`w-full text-left px-3 py-2 text-xs font-mono uppercase flex items-center justify-between transition-colors ${
                    active
                      ? 'bg-[#2ecc71]/15 text-[#2ecc71] border border-[#2ecc71]/40'
                      : 'text-gray-300 hover:bg-white/5'
                  }`}
                >
                  <span className="truncate">{line.label}</span>
                  <span className="text-[9px] text-[#38bdf8] ml-2 shrink-0">NEURAL</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Auto-play next indicator when playing and not last line */}
        {isPlaying && autoPlayNext && !isLastLine && (
          <div className="absolute bottom-full left-0 right-0 mb-1 flex justify-center">
            <span className="bg-[#2ecc71]/20 border border-[#2ecc71]/40 text-[#2ecc71] px-3 py-1 rounded-full text-xs font-mono uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
              <SkipForward size={12} />
              AUTO-PLAY NEXT
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
