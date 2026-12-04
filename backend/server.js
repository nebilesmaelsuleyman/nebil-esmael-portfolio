import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import sharp from 'sharp';
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { Profile, Project, CVFile, ContactSubmission, VoiceSetting } from './models.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure Cloudinary. CLOUDINARY_URL is supported in the format:
// cloudinary://api_key:api_secret@cloud_name
const getCloudinaryConfig = () => {
  if (process.env.CLOUDINARY_URL) {
    try {
      const url = new URL(process.env.CLOUDINARY_URL);
      if (url.protocol !== 'cloudinary:' || !url.username || !url.password || !url.hostname) {
        throw new Error('Invalid Cloudinary URL format');
      }

      return {
        cloud_name: url.hostname,
        api_key: decodeURIComponent(url.username),
        api_secret: decodeURIComponent(url.password),
      };
    } catch (err) {
      console.error('Invalid CLOUDINARY_URL:', err.message);
    }
  }

  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
    return {
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    };
  }

  return null;
};

const cloudinaryConfig = getCloudinaryConfig();
if (cloudinaryConfig) {
  cloudinary.config(cloudinaryConfig);
}

const app = express();
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
// Set up file uploads
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
app.use('/uploads', express.static(uploadDir));

const upload = multer({ storage: multer.memoryStorage() });

const MONGODB_URI = 'mongodb+srv://nebiloo:nebiloo@cluster0.ramuxrb.mongodb.net/portfolio?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes

// Upload endpoint - uploads to Cloudinary
const ALLOWED_FOLDERS = new Set(['portfolio/projects', 'portfolio/profile', 'portfolio/cv', 'portfolio/voice']);

const uploadBufferToCloudinary = (buffer, options) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    uploadStream.end(buffer);
  });
};

app.post('/api/upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  // Check if user wants local upload (for project images from upload folder)
  const useLocalStorage = req.query.local === 'true' || req.body?.local === 'true';

  // If using local storage, save to uploads folder
  if (useLocalStorage) {
    try {
      const requestedFolder = req.query.folder || req.body?.folder || 'projects';
      const localDir = path.join(uploadDir, requestedFolder);
      if (!fs.existsSync(localDir)) {
        fs.mkdirSync(localDir, { recursive: true });
      }

      // Compress image if it's an image, then save with a matching extension
      let compressedBuffer = req.file.buffer;
      const isImage = req.file.mimetype.startsWith('image/');
      let ext = path.extname(req.file.originalname);

      if (isImage) {
        compressedBuffer = await sharp(req.file.buffer)
          .resize(1600, 1600, {
            fit: 'inside',
            withoutEnlargement: true
          })
          .webp({ quality: 72, effort: 4 })
          .toBuffer();
        ext = '.webp';
      }

      const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}${ext}`;
      const filePath = path.join(localDir, filename);

      // Save to local filesystem
      fs.writeFileSync(filePath, compressedBuffer);

      // Return local URL
      const localUrl = `${req.protocol}://${req.get('host')}/uploads/${requestedFolder}/${filename}`;
      return res.json({
        url: localUrl,
        filename: req.file.originalname,
        size: compressedBuffer.length,
        originalSize: req.file.buffer.length,
        local_path: filePath,
        storage: 'local',
      });
    } catch (err) {
      console.error('Local upload error:', err);
      return res.status(500).json({ error: err?.message || 'Failed to upload file locally' });
    }
  }

  // Cloudinary upload (original behavior)
  if (!cloudinaryConfig) {
    return res.status(500).json({ error: 'Cloudinary credentials are not configured on the server' });
  }

  try {
    const requestedFolder = req.query.folder || req.body?.folder;
    const folder = ALLOWED_FOLDERS.has(requestedFolder) ? requestedFolder : 'portfolio/projects';

    let compressedBuffer = req.file.buffer;
    const isImage = req.file.mimetype.startsWith('image/');

    if (isImage) {
      compressedBuffer = await sharp(req.file.buffer)
        .resize(1600, 1600, {
          fit: 'inside',
          withoutEnlargement: true
        })
        .webp({ quality: 72, effort: 4 })
        .toBuffer();
    }

    const result = await uploadBufferToCloudinary(compressedBuffer, {
      resource_type: isImage ? 'image' : 'auto',
      folder,
      quality: isImage ? 'auto' : undefined,
    });

    res.json({
      url: result.secure_url,
      filename: req.file.originalname,
      size: compressedBuffer.length,
      originalSize: req.file.buffer.length,
      cloudinary_id: result.public_id,
      format: result.format,
      storage: 'cloudinary',
    });
  } catch (err) {
    console.error('Image compression/Cloudinary upload error:', err);
    res.status(500).json({ error: err?.message || 'Failed to upload file to Cloudinary' });
  }
});

