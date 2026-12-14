import type { CommunityPost, EhcpAnalysis } from '../types';

export interface RightsTopic {
  id: string;
  icon: string;
  title: string;
  shortLine: string;
  easyReadPoints: string[];
  statutoryNote: string;
}

export const RIGHTS_TOPICS: RightsTopic[] = [
  {
    id: 'sen-support',
    icon: '🏫',
    title: 'What is SEN Support?',
    shortLine: 'Extra help at school without an EHCP.',
    easyReadPoints: [
      'Every state school must help children who learn differently.',
      'You do not need a medical diagnosis to ask for SEN Support.',
      'The school SENCO (Special Educational Needs Coordinator) makes a plan with you.',
      'They review it 3 times a year: Assess, Plan, Do, Review.',
    ],
    statutoryNote: 'SEND Code of Practice 0-25, Chapter 6',
  },
  {
    id: 'ehcp',
    icon: '📄',
    title: 'What is an EHCP?',
    shortLine: 'A legal plan for extra support (0–25).',
    easyReadPoints: [
      'EHCP stands for Education, Health and Care Plan.',
      'It is for children who need more help than a school can give alone.',
      'Section B lists your child’s needs. Section F lists the exact support they MUST get.',
      'The local council has a legal duty to make sure Section F happens.',
    ],
    statutoryNote: 'Children and Families Act 2014, s.37–42',
  },
  {
    id: 'assessment',
    icon: '✍️',
    title: 'Asking for an assessment',
    shortLine: 'Parents can apply directly in writing.',
    easyReadPoints: [
      'You do not have to wait for the school to apply for you.',
      'Send a short letter or email to your local council SEND team.',
      'Include school reports, clinic notes, and examples of daily difficulties.',
      'The council must reply yes or no within 6 weeks.',
    ],
    statutoryNote: 'SEND Regulations 2014, Regulation 5',
  },
  {
    id: 'timeline',
    icon: '⏱️',
    title: 'The 20-week timeline',
    shortLine: 'Strict legal deadlines from request to final plan.',
    easyReadPoints: [
      'Week 0: Council receives your written request.',
      'Week 6: Council tells you if they will assess.',
      'Week 16: Draft EHCP sent to you (you have 15 days to comment).',
      'Week 20: Final EHCP must be issued by law.',
    ],
    statutoryNote: 'SEND Code of Practice 0-25, Section 9.40',
  },
  {
    id: 'annual-review',
    icon: '🔄',
    title: 'Annual reviews',
    shortLine: 'Checking the plan every 12 months.',
    easyReadPoints: [
      'Every EHCP must be reviewed at least once a year (every 6 months under age 5).',
      'You should receive all reports at least 2 weeks before the meeting.',
      'You can ask for changes if your child’s needs have grown.',
      'The council must confirm its decision within 4 weeks of the meeting.',
    ],
    statutoryNote: 'SEND Regulations 2014, Regulation 20',
  },
  {
    id: 'appeal',
    icon: '⚖️',
    title: 'Appealing a decision',
    shortLine: 'Free, parent-friendly tribunal if council says no.',
    easyReadPoints: [
      'You can appeal if the council refuses to assess, refuses a plan, or writes weak support.',
      'You normally have 2 months from the council’s decision letter.',
      'First consider free mediation (you only need a certificate to appeal).',
      'Over 99% of SEND tribunal appeals succeed in parents’ favour.',
    ],
    statutoryNote: 'First-tier Tribunal (SENDIST) — Free to appeal',
  },
  {
    id: 'personal-budgets',
    icon: '💷',
    title: 'Personal budgets',
    shortLine: 'More choice over how support money is spent.',
    easyReadPoints: [
      'If your child has an EHCP, you can ask for a Personal Budget.',
      'You can also check Disability Living Allowance (DLA) and Carer’s Allowance.',
      'Direct Payments can pay for verified SEN carers or short breaks.',
      'Ask your local SENDIASS for free help checking what you can claim.',
    ],
    statutoryNote: 'SEND Code of Practice 0-25, Section 9.95',
  },
];

export interface SendNewsItem {
  id: string;
  icon: string;
  title: string;
  date: string;
  shortLine: string;
  easyReadPoints: string[];
}

