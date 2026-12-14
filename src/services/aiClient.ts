import type {
  AiActionLink,
  ChildProfile,
  EhcpAnalysis,
  ProviderListing,
  SmartMatchResult,
} from '../types';
import { SAMPLE_EHCP_ANALYSIS } from '../data/content';
import { computeSmartMatchFallback, detectCrisisMessage, detectVagueEhcpPhrases } from '../utils/senbridgeLogic';

export interface ChatResponsePayload {
  bullets: string[];
  tellMeMore: string;
  actionLinks: AiActionLink[];
  crisisDetected: boolean;
  isDemo?: boolean;
}

export function buildDemoChatResponse(prompt: string, languageName: string): ChatResponsePayload {
  const lower = prompt.toLowerCase();
  if (detectCrisisMessage(prompt)) {
    return {
      bullets: [
        'Your safety comes first. You are not alone.',
        'Please use the Urgent Help (SOS) options right now.',
        'Call 999 for immediate danger or NHS 111 for urgent health advice.',
      ],
      tellMeMore: 'SENbridge SOS connects you directly to 999, NHS 111, SEND advice lines, and urgent verified childcare.',
      actionLinks: [{ label: 'Open SOS help', target: 'sos' }],
      crisisDetected: true,
      isDemo: true,
    };
  }

  if (lower.includes('fund') || lower.includes('money') || lower.includes('dla') || lower.includes('budget') || lower.includes('destek') || lower.includes('资助')) {
    return {
      bullets: [
        'SEN Support at school is funded from the school’s own budget (no diagnosis needed).',
        'EHCP top-up funding covers extra specialist hours written in Section F.',
        'Disability Living Allowance (DLA) for children helps with extra care or mobility costs.',
        'Carer’s Allowance may support parents caring 35+ hours per week.',
        'Local councils also offer Personal Budgets and Short Breaks grants.',
      ],
      tellMeMore:
        'Exact weekly benefit amounts change each April, so check GOV.UK or ask your local SENDIASS (Special Educational Needs and Disabilities Information Advice and Support Service) for a free check.',
      actionLinks: [
        { label: 'Find discounted clubs', target: 'find', category: 'clubs' },
        { label: 'Read Personal Budgets', target: 'news' },
      ],
      crisisDetected: false,
      isDemo: true,
    };
  }

  if (lower.includes('right') || lower.includes('appeal') || lower.includes('tribunal') || lower.includes('hak')) {
    return {
      bullets: [
        'You can ask your local council for an EHC (Education, Health and Care) assessment yourself in writing.',
        'The council must reply within 6 weeks and finish the plan within 20 weeks.',
        'Support in Section F of an EHCP is legally binding — the council must deliver it.',
        'If the council says no, you have the right to free mediation or appeal to the SEND Tribunal.',
        'Your local SENDIASS offers free, impartial advice on every step.',
      ],
      tellMeMore:
        'Under the SEND Code of Practice (0–25) in England, parents’ views must be placed at the centre of every decision. Keep written dates of every email you send.',
      actionLinks: [
        { label: 'Open News & Rights', target: 'news' },
        { label: 'Book meeting childcare', target: 'book' },
      ],
      crisisDetected: false,
      isDemo: true,
    };
  }

  if (lower.includes('ehcp') || lower.includes('plan')) {
    return {
      bullets: [
        'An EHCP (Education, Health and Care Plan) is a legal document for children aged 0–25.',
        'Section B describes your child’s needs. Section F lists the exact support they must receive.',
        'Watch out for vague words like "access to" or "as appropriate" — ask for exact weekly hours.',
        'You have 15 days to comment on a Draft EHCP before it is finalised.',
        'You can upload your EHCP using the paperclip button above for a 4-card breakdown.',
      ],
      tellMeMore:
        'If you are unsure whether your draft EHCP is clear enough, tap "Try a sample EHCP" or contact your borough’s SENDIASS service for free review.',
      actionLinks: [
        { label: 'Find a specialist tutor', target: 'find', category: 'tutors' },
        { label: 'Read EHCP guide', target: 'news' },
      ],
      crisisDetected: false,
      isDemo: true,
    };
  }

  return {
    bullets: [
      `Here is calm, plain-English SEND guidance (${languageName}).`,
      'Start by speaking with your school’s SENCO (Special Educational Needs Coordinator).',
      'Keep a simple notebook of what helps your child and dates of school meetings.',
      'Ask your council’s free SENDIASS team if you need advice tailored to your borough.',
    ],
    tellMeMore:
      'Under the SEND Code of Practice 0–25 (England), schools must use their best endeavours to support your child even without a formal diagnosis.',
    actionLinks: [
      { label: 'Find local support', target: 'find' },
      { label: 'Check News & Rights', target: 'news' },
    ],
    crisisDetected: false,
    isDemo: true,
  };
}

