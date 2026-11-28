import { useState, useEffect } from 'react';
import { Mic, Volume2, Sparkles, Save, Play, Upload, CheckCircle2, Plus, Trash2, Edit2 } from 'lucide-react';
import { toast } from 'sonner';

interface VoiceLine {
  key: string;
  label: string;
  script: string;
  audio_url?: string;
  cloudinary_id?: string;
}

const NEURAL_VOICES = [
  { id: 'en-US-AvaMultilingualNeural', name: '⭐ Ava (Most Natural, Warm & Expressive)' },
  { id: 'en-US-AndrewMultilingualNeural', name: 'Andrew (Confident, Natural Male)' },
  { id: 'en-US-EmmaMultilingualNeural', name: 'Emma (Crisp, Modern Studio)' },
  { id: 'en-US-BrianMultilingualNeural', name: 'Brian (Deep, Calm Narrator)' },
  { id: 'en-GB-RyanNeural', name: 'Ryan (Smooth British)' },
  { id: 'en-US-JennyMultilingualNeural', name: 'Jenny (Friendly, Casual)' },
  { id: 'en-US-GuyNeural', name: 'Guy (Warm, Conversational Male)' },
];

const SPEAKING_RATES = [
  { value: '-10%', label: 'Slow & Cinematic (-10%)' },
  { value: '-5%', label: 'Relaxed Natural (-5%)' },
  { value: '-3%', label: '⭐ Conversational (-3%) — Recommended' },
  { value: '+0%', label: 'Standard Pace (0%)' },
  { value: '+5%', label: 'Slightly Energetic (+5%)' },
  { value: '+10%', label: 'Energetic (+10%)' },
];

interface AdminVoiceProps {
  userId: string;
}

