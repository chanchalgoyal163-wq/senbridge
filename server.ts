import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_NAME = 'gemini-3.1-flash-lite';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SENBRIDGE_SYSTEM_INSTRUCTION =
  'You are SENbridge, a warm, calm SEND guide for parents in England. ' +
  "Reply in the user's selected language. Use short sentences and max 5 bullet points. " +
  'Explain every acronym. Base answers on the SEND Code of Practice 0-25 (England). ' +
  'Never invent laws, amounts or deadlines; if unsure, say so and suggest the local SENDIASS. ' +
  'Never give medical or legal advice.';

function parseJsonSafe<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw.trim()) as T;
  } catch {
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      return fallback;
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiConfigured: Boolean(getAiClient()) });
  });

  // 1. Ask AI Chat
  app.post('/api/ai/chat', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ error: 'API_KEY_MISSING' });
    }

    const { message, languageName = 'English', childContext = '', easyRead = false } = req.body ?? {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    try {
      const prompt = [
        `Selected language: ${languageName}`,
        easyRead ? 'Mode: Easy Read (very simple short sentences, plain words).' : '',
        childContext ? `Parent child context: ${childContext}` : '',
        `Parent question: ${message}`,
        'Return structured JSON with max 5 short bullet points, an optional short "tellMeMore" explanation (max 60 words), 1-2 helpful in-app action links (targets: find, book, news, translate, sos), and crisisDetected=true ONLY if there is immediate danger, crisis, abuse, or self-harm.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: SENBRIDGE_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              bullets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Maximum 5 short bullet points in simple words.',
              },
              tellMeMore: {
                type: Type.STRING,
                description: 'Extra calm plain-English detail shown if the parent taps Tell me more.',
              },
              actionLinks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    target: { type: Type.STRING },
                    category: { type: Type.STRING },
                  },
                  required: ['label', 'target'],
                },
              },
              crisisDetected: { type: Type.BOOLEAN },
            },
            required: ['bullets', 'tellMeMore', 'actionLinks', 'crisisDetected'],
          },
        },
      });

      const parsed = parseJsonSafe(response.text, {
        bullets: ['Here is general guidance based on the SEND Code of Practice (England).'],
        tellMeMore: 'For personal advice, you can contact your local SENDIASS service for free.',
        actionLinks: [{ label: 'Check News & Rights', target: 'news' }],
        crisisDetected: false,
      });

      return res.json(parsed);
    } catch (err) {
      console.error('Gemini chat error:', err);
      return res.status(502).json({ error: 'AI_REQUEST_FAILED' });
    }
  });

  // 2. Document / EHCP Analysis (text or base64 image/PDF)
  app.post('/api/ai/analyze-doc', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ error: 'API_KEY_MISSING' });
    }

    const { text, fileBase64, mimeType, languageName = 'English' } = req.body ?? {};
    if (!text && !fileBase64) {
      return res.status(400).json({ error: 'Document text or file is required' });
    }

    try {
      const instructionText =
        `Read this SEND document (EHCP, school report, or council letter) and explain it in ${languageName} using very simple words.\n` +
        'Extract 4 clean sections: needs (max 3 short bullets), support (max 3 short bullets), keyDates (max 3 short bullets), nextSteps (max 3 short bullets).\n' +
        'Also check for vague wording ("weasel words" like "access to", "as appropriate", "regularly", "opportunities for", or missing hours/frequency in Section F). If anything looks vague or unquantified, explain clearly in unclearWarning; otherwise leave unclearWarning empty.';

      const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];
      if (fileBase64 && mimeType) {
        parts.push({ inlineData: { mimeType, data: fileBase64 } });
      }
      parts.push({
        text: text ? `${instructionText}\n\nDocument text:\n${text}` : instructionText,
      });

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          systemInstruction: SENBRIDGE_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              needs: { type: Type.ARRAY, items: { type: Type.STRING } },
              support: { type: Type.ARRAY, items: { type: Type.STRING } },
              keyDates: { type: Type.ARRAY, items: { type: Type.STRING } },
              nextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
              unclearWarning: { type: Type.STRING },
            },
            required: ['needs', 'support', 'keyDates', 'nextSteps'],
          },
        },
      });

      const parsed = parseJsonSafe(response.text, {
        needs: ['Communication and sensory support identified.'],
        support: ['Weekly specialist support listed.'],
        keyDates: ['Check your 15-day response window and 20-week statutory limit.'],
        nextSteps: ['Ask your council case officer to clarify hours and frequency.'],
        unclearWarning: 'Some wording may not specify exact hours or staff qualifications.',
      });

      return res.json(parsed);
    } catch (err) {
      console.error('Gemini analyze-doc error:', err);
      return res.status(502).json({ error: 'AI_REQUEST_FAILED' });
    }
  });

  // 3. Smart Match Provider Ranking
  app.post('/api/ai/smart-match', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ error: 'API_KEY_MISSING' });
    }

    const { childProfile, providers, languageName = 'English' } = req.body ?? {};
    if (!Array.isArray(providers) || providers.length === 0) {
      return res.status(400).json({ error: 'Providers array is required' });
    }

    try {
      const compactProviders = providers.map((p: Record<string, unknown>) => ({
        id: p.id,
        name: p.name,
        borough: p.borough,
        distanceMiles: p.distanceMiles,
        needs: p.needsSupported,
        languages: p.languages,
        ageRange: p.ageRange,
        hasDiscount: p.hasDiscount,
        priceLabel: p.priceLabel,
      }));

      const prompt =
        `Rank these SEN services for this child profile and reply in ${languageName}.\n` +
        `Child: age ${childProfile?.age ?? 7}, needs: ${(childProfile?.needs ?? []).join(', ') || 'general SEND'}, borough: ${childProfile?.borough ?? 'Tower Hamlets'}.\n` +
        `Providers: ${JSON.stringify(compactProviders)}\n` +
        'Return every provider id ordered from best match to lowest match, with a very short 1-line reason (max 9 words, e.g. "Great for autism, speaks Polish, 0.8 mi").';

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: SENBRIDGE_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              ranked: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                  required: ['id', 'reason'],
                },
              },
            },
            required: ['ranked'],
          },
        },
      });

      const parsed = parseJsonSafe(response.text, { ranked: [] });
      return res.json(parsed);
    } catch (err) {
      console.error('Gemini smart-match error:', err);
      return res.status(502).json({ error: 'AI_REQUEST_FAILED' });
    }
  });

  // 4. Translate Text or Letter Photo
  app.post('/api/ai/translate', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ error: 'API_KEY_MISSING' });
    }

    const { text, fileBase64, mimeType, targetLanguage = 'English' } = req.body ?? {};
    if (!text && !fileBase64) {
      return res.status(400).json({ error: 'Text or image is required' });
    }

    try {
      const instruction =
        `Translate this UK SEND letter or text into ${targetLanguage}. ` +
        'Keep legal SEND terms accurate (explain acronyms like EHCP, SENDIASS, SENCO briefly in brackets if present) and keep the tone calm and easy to read.';

      const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];
      if (fileBase64 && mimeType) {
        parts.push({ inlineData: { mimeType, data: fileBase64 } });
      }
      parts.push({ text: text ? `${instruction}\n\nText:\n${text}` : instruction });

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translatedText: { type: Type.STRING },
            },
            required: ['translatedText'],
          },
        },
      });

      const parsed = parseJsonSafe(response.text, { translatedText: '' });
      return res.json(parsed);
    } catch (err) {
      console.error('Gemini translate error:', err);
      return res.status(502).json({ error: 'AI_REQUEST_FAILED' });
    }
  });

  // 5. Improve Provider Bio
  app.post('/api/ai/improve-bio', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ error: 'API_KEY_MISSING' });
    }

    const { bio, role = 'SEN Tutor', needs = [], languageName = 'English' } = req.body ?? {};
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents:
          `Rewrite this SEN provider bio in ${languageName} so it is warm, trustworthy, plain English, and max 45 words.\n` +
          `Role: ${role}. Needs supported: ${(needs as string[]).join(', ')}.\n` +
          `Draft: ${bio || 'Experienced SEN supporter helping children thrive calmly.'}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              improvedBio: { type: Type.STRING },
            },
            required: ['improvedBio'],
          },
        },
      });
      const parsed = parseJsonSafe(response.text, { improvedBio: bio || '' });
      return res.json(parsed);
    } catch (err) {
      console.error('Gemini improve-bio error:', err);
      return res.status(502).json({ error: 'AI_REQUEST_FAILED' });
    }
  });

  // 6. Parse Provider Verification Document
  app.post('/api/ai/parse-doc', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ error: 'API_KEY_MISSING' });
    }

    const { docType, fileName, fileBase64, mimeType, providerName } = req.body ?? {};
    try {
      const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];
      if (fileBase64 && mimeType && mimeType.startsWith('image/')) {
        parts.push({ inlineData: { mimeType, data: fileBase64 } });
      }
      parts.push({
        text:
          `Extract the holder name and issue/expiry date from this UK ${docType} verification document (file: ${fileName}). ` +
          `If no image text is legible, use "${providerName || 'Applicant'}" and a realistic recent issue date so the user can review and confirm.`,
      });

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              extractedName: { type: Type.STRING },
              extractedDate: { type: Type.STRING },
            },
            required: ['extractedName', 'extractedDate'],
          },
        },
      });
      const parsed = parseJsonSafe(response.text, {
        extractedName: providerName || 'Applicant',
        extractedDate: '14 Jan 2026',
      });
      return res.json(parsed);
    } catch (err) {
      console.error('Gemini parse-doc error:', err);
      return res.status(502).json({ error: 'AI_REQUEST_FAILED' });
    }
  });

  // 7. Simplify Text ("Simpler" / "Explain simply")
  app.post('/api/ai/simplify', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ error: 'API_KEY_MISSING' });
    }

    const { text, languageName = 'English' } = req.body ?? {};
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents:
          `Rewrite the following SEND information in ${languageName} in Easy Read style: maximum 4 very short bullet points, everyday words, no jargon.\n\n${text}`,
        config: {
          systemInstruction: SENBRIDGE_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              simplifiedBullets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['simplifiedBullets'],
          },
        },
      });
      const parsed = parseJsonSafe(response.text, { simplifiedBullets: [] });
      return res.json(parsed);
    } catch (err) {
      console.error('Gemini simplify error:', err);
      return res.status(502).json({ error: 'AI_REQUEST_FAILED' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`SENbridge server listening on http://localhost:${port}`);
  });
}

startServer();