// Profiles
app.get('/api/profiles', async (req, res) => {
  try {
    const profile = await Profile.findOne().sort({ updatedAt: -1 });
    res.json(profile || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/profiles/:userId', async (req, res) => {
  try {
    const profile = await Profile.findOne({ user_id: req.params.userId });
    res.json(profile || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/profiles', async (req, res) => {
  try {
    let profile = await Profile.findOne({ user_id: req.body.user_id });
    if (profile) {
      Object.assign(profile, req.body);
      await profile.save();
    } else {
      profile = new Profile(req.body);
      await profile.save();
    }
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Projects
app.get('/api/projects', async (req, res) => {
  try {
    let query = {};
    if (req.query.is_visible) query.is_visible = req.query.is_visible === 'true';
    const projects = await Project.find(query).sort({ display_order: 1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/projects/:userId', async (req, res) => {
  try {
    let query = {};
    if (req.params.userId && req.params.userId !== 'undefined') query.user_id = req.params.userId;
    if (req.query.is_visible) query.is_visible = req.query.is_visible === 'true';
    
    const projects = await Project.find(query).sort({ display_order: 1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/projects', async (req, res) => {
  try {
    const project = new Project(req.body);
    await project.save();
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/projects/reorder', async (req, res) => {
  try {
    const { updates } = req.body;
    if (!Array.isArray(updates)) {
      return res.status(400).json({ error: 'updates array is required' });
    }
    await Promise.all(
      updates.map(({ id, display_order }) =>
        Project.findByIdAndUpdate(id, { display_order })
      )
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/projects/:id', async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/projects/:id', async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (project?.cloudinary_id) {
      cloudinary.uploader.destroy(project.cloudinary_id).catch((err) => {
        console.warn('Cloudinary cleanup warning:', err?.message);
      });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CV File
app.get('/api/cv/:userId', async (req, res) => {
  try {
    const cv = await CVFile.findOne({ user_id: req.params.userId });
    res.json(cv || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/cv', async (req, res) => {
  try {
    const cv = await CVFile.findOne();
    res.json(cv || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.post('/api/cv', async (req, res) => {
  try {
    let cv = await CVFile.findOne({ user_id: req.body.user_id });
    if (cv) {
      Object.assign(cv, req.body);
      await cv.save();
    } else {
      cv = new CVFile(req.body);
      await cv.save();
    }
    res.json(cv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/cv/:id', async (req, res) => {
  try {
    await CVFile.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Contact Submissions
app.get('/api/messages', async (req, res) => {
  try {
    const messages = await ContactSubmission.find().sort({ created_at: -1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/messages', async (req, res) => {
  try {
    const message = new ContactSubmission(req.body);
    await message.save();
    res.json(message);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/messages/:id/read', async (req, res) => {
  try {
    const message = await ContactSubmission.findByIdAndUpdate(req.params.id, { is_read: true }, { new: true });
    res.json(message);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/messages/:id', async (req, res) => {
  try {
    await ContactSubmission.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Voice Comms Settings & Human-Like Neural Synthesis
const MALE_NEURAL_VOICE_IDS = new Set([
  'en-US-AndrewMultilingualNeural',
  'en-US-BrianMultilingualNeural',
  'en-GB-RyanNeural',
  'en-US-GuyNeural',
]);

const DEFAULT_VOICE_ID = 'en-US-AndrewMultilingualNeural';
const DEFAULT_SPEAKING_RATE = '-3%';

function normalizeVoiceId(voiceId) {
  const candidate = String(voiceId || '').trim();
  return MALE_NEURAL_VOICE_IDS.has(candidate) ? candidate : DEFAULT_VOICE_ID;
}

function normalizeSpeakingRate(speakingRate) {
  const normalized = String(speakingRate || '').trim();
  return /^[-+]\d{1,2}%$/.test(normalized) ? normalized : DEFAULT_SPEAKING_RATE;
}

// --- Human-like SSML enrichment ---
// Transforms plain text into natural-sounding SSML with breath pauses,
// emphasis, pitch variation, and conversational pacing.
function humanizeTextToSSML(text, voiceId, voiceLocale = 'en-US', speakingRate = DEFAULT_SPEAKING_RATE) {
  // 1) Add natural breath pauses after sentences - slightly longer for more natural feel
  let enriched = text
    .replace(/\.\s+/g, '.<break time="450ms"/> ')
    .replace(/!\s+/g, '!<break time="400ms"/> ')
    .replace(/\?\s+/g, '?<break time="500ms"/> ')
    // 2) Shorter pauses after commas (like natural speech rhythm)
    .replace(/,\s+/g, ',<break time="220ms"/> ')
    // 3) Pause after colons and semicolons
    .replace(/:\s+/g, ':<break time="300ms"/> ')
    .replace(/;\s+/g, ';<break time="280ms"/> ')
    // 4) Pause around dashes for dramatic effect
    .replace(/\s*—\s*/g, '<break time="350ms"/> ')
    .replace(/\s*–\s*/g, '<break time="300ms"/> ')
    .replace(/\s+-\s+/g, '<break time="250ms"/> ');

  // 5) Emphasize key action words / power words with stronger emphasis
  const emphasisWords = /\b(architect|engineer|build|create|deploy|mission|impact|scale|speed|security|extraordinary|powerful|innovative|robust|cutting-edge|full-stack|developer|turning|ideas|real|working|products|solving|tricky|problems|making|things|just|work|fun|stuff|lives|built|shipped|proud|turned|out|idea|project|mind|love|hear|drop|message|awesome|together)\b/gi;
  enriched = enriched.replace(emphasisWords, '<emphasis level="moderate">$1</emphasis>');

  // 6) Add subtle pitch variation for more natural speech - emphasize questions
  enriched = enriched.replace(/\?([^<]*$)/g, '?<prosody pitch="+5%">$1</prosody>');

  // 7) Wrap the whole thing in expressive style + fine-tuned prosody.
  //    Using mstts:express-as with style="chat" makes the neural voice
  //    sound conversational and warm rather than like a news anchor.
  //    Slightly slower rate and lower pitch for more human-like delivery
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="${voiceLocale}">
  <voice name="${voiceId}">
    <mstts:express-as style="chat" styledegree="1.4">
      <prosody rate="${normalizeSpeakingRate(speakingRate)}" pitch="-3%" volume="+3%">
        ${enriched}
      </prosody>
    </mstts:express-as>
  </voice>
</speak>`;
  return ssml;
}

// Infer locale from voice ID (e.g. en-US-AvaMultilingualNeural -> en-US)
function getVoiceLocale(voiceId) {
  const match = /^([a-z]{2}-[A-Z]{2})/i.exec(voiceId);
  return match ? match[1] : 'en-US';
}

const DEFAULT_VOICE_LINES = [
  {
    key: 'welcome',
    label: 'Welcome Briefing',
    script:
      "Hey there, welcome! I'm Nebil — a full-stack developer who loves turning ideas into real, working products. Take a look around, check out my work, and let's connect if something catches your eye.",
  },
  {
    key: 'about',
    label: 'Character Dossier',
    script:
      "So a bit about me — I've been building web apps for over three years now. My go-to stack? React, Next.js, Node, and TypeScript. I really enjoy solving tricky problems and making things that just work.",
  },
  {
    key: 'projects',
    label: 'Heist Board',
    script:
      "Here's where the fun stuff lives — these are real projects I've built and shipped. Each one taught me something new, and I'm pretty proud of how they turned out.",
  },
  {
    key: 'contact',
    label: 'Secure Dispatch',
    script:
      "Got an idea or a project in mind? I'd love to hear about it. Drop me a message below and let's make something awesome together.",
  },
];

app.get('/api/voice', async (req, res) => {
  try {
    const setting = await VoiceSetting.findOne().sort({ updatedAt: -1 });
    if (setting) return res.json(setting);
    return res.json({
      enabled: true,
      voice_id: DEFAULT_VOICE_ID,
      speaking_rate: DEFAULT_SPEAKING_RATE,
      lines: DEFAULT_VOICE_LINES,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/voice/:userId', async (req, res) => {
  try {
    const setting = await VoiceSetting.findOne({ user_id: req.params.userId });
    if (setting) return res.json(setting);
    return res.json({
      user_id: req.params.userId,
      enabled: true,
      voice_id: DEFAULT_VOICE_ID,
      speaking_rate: DEFAULT_SPEAKING_RATE,
      lines: DEFAULT_VOICE_LINES,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/voice', async (req, res) => {
  try {
    const { user_id = 'dev-user', enabled, voice_id, speaking_rate, lines } = req.body;
    let setting = await VoiceSetting.findOne({ user_id });
    const newVoiceId = normalizeVoiceId(voice_id || setting?.voice_id);
    const newSpeakingRate = normalizeSpeakingRate(speaking_rate || setting?.speaking_rate);

    if (setting) {
      const voiceChanged = setting.voice_id !== newVoiceId;
      const rateChanged = setting.speaking_rate !== newSpeakingRate;

      if (typeof enabled === 'boolean') setting.enabled = enabled;
      setting.voice_id = newVoiceId;
      setting.speaking_rate = newSpeakingRate;
      if (Array.isArray(lines)) {
        setting.lines = lines.map((line) => {
          if ((voiceChanged || rateChanged) && line.audio_source !== 'custom') {
            return {
              ...line,
              audio_url: undefined,
              cloudinary_id: undefined,
              audio_source: undefined,
              voice_id: undefined,
              speaking_rate: undefined,
            };
          }
          return line;
        });
      }
      await setting.save();
    } else {
      setting = new VoiceSetting({
        user_id,
        enabled: typeof enabled === 'boolean' ? enabled : true,
        voice_id: newVoiceId,
        speaking_rate: newSpeakingRate,
        lines: Array.isArray(lines) ? lines : DEFAULT_VOICE_LINES,
      });
      await setting.save();
    }
    res.json(setting);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/voice/synthesize', async (req, res) => {
  try {
    const {
      text,
      voice_id = DEFAULT_VOICE_ID,
      speaking_rate = DEFAULT_SPEAKING_RATE,
    } = req.body;

    if (!text || !String(text).trim()) {
      return res.status(400).json({ error: 'Text script is required' });
    }

    if (!cloudinaryConfig) {
      return res.status(500).json({ error: 'Cloudinary credentials are required to store synthesized audio' });
    }

    const selectedVoiceId = normalizeVoiceId(voice_id);
    const selectedSpeakingRate = normalizeSpeakingRate(speaking_rate);
    const tts = new MsEdgeTTS();
    // Use highest quality MP3 format (96kbps vs 48kbps)
    await tts.setMetadata(selectedVoiceId, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);

    // Build human-like SSML with breath pauses, emphasis, and conversational style
    const locale = getVoiceLocale(selectedVoiceId);
    const ssml = humanizeTextToSSML(String(text).trim(), selectedVoiceId, locale, selectedSpeakingRate);

    // Use rawToStream for full SSML control (bypasses the default prosody template)
    const { audioStream } = tts.rawToStream(ssml);

    const chunks = [];
    await new Promise((resolve, reject) => {
      audioStream.on('data', (chunk) => chunks.push(chunk));
      audioStream.on('end', resolve);
      audioStream.on('error', reject);
    });

    const audioBuffer = Buffer.concat(chunks);
    const result = await uploadBufferToCloudinary(audioBuffer, {
      resource_type: 'video',
      folder: 'portfolio/voice',
      format: 'mp3',
    });

    res.json({
      url: result.secure_url,
      cloudinary_id: result.public_id,
      provider: 'edge-neural-hd',
      voice_id: selectedVoiceId,
      speaking_rate: selectedSpeakingRate,
      audio_source: 'generated',
    });
  } catch (err) {
    console.error('Voice synthesis error:', err);
    res.status(500).json({ error: err?.message || 'Failed to synthesize voice' });
  }
});

// Live Neural Voice Stream (ensures visitors always hear human-like neural audio even before pre-generating)
app.get('/api/voice/stream', async (req, res) => {
  try {
    const key = String(req.query.key || 'welcome');
    const setting = await VoiceSetting.findOne().sort({ updatedAt: -1 });
    const lines = setting?.lines?.length ? setting.lines : DEFAULT_VOICE_LINES;
    const line = lines.find((l) => l.key === key) || lines[0];

    if (!line || !line.script) {
      return res.status(404).json({ error: 'Voice line not found' });
    }

    const voiceId = normalizeVoiceId(setting?.voice_id);
    const speakingRate = normalizeSpeakingRate(setting?.speaking_rate);
    const locale = getVoiceLocale(voiceId);

    const canUseCachedAudio = line.audio_url && (
      line.audio_source === 'custom' ||
      (line.audio_source === 'generated' && line.voice_id === voiceId && line.speaking_rate === speakingRate)
    );

    if (canUseCachedAudio) {
      return res.redirect(line.audio_url);
    }

    const tts = new MsEdgeTTS();
    // Use highest quality format
    await tts.setMetadata(voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);

    // Build human-like SSML with the same enrichment as the synthesize endpoint
    const ssml = humanizeTextToSSML(line.script, voiceId, locale, speakingRate);
    const { audioStream } = tts.rawToStream(ssml);

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    audioStream.pipe(res);
  } catch (err) {
    console.error('Voice stream error:', err);
    res.status(500).json({ error: err?.message || 'Failed to stream neural voice' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