export const SEND_NEWS: SendNewsItem[] = [
  {
    id: 'news-1',
    icon: '📢',
    title: 'DfE EHCP Wait Times',
    date: 'March 2026',
    shortLine: 'Only 46.1% of plans met the 20-week limit.',
    easyReadPoints: [
      'New DfE data shows fewer than half of new EHCPs were finished within 20 weeks.',
      'Parents still have the legal right to complain if their council misses Week 6 or Week 20.',
      'Keep a copy of the exact date you emailed your request.',
    ],
  },
  {
    id: 'news-2',
    icon: '🧩',
    title: 'Short Breaks Funding Update',
    date: 'February 2026',
    shortLine: 'Councils reminded of duty to fund SEN clubs.',
    easyReadPoints: [
      'Local councils must publish a Short Breaks statement every year.',
      'Families can request weekend clubs or sitting services without waiting for crisis point.',
      'Check your borough’s Local Offer or search SENbridge for free Max Card clubs.',
    ],
  },
  {
    id: 'news-3',
    icon: '🗣️',
    title: 'Early Speech Support Trials',
    date: 'January 2026',
    shortLine: 'More primary schools adding speech therapists.',
    easyReadPoints: [
      'New pilot schemes across London pair speech therapists directly with primary schools.',
      'Ask your school SENCO if your child can join small-group communication sessions.',
      'Early SEN Support does not require a formal diagnosis.',
    ],
  },
];

export const SAMPLE_EHCP_TEXT = `DRAFT EDUCATION, HEALTH AND CARE PLAN (EHCP) — TOWER HAMLETS COUNCIL
Child: Leo (Age 7) | Draft Issued: 18 February 2026 | Statutory 20-Week Target: 12 March 2026
Response Deadline: Please return comments within 15 days (by 5 March 2026).

SECTION B (Special Educational Needs):
- Leo has a diagnosis of Autism Spectrum Condition (ASC) and speech and language processing delay.
- He experiences sensory overload in noisy corridors and dining halls and benefits from visual timetables.
- Leo struggles with unexpected transitions between lessons.

SECTION F (Special Educational Provision):
- Leo will have access to a quiet workstation as appropriate during busy classroom tasks.
- Opportunities for small-group social skills sessions will be offered regularly when staff are available.
- Access to Speech and Language Therapy (SLT) advice as needed, with termly review by school staff.
- 15 hours per week of Teaching Assistant support in class.`;

export const SAMPLE_EHCP_ANALYSIS: EhcpAnalysis = {
  needs: [
    'Autism and speech & language processing delay.',
    'Sensory overload in noisy spaces like dining halls.',
    'Needs visual timetables and calm help between tasks.',
  ],
  support: [
    '15 hours per week of Teaching Assistant support.',
    'Quiet workstation and small-group social sessions.',
    'Speech and Language Therapy (SLT) advice.',
  ],
  keyDates: [
    '5 March 2026: Your 15-day deadline to request changes.',
    '12 March 2026: Council’s 20-week legal deadline for the final plan.',
  ],
  nextSteps: [
    'Email your council case officer before 5 March with requested wording fixes.',
    'Ask for exact weekly hours and qualified SLT staff in Section F.',
    'Contact Tower Hamlets SENDIASS for free help checking this draft.',
  ],
  unclearWarning:
    'Vague phrases found: "access to", "as appropriate", "opportunities for", and "regularly". By law, Section F must state exact hours, how often, and who delivers the support.',
};

export const SAMPLE_COUNCIL_LETTER = `Dear Parent/Carer,
Following the EHC Needs Assessment Panel on 14 February, the Local Authority has decided to issue a Draft EHCP for your child. Please review Section B (Needs) and Section F (Provision) and confirm your preferred school placement within 15 calendar days. If you disagree with any part of the final plan, you have the right to mediation or appeal to the SENDIST Tribunal. Free impartial advice is available from your local SENDIASS.`;

export const COMMUNITY_EVENTS = [
  {
    id: 'ce-1',
    title: 'East London SEND Coffee Morning',
    when: 'Thu 10:00 · Mile End Hub',
    shortLine: 'Warm tea, EHCP tips, toys for little ones.',
    borough: 'Tower Hamlets',
  },
  {
    id: 'ce-2',
    title: 'Sensory Storytime at Hackney Library',
    when: 'Sat 11:00 · Dalston CLR James',
    shortLine: 'Soft lighting, puppets, Makaton friendly.',
    borough: 'Hackney',
  },
  {
    id: 'ce-3',
    title: 'DLA Form Drop-in Clinic',
    when: 'Tue 13:30 · Stratford Centre',
    shortLine: 'Free help filling Disability Living Allowance forms.',
    borough: 'Newham',
  },
];

export const PARENT_GROUPS = [
  {
    id: 'pg-1',
    name: 'Turkish-Speaking SEND Parents 🇹🇷',
    members: 148,
    shortLine: 'Hackney & North/East London families.',
  },
  {
    id: 'pg-2',
    name: 'Polscy Rodzice Dzieci SEN 🇵🇱',
    members: 212,
    shortLine: 'Ealing & London Polish support circle.',
  },
  {
    id: 'pg-3',
    name: 'Bengali & Sylheti Autism Carers',
    members: 184,
    shortLine: 'Tower Hamlets & Newham weekly meetups.',
  },
  {
    id: 'pg-4',
    name: 'Autism & ADHD Mums & Dads UK',
    members: 410,
    shortLine: 'Friendly late-night check-ins and tips.',
  },
];