export async function sendAiChat(params: {
  message: string;
  languageName: string;
  childContext: string;
  easyRead: boolean;
}): Promise<ChatResponsePayload> {
  const res = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (res.status === 503) {
    return buildDemoChatResponse(params.message, params.languageName);
  }
  if (!res.ok) {
    throw new Error('AI_CHAT_ERROR');
  }
  return (await res.json()) as ChatResponsePayload;
}

export async function analyzeDocumentAi(params: {
  text?: string;
  fileBase64?: string;
  mimeType?: string;
  languageName: string;
}): Promise<{ analysis: EhcpAnalysis; isDemo?: boolean }> {
  const res = await fetch('/api/ai/analyze-doc', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (res.status === 503) {
    const vague = params.text ? detectVagueEhcpPhrases(params.text) : ['access to', 'as appropriate'];
    return {
      analysis: {
        ...SAMPLE_EHCP_ANALYSIS,
        unclearWarning:
          vague.length > 0
            ? `Vague phrases found: "${vague.slice(0, 3).join('", "')}". Ask the council to specify exact weekly hours, frequency, and staff qualifications.`
            : SAMPLE_EHCP_ANALYSIS.unclearWarning,
      },
      isDemo: true,
    };
  }
  if (!res.ok) {
    throw new Error('AI_DOC_ERROR');
  }
  const analysis = (await res.json()) as EhcpAnalysis;
  return { analysis };
}

export async function smartMatchProvidersAi(params: {
  childProfile: ChildProfile;
  providers: ProviderListing[];
  languageName: string;
}): Promise<{ ranked: SmartMatchResult[]; isDemo?: boolean }> {
  const res = await fetch('/api/ai/smart-match', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (res.status === 503) {
    return {
      ranked: computeSmartMatchFallback(params.providers, params.childProfile, params.languageName),
      isDemo: true,
    };
  }
  if (!res.ok) {
    throw new Error('AI_MATCH_ERROR');
  }
  const data = (await res.json()) as { ranked: SmartMatchResult[] };
  if (!data.ranked || data.ranked.length === 0) {
    return {
      ranked: computeSmartMatchFallback(params.providers, params.childProfile, params.languageName),
      isDemo: true,
    };
  }
  return { ranked: data.ranked };
}

export async function translateContentAi(params: {
  text?: string;
  fileBase64?: string;
  mimeType?: string;
  targetLanguage: string;
}): Promise<{ translatedText: string; isDemo?: boolean }> {
  const res = await fetch('/api/ai/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (res.status === 503) {
    return {
      translatedText: buildDemoTranslation(params.text || 'Council EHCP Draft Letter', params.targetLanguage),
      isDemo: true,
    };
  }
  if (!res.ok) {
    throw new Error('AI_TRANSLATE_ERROR');
  }
  return (await res.json()) as { translatedText: string };
}

export function buildDemoTranslation(sourceText: string, targetLanguage: string): string {
  const map: Record<string, string> = {
    Turkish:
      'Sayın Veli / Bakıcı,\n14 Şubat tarihli EHC Değerlendirme Paneli sonrasında yerel belediye, çocuğunuz için bir Taslak EHCP (Eğitim, Sağlık ve Bakım Planı) düzenlemeye karar verdi. Lütfen Bölüm B (İhtiyaçlar) ve Bölüm F (Destekler) kısımlarını inceleyin ve 15 takvim günü içinde tercih ettiğiniz okulu bildirin. Ücretsiz ve tarafsız destek için yerel SENDIASS ile iletişime geçebilirsiniz.',
    Spanish:
      'Estimado padre/madre o tutor:\nTras el panel de evaluación del 14 de febrero, el Ayuntamiento emitirá un borrador de EHCP (Plan de Educación, Salud y Cuidado). Revise la Sección B (Necesidades) y la Sección F (Apoyos) y confirme su escuela preferida en 15 días. Puede pedir ayuda gratuita a SENDIASS.',
    Polish:
      'Szanowny Rodzicu / Opiekunie,\nPo posiedzeniu komisji 14 lutego Rada Lokalna zdecydowała o wydaniu projektu EHCP (Planu Edukacji, Zdrowia i Opieki). Prosimy o sprawdzenie Sekcji B (Potrzeby) i Sekcji F (Wsparcie) w ciągu 15 dni. Bezpłatną pomoc oferuje lokalny SENDIASS.',
    French:
      'Cher parent / tuteur,\nSuite à la commission du 14 février, la mairie a décidé de rédiger un projet d’EHCP (Plan d’Éducation, Santé et Soins). Vérifiez les sections B et F et répondez sous 15 jours. SENDIASS propose une aide gratuite.',
    German:
      'Liebe Eltern,\nnach der Prüfung am 14. Februar erstellt der Bezirk einen EHCP-Entwurf. Bitte prüfen Sie Abschnitt B (Bedarf) und Abschnitt F (Förderung) innerhalb von 15 Tagen. Kostenlose Beratung bietet Ihr lokaler SENDIASS.',
    Hindi:
      'प्रिय अभिभावक,\n14 फरवरी के मूल्यांकन पैनल के बाद काउंसिल ने आपके बच्चे के लिए ड्राफ्ट EHCP (शिक्षा, स्वास्थ्य और देखभाल योजना) जारी करने का निर्णय लिया है। कृपया 15 दिनों के भीतर सेक्शन B और F की जाँच करें। मुफ़्त सलाह के लिए स्थानीय SENDIASS से संपर्क करें।',
    'Simplified Chinese':
      '尊敬的家长/照护者：\n在2月14日评估小组会议后，地方议会决定为您的孩子签发 EHCP（教育、健康与照护计划）草案。请在15天内核对B部分（需求）和F部分（支持措施）。您可联系当地 SENDIASS 获取免费建议。',
  };
  return (
    map[targetLanguage] ??
    `[${targetLanguage} plain-language translation]\nYour local council has decided to issue a Draft EHCP (Education, Health and Care Plan). Please check Section B (Needs) and Section F (Support) and reply within 15 days. Free impartial advice is available from your local SENDIASS.\n\nOriginal excerpt: "${sourceText.slice(0, 120)}${sourceText.length > 120 ? '…' : ''}"`
  );
}

export async function improveProviderBioAi(params: {
  bio: string;
  role: string;
  needs: string[];
  languageName: string;
}): Promise<{ improvedBio: string; isDemo?: boolean }> {
  const res = await fetch('/api/ai/improve-bio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (res.status === 503) {
    return {
      improvedBio: `Warm, patient ${params.role.toLowerCase()} supporting children with ${params.needs.join(', ') || 'SEND'}. Calm, structured sessions tailored to your child’s pace and sensory comfort, with clear updates for parents.`,
      isDemo: true,
    };
  }
  if (!res.ok) {
    throw new Error('AI_BIO_ERROR');
  }
  return (await res.json()) as { improvedBio: string };
}

export async function parseProviderDocAi(params: {
  docType: string;
  fileName: string;
  fileBase64?: string;
  mimeType?: string;
  providerName: string;
}): Promise<{ extractedName: string; extractedDate: string; isDemo?: boolean }> {
  const res = await fetch('/api/ai/parse-doc', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (res.status === 503) {
    return {
      extractedName: params.providerName.trim() || 'Alex Morgan',
      extractedDate: '12 Jan 2026',
      isDemo: true,
    };
  }
  if (!res.ok) {
    throw new Error('AI_PARSE_DOC_ERROR');
  }
  return (await res.json()) as { extractedName: string; extractedDate: string };
}

export async function simplifyTextAi(params: {
  text: string;
  languageName: string;
}): Promise<{ simplifiedBullets: string[]; isDemo?: boolean }> {
  const res = await fetch('/api/ai/simplify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (res.status === 503) {
    return {
      simplifiedBullets: [
        'Your child has the right to extra help at school.',
        'You do not need a formal diagnosis to start SEN Support.',
        'Ask your council in writing if your child needs an EHCP.',
        'Your local SENDIASS service can help you for free.',
      ],
      isDemo: true,
    };
  }
  if (!res.ok) {
    throw new Error('AI_SIMPLIFY_ERROR');
  }
  return (await res.json()) as { simplifiedBullets: string[] };
}