export const AdminVoice = ({ userId }: AdminVoiceProps) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [synthesizingKey, setSynthesizingKey] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [voiceId, setVoiceId] = useState('en-US-AvaMultilingualNeural');
  const [speakingRate, setSpeakingRate] = useState('-3%');
  const [lines, setLines] = useState<VoiceLine[]>([]);
  const [editingLineKey, setEditingLineKey] = useState<string | null>(null); // For inline editing of key/label
  const [newLine, setNewLine] = useState({ key: '', label: '', script: '' }); // For adding new lines

  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchVoice = async () => {
      try {
        const res = await fetch(`${apiBase}/api/voice/${userId}`);
        if (!res.ok) throw new Error('Failed to load voice settings');
        const data = await res.json();
        setEnabled(data.enabled ?? true);
        setVoiceId(data.voice_id || 'en-US-AvaMultilingualNeural');
        setSpeakingRate(data.speaking_rate || '-3%');
        setLines(data.lines || []);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load voice settings');
      } finally {
        setLoading(false);
      }
    };
    fetchVoice();
  }, [userId, apiBase]);

  const saveAllSettings = async (updatedLines = lines) => {
    setSaving(true);
    try {
      const res = await fetch(`${apiBase}/api/voice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          enabled,
          voice_id: voiceId,
          speaking_rate: speakingRate,
          lines: updatedLines,
        }),
      });
      if (!res.ok) throw new Error('Failed to save voice settings');
      toast.success('Voice settings saved');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSynthesizeLine = async (key: string) => {
    const line = lines.find((l) => l.key === key);
    if (!line || !line.script.trim()) {
      toast.error('Please enter a script first');
      return;
    }

    setSynthesizingKey(key);
    try {
      const res = await fetch(`${apiBase}/api/voice/synthesize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: line.script,
          voice_id: voiceId,
          speaking_rate: speakingRate,
          key,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Synthesis failed');

      const updatedLines = lines.map((l) =>
        l.key === key
          ? { ...l, audio_url: data.url, cloudinary_id: data.cloudinary_id }
          : l
      );
      setLines(updatedLines);
      await saveAllSettings(updatedLines);
      toast.success(`"${line.label}" generated & stored in Cloudinary!`);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || 'Failed to synthesize voice');
    } finally {
      setSynthesizingKey(null);
    }
  };

  const handleUploadCustomAudio = async (key: string, file: File) => {
    setSynthesizingKey(key);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`${apiBase}/api/upload?folder=portfolio/voice`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      const updatedLines = lines.map((l) =>
        l.key === key
          ? { ...l, audio_url: data.url, cloudinary_id: data.cloudinary_id }
          : l
      );
      setLines(updatedLines);
      await saveAllSettings(updatedLines);
      toast.success('Custom audio uploaded to Cloudinary!');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to upload custom audio');
    } finally {
      setSynthesizingKey(null);
    }
  };

  const previewAudio = (url?: string) => {
    if (!url) {
      toast.info('Generate or upload audio first to preview the neural MP3.');
      return;
    }
    const audio = new Audio(url);
    audio.play().catch(() => toast.error('Could not play audio'));
  };

  const addNewLine = async () => {
    if (!newLine.key.trim() || !newLine.label.trim()) {
      toast.error('Please enter both a key and label for the new line');
      return;
    }
    // Check for duplicate key
    if (lines.some((l) => l.key === newLine.key.trim())) {
      toast.error('A line with this key already exists');
      return;
    }
    const newVoiceLine: VoiceLine = {
      key: newLine.key.trim(),
      label: newLine.label.trim(),
      script: newLine.script.trim(),
    };
    const updatedLines = [...lines, newVoiceLine];
    setLines(updatedLines);
    await saveAllSettings(updatedLines);
    setNewLine({ key: '', label: '', script: '' });
    toast.success('New voice line added');
  };

  const removeLine = async (key: string) => {
    if (!confirm(`Are you sure you want to delete the "${key}" voice line?`)) return;
    const updatedLines = lines.filter((l) => l.key !== key);
    setLines(updatedLines);
    await saveAllSettings(updatedLines);
    toast.success('Voice line removed');
  };

  const toggleEditLine = (key: string) => {
    setEditingLineKey(editingLineKey === key ? null : key);
  };

  const updateLineKeyLabel = async (key: string, newKey: string, newLabel: string) => {
    if (!newKey.trim() || !newLabel.trim()) {
      toast.error('Key and label cannot be empty');
      return;
    }
    // Check for duplicate key (excluding current)
    if (lines.some((l) => l.key === newKey.trim() && l.key !== key)) {
      toast.error('A line with this key already exists');
      return;
    }
    const updatedLines = lines.map((l) =>
      l.key === key ? { ...l, key: newKey.trim(), label: newLabel.trim() } : l
    );
    setLines(updatedLines);
    await saveAllSettings(updatedLines);
    setEditingLineKey(null);
    toast.success('Voice line updated');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground uppercase flex items-center gap-2.5">
            <Mic className="text-[#2ecc71]" size={22} />
            Voice Comms Studio
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Customize what your portfolio voice says using human-like neural voices stored in Cloudinary.
          </p>
        </div>

        <button
          onClick={() => saveAllSettings()}
          disabled={saving}
          className="btn-gta"
        >
          <Save size={16} />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {/* Global Voice Config */}
      <div className="glass-card p-6 grid sm:grid-cols-3 gap-5">
        <div>
          <label className="block font-mono text-xs uppercase text-muted-foreground mb-2">
            Voice Comms Widget
          </label>
          <button
            type="button"
            onClick={() => setEnabled((prev) => !prev)}
            className={`w-full px-4 py-2.5 rounded-sm border font-mono text-xs uppercase flex items-center justify-between transition-colors ${
              enabled
                ? 'bg-[#2ecc71]/15 border-[#2ecc71] text-[#2ecc71]'
                : 'bg-secondary border-white/10 text-muted-foreground'
            }`}
          >
            <span>{enabled ? 'ENABLED ON SITE' : 'DISABLED'}</span>
            <Volume2 size={15} />
          </button>
        </div>

        <div>
          <label className="block font-mono text-xs uppercase text-muted-foreground mb-2">
            Human-Like Neural Voice
          </label>
          <select
            value={voiceId}
            onChange={(e) => setVoiceId(e.target.value)}
            className="input-luxury"
          >
            {NEURAL_VOICES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-mono text-xs uppercase text-muted-foreground mb-2">
            Speaking Pace
          </label>
          <select
            value={speakingRate}
            onChange={(e) => setSpeakingRate(e.target.value)}
            className="input-luxury"
          >
            {SPEAKING_RATES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Custom Scripts per Channel */}
      <div className="space-y-5">
        {lines.map((line) => {
          const isSynth = synthesizingKey === line.key;
          return (
            <div key={line.key} className="glass-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  {editingLineKey === line.key ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={line.key}
                        onChange={(e) => {
                          const newKey = e.target.value;
                          // Update the key in the line object temporarily for display
                          setLines((prev) =>
                            prev.map((l) => (l.key === line.key ? { ...l, key: newKey } : l))
                          );
                        }}
                        className="input-luxury font-mono text-xs w-32"
                        placeholder="key"
                      />
                      <input
                        type="text"
                        value={line.label}
                        onChange={(e) => {
                          const newLabel = e.target.value;
                          setLines((prev) =>
                            prev.map((l) => (l.key === line.key ? { ...l, label: newLabel } : l))
                          );
                        }}
                        className="input-luxury font-display text-sm w-48"
                        placeholder="label"
                      />
                      <button
                        type="button"
                        onClick={() => updateLineKeyLabel(line.key, line.key, line.label)}
                        className="px-2 py-1 bg-[#2ecc71]/20 border border-[#2ecc71] text-[#2ecc71] text-xs font-mono uppercase hover:bg-[#2ecc71] hover:text-[#0B1115]"
                      >
                        <CheckCircle2 size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleEditLine(line.key)}
                        className="px-2 py-1 bg-secondary border border-white/10 text-muted-foreground text-xs hover:text-white hover:border-[#2ecc71]"
                      >
                        <span>Cancel</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#2ecc71]">
                        CHANNEL // {line.key}
                      </span>
                      <h3 className="text-lg font-display font-bold text-foreground uppercase">
                        {line.label}
                      </h3>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {editingLineKey !== line.key && (
                    <>
                      <button
                        type="button"
                        onClick={() => toggleEditLine(line.key)}
                        className="px-2 py-1 bg-secondary border border-white/10 text-muted-foreground text-xs hover:text-white hover:border-[#2ecc71]"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeLine(line.key)}
                        className="px-2 py-1 bg-secondary border border-white/10 text-muted-foreground text-xs hover:text-destructive hover:border-destructive"
                      >
                        <Trash2 size={12} />
                      </button>
                    </>
                  )}
                  {line.audio_url && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono bg-[#2ecc71]/15 text-[#2ecc71] border border-[#2ecc71]/30">
                      <CheckCircle2 size={12} />
                      Cloudinary MP3 Ready
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => previewAudio(line.audio_url)}
                    disabled={!line.audio_url}
                    className="px-3 py-1.5 bg-secondary border border-white/10 hover:border-[#2ecc71] text-xs font-mono uppercase inline-flex items-center gap-1.5 disabled:opacity-40"
                  >
                    <Play size={12} />
                    Preview
                  </button>
                </div>
              </div>

              <textarea
                rows={3}
                value={line.script}
                onChange={(e) =>
                  setLines((prev) =>
                    prev.map((l) => (l.key === line.key ? { ...l, script: e.target.value } : l))
                  )
                }
                placeholder="Type what you want the voice to say..."
                className="input-luxury resize-none"
              />

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleSynthesizeLine(line.key)}
                  disabled={isSynth}
                  className="btn-luxury text-xs py-2 px-4"
                >
                  <Sparkles size={14} />
                  {isSynth ? 'Generating Neural Voice...' : 'Generate Human Voice (Cloudinary)'}
                </button>

                <label className="px-4 py-2 bg-secondary border border-white/10 hover:border-[#2ecc71]/50 text-xs font-mono uppercase inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload size={14} />
                  Or Upload Own MP3/WAV
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadCustomAudio(line.key, f);
                    }}
                  />
                </label>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add New Voice Line Form */}
      <div className="glass-card p-6 space-y-4 border-2 border-dashed border-[#2ecc71]/30">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#2ecc71]">
          <Plus size={14} />
          ADD NEW VOICE LINE
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="block font-mono text-xs uppercase text-muted-foreground mb-1">Key (unique)</label>
            <input
              type="text"
              value={newLine.key}
              onChange={(e) => setNewLine((prev) => ({ ...prev, key: e.target.value }))}
              placeholder="e.g., skills, experience, cta"
              className="input-luxury font-mono text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="block font-mono text-xs uppercase text-muted-foreground mb-1">Label (display name)</label>
            <input
              type="text"
              value={newLine.label}
              onChange={(e) => setNewLine((prev) => ({ ...prev, label: e.target.value }))}
              placeholder="e.g., Skills Briefing, Experience Dossier"
              className="input-luxury"
            />
          </div>
          <div className="space-y-2">
            <label className="block font-mono text-xs uppercase text-muted-foreground mb-1">Script (what to say)</label>
            <textarea
              value={newLine.script}
              onChange={(e) => setNewLine((prev) => ({ ...prev, script: e.target.value }))}
              placeholder="Type what you want the voice to say..."
              rows={3}
              className="input-luxury resize-none"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={addNewLine}
          className="btn-luxury inline-flex items-center gap-2"
        >
          <Plus size={14} />
          Add Voice Line
        </button>
      </div>
    </div>
  );
};