export const INITIAL_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    author: 'Amina K.',
    borough: 'Tower Hamlets',
    timeAgo: '2h ago',
    text: 'Just wanted to share: Mile End Sensory Swim was so peaceful today. Zero whistles and warm water!',
    likes: 11,
    replies: [
      { id: 'rep-1', author: 'Tomasz W.', text: 'Thank you! Booking for Saturday now.' },
    ],
  },
  {
    id: 'post-2',
    author: 'Elif D.',
    borough: 'Hackney',
    timeAgo: '5h ago',
    text: 'Tip for EHCP drafts: ask them to replace "as appropriate" with exact hours. Our SENDIASS adviser showed us how.',
    likes: 19,
    replies: [],
  },
  {
    id: 'post-3',
    author: 'Priya S.',
    borough: 'Newham',
    timeAgo: '1d ago',
    text: 'Anyone tried the free meeting crèche in Stratford? I have my son’s annual review next week.',
    likes: 7,
    replies: [
      { id: 'rep-2', author: 'Sadia M.', text: 'Yes! Lovely quiet room and DBS-checked staff.' },
    ],
  },
];

export const VOLUNTEER_ROLES = [
  {
    id: 'vr-1',
    title: 'Saturday Sensory Play Helper',
    org: 'Tower Hamlets Family Hub',
    hours: '3 hrs / week',
    uniNote: 'Great for UCL / King’s / Roehampton SEN students',
    borough: 'Tower Hamlets',
  },
  {
    id: 'vr-2',
    title: 'SEN Buddy Scheme (Ages 8–14)',
    org: 'Hackney Young Carers',
    hours: '2 hrs / week',
    uniNote: 'Free DBS & travel expenses covered',
    borough: 'Hackney',
  },
  {
    id: 'vr-3',
    title: 'Holiday Club Activity Crew',
    org: 'Newham Inclusive Play',
    hours: 'Flexible half-term days',
    uniNote: 'Verified placement certificate included',
    borough: 'Newham',
  },
  {
    id: 'vr-4',
    title: 'Parent EHCP Workshop Crèche',
    org: 'Camden SEND Forum',
    hours: '2 hrs / fortnight',
    uniNote: 'Calm playroom next to parent sessions',
    borough: 'Camden',
  },
];

export const WHY_STATS_PRIMARY = [
  {
    number: '1.7 million',
    line: 'pupils in England have SEND',
    source: 'DfE, 2025/26',
  },
  {
    number: '46.1%',
    line: 'of new EHC plans issued on time',
    source: 'DfE, 2026',
  },
  {
    number: '62%',
    line: 'of parent carers cut or quit work',
    source: 'Contact, 2024',
  },
];

export const WHY_STATS_MORE = [
  {
    number: '54%',
    line: 'find the assessment process difficult',
    source: 'LocalGov, 2026',
  },
  {
    number: '23%',
    line: 'of councils have enough SEND childcare',
    source: 'Coram, 2026',
  },
  {
    number: '99.2%',
    line: 'of SEND tribunal appeals win for parents',
    source: 'Tes, 2026',
  },
];

export const PROBLEM_SOLUTION_CARDS = [
  { icon: '🔍', problem: 'Info scattered everywhere', solution: 'One app + AI Smart Match' },
  { icon: '📄', problem: 'Complex EHCP jargon', solution: 'Plain-English AI explainer' },
  { icon: '⚖️', problem: 'Unknown statutory rights', solution: 'Easy Read News & Rights' },
  { icon: '👶', problem: 'No SEN childcare for meetings', solution: 'Verified short-notice carers' },
  { icon: '💷', problem: 'Heavy money pressure', solution: 'Free app + bursary discounts' },
  { icon: '🌍', problem: 'Language barriers', solution: '12 languages + interpreters' },
];

export const BUSINESS_MODEL_CARDS = [
  {
    icon: '💚',
    title: 'Free for families, always',
    line: 'Parents never pay to search, translate, or ask AI.',
  },
  {
    icon: '✅',
    title: 'Fair provider fees',
    line: '10% per booking or £15/month "Verified Pro".',
  },
  {
    icon: '🏛️',
    title: 'Councils & schools',
    line: 'Annual licence + anonymised demand insights.',
  },
  {
    icon: '🤝',
    title: 'Labelled charity partners',
    line: 'Clearly marked sponsored listings from SEN charities.',
  },
  {
    icon: '💛',
    title: 'SENbridge Impact Fund',
    line: 'Free interpreting & discounted tutoring for low-income families.',
  },
];
