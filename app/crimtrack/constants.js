// ─── Auth Users ──────────────────────────────────────────────────────────────
export const USERS = {
    'inv.officer': { password: 'officer123', role: 'officer', name: 'Det. James Harlow', badge: 'INV-4471' },
    'sr.officer': { password: 'senior123', role: 'senior', name: 'Cmdr. Rachel Voss', badge: 'SR-1102' },
}

// ─── LocalStorage Keys ────────────────────────────────────────────────────────
export const LS_KEYS = {
    CASES: 'crimtrack_cases',
    AUDIT: 'crimtrack_audit_log',
    WATCHLIST: 'crimtrack_watchlist',
    REPORTS: 'crimtrack_reports',
    SEEDED: 'crimtrack_seeded',
}

// ─── System Prompt ────────────────────────────────────────────────────────────
export const SYSTEM_PROMPT = `You are ARIA — Advanced Reconnaissance and Investigation AI — a professional forensic analysis system embedded within CrimTrack law enforcement software. You respond with precision, formality, and analytical authority. For JSON responses, return ONLY valid JSON with no preamble or markdown. For narrative responses, use formal law enforcement report language — concise, factual, and actionable.`

// ─── Config ──────────────────────────────────────────────────────────────────
export const CRIME_TYPES = ['Homicide', 'Kidnapping', 'Trafficking', 'Robbery', 'Assault', 'Arson', 'Burglary', 'Drug Offense', 'Fraud', 'Cybercrime', 'Other']
export const PRIORITIES = ['High', 'Normal']
export const STATUSES = ['Open', 'Under Review', 'Closed', 'Cold']
export const EVIDENCE_TYPES = ['Image', 'Video', 'Audio', 'Document', 'Text Note', 'Physical Item']
export const SUSPECT_STAGES = ['Person of Interest', 'Under Investigation', 'Primary Suspect', 'Arrested', 'Cleared']

export const SEVERITY_WEIGHTS = {
    'Homicide': 9, 'Kidnapping': 8, 'Trafficking': 8, 'Robbery': 7, 'Assault': 6, 'Arson': 6,
    'Burglary': 5, 'Drug Offense': 5, 'Fraud': 4, 'Cybercrime': 3, 'Other': 3
}

// ─── Status Colors ────────────────────────────────────────────────────────────
export const STATUS_COLORS = {
    'Open': { bg: 'rgba(41,128,185,0.2)', border: '#2980B9', text: '#2980B9' },
    'Under Review': { bg: 'rgba(232,160,32,0.2)', border: '#E8A020', text: '#E8A020' },
    'Closed': { bg: 'rgba(39,174,96,0.2)', border: '#27AE60', text: '#27AE60' },
    'Cold': { bg: 'rgba(85,90,106,0.2)', border: '#555A6A', text: '#8A8F9E' },
}

// ─── Stage Colors ────────────────────────────────────────────────────────────
export const STAGE_COLORS = {
    'Person of Interest': '#2980B9',
    'Under Investigation': '#E8A020',
    'Primary Suspect': '#E87820',
    'Arrested': '#C0392B',
    'Cleared': '#27AE60',
}

// ─── Score label ──────────────────────────────────────────────────────────────
export function getScoreLabel(score) {
    if (score >= 80) return { label: 'CRITICAL SUSPECT', color: '#C0392B' }
    if (score >= 60) return { label: 'STRONG SUSPECT', color: '#E87820' }
    if (score >= 40) return { label: 'MODERATE SUSPECT', color: '#E8A020' }
    if (score >= 20) return { label: 'WEAK SUSPECT', color: '#D4C020' }
    return { label: 'LOW PROBABILITY', color: '#555A6A' }
}

// ─── Demo Data Seed ───────────────────────────────────────────────────────────
export const DEMO_CASES = [
    {
        id: 'CASE-2024-001', title: 'Downtown Bank Heist', type: 'Robbery',
        status: 'Under Review', priority: true,
        dateFiled: '2024-11-15', incidentDate: '2024-11-14',
        location: 'Central District, Mumbai', lat: 19.076, lng: 72.877,
        description: 'Armed robbery at First National Bank, Fort district. Three suspects, one discharged firearm. Estimated ₹42L taken. CCTV footage recovered.',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Image', name: 'CCTV Frame - Entrance', description: 'Clear frame showing primary suspect face', dateCollected: '2024-11-15', locationCollected: 'Bank Entrance', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-11-15T10:30:00Z'], tags: ['cctv', 'suspect-id'], checksum: 'a1b2c3d4e5f6' },
            { id: 'E002', type: 'Physical Item', name: 'Spent 9mm Casing', description: 'Single 9mm casing found near teller 3', dateCollected: '2024-11-15', locationCollected: 'Bank interior, teller 3 area', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-11-15T11:15:00Z'], tags: ['ballistics', 'physical'], checksum: 'f6e5d4c3b2a1' },
            { id: 'E003', type: 'Text Note', name: 'Witness Account Transcript', description: "Bank manager Mr. Mehta described primary suspect as 5'10\" male, 30-35 years, wore black jacket and grey cap. Spoke with slight accent.", dateCollected: '2024-11-15', locationCollected: 'Bank Office', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-11-15T14:00:00Z'], tags: ['witness', 'description'], checksum: '123abc456def' },
        ],
        witnesses: [
            { id: 'W001', name: 'Rajesh Mehta', anonymous: false, statement: 'The primary suspect approached the counter and demanded access to the vault. He was carrying a semi-automatic pistol. He threatened staff and fired one round into the ceiling to demonstrate intent.', date: '2024-11-15', credibilityScore: 88, aiConsistencyScore: 91, consistencyFlag: 'High Consistency', notes: 'Bank manager, remained calm throughout, excellent recall.' },
            { id: 'W002', name: 'Anonymous', anonymous: true, statement: 'I saw three men waiting outside the bank at 9:45am. One stayed by a grey Honda Civic. The other two entered. I heard a loud bang and ran.', date: '2024-11-15', credibilityScore: 65, aiConsistencyScore: 72, consistencyFlag: 'High Consistency', notes: 'Customer who fled scene. Partial view.' },
        ],
        suspects: [
            { id: 'S001', name: 'Victor Reyes', age: 34, gender: 'Male', priorRecord: true, priorOffenses: 'Armed robbery (2019), assault (2021)', physicalDescription: "5'10\" male, muscular build, tattoo on left forearm, scar above right eyebrow", physicalScore: 76, logicalScore: 68, finalScore: 73.6, alibi: 'Claims was at a friend\'s house in Bandra during the incident. Alibi unverified.', alibiVerificationScore: 22, stage: 'Primary Suspect', behavioralProfile: 'Pattern consistent with experienced armed robber. Methodical planning evident in team coordination.', reoffenseRisk: 'High', notes: 'CCTV partial match. Associate of known criminal network.', knownAssociates: 'Marco Delgado' },
            { id: 'S002', name: 'Marco Delgado', age: 29, gender: 'Male', priorRecord: true, priorOffenses: 'Drug possession (2022), theft (2023)', physicalDescription: 'Shorter male, slim build, typically wears cap', physicalScore: 48, logicalScore: 55, finalScore: 50.8, alibi: 'Working construction in Andheri. Two coworker witnesses.', alibiVerificationScore: 61, stage: 'Under Investigation', behavioralProfile: 'Likely secondary role — lookout or driver based on pattern.', reoffenseRisk: 'Medium', notes: 'Associate of Reyes. Owns a grey Honda Civic (matching witness description).', knownAssociates: 'Victor Reyes' },
            { id: 'S003', name: 'Unknown Male', age: null, gender: 'Male', priorRecord: false, priorOffenses: '', physicalDescription: 'Third suspect — partial CCTV only. Medium height, wore full mask.', physicalScore: 15, logicalScore: 20, finalScore: 17, alibi: '', alibiVerificationScore: 0, stage: 'Person of Interest', behavioralProfile: 'Insufficient data for profile.', reoffenseRisk: 'Unknown', notes: 'Third suspect not yet identified.', knownAssociates: '' },
        ],
        boardNodes: [
            { id: 'SN-S001', type: 'suspect', label: 'Victor Reyes', subLabel: 'Score: 73.6', x: 150, y: 80, refId: 'S001' },
            { id: 'SN-S002', type: 'suspect', label: 'Marco Delgado', subLabel: 'Score: 50.8', x: 420, y: 80, refId: 'S002' },
            { id: 'SN-E001', type: 'evidence', label: 'CCTV Frame', subLabel: 'Image Evidence', x: 150, y: 320, refId: 'E001' },
            { id: 'SN-E002', type: 'evidence', label: '9mm Casing', subLabel: 'Physical Item', x: 420, y: 320, refId: 'E002' },
            { id: 'SN-W001', type: 'witness', label: 'R. Mehta', subLabel: 'Credibility: 88', x: 680, y: 200, refId: 'W001' },
        ],
        boardConnections: [
            { id: 'conn-001', from: 'SN-S001', to: 'SN-E001', label: 'ID in CCTV', strength: 'strong', source: 'ai' },
            { id: 'conn-002', from: 'SN-S001', to: 'SN-S002', label: 'Known Associates', strength: 'strong', source: 'manual' },
            { id: 'conn-003', from: 'SN-E002', to: 'SN-S001', label: 'Ballistic Link', strength: 'medium', source: 'ai' },
            { id: 'conn-004', from: 'SN-W001', to: 'SN-E001', label: 'Confirms CCTV', strength: 'medium', source: 'manual' },
        ],
        aiAnalysis: null, notes: 'Bank manager cooperating fully. Reviewing additional CCTV from neighboring shops. Ballistics report expected within 5 days.',
        reports: [], seniorReview: null, locked: false,
        createdAt: '2024-11-15T09:00:00Z', updatedAt: '2024-11-16T14:30:00Z',
    },
    {
        id: 'CASE-2024-002', title: 'Northside Arson Series', type: 'Arson',
        status: 'Open', priority: false,
        dateFiled: '2024-10-22', incidentDate: '2024-10-20',
        location: 'Dharavi North, Mumbai', lat: 19.044, lng: 72.855,
        description: 'Series of three warehouse fires in Dharavi North over 5-day period. Accelerant (petrol) detected at all sites. Possible insurance fraud motive. One injury (security guard).',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Text Note', name: 'Fire Marshal Report', description: 'Accelerant detected at origin point of each fire. Pattern suggests deliberate ignition. Three separate incidents within 0.4km radius.', dateCollected: '2024-10-23', locationCollected: 'Fire Sites 1-3', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-10-23T09:00:00Z'], tags: ['forensics', 'arson'], checksum: 'abc123def456' },
            { id: 'E002', type: 'Document', name: 'Insurance Policy Records', description: 'All three warehouses insured by same company, policies increased 3x in value 6 months ago. Owner: Prashant Vora.', dateCollected: '2024-10-25', locationCollected: 'Insurance Office', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-10-25T15:30:00Z'], tags: ['financial', 'insurance', 'motive'], checksum: 'def456ghi789' },
        ],
        witnesses: [
            { id: 'W001', name: 'Amol Kale', anonymous: false, statement: "I saw a black SUV parked near warehouse 2 about 40 minutes before the fire started. Engine was running. Didn't see who was inside.", date: '2024-10-21', credibilityScore: 70, aiConsistencyScore: 68, consistencyFlag: 'High Consistency', notes: 'Night security at adjacent property.' },
        ],
        suspects: [
            { id: 'S001', name: 'Prashant Vora', age: 51, gender: 'Male', priorRecord: false, priorOffenses: '', physicalDescription: 'Heavy-set male, glasses, businessman', physicalScore: 35, logicalScore: 72, finalScore: 49.8, alibi: 'Claims was in Pune for business meetings. Hotel receipts provided.', alibiVerificationScore: 58, stage: 'Under Investigation', behavioralProfile: 'Financial motive is strong. No physical presence at scenes yet established.', reoffenseRisk: 'Low', notes: 'Warehouse owner. Recently filed for business loan. Under financial pressure.', knownAssociates: '' },
            { id: 'S002', name: 'Unknown Driver', age: null, gender: 'Unknown', priorRecord: false, priorOffenses: '', physicalDescription: 'Driver of black SUV near site 2. Identity unknown.', physicalScore: 10, logicalScore: 15, finalScore: 12, alibi: '', alibiVerificationScore: 0, stage: 'Person of Interest', behavioralProfile: 'Possible hired arsonist.', reoffenseRisk: 'Unknown', notes: 'Vehicle description: dark SUV, possibly Fortuner. Partial plate: MH-01-R?', knownAssociates: '' },
        ],
        boardNodes: [
            { id: 'SN-S001', type: 'suspect', label: 'Prashant Vora', subLabel: 'Score: 49.8', x: 200, y: 100, refId: 'S001' },
            { id: 'SN-E002', type: 'evidence', label: 'Insurance Records', subLabel: 'Document', x: 500, y: 100, refId: 'E002' },
            { id: 'SN-W001', type: 'witness', label: 'A. Kale', subLabel: 'Credibility: 70', x: 200, y: 350, refId: 'W001' },
        ],
        boardConnections: [
            { id: 'conn-001', from: 'SN-S001', to: 'SN-E002', label: 'Policy Owner', strength: 'strong', source: 'manual' },
        ],
        aiAnalysis: null, notes: 'Requesting CCTV from surrounding roads. Financial investigation into Vora ongoing.',
        reports: [], seniorReview: null, locked: false,
        createdAt: '2024-10-22T08:00:00Z', updatedAt: '2024-10-28T16:00:00Z',
    },
    {
        id: 'CASE-2023-047', title: 'Financial Fraud Network', type: 'Fraud',
        status: 'Closed', priority: false,
        dateFiled: '2023-06-10', incidentDate: '2023-05-01',
        location: 'Bandra Kurla Complex, Mumbai', lat: 19.065, lng: 72.868,
        description: 'Multi-layered investment fraud scheme. Victims defrauded of ₹3.8Cr via fake crypto trading platform. Four suspects identified and charged.',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Document', name: 'Bank Transaction Records', description: 'Full transaction trail showing fund movement from 47 victim accounts through 6 shell companies to final destinations.', dateCollected: '2023-06-15', locationCollected: 'Bank HQ', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2023-06-15T10:00:00Z', 'Accessed by Det. James Harlow at 2023-08-12T14:00:00Z'], tags: ['financial', 'transactions'], checksum: 'xyz789uvw012' },
            { id: 'E002', type: 'Document', name: 'Digital Forensics Report', description: 'Server logs and IP addresses traced to suspects. Fake website registered under shell company.', dateCollected: '2023-07-01', locationCollected: 'Cyber Crime Unit', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2023-07-01T09:00:00Z'], tags: ['digital', 'cyber'], checksum: 'mno345pqr678' },
            { id: 'E003', type: 'Text Note', name: 'Victim Statements Summary', description: '47 victims provided statements confirming fraudulent investment scheme. Common MO: WhatsApp contact, promise of 40% monthly returns.', dateCollected: '2023-06-20', locationCollected: 'Police Station', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2023-06-20T16:00:00Z'], tags: ['victim', 'statements'], checksum: 'stu901vwx234' },
        ],
        witnesses: [
            { id: 'W001', name: 'Sunita Patel', anonymous: false, statement: 'I was contacted via WhatsApp and promised 40% monthly returns. I invested ₹8 lakhs total before realizing the platform stopped responding.', date: '2023-06-15', credibilityScore: 90, aiConsistencyScore: 94, consistencyFlag: 'High Consistency', notes: 'Lead victim, provided detailed account.' },
            { id: 'W002', name: 'Anonymous', anonymous: true, statement: 'I know one of the suspects personally. He bragged about the scheme at a party. Said they were targeting middle-class investors.', date: '2023-07-10', credibilityScore: 72, aiConsistencyScore: 78, consistencyFlag: 'High Consistency', notes: 'Confidential informant, credible.' },
            { id: 'W003', name: 'Deepak Sharma', anonymous: false, statement: 'I am one of the victims. I lost ₹15 lakhs. The website looked completely professional. They sent fake monthly statements showing profits.', date: '2023-06-18', credibilityScore: 85, aiConsistencyScore: 89, consistencyFlag: 'High Consistency', notes: '' },
        ],
        suspects: [
            { id: 'S001', name: 'Aryan Kapoor', age: 38, gender: 'Male', priorRecord: true, priorOffenses: 'Previous fraud (2018, reduced charges)', physicalDescription: '', physicalScore: 82, logicalScore: 90, finalScore: 85.2, alibi: 'No valid alibi for key dates.', alibiVerificationScore: 8, stage: 'Arrested', behavioralProfile: 'Mastermind of operation. High intelligence, calculated risk-taker. Prior fraud history.', reoffenseRisk: 'High', notes: 'CHARGED: 420 IPC, 66D IT Act. Trial pending.', knownAssociates: 'Neha Singh, Rahul Desai' },
            { id: 'S002', name: 'Neha Singh', age: 31, gender: 'Female', priorRecord: false, priorOffenses: '', physicalDescription: '', physicalScore: 70, logicalScore: 78, finalScore: 73.2, alibi: 'Partial alibi. Inconsistencies found.', alibiVerificationScore: 25, stage: 'Arrested', behavioralProfile: 'Managed victim communication and fake platform interface. Accomplice.', reoffenseRisk: 'Medium', notes: 'CHARGED: Accomplice to fraud. Cooperating with prosecution.', knownAssociates: 'Aryan Kapoor' },
            { id: 'S003', name: 'Rahul Desai', age: 44, gender: 'Male', priorRecord: false, priorOffenses: '', physicalDescription: '', physicalScore: 30, logicalScore: 45, finalScore: 36, alibi: 'Strong alibi confirmed by multiple sources.', alibiVerificationScore: 85, stage: 'Cleared', behavioralProfile: 'Peripheral involvement suspected but not proven.', reoffenseRisk: 'Low', notes: 'CLEARED — insufficient evidence. Added to watchlist.', knownAssociates: 'Aryan Kapoor' },
            { id: 'S004', name: 'Unknown Tech Contact', age: null, gender: 'Unknown', priorRecord: false, priorOffenses: '', physicalDescription: 'Technical expertise required. Identity not established.', physicalScore: 20, logicalScore: 30, finalScore: 24, alibi: '', alibiVerificationScore: 0, stage: 'Person of Interest', behavioralProfile: 'Built and maintained the fraudulent platform.', reoffenseRisk: 'Unknown', notes: 'Digital footprint points to overseas operator.', knownAssociates: '' },
        ],
        boardNodes: [], boardConnections: [],
        aiAnalysis: {
            caseSummaryNarrative: 'This case involves a sophisticated multi-layer investment fraud operation targeting middle-class investors in the BKC financial district. The primary suspect Aryan Kapoor orchestrated the scheme with accomplice Neha Singh managing victim relations.',
            suspectRanking: [{ id: 'S001', rank: 1, rationale: 'Mastermind' }, { id: 'S002', rank: 2, rationale: 'Accomplice' }],
            evidenceConflicts: [], missingEvidenceGaps: ['Technical suspect identity not established', 'Full money trail to final destination not mapped'],
            evidenceSufficiencyIndex: 88, recommendedNextSteps: ['Proceed to trial', 'International request for technical suspect'],
            boardConnections: [],
        },
        notes: 'Case resolved. Two arrests made. Trial date set for Q2 2024.',
        reports: [{ id: 'RPT-001', version: 1, generatedAt: '2023-11-20T10:00:00Z', generatedBy: 'Det. James Harlow', status: 'APPROVED', sections: {} }],
        seniorReview: { status: 'approved', comment: 'Thorough investigation. Evidence chain complete. Approved for prosecution.', officer: 'Cmdr. Rachel Voss', badge: 'SR-1102', timestamp: '2023-11-22T14:30:00Z' },
        locked: true,
        createdAt: '2023-06-10T08:00:00Z', updatedAt: '2023-11-22T14:30:00Z',
    },
    {
        id: 'CASE-2024-003', title: 'Marine Drive Serial Killings', type: 'Homicide',
        status: 'Open', priority: true,
        dateFiled: '2024-12-02', incidentDate: '2024-11-28',
        location: 'Marine Drive, Mumbai', lat: 18.944, lng: 72.823,
        description: 'Three bodies found over a 10-day period along the Marine Drive promenade, all male, aged 25-35, strangled with identical ligature marks. A signature playing card (Ace of Spades) was left on each body. Possible serial killer.',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Physical Item', name: 'Ligature – Nylon Cord', description: 'Identical 4mm braided nylon cord recovered from all three victims. Same cut pattern and knot type. Manufacturer traced to Lonavala factory.', dateCollected: '2024-12-01', locationCollected: 'Victim #3 – Marine Drive South', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-12-01T08:00:00Z'], tags: ['physical', 'forensics', 'ligature'], checksum: 'ser001a' },
            { id: 'E002', type: 'Image', name: 'Playing Card – Ace of Spades', description: 'Ace of Spades playing card placed on each victim\'s chest. Cards from same deck (Bicycle brand). Handled with gloves — no prints recovered.', dateCollected: '2024-12-01', locationCollected: 'All three crime scenes', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-12-01T09:30:00Z'], tags: ['signature', 'ritualistic'], checksum: 'ser002b' },
            { id: 'E003', type: 'Document', name: 'Autopsy Report – Victim #1', description: 'COD: Asphyxiation by ligature strangulation. TOD: approx 11pm-1am. No defensive wounds. Trace sedative (Diazepam) in blood. Victim likely incapacitated prior to strangulation.', dateCollected: '2024-11-22', locationCollected: 'City Morgue', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-11-22T14:00:00Z'], tags: ['autopsy', 'medical', 'toxicology'], checksum: 'ser003c' },
            { id: 'E004', type: 'Video', name: 'CCTV – Marine Drive Cam 14', description: 'Grainy footage showing a figure in dark hoodie approaching Victim #2 at 11:47pm. Face not visible. Build: medium, approx 5\'8"-5\'11".', dateCollected: '2024-11-26', locationCollected: 'BMC CCTV Control Room', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-11-27T10:00:00Z'], tags: ['cctv', 'video', 'suspect'], checksum: 'ser004d' },
        ],
        witnesses: [
            { id: 'W001', name: 'Farhan Sheikh', anonymous: false, statement: 'I was walking my dog around 11:30pm near Victim #2 scene. I saw a man in a dark hoodie sitting on the wall. Seemed calm. Didn\'t see much else — it was dark.', date: '2024-11-26', credibilityScore: 60, aiConsistencyScore: 65, consistencyFlag: 'High Consistency', notes: 'Limited visibility. Cooperating.' },
            { id: 'W002', name: 'Anonymous', anonymous: true, statement: 'I work night shifts at a nearby hotel. I\'ve seen a man matching that description multiple nights over the past month. Always alone, always late. He sometimes sits near Chowpatty and watches the sea.', date: '2024-12-01', credibilityScore: 55, aiConsistencyScore: 58, consistencyFlag: 'Minor Discrepancies', notes: 'Anonymous tip line. Some details vague.' },
            { id: 'W003', name: 'Dr. Kavita Rao', anonymous: false, statement: 'The ligature pattern and sedation method indicate a killer with some medical or anatomical knowledge. The consistency across victims is highly deliberate.', date: '2024-12-02', credibilityScore: 95, aiConsistencyScore: 97, consistencyFlag: 'High Consistency', notes: 'Forensic consultant, expert witness.' },
        ],
        suspects: [
            { id: 'S001', name: 'Nikhil Deshpande', age: 32, gender: 'Male', priorRecord: true, priorOffenses: 'Domestic violence (2020), assault (2022)', physicalDescription: '5\'9", lean build, short hair, usually wears dark clothing. Former hospital orderly.', physicalScore: 62, logicalScore: 74, finalScore: 67.2, alibi: 'Says he was at home watching TV each night. Lives alone. No corroboration.', alibiVerificationScore: 15, stage: 'Primary Suspect', behavioralProfile: 'Former hospital worker with knowledge of sedatives. History of violent behavior. Loner profile fits serial offender pattern.', reoffenseRisk: 'High', notes: 'Owns nylon cord similar to ligature. Browser history showed interest in true crime forums. Access to Diazepam through former employer.', knownAssociates: '' },
            { id: 'S002', name: 'Rohit Bhandari', age: 28, gender: 'Male', priorRecord: false, priorOffenses: '', physicalDescription: '5\'11", heavier build, beard', physicalScore: 40, logicalScore: 35, finalScore: 38, alibi: 'Confirmed at nightclub for Victim #1 and #3 dates. Victim #2 date unaccounted.', alibiVerificationScore: 60, stage: 'Under Investigation', behavioralProfile: 'Knows Victim #1 through gym. Partial alibi gaps raise questions.', reoffenseRisk: 'Low', notes: 'Connection to Victim #1 — same gym membership.', knownAssociates: '' },
        ],
        boardNodes: [
            { id: 'SN-S001', type: 'suspect', label: 'Nikhil Deshpande', subLabel: 'Score: 67.2', x: 150, y: 80, refId: 'S001' },
            { id: 'SN-S002', type: 'suspect', label: 'Rohit Bhandari', subLabel: 'Score: 38', x: 450, y: 80, refId: 'S002' },
            { id: 'SN-E001', type: 'evidence', label: 'Nylon Cord', subLabel: 'Physical Item', x: 100, y: 300, refId: 'E001' },
            { id: 'SN-E002', type: 'evidence', label: 'Ace of Spades', subLabel: 'Signature Card', x: 350, y: 300, refId: 'E002' },
            { id: 'SN-E004', type: 'evidence', label: 'CCTV Footage', subLabel: 'Video', x: 600, y: 300, refId: 'E004' },
            { id: 'SN-W003', type: 'witness', label: 'Dr. K. Rao', subLabel: 'Credibility: 95', x: 600, y: 80, refId: 'W003' },
        ],
        boardConnections: [
            { id: 'conn-001', from: 'SN-S001', to: 'SN-E001', label: 'Owns similar cord', strength: 'strong', source: 'manual' },
            { id: 'conn-002', from: 'SN-S001', to: 'SN-E004', label: 'Build matches CCTV', strength: 'medium', source: 'ai' },
            { id: 'conn-003', from: 'SN-W003', to: 'SN-E001', label: 'Expert confirms pattern', strength: 'strong', source: 'manual' },
            { id: 'conn-004', from: 'SN-E001', to: 'SN-E002', label: 'Same MO at all scenes', strength: 'strong', source: 'ai' },
        ],
        aiAnalysis: null, notes: 'Highest priority case. Media blackout requested. Behavioral profiler from CBI invited. Possibility of more victims not yet discovered.',
        reports: [], seniorReview: null, locked: false,
        createdAt: '2024-12-02T07:00:00Z', updatedAt: '2024-12-05T18:00:00Z',
    },
    {
        id: 'CASE-2024-004', title: 'Powai Kidnapping – Ransom Demand', type: 'Kidnapping',
        status: 'Under Review', priority: true,
        dateFiled: '2024-12-10', incidentDate: '2024-12-08',
        location: 'Hiranandani Gardens, Powai, Mumbai', lat: 19.119, lng: 72.908,
        description: 'Anika Malhotra, 22, college student, abducted from parking lot of Hiranandani residential complex at approx 9pm. Ransom demand of ₹2Cr received via encrypted messaging app (Signal). Father is industrialist Vikram Malhotra.',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Video', name: 'Parking Lot CCTV', description: 'Footage shows white Innova (MH-04-DK-XXXX) pulling up beside victim. Two males dragged victim into rear seat. Victim seen resisting briefly. Vehicle departed eastbound within 40 seconds.', dateCollected: '2024-12-09', locationCollected: 'Hiranandani Security Office', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-12-09T06:00:00Z'], tags: ['cctv', 'abduction', 'vehicle'], checksum: 'kid001a' },
            { id: 'E002', type: 'Audio', name: 'Ransom Call Recording', description: 'Voice-disguised call demanding ₹2Cr. Caller used voice modulator. Background ambient noise suggests semi-rural location — roosters, distant traffic, possible construction.', dateCollected: '2024-12-09', locationCollected: 'Malhotra Residence', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-12-09T11:00:00Z'], tags: ['audio', 'ransom', 'voice'], checksum: 'kid002b' },
            { id: 'E003', type: 'Document', name: 'Cell Tower Triangulation Report', description: 'Ransom call originated from cell tower cluster near Karjat (approx 80km from Mumbai). Burner phone used — IMEI traced to bulk purchase in Navi Mumbai.', dateCollected: '2024-12-10', locationCollected: 'Telecom Records', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-12-10T09:00:00Z'], tags: ['digital', 'location', 'telecom'], checksum: 'kid003c' },
            { id: 'E004', type: 'Text Note', name: 'Victim\'s Phone Analysis', description: 'Last known location: Hiranandani parking B2. Recent messages show she was meeting someone named "R" at 9pm. Contact "R" is an unregistered number.', dateCollected: '2024-12-09', locationCollected: 'Cyber Lab', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-12-09T15:00:00Z'], tags: ['digital', 'phone', 'contact'], checksum: 'kid004d' },
        ],
        witnesses: [
            { id: 'W001', name: 'Ramesh (Security Guard)', anonymous: false, statement: 'I heard a woman scream briefly around 9:10pm. By the time I reached B2 level, a white SUV was speeding out. I noted partial plate MH-04-DK. Two males inside, one driving.', date: '2024-12-08', credibilityScore: 82, aiConsistencyScore: 85, consistencyFlag: 'High Consistency', notes: 'On duty during abduction. Responsive and cooperative.' },
            { id: 'W002', name: 'Priya Nair', anonymous: false, statement: 'Anika told me earlier that day she was meeting someone new she connected with online. She seemed excited but also slightly nervous. She didn\'t share a name — just said "R".', date: '2024-12-09', credibilityScore: 88, aiConsistencyScore: 90, consistencyFlag: 'High Consistency', notes: 'Victim\'s college roommate. Close friend.' },
            { id: 'W003', name: 'Anonymous', anonymous: true, statement: 'I saw a white Innova with two men parked near exit gate around 8:45pm. They seemed to be waiting. One was on his phone constantly.', date: '2024-12-09', credibilityScore: 62, aiConsistencyScore: 67, consistencyFlag: 'High Consistency', notes: 'Resident who did not want to be identified.' },
        ],
        suspects: [
            { id: 'S001', name: 'Suraj Yadav', age: 27, gender: 'Male', priorRecord: true, priorOffenses: 'Extortion (2021), intimidation (2023)', physicalDescription: '5\'10", stocky build, buzz cut, scar on chin', physicalScore: 70, logicalScore: 75, finalScore: 72, alibi: 'Phone was off during the incident window. No alibi.', alibiVerificationScore: 10, stage: 'Primary Suspect', behavioralProfile: 'Known enforcer for local gang. Has carried out extortion before. Physical profile matches CCTV assailant #1.', reoffenseRisk: 'High', notes: 'Vehicle registered to his cousin. Phone records show contact with Karjat-area burner number.', knownAssociates: 'Irfan Shaikh' },
            { id: 'S002', name: 'Irfan Shaikh', age: 30, gender: 'Male', priorRecord: true, priorOffenses: 'Car theft (2020), robbery (2022)', physicalDescription: '5\'7", thin, mustache, dark complexion', physicalScore: 55, logicalScore: 62, finalScore: 58, alibi: 'Claims was at his sister\'s house. Sister confirms but seems rehearsed.', alibiVerificationScore: 30, stage: 'Under Investigation', behavioralProfile: 'Likely driver/accomplice. Prior vehicle theft suggests expertise in vehicle roles.', reoffenseRisk: 'Medium', notes: 'Associate of Yadav. GPS on his personal phone places him near Hiranandani at 8:30pm.', knownAssociates: 'Suraj Yadav' },
            { id: 'S003', name: 'Contact "R" (Unknown)', age: null, gender: 'Unknown', priorRecord: false, priorOffenses: '', physicalDescription: 'Unknown. Online contact of victim. Possibly catfish identity used to lure victim.', physicalScore: 5, logicalScore: 50, finalScore: 23, alibi: '', alibiVerificationScore: 0, stage: 'Person of Interest', behavioralProfile: 'May be the planner or may be another persona of an existing suspect. Lured victim to parking lot.', reoffenseRisk: 'Unknown', notes: 'Unregistered phone number. Active only for 2 weeks before abduction. Likely a disposable identity.', knownAssociates: '' },
        ],
        boardNodes: [
            { id: 'SN-S001', type: 'suspect', label: 'Suraj Yadav', subLabel: 'Score: 72', x: 150, y: 80, refId: 'S001' },
            { id: 'SN-S002', type: 'suspect', label: 'Irfan Shaikh', subLabel: 'Score: 58', x: 400, y: 80, refId: 'S002' },
            { id: 'SN-E001', type: 'evidence', label: 'CCTV Footage', subLabel: 'Video', x: 100, y: 320, refId: 'E001' },
            { id: 'SN-E003', type: 'evidence', label: 'Cell Tower Data', subLabel: 'Document', x: 350, y: 320, refId: 'E003' },
            { id: 'SN-W001', type: 'witness', label: 'Ramesh', subLabel: 'Credibility: 82', x: 600, y: 200, refId: 'W001' },
        ],
        boardConnections: [
            { id: 'conn-001', from: 'SN-S001', to: 'SN-S002', label: 'Known Associates', strength: 'strong', source: 'manual' },
            { id: 'conn-002', from: 'SN-S001', to: 'SN-E001', label: 'Matches CCTV build', strength: 'strong', source: 'ai' },
            { id: 'conn-003', from: 'SN-S001', to: 'SN-E003', label: 'Phone linked to area', strength: 'medium', source: 'ai' },
            { id: 'conn-004', from: 'SN-W001', to: 'SN-E001', label: 'Confirms plate', strength: 'medium', source: 'manual' },
        ],
        aiAnalysis: null, notes: 'Time-critical case. Anti-kidnapping unit activated. Negotiator assigned. Father instructed not to pay yet. Tracing burner phone location actively.',
        reports: [], seniorReview: null, locked: false,
        createdAt: '2024-12-10T06:00:00Z', updatedAt: '2024-12-12T20:00:00Z',
    },
    {
        id: 'CASE-2024-005', title: 'HealthNet Data Breach', type: 'Cybercrime',
        status: 'Open', priority: false,
        dateFiled: '2024-11-05', incidentDate: '2024-10-28',
        location: 'Andheri East, Mumbai', lat: 19.119, lng: 72.847,
        description: 'Major data breach at HealthNet India Pvt. Ltd. — personal health records of 2.3 lakh patients exfiltrated and listed for sale on dark web marketplace. Exploited unpatched VPN vulnerability. Insider involvement suspected.',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Document', name: 'Server Access Logs', description: 'Logs show unauthorized VPN login from IP 185.220.xx.xx (Tor exit node) on Oct 28 at 2:17am IST. Session lasted 4 hours. 12GB data exfiltrated via encrypted tunnel.', dateCollected: '2024-11-01', locationCollected: 'HealthNet IT Department', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-11-01T10:00:00Z'], tags: ['digital', 'logs', 'network'], checksum: 'cyb001a' },
            { id: 'E002', type: 'Document', name: 'Dark Web Listing Screenshot', description: 'Data listed on "DarkLeaks" marketplace for 5 BTC (~₹35L). Listing includes sample records with Aadhaar numbers, medical history, insurance details. Seller handle: "ghost_rx".', dateCollected: '2024-11-03', locationCollected: 'Cyber Crime Unit', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-11-03T14:00:00Z'], tags: ['darkweb', 'evidence', 'data'], checksum: 'cyb002b' },
            { id: 'E003', type: 'Text Note', name: 'Employee Access Review', description: 'Internal audit revealed that VPN credentials used belonged to Deepak Verma (System Admin). Verma claims his credentials were phished. Email analysis shows he clicked a spoofed IT email on Oct 25.', dateCollected: '2024-11-04', locationCollected: 'HealthNet HR', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-11-04T16:00:00Z'], tags: ['insider', 'phishing', 'credentials'], checksum: 'cyb003c' },
            { id: 'E004', type: 'Document', name: 'Digital Forensics – Verma Workstation', description: 'Forensic image of Verma\'s workstation shows keylogger malware installed on Oct 26 (one day after phishing click). Malware variant: "Phantom Stealer v2.1", commonly sold on Russian forums.', dateCollected: '2024-11-06', locationCollected: 'Cyber Lab', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-11-06T11:00:00Z'], tags: ['malware', 'forensics', 'digital'], checksum: 'cyb004d' },
        ],
        witnesses: [
            { id: 'W001', name: 'Deepak Verma', anonymous: false, statement: 'I received an email from what I thought was our IT department asking me to verify my VPN credentials on a portal. I entered them. I had no idea it was fake. I did not share my credentials with anyone intentionally.', date: '2024-11-04', credibilityScore: 65, aiConsistencyScore: 70, consistencyFlag: 'Minor Discrepancies', notes: 'Victim of phishing or possible insider? Under investigation.' },
            { id: 'W002', name: 'Sneha Iyer (IT Head)', anonymous: false, statement: 'Our VPN appliance was running firmware from March 2023 — it had a known vulnerability (CVE-2023-46805). We had a patch scheduled for November but the breach happened first. No internal IT email was sent on Oct 25.', date: '2024-11-05', credibilityScore: 92, aiConsistencyScore: 94, consistencyFlag: 'High Consistency', notes: 'Cooperating fully. Provided all logs.' },
        ],
        suspects: [
            { id: 'S001', name: '"ghost_rx" (Dark Web Handle)', age: null, gender: 'Unknown', priorRecord: false, priorOffenses: '', physicalDescription: 'Online-only identity. Linked to 3 other data breach listings in past year across SE Asia.', physicalScore: 0, logicalScore: 85, finalScore: 34, alibi: '', alibiVerificationScore: 0, stage: 'Person of Interest', behavioralProfile: 'Sophisticated threat actor with expertise in healthcare data. Likely part of an organized cybercrime group.', reoffenseRisk: 'High', notes: 'Handle active on DarkLeaks since Jan 2024. Previously sold data from hospitals in Thailand, Indonesia.', knownAssociates: '' },
            { id: 'S002', name: 'Deepak Verma', age: 35, gender: 'Male', priorRecord: false, priorOffenses: '', physicalDescription: 'System administrator at HealthNet. 6 years employment.', physicalScore: 10, logicalScore: 45, finalScore: 24, alibi: 'Claims he was unaware of the breach until IT flagged it. Cooperating but some inconsistencies in timeline.', alibiVerificationScore: 50, stage: 'Under Investigation', behavioralProfile: 'May be a genuine phishing victim or may have facilitated access knowingly. Financial records show recent large credit card debt.', reoffenseRisk: 'Low', notes: 'Under financial stress — motive unclear but possible. Passed initial polygraph (inconclusive on two questions).', knownAssociates: '' },
        ],
        boardNodes: [
            { id: 'SN-S001', type: 'suspect', label: '"ghost_rx"', subLabel: 'Score: 34', x: 200, y: 100, refId: 'S001' },
            { id: 'SN-S002', type: 'suspect', label: 'Deepak Verma', subLabel: 'Score: 24', x: 500, y: 100, refId: 'S002' },
            { id: 'SN-E001', type: 'evidence', label: 'Server Logs', subLabel: 'Document', x: 100, y: 320, refId: 'E001' },
            { id: 'SN-E002', type: 'evidence', label: 'Dark Web Listing', subLabel: 'Document', x: 400, y: 320, refId: 'E002' },
            { id: 'SN-W002', type: 'witness', label: 'Sneha Iyer', subLabel: 'Credibility: 92', x: 650, y: 200, refId: 'W002' },
        ],
        boardConnections: [
            { id: 'conn-001', from: 'SN-S001', to: 'SN-E002', label: 'Seller of data', strength: 'strong', source: 'ai' },
            { id: 'conn-002', from: 'SN-S002', to: 'SN-E001', label: 'Credentials used', strength: 'strong', source: 'manual' },
            { id: 'conn-003', from: 'SN-W002', to: 'SN-E001', label: 'Confirmed vulnerability', strength: 'medium', source: 'manual' },
        ],
        aiAnalysis: null, notes: 'CERT-In notified. Working with international cyber agencies. Dark web monitoring active for data resale.',
        reports: [], seniorReview: null, locked: false,
        createdAt: '2024-11-05T08:00:00Z', updatedAt: '2024-11-10T16:00:00Z',
    },
    {
        id: 'CASE-2024-006', title: 'Navi Mumbai Drug Trafficking Ring', type: 'Drug Offense',
        status: 'Under Review', priority: true,
        dateFiled: '2024-09-18', incidentDate: '2024-09-15',
        location: 'Vashi, Navi Mumbai', lat: 19.077, lng: 72.998,
        description: 'Major drug trafficking operation busted at Vashi warehouse. 45kg of methamphetamine seized (street value ₹18Cr). Distribution network spans Mumbai, Pune, and Goa. International supply chain suspected via Sri Lanka maritime route.',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Physical Item', name: 'Seized Methamphetamine – 45kg', description: '45 kilograms of crystal methamphetamine in 90 vacuum-sealed 500g packages. Lab-tested at 92% purity. Street value estimated at ₹18 Crore.', dateCollected: '2024-09-16', locationCollected: 'Vashi Warehouse Unit 14', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-09-16T04:30:00Z', 'Transferred to NCB Evidence Locker at 2024-09-16T12:00:00Z'], tags: ['narcotics', 'seizure', 'physical'], checksum: 'drg001a' },
            { id: 'E002', type: 'Document', name: 'Warehouse Lease Records', description: 'Warehouse leased under shell company "BlueStar Logistics". Company registered 4 months ago to Faizal Qureshi using forged documents. No legitimate business activity.', dateCollected: '2024-09-17', locationCollected: 'Registrar Office', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-09-17T10:00:00Z'], tags: ['financial', 'property', 'shell-company'], checksum: 'drg002b' },
            { id: 'E003', type: 'Text Note', name: 'Informant Intelligence Report', description: 'CI-19 reports the shipment arrived via fishing trawler at Uran port 5 days prior. Shipment originated from Colombo via sea. Faizal Qureshi is the local handler. Boss is someone called "Pasha" — identity unknown.', dateCollected: '2024-09-14', locationCollected: 'Confidential', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-09-14T20:00:00Z'], tags: ['intelligence', 'confidential', 'informant'], checksum: 'drg003c' },
            { id: 'E004', type: 'Document', name: 'Phone Records – Qureshi', description: 'Call records show 47 calls to a Sri Lankan number (+94-77-XXXXXXX) over 3 months. Also 12 calls to Goa-based number linked to known dealer Vinay Shetty.', dateCollected: '2024-09-18', locationCollected: 'Telecom Records', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-09-18T09:00:00Z'], tags: ['telecom', 'phone-records', 'international'], checksum: 'drg004d' },
            { id: 'E005', type: 'Image', name: 'Surveillance Photos – Warehouse', description: 'Three weeks of surveillance photos showing Qureshi, associates, and delivery vehicles entering/exiting warehouse at irregular hours (2am-5am).', dateCollected: '2024-09-15', locationCollected: 'Surveillance Team', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-09-15T22:00:00Z'], tags: ['surveillance', 'photos', 'suspects'], checksum: 'drg005e' },
        ],
        witnesses: [
            { id: 'W001', name: 'CI-19 (Confidential Informant)', anonymous: true, statement: 'Faizal runs the distribution for someone bigger. He calls his boss "Pasha". Products come by sea from Lanka. Faizal has been using this warehouse for at least 3 months. He has 4-5 runners who distribute in Mumbai and Pune.', date: '2024-09-14', credibilityScore: 78, aiConsistencyScore: 82, consistencyFlag: 'High Consistency', notes: 'Established CI with 3+ years track record. Previously reliable.' },
            { id: 'W002', name: 'Manoj Patil', anonymous: false, statement: 'I work at the adjacent warehouse. I noticed unusual activity — vans coming and going at 3-4am, always different drivers. Strong chemical smell sometimes. I reported it to police a month ago.', date: '2024-09-16', credibilityScore: 85, aiConsistencyScore: 87, consistencyFlag: 'High Consistency', notes: 'Neighboring warehouse worker. Filed complaint 30 days before raid.' },
        ],
        suspects: [
            { id: 'S001', name: 'Faizal Qureshi', age: 41, gender: 'Male', priorRecord: true, priorOffenses: 'Drug possession (2018), smuggling (2020 — acquitted)', physicalDescription: '5\'8", heavy build, beard, usually wears kurta', physicalScore: 90, logicalScore: 88, finalScore: 89.2, alibi: 'Arrested at warehouse during raid. No alibi needed — caught in possession.', alibiVerificationScore: 0, stage: 'Arrested', behavioralProfile: 'Mid-level operator in larger drug syndicate. Handles local distribution and warehouse logistics. Known to authorities.', reoffenseRisk: 'High', notes: 'ARRESTED on scene. 45kg found in his leased warehouse. Phone records link to international supply chain. Refusing to name "Pasha".', knownAssociates: 'Vinay Shetty, "Pasha" (unknown)' },
            { id: 'S002', name: 'Vinay Shetty', age: 36, gender: 'Male', priorRecord: true, priorOffenses: 'Drug dealing (2019, 2022)', physicalDescription: '6\'0", slim, clean-shaven, tattoo on neck', physicalScore: 65, logicalScore: 70, finalScore: 67, alibi: 'Claims he was in Goa. Phone records contradict — shows him in Navi Mumbai on Sept 14.', alibiVerificationScore: 18, stage: 'Under Investigation', behavioralProfile: 'Goa-based dealer. Distribution arm for western corridor (Mumbai-Goa route).', reoffenseRisk: 'High', notes: 'Known dealer. Phone linked to Qureshi. Surveillance shows him visiting warehouse twice in past month.', knownAssociates: 'Faizal Qureshi' },
            { id: 'S003', name: '"Pasha" (Unknown Identity)', age: null, gender: 'Unknown', priorRecord: false, priorOffenses: '', physicalDescription: 'Identity completely unknown. Referred to only by alias. Suspected head of Lanka-Mumbai drug pipeline.', physicalScore: 0, logicalScore: 60, finalScore: 24, alibi: '', alibiVerificationScore: 0, stage: 'Person of Interest', behavioralProfile: 'Syndicate head operating from overseas or remote location. Highly insulated with multiple layers of operatives.', reoffenseRisk: 'High', notes: 'Priority target for NCB. No photo, no physical description. Only referenced in informant intelligence and intercepted communications.', knownAssociates: 'Faizal Qureshi (handler)' },
        ],
        boardNodes: [
            { id: 'SN-S001', type: 'suspect', label: 'Faizal Qureshi', subLabel: 'Score: 89.2', x: 150, y: 80, refId: 'S001' },
            { id: 'SN-S002', type: 'suspect', label: 'Vinay Shetty', subLabel: 'Score: 67', x: 400, y: 80, refId: 'S002' },
            { id: 'SN-S003', type: 'suspect', label: '"Pasha"', subLabel: 'Score: 24', x: 650, y: 80, refId: 'S003' },
            { id: 'SN-E001', type: 'evidence', label: '45kg Meth Seized', subLabel: 'Physical Item', x: 100, y: 320, refId: 'E001' },
            { id: 'SN-E004', type: 'evidence', label: 'Phone Records', subLabel: 'Document', x: 400, y: 320, refId: 'E004' },
            { id: 'SN-W001', type: 'witness', label: 'CI-19', subLabel: 'Credibility: 78', x: 650, y: 320, refId: 'W001' },
        ],
        boardConnections: [
            { id: 'conn-001', from: 'SN-S001', to: 'SN-E001', label: 'Found in possession', strength: 'strong', source: 'manual' },
            { id: 'conn-002', from: 'SN-S001', to: 'SN-S002', label: 'Phone contact', strength: 'strong', source: 'ai' },
            { id: 'conn-003', from: 'SN-S001', to: 'SN-S003', label: 'Reports to Pasha', strength: 'medium', source: 'ai' },
            { id: 'conn-004', from: 'SN-S003', to: 'SN-E004', label: 'Sri Lanka calls', strength: 'medium', source: 'ai' },
            { id: 'conn-005', from: 'SN-W001', to: 'SN-S003', label: 'Identified Pasha', strength: 'medium', source: 'manual' },
        ],
        aiAnalysis: null, notes: 'NCB joint operation. Interpol request filed for Sri Lanka connection. Qureshi in custody — interrogation ongoing. Maritime patrol alerted for Uran port.',
        reports: [], seniorReview: null, locked: false,
        createdAt: '2024-09-18T04:00:00Z', updatedAt: '2024-09-25T18:00:00Z',
    },
    {
        id: 'CASE-2024-007', title: 'Juhu Nightclub Assault', type: 'Assault',
        status: 'Closed', priority: false,
        dateFiled: '2024-08-12', incidentDate: '2024-08-10',
        location: 'Juhu Tara Road, Mumbai', lat: 19.098, lng: 72.826,
        description: 'Aggravated assault at Skyline Lounge nightclub. Victim Arjun Thakur (28) suffered skull fracture and broken jaw after altercation with group of 4. CCTV shows unprovoked attack. One attacker identified via social media.',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Video', name: 'Nightclub CCTV – Interior', description: 'Clear footage showing group of 4 males initiating unprovoked attack on victim at 1:42am. Primary attacker threw first punch, followed by kicks while victim was on the ground. Duration: 45 seconds before bouncers intervened.', dateCollected: '2024-08-11', locationCollected: 'Skyline Lounge', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-08-11T09:00:00Z'], tags: ['cctv', 'assault', 'video'], checksum: 'ast001a' },
            { id: 'E002', type: 'Document', name: 'Medical Report – Victim', description: 'Victim sustained: Linear skull fracture (right parietal), mandibular fracture (left), multiple contusions. Admitted to Lilavati Hospital. Prognosis: Full recovery expected, 6-8 week rehabilitation.', dateCollected: '2024-08-11', locationCollected: 'Lilavati Hospital', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-08-11T14:00:00Z'], tags: ['medical', 'injury', 'victim'], checksum: 'ast002b' },
            { id: 'E003', type: 'Image', name: 'Social Media Identification', description: 'Instagram post by @karan.rocks96 showing group at Skyline Lounge same night. Tagged individuals match CCTV faces. Post since deleted but screenshot preserved.', dateCollected: '2024-08-12', locationCollected: 'Cyber Investigation', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2024-08-12T11:00:00Z'], tags: ['social-media', 'identification', 'digital'], checksum: 'ast003c' },
        ],
        witnesses: [
            { id: 'W001', name: 'Manish Kapoor (Bouncer)', anonymous: false, statement: 'I saw the group of 4 getting aggressive at the bar. One of them bumped into the victim, then suddenly punched him without warning. The others joined in. We pulled them apart within a minute but the victim was already bleeding badly.', date: '2024-08-11', credibilityScore: 90, aiConsistencyScore: 92, consistencyFlag: 'High Consistency', notes: 'On-duty bouncer. Intervened physically.' },
            { id: 'W002', name: 'Tanya Oberoi', anonymous: false, statement: 'I was at the next table. The victim wasn\'t doing anything — he was just standing at the bar. The main attacker seemed drunk and aggressive. It was completely one-sided.', date: '2024-08-11', credibilityScore: 85, aiConsistencyScore: 88, consistencyFlag: 'High Consistency', notes: 'Patron. Clear line of sight to incident.' },
        ],
        suspects: [
            { id: 'S001', name: 'Karan Mehra', age: 28, gender: 'Male', priorRecord: true, priorOffenses: 'Drunk driving (2022), public nuisance (2023)', physicalDescription: '6\'1", athletic build, styled hair, visible on CCTV as primary attacker', physicalScore: 95, logicalScore: 90, finalScore: 93, alibi: 'Arrested — identified via social media and CCTV. Confessed during interrogation.', alibiVerificationScore: 0, stage: 'Arrested', behavioralProfile: 'Aggressive personality with history of alcohol-fueled incidents. Initiator of the attack.', reoffenseRisk: 'High', notes: 'CHARGED: Section 325, 326, 34 IPC. Bail granted with conditions.', knownAssociates: 'Sahil Joshi, Aditya Rawat, Kunal Patil' },
            { id: 'S002', name: 'Sahil Joshi', age: 27, gender: 'Male', priorRecord: false, priorOffenses: '', physicalDescription: '5\'9", medium build', physicalScore: 70, logicalScore: 65, finalScore: 68, alibi: 'Arrested. Claimed he was trying to stop the fight — contradicted by CCTV showing active participation.', alibiVerificationScore: 5, stage: 'Arrested', behavioralProfile: 'Follower personality. Participated but did not initiate.', reoffenseRisk: 'Medium', notes: 'CHARGED: Section 325, 34 IPC. CCTV clearly shows him kicking victim.', knownAssociates: 'Karan Mehra' },
        ],
        boardNodes: [
            { id: 'SN-S001', type: 'suspect', label: 'Karan Mehra', subLabel: 'Score: 93', x: 200, y: 100, refId: 'S001' },
            { id: 'SN-S002', type: 'suspect', label: 'Sahil Joshi', subLabel: 'Score: 68', x: 500, y: 100, refId: 'S002' },
            { id: 'SN-E001', type: 'evidence', label: 'Club CCTV', subLabel: 'Video', x: 200, y: 320, refId: 'E001' },
            { id: 'SN-E003', type: 'evidence', label: 'Instagram Post', subLabel: 'Image', x: 500, y: 320, refId: 'E003' },
            { id: 'SN-W001', type: 'witness', label: 'M. Kapoor', subLabel: 'Credibility: 90', x: 350, y: 200, refId: 'W001' },
        ],
        boardConnections: [
            { id: 'conn-001', from: 'SN-S001', to: 'SN-E001', label: 'Caught on CCTV', strength: 'strong', source: 'manual' },
            { id: 'conn-002', from: 'SN-S001', to: 'SN-E003', label: 'Tagged in post', strength: 'strong', source: 'manual' },
            { id: 'conn-003', from: 'SN-S001', to: 'SN-S002', label: 'Attacked together', strength: 'strong', source: 'ai' },
            { id: 'conn-004', from: 'SN-W001', to: 'SN-E001', label: 'Confirms timeline', strength: 'medium', source: 'manual' },
        ],
        aiAnalysis: {
            caseSummaryNarrative: 'An unprovoked aggravated assault at Skyline Lounge in Juhu resulting in severe injuries to the victim. The primary attacker Karan Mehra and accomplice Sahil Joshi were identified through CCTV footage and social media evidence, subsequently arrested and charged.',
            suspectRanking: [{ id: 'S001', rank: 1, rationale: 'Primary attacker, initiated assault' }, { id: 'S002', rank: 2, rationale: 'Active participant in group assault' }],
            evidenceConflicts: [], missingEvidenceGaps: ['Two additional attackers not yet charged'],
            evidenceSufficiencyIndex: 94, recommendedNextSteps: ['Identify and charge remaining 2 suspects', 'Victim impact statement for prosecution'],
            boardConnections: [],
        },
        notes: 'Case closed for primary suspects. Two additional attackers (Aditya Rawat, Kunal Patil) identified but absconding. Lookout notice issued.',
        reports: [{ id: 'RPT-001', version: 1, generatedAt: '2024-09-05T10:00:00Z', generatedBy: 'Det. James Harlow', status: 'APPROVED', sections: {} }],
        seniorReview: { status: 'approved', comment: 'Strong evidence. Prosecution-ready for Mehra and Joshi. Continue pursuit of remaining suspects.', officer: 'Cmdr. Rachel Voss', badge: 'SR-1102', timestamp: '2024-09-08T14:00:00Z' },
        locked: true,
        createdAt: '2024-08-12T08:00:00Z', updatedAt: '2024-09-08T14:00:00Z',
    },
    {
        id: 'CASE-2025-008', title: 'Dadar Jewelry Store Murder', type: 'Homicide',
        status: 'Open', priority: true,
        dateFiled: '2025-01-10', incidentDate: '2025-01-09',
        location: 'Dadar West, Mumbai', lat: 19.018, lng: 72.843,
        description: 'Owner of Shree Jewellers, Ramesh Agarwal (58), found dead behind counter at 7:30am by staff. COD: Blunt force trauma to skull. Safe was opened — ₹85L in gold missing. CCTV hard drive removed. Fingerprints of former employee Santosh Jadhav found on safe handle and murder weapon (brass statue). Jadhav was fired 2 weeks ago after caught stealing and had sent threatening messages to victim.',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Physical Item', name: 'Murder Weapon – Brass Ganesh Statue', description: 'Heavy brass statue (3.2kg) recovered near body with blood and hair matching victim. Fingerprints of Santosh Jadhav identified on base. Blood spatter pattern confirms weapon used in attack.', dateCollected: '2025-01-09', locationCollected: 'Behind counter, Shree Jewellers', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-01-09T09:00:00Z'], tags: ['weapon', 'fingerprints', 'forensics'], checksum: 'jw001a' },
            { id: 'E002', type: 'Document', name: 'Fingerprint Analysis Report', description: 'Latent fingerprints on safe handle, murder weapon, and rear door match Santosh Jadhav (ID confirmed via criminal database). No other unidentified prints found at scene.', dateCollected: '2025-01-09', locationCollected: 'Forensics Lab', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-01-09T16:00:00Z'], tags: ['fingerprints', 'forensics', 'match'], checksum: 'jw002b' },
            { id: 'E003', type: 'Document', name: 'Threatening WhatsApp Messages', description: 'Victim\'s phone contains 14 threatening messages from Jadhav between Dec 28 – Jan 8. Messages include: "You will regret firing me", "I know the safe code", "I will take what is mine". Last message sent 6 hours before murder.', dateCollected: '2025-01-09', locationCollected: 'Victim\'s Phone', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-01-09T12:00:00Z'], tags: ['digital', 'threats', 'motive'], checksum: 'jw003c' },
            { id: 'E004', type: 'Image', name: 'Neighboring Shop CCTV', description: 'Camera from adjacent paan shop shows Jadhav entering Shree Jewellers rear door at 11:47pm on Jan 8 and leaving at 12:23am Jan 9 carrying a large bag. Face clearly visible under streetlight.', dateCollected: '2025-01-10', locationCollected: 'Adjacent Shop', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-01-10T10:00:00Z'], tags: ['cctv', 'identification', 'timeline'], checksum: 'jw004d' },
            { id: 'E005', type: 'Text Note', name: 'Employment Termination Record', description: 'Jadhav was employed for 3 years, terminated on Dec 26 for stealing ₹2.3L worth of gold chains. He knew the safe combination, store layout, and CCTV system locations.', dateCollected: '2025-01-10', locationCollected: 'Store Records', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-01-10T11:00:00Z'], tags: ['employment', 'motive', 'access'], checksum: 'jw005e' },
        ],
        witnesses: [
            { id: 'W001', name: 'Pradeep Sharma (Staff)', anonymous: false, statement: 'I found the body at 7:30am. The rear door was forced open. The safe was empty. Santosh knew the safe code — he used to open it daily. After being fired, he came to the shop twice shouting at sir and threatening him.', date: '2025-01-09', credibilityScore: 92, aiConsistencyScore: 94, consistencyFlag: 'High Consistency', notes: 'First person on scene. 5 years at store.' },
            { id: 'W002', name: 'Neeta Agarwal (Victim\'s Wife)', anonymous: false, statement: 'My husband was scared of Santosh after the firing. Santosh called our home phone 3 times making threats. My husband filed a police complaint on Jan 3 but no action was taken. Santosh knew everything about the store.', date: '2025-01-09', credibilityScore: 90, aiConsistencyScore: 92, consistencyFlag: 'High Consistency', notes: 'Victim\'s wife. Confirms prior threats and complaints.' },
            { id: 'W003', name: 'Raju (Paan Shop Owner)', anonymous: false, statement: 'I reviewed my CCTV after police asked. I clearly saw Santosh — I know him well, he used to buy cigarettes from me daily. He entered the back door late at night and came out 35 minutes later with a heavy bag.', date: '2025-01-10', credibilityScore: 88, aiConsistencyScore: 90, consistencyFlag: 'High Consistency', notes: 'Neighboring shopkeeper. Personally knows suspect.' },
        ],
        suspects: [
            { id: 'S001', name: 'Santosh Jadhav', age: 31, gender: 'Male', priorRecord: true, priorOffenses: 'Petty theft (2019), assault (2021)', physicalDescription: '5\'9", medium build, short hair, moustache, tattoo on right wrist', physicalScore: 88, logicalScore: 92, finalScore: 89.6, alibi: 'Claims he was sleeping at home. Lives alone. No witnesses to confirm.', alibiVerificationScore: 8, stage: 'Primary Suspect', behavioralProfile: 'Fired employee with strong motive — revenge and financial gain. Had insider knowledge of store security and safe combination. Escalating threatening behavior.', reoffenseRisk: 'High', notes: 'Fingerprints on weapon and safe. CCTV places him at scene. Threatening messages establish motive. Knew safe code and store layout.', knownAssociates: '' },
            { id: 'S002', name: 'Dinesh Gupta', age: 45, gender: 'Male', priorRecord: false, priorOffenses: '', physicalDescription: '5\'6", heavy build, balding', physicalScore: 20, logicalScore: 25, finalScore: 22, alibi: 'Was at a family wedding in Pune with 40+ witnesses. Hotel checkout records confirm.', alibiVerificationScore: 95, stage: 'Person of Interest', behavioralProfile: 'Business rival with competing jewelry store. No direct evidence linking him to the crime.', reoffenseRisk: 'Low', notes: 'Initially investigated due to business rivalry. Alibi fully confirmed. Cleared.', knownAssociates: '' },
        ],
        boardNodes: [
            { id: 'SN-S001', type: 'suspect', label: 'Santosh Jadhav', subLabel: 'Score: 89.6', x: 200, y: 80, refId: 'S001' },
            { id: 'SN-E001', type: 'evidence', label: 'Murder Weapon', subLabel: 'Fingerprints Match', x: 100, y: 300, refId: 'E001' },
            { id: 'SN-E004', type: 'evidence', label: 'CCTV Footage', subLabel: 'Face Identified', x: 400, y: 300, refId: 'E004' },
            { id: 'SN-W003', type: 'witness', label: 'Raju', subLabel: 'Credibility: 88', x: 550, y: 150, refId: 'W003' },
        ],
        boardConnections: [
            { id: 'conn-001', from: 'SN-S001', to: 'SN-E001', label: 'Fingerprints match', strength: 'strong', source: 'manual' },
            { id: 'conn-002', from: 'SN-S001', to: 'SN-E004', label: 'Identified on CCTV', strength: 'strong', source: 'manual' },
            { id: 'conn-003', from: 'SN-W003', to: 'SN-E004', label: 'Confirms identity', strength: 'strong', source: 'manual' },
        ],
        aiAnalysis: null, notes: 'Overwhelming evidence against Jadhav. Arrest warrant issued.',
        reports: [], seniorReview: null, locked: false,
        createdAt: '2025-01-10T07:00:00Z', updatedAt: '2025-01-12T18:00:00Z',
    },
    {
        id: 'CASE-2025-009', title: 'Andheri Hit-and-Run Homicide', type: 'Homicide',
        status: 'Open', priority: true,
        dateFiled: '2025-01-20', incidentDate: '2025-01-19',
        location: 'Andheri West Link Road, Mumbai', lat: 19.136, lng: 72.830,
        description: 'Pedestrian Meera Deshmukh (32) killed in deliberate hit-and-run at 10:15pm. Witnesses confirm a black BMW X5 mounted the footpath at high speed, struck victim, and fled. Vehicle registration traced to Rohit Malhotra (35), a real estate developer. Victim was a journalist investigating Malhotra\'s illegal land deals. Blood and fabric from victim found on Malhotra\'s car seized from his residence.',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Physical Item', name: 'Vehicle Forensics – BMW X5 (MH-02-CK-9911)', description: 'Malhotra\'s BMW seized from underground parking. Front bumper damage consistent with pedestrian impact. Victim\'s blood (DNA confirmed), fabric from her kurta, and hair strands recovered from undercarriage and bumper.', dateCollected: '2025-01-20', locationCollected: 'Malhotra Residence Parking', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-01-20T06:00:00Z'], tags: ['vehicle', 'DNA', 'forensics'], checksum: 'hr001a' },
            { id: 'E002', type: 'Video', name: 'Traffic Camera – Link Road Junction', description: 'Clear footage of black BMW X5 (MH-02-CK-9911) mounting footpath at 10:14pm, accelerating toward victim, striking her, and speeding away. No attempt to brake. Driver face partially visible — matches Malhotra.', dateCollected: '2025-01-19', locationCollected: 'Traffic Control Room', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-01-19T23:30:00Z'], tags: ['cctv', 'vehicle', 'deliberate'], checksum: 'hr002b' },
            { id: 'E003', type: 'Document', name: 'Victim\'s Investigative Notes', description: 'Victim\'s laptop contained 47-page investigation into Malhotra\'s illegal land acquisitions in Goregaon. She had evidence of forged documents and bribery. Article was scheduled for publication on Jan 22.', dateCollected: '2025-01-20', locationCollected: 'Victim\'s Residence', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-01-20T14:00:00Z'], tags: ['motive', 'journalism', 'documents'], checksum: 'hr003c' },
            { id: 'E004', type: 'Document', name: 'Phone Records – Malhotra', description: 'Malhotra searched "journalist covering land scam Mumbai" 4 times in past week. GPS data places his phone at Link Road at 10:12pm on Jan 19. He called his lawyer at 10:25pm — 10 minutes after the hit.', dateCollected: '2025-01-21', locationCollected: 'Phone Records', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-01-21T10:00:00Z'], tags: ['digital', 'GPS', 'phone'], checksum: 'hr004d' },
        ],
        witnesses: [
            { id: 'W001', name: 'Vikram Nair', anonymous: false, statement: 'I was standing at the bus stop. The BMW came at very high speed, swerved onto the footpath directly at the woman. It was not an accident — the car aimed at her. I noted the plate number MH-02-CK-9911.', date: '2025-01-19', credibilityScore: 93, aiConsistencyScore: 95, consistencyFlag: 'High Consistency', notes: 'Eyewitness at bus stop. Noted plate number immediately.' },
            { id: 'W002', name: 'Sanjana Kulkarni (Victim\'s Editor)', anonymous: false, statement: 'Meera was about to publish a major exposé on Rohit Malhotra\'s land fraud. Malhotra\'s lawyers sent 3 legal notices and Meera received anonymous threats. She told me she feared for her safety.', date: '2025-01-20', credibilityScore: 95, aiConsistencyScore: 96, consistencyFlag: 'High Consistency', notes: 'Victim\'s editor. Confirms motive and prior threats.' },
            { id: 'W003', name: 'Constable Patil (First Responder)', anonymous: false, statement: 'I arrived at scene within 8 minutes. Victim had severe head trauma. Multiple bystanders confirmed a black BMW mounted the footpath intentionally.', date: '2025-01-19', credibilityScore: 96, aiConsistencyScore: 97, consistencyFlag: 'High Consistency', notes: 'First responding officer.' },
        ],
        suspects: [
            { id: 'S001', name: 'Rohit Malhotra', age: 35, gender: 'Male', priorRecord: true, priorOffenses: 'Fraud charges (2022 — pending), intimidation complaint (2023)', physicalDescription: '5\'11", well-built, clean shaven, often seen in luxury brands', physicalScore: 85, logicalScore: 95, finalScore: 89, alibi: 'Claims car was stolen that evening. Filed theft FIR at 11:30pm — over an hour after the incident. No evidence of theft. Car found in his own parking.', alibiVerificationScore: 5, stage: 'Primary Suspect', behavioralProfile: 'Wealthy developer with strong motive to silence journalist. Prior history of intimidation. Filed false stolen vehicle report to create alibi.', reoffenseRisk: 'High', notes: 'Vehicle has victim DNA. CCTV shows his car. GPS places him at scene. Motive: silence journalist before exposé. Filed false FIR.', knownAssociates: '' },
            { id: 'S002', name: 'Ajay (Driver/Employee)', age: 40, gender: 'Male', priorRecord: false, priorOffenses: '', physicalDescription: '5\'7", thin build', physicalScore: 30, logicalScore: 20, finalScore: 26, alibi: 'At home with family. Wife and children confirm. Phone GPS confirms location in Borivali.', alibiVerificationScore: 90, stage: 'Person of Interest', behavioralProfile: 'Malhotra\'s personal driver. Investigated as possible alternate driver. Alibi fully verified.', reoffenseRisk: 'Low', notes: 'Cleared — GPS confirms he was at home.', knownAssociates: 'Rohit Malhotra' },
        ],
        boardNodes: [
            { id: 'SN-S001', type: 'suspect', label: 'Rohit Malhotra', subLabel: 'Score: 89', x: 200, y: 80, refId: 'S001' },
            { id: 'SN-E001', type: 'evidence', label: 'Vehicle DNA', subLabel: 'Physical', x: 100, y: 300, refId: 'E001' },
            { id: 'SN-E002', type: 'evidence', label: 'Traffic CCTV', subLabel: 'Video', x: 400, y: 300, refId: 'E002' },
            { id: 'SN-W001', type: 'witness', label: 'V. Nair', subLabel: 'Credibility: 93', x: 550, y: 150, refId: 'W001' },
        ],
        boardConnections: [
            { id: 'conn-001', from: 'SN-S001', to: 'SN-E001', label: 'His vehicle, victim DNA', strength: 'strong', source: 'manual' },
            { id: 'conn-002', from: 'SN-S001', to: 'SN-E002', label: 'Plate caught on cam', strength: 'strong', source: 'manual' },
            { id: 'conn-003', from: 'SN-W001', to: 'SN-E002', label: 'Noted plate number', strength: 'strong', source: 'manual' },
        ],
        aiAnalysis: null, notes: 'Strong premeditated murder case. Victim was investigating suspect\'s illegal dealings. All physical and digital evidence points to Malhotra.',
        reports: [], seniorReview: null, locked: false,
        createdAt: '2025-01-20T06:00:00Z', updatedAt: '2025-01-22T18:00:00Z',
    },
    {
        id: 'CASE-2025-010', title: 'Colaba Domestic Poisoning', type: 'Homicide',
        status: 'Open', priority: true,
        dateFiled: '2025-02-05', incidentDate: '2025-02-03',
        location: 'Colaba, Mumbai', lat: 18.907, lng: 72.826,
        description: 'Businessman Arvind Kapoor (52) died of acute thallium poisoning at home. Wife Savita Kapoor (47) is the primary suspect after toxicology found thallium in his evening tea. Savita purchased rat poison (thallium sulfate) from a pesticide shop on Jan 28. She is the sole beneficiary of ₹8Cr life insurance policy taken 3 months ago. She also had an extramarital affair discovered through phone records.',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Document', name: 'Toxicology & Autopsy Report', description: 'COD: Acute thallium poisoning. Lethal concentration found in blood, urine, and stomach contents. Thallium traces found in victim\'s tea cup and in the kitchen tea canister. Death occurred 4-6 hours after ingestion.', dateCollected: '2025-02-04', locationCollected: 'City Morgue', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-04T14:00:00Z'], tags: ['toxicology', 'autopsy', 'poison'], checksum: 'ps001a' },
            { id: 'E002', type: 'Document', name: 'Pesticide Shop Purchase Receipt & CCTV', description: 'Shop CCTV shows Savita Kapoor purchasing "RatKill Pro" (contains thallium sulfate) on Jan 28. She paid cash but shop owner identified her. Receipt recovered from her purse during search.', dateCollected: '2025-02-05', locationCollected: 'Krishna Pesticides, Grant Road', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-05T10:00:00Z'], tags: ['purchase', 'poison', 'cctv'], checksum: 'ps002b' },
            { id: 'E003', type: 'Document', name: 'Life Insurance Policy – ₹8Cr', description: 'Arvind Kapoor took ₹8Cr life insurance policy on Nov 5, 2024 — just 3 months before death. Sole nominee: Savita Kapoor. Policy was initiated by Savita through her friend who is an insurance agent.', dateCollected: '2025-02-05', locationCollected: 'Insurance Company Records', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-05T15:00:00Z'], tags: ['insurance', 'financial', 'motive'], checksum: 'ps003c' },
            { id: 'E004', type: 'Text Note', name: 'Phone Records – Affair Evidence', description: 'Savita\'s phone shows 200+ calls and intimate messages with Akash Mehra over 8 months. Messages include discussions about "starting a new life together" and "once this is over we will be free."', dateCollected: '2025-02-06', locationCollected: 'Cyber Forensics', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-06T09:00:00Z'], tags: ['phone', 'affair', 'motive'], checksum: 'ps004d' },
            { id: 'E005', type: 'Physical Item', name: 'Tea Canister with Thallium Traces', description: 'Kitchen tea canister tested positive for thallium sulfate contamination. Only Savita prepared tea for the victim. Domestic help confirms Savita insisted on making his evening tea herself for the past 2 weeks.', dateCollected: '2025-02-04', locationCollected: 'Kapoor Residence Kitchen', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-04T18:00:00Z'], tags: ['physical', 'poison', 'kitchen'], checksum: 'ps005e' },
        ],
        witnesses: [
            { id: 'W001', name: 'Lakshmi (Domestic Help)', anonymous: false, statement: 'Madam always made sahib\'s evening tea herself for the last 2 weeks. Before that, I used to make it. She said she wanted to take care of him. Sahib started feeling sick about a week ago — vomiting, weakness. Madam said it was just flu.', date: '2025-02-04', credibilityScore: 90, aiConsistencyScore: 93, consistencyFlag: 'High Consistency', notes: '8-year domestic help. Very reliable. No motive to lie.' },
            { id: 'W002', name: 'Krishna Rathod (Pesticide Shop Owner)', anonymous: false, statement: 'I recognize this lady. She came on Jan 28 and bought RatKill Pro. I remember because she was well-dressed — unusual for that product. She paid ₹450 cash. My CCTV confirms it.', date: '2025-02-05', credibilityScore: 88, aiConsistencyScore: 91, consistencyFlag: 'High Consistency', notes: 'Shop owner. Identified suspect. CCTV corroborates.' },
            { id: 'W003', name: 'Dr. Sunil Patwardhan (Family Doctor)', anonymous: false, statement: 'Savita called me on Feb 1 saying Arvind had food poisoning. Symptoms she described — hair loss, vomiting, numbness — are classic thallium poisoning symptoms, not food poisoning. She specifically asked me NOT to recommend hospital admission.', date: '2025-02-05', credibilityScore: 95, aiConsistencyScore: 96, consistencyFlag: 'High Consistency', notes: 'Family doctor. Expert medical opinion. Notes deliberate avoidance of hospital.' },
        ],
        suspects: [
            { id: 'S001', name: 'Savita Kapoor', age: 47, gender: 'Female', priorRecord: false, priorOffenses: '', physicalDescription: '5\'4", slim, well-dressed, composed demeanor', physicalScore: 75, logicalScore: 96, finalScore: 83.4, alibi: 'Was at home during poisoning period. Does not deny making tea. Claims she used normal tea leaves and has no knowledge of any poison.', alibiVerificationScore: 5, stage: 'Primary Suspect', behavioralProfile: 'Methodical poisoner with clear dual motive — ₹8Cr insurance and freedom to be with lover. Purchased poison 6 days before death. Specifically took over tea-making duty. Actively prevented medical intervention.', reoffenseRisk: 'Medium', notes: 'Purchased thallium. Sole tea-maker. ₹8Cr insurance beneficiary. Affair with Akash Mehra. Prevented hospitalization. Overwhelming evidence of premeditation.', knownAssociates: 'Akash Mehra' },
            { id: 'S002', name: 'Akash Mehra (Affair Partner)', age: 39, gender: 'Male', priorRecord: false, priorOffenses: '', physicalDescription: '5\'10", fit, business consultant', physicalScore: 10, logicalScore: 35, finalScore: 20, alibi: 'Was in Delhi for work conference Jan 30 – Feb 4. Flight records and hotel check-in confirmed.', alibiVerificationScore: 88, stage: 'Person of Interest', behavioralProfile: 'Affair partner. Messages suggest awareness of Savita\'s plans but no direct involvement in poisoning.', reoffenseRisk: 'Low', notes: 'Possible co-conspirator but no direct evidence of participation. Messages ambiguous.', knownAssociates: 'Savita Kapoor' },
        ],
        boardNodes: [
            { id: 'SN-S001', type: 'suspect', label: 'Savita Kapoor', subLabel: 'Score: 83.4', x: 200, y: 80, refId: 'S001' },
            { id: 'SN-E001', type: 'evidence', label: 'Toxicology Report', subLabel: 'Thallium', x: 80, y: 300, refId: 'E001' },
            { id: 'SN-E002', type: 'evidence', label: 'Poison Purchase', subLabel: 'CCTV + Receipt', x: 350, y: 300, refId: 'E002' },
            { id: 'SN-W001', type: 'witness', label: 'Lakshmi', subLabel: 'Credibility: 90', x: 550, y: 150, refId: 'W001' },
        ],
        boardConnections: [
            { id: 'conn-001', from: 'SN-S001', to: 'SN-E001', label: 'Made poisoned tea', strength: 'strong', source: 'ai' },
            { id: 'conn-002', from: 'SN-S001', to: 'SN-E002', label: 'Bought poison on CCTV', strength: 'strong', source: 'manual' },
            { id: 'conn-003', from: 'SN-W001', to: 'SN-S001', label: 'Confirms tea routine', strength: 'strong', source: 'manual' },
        ],
        aiAnalysis: null, notes: 'Textbook domestic poisoning case. Evidence chain: purchase → delivery method → motive → prevention of treatment.',
        reports: [], seniorReview: null, locked: false,
        createdAt: '2025-02-05T07:00:00Z', updatedAt: '2025-02-07T18:00:00Z',
    },
    {
        id: 'CASE-2025-011', title: 'Goregaon College Stalking & Assault', type: 'Assault',
        status: 'Open', priority: true,
        dateFiled: '2025-02-15', incidentDate: '2025-02-14',
        location: 'Goregaon East, Mumbai', lat: 19.164, lng: 72.849,
        description: 'College student Diya Sharma (21) attacked with acid outside her college by ex-boyfriend Vishal Tiwari (23). Victim suffered burns on left arm and shoulder. Tiwari had been stalking her for 3 months after breakup. He was captured on 4 CCTV cameras approaching the victim, throwing acid, and fleeing on his motorcycle. Multiple witnesses identified him by name.',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Video', name: 'College Gate CCTV', description: 'Clear HD footage showing Vishal Tiwari walking toward victim at 4:32pm, pulling out a bottle, throwing liquid at victim, and running to his parked motorcycle (MH-03-AJ-7722). Face fully visible.', dateCollected: '2025-02-14', locationCollected: 'College Security Room', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-14T18:00:00Z'], tags: ['cctv', 'attack', 'identification'], checksum: 'stk001a' },
            { id: 'E002', type: 'Document', name: '47 Threatening Instagram DMs', description: 'Victim provided 47 screenshots of threatening messages from Tiwari over 3 months: "If I can\'t have you nobody can", "You will pay for leaving me", "I will destroy your face". Last message sent 2 hours before attack.', dateCollected: '2025-02-14', locationCollected: 'Victim Phone', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-14T20:00:00Z'], tags: ['threats', 'digital', 'motive'], checksum: 'stk002b' },
            { id: 'E003', type: 'Document', name: 'Prior Police Complaints', description: 'Victim filed 3 stalking complaints against Tiwari on Dec 10, Jan 5, and Jan 28. Tiwari was warned verbally each time. No FIR was registered despite repeated complaints.', dateCollected: '2025-02-15', locationCollected: 'Goregaon Police Station', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-15T09:00:00Z'], tags: ['complaints', 'stalking', 'prior'], checksum: 'stk003c' },
            { id: 'E004', type: 'Physical Item', name: 'Acid Bottle Recovered', description: 'Partially empty acid bottle found discarded 200m from scene. Tiwari fingerprints recovered from bottle. Chemical analysis matches burns on victim.', dateCollected: '2025-02-14', locationCollected: 'Near college, storm drain', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-14T19:30:00Z'], tags: ['physical', 'weapon', 'fingerprints'], checksum: 'stk004d' },
            { id: 'E005', type: 'Document', name: 'Chemical Shop Purchase', description: 'Industrial acid purchased by Tiwari from Patel Chemicals, Malad on Feb 13. Shop CCTV and Aadhaar ID copy confirm purchase. Owner remembers sale.', dateCollected: '2025-02-15', locationCollected: 'Patel Chemicals, Malad', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-15T11:00:00Z'], tags: ['purchase', 'acid', 'premeditation'], checksum: 'stk005e' },
        ],
        witnesses: [
            { id: 'W001', name: 'Sneha Patil (Best Friend)', anonymous: false, statement: 'I was walking with Diya. Vishal appeared from behind a car, screamed her name, and threw liquid at her. I know Vishal — he is her ex. Diya has been terrified of him for months. She screamed and I pulled her away.', date: '2025-02-14', credibilityScore: 95, aiConsistencyScore: 97, consistencyFlag: 'High Consistency', notes: 'Present during attack. Knows both parties personally.' },
            { id: 'W002', name: 'Prof. Raghav Menon', anonymous: false, statement: 'I was near the gate when I heard screaming. I saw a young man throw something at a girl and run to a red motorcycle. I recognize him — he used to wait outside college for Diya daily. I had reported this to administration last month.', date: '2025-02-14', credibilityScore: 92, aiConsistencyScore: 93, consistencyFlag: 'High Consistency', notes: 'Professor. Had previously reported stalking behavior to admin.' },
            { id: 'W003', name: 'Guard Ramu Singh', anonymous: false, statement: 'That boy Vishal used to come every day and stand near the gate waiting for the girl. I told him to leave many times. Today he came on his red Pulsar, parked it, waited 20 minutes, then attacked her and ran. I noted his bike plate MH-03-AJ-7722.', date: '2025-02-14', credibilityScore: 90, aiConsistencyScore: 91, consistencyFlag: 'High Consistency', notes: 'College security guard. Familiar with suspect.' },
        ],
        suspects: [
            { id: 'S001', name: 'Vishal Tiwari', age: 23, gender: 'Male', priorRecord: true, priorOffenses: 'Verbal warnings for stalking (3 complaints by victim)', physicalDescription: '5\'8", slim, short hair, often wears denim jacket, rides red Pulsar motorcycle', physicalScore: 95, logicalScore: 98, finalScore: 96.2, alibi: 'No alibi provided. Caught on CCTV committing the attack. Arrested at his residence 3 hours later with acid burns on his own hand.', alibiVerificationScore: 0, stage: 'Primary Suspect', behavioralProfile: 'Classic obsessive stalker with escalating violence. Followed victim for 3 months, sent threatening messages, purchased acid day before. Premeditated attack. Extremely high reoffense risk.', reoffenseRisk: 'High', notes: 'Caught on CCTV. Fingerprints on acid bottle. Purchased acid with ID. 47 threatening messages. 3 prior complaints. Arrested with burn marks on hand.', knownAssociates: '' },
            { id: 'S002', name: 'Amit Verma', age: 24, gender: 'Male', priorRecord: false, priorOffenses: '', physicalDescription: '5\'10", athletic build', physicalScore: 10, logicalScore: 5, finalScore: 8, alibi: 'In class during the attack. Attendance register and 30 classmates confirm.', alibiVerificationScore: 99, stage: 'Person of Interest', behavioralProfile: 'Victim\'s current boyfriend. Initially suspected due to relationship but alibi completely solid. No motive.', reoffenseRisk: 'Low', notes: 'Cleared. Solid alibi — in class with 30 witnesses.', knownAssociates: '' },
        ],
        boardNodes: [
            { id: 'SN-S001', type: 'suspect', label: 'Vishal Tiwari', subLabel: 'Score: 96.2', x: 200, y: 80, refId: 'S001' },
            { id: 'SN-E001', type: 'evidence', label: 'CCTV Footage', subLabel: 'Face Visible', x: 100, y: 300, refId: 'E001' },
            { id: 'SN-E004', type: 'evidence', label: 'Acid Bottle', subLabel: 'Fingerprints', x: 400, y: 300, refId: 'E004' },
            { id: 'SN-W001', type: 'witness', label: 'Sneha Patil', subLabel: 'Credibility: 95', x: 550, y: 150, refId: 'W001' },
        ],
        boardConnections: [
            { id: 'conn-001', from: 'SN-S001', to: 'SN-E001', label: 'Face on CCTV', strength: 'strong', source: 'manual' },
            { id: 'conn-002', from: 'SN-S001', to: 'SN-E004', label: 'Fingerprints match', strength: 'strong', source: 'manual' },
            { id: 'conn-003', from: 'SN-W001', to: 'SN-S001', label: 'Identified attacker', strength: 'strong', source: 'manual' },
        ],
        aiAnalysis: null, notes: 'Open-and-shut case. Overwhelming evidence. Arrested within 3 hours. Charge sheet filed.',
        reports: [], seniorReview: null, locked: false,
        createdAt: '2025-02-15T08:00:00Z', updatedAt: '2025-02-16T18:00:00Z',
    },
    {
        id: 'CASE-2025-012', title: 'BKC Corporate Embezzlement', type: 'Fraud',
        status: 'Open', priority: true,
        dateFiled: '2025-02-20', incidentDate: '2025-01-15',
        location: 'BKC, Mumbai', lat: 19.065, lng: 72.868,
        description: 'CFO Sanjay Reddy (48) of TechVista Solutions embezzled Rs 12.5 Crore over 18 months through fake vendor payments to 6 shell companies he secretly owned. Internal audit flagged unusual payments. Digital forensics found Reddy created all 6 shell companies using his wife\'s maiden name. Bank records show funds flowing to his personal offshore accounts in Singapore.',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Document', name: 'Forensic Accounting Report', description: 'Detailed 87-page report tracing Rs 12.5Cr in payments to 6 shell companies. All invoices were for fictitious IT consulting services. All 6 companies registered under name Anjali Deshpande (Reddy\'s wife\'s maiden name). Companies have no employees, no office, no GST filings.', dateCollected: '2025-02-18', locationCollected: 'TechVista HQ', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-18T10:00:00Z'], tags: ['financial', 'audit', 'fraud'], checksum: 'emb001a' },
            { id: 'E002', type: 'Document', name: 'Shell Company Registration Documents', description: 'All 6 companies registered in 2023 with Reddy\'s wife as sole director. Registered addresses are all empty plots or abandoned buildings. Reddy\'s personal email was used in 4 of the 6 company registrations.', dateCollected: '2025-02-19', locationCollected: 'ROC Office', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-19T14:00:00Z'], tags: ['shell-company', 'registration', 'link'], checksum: 'emb002b' },
            { id: 'E003', type: 'Document', name: 'Bank Statements – Fund Trail', description: 'Money trail: TechVista account to 6 shell companies to Reddy personal HDFC account to Singapore DBS account. Rs 9.2Cr already transferred to Singapore. Remaining Rs 3.3Cr in Indian accounts now frozen.', dateCollected: '2025-02-20', locationCollected: 'Banks', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-20T09:00:00Z'], tags: ['banking', 'money-trail', 'offshore'], checksum: 'emb003c' },
            { id: 'E004', type: 'Text Note', name: 'Email Evidence', description: 'Reddy\'s work email contains 34 emails to himself discussing payment schedules to shell companies, using code words. His deleted emails (recovered forensically) include spreadsheets tracking stolen amounts with header "Project Freedom Fund".', dateCollected: '2025-02-19', locationCollected: 'IT Department', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-02-19T16:00:00Z'], tags: ['email', 'digital', 'planning'], checksum: 'emb004d' },
        ],
        witnesses: [
            { id: 'W001', name: 'Ravi Kumar (Internal Auditor)', anonymous: false, statement: 'I flagged the payments because 6 vendors were receiving large monthly payments but had no contracts on file. When I asked Mr. Reddy, he became aggressive and tried to reassign me. He approved all payments himself — bypassing normal 2-signatory requirement.', date: '2025-02-18', credibilityScore: 95, aiConsistencyScore: 96, consistencyFlag: 'High Consistency', notes: 'Internal auditor who discovered the fraud. Has documentary evidence.' },
            { id: 'W002', name: 'Priya Nambiar (Accounts Manager)', anonymous: false, statement: 'Mr. Reddy insisted all these vendor payments be processed urgently every month. He told me he had direct board approval which was not true. He changed the payment approval workflow 18 months ago so he could single-approve amounts up to Rs 50L.', date: '2025-02-19', credibilityScore: 92, aiConsistencyScore: 94, consistencyFlag: 'High Consistency', notes: 'Accounts team. Processed payments on Reddy\'s instructions.' },
            { id: 'W003', name: 'Amit Joshi (CEO)', anonymous: false, statement: 'I had no knowledge of these shell companies or payments. Reddy was given financial autonomy based on his 10-year track record. I am shocked. He recently bought a villa in Alibaug and a flat in Singapore — which now makes sense.', date: '2025-02-20', credibilityScore: 88, aiConsistencyScore: 90, consistencyFlag: 'High Consistency', notes: 'CEO. Confirms Reddy acted alone with unauthorized authority.' },
        ],
        suspects: [
            { id: 'S001', name: 'Sanjay Reddy', age: 48, gender: 'Male', priorRecord: false, priorOffenses: '', physicalDescription: '5\'10", well-dressed, glasses, professional demeanor', physicalScore: 60, logicalScore: 98, finalScore: 75.2, alibi: 'Does not deny being CFO or approving payments. Claims shell companies are legitimate vendors and payments were for real services. Cannot produce any evidence of services rendered.', alibiVerificationScore: 3, stage: 'Primary Suspect', behavioralProfile: 'Classic white-collar criminal. Used position of trust to create elaborate embezzlement scheme. Methodical and calculated. Exploited audit gap by changing approval workflow. Consistent pattern of deception.', reoffenseRisk: 'High', notes: 'Created shell companies. Approved fake payments. Money trail leads directly to his accounts. Changed company policy to bypass oversight. Bought luxury properties.', knownAssociates: '' },
            { id: 'S002', name: 'Anjali Deshpande (Wife)', age: 44, gender: 'Female', priorRecord: false, priorOffenses: '', physicalDescription: '5\'5", homemaker', physicalScore: 5, logicalScore: 30, finalScore: 15, alibi: 'Claims she signed documents without understanding them. Says Reddy handled all finances.', alibiVerificationScore: 40, stage: 'Under Investigation', behavioralProfile: 'Named director in shell companies. May be unwitting participant or willing accomplice. Further investigation needed.', reoffenseRisk: 'Low', notes: 'Director of shell companies using maiden name. Claims no knowledge of fraud.', knownAssociates: 'Sanjay Reddy' },
        ],
        boardNodes: [
            { id: 'SN-S001', type: 'suspect', label: 'Sanjay Reddy', subLabel: 'Score: 75.2', x: 200, y: 80, refId: 'S001' },
            { id: 'SN-E001', type: 'evidence', label: 'Audit Report', subLabel: 'Financial Trail', x: 100, y: 300, refId: 'E001' },
            { id: 'SN-E003', type: 'evidence', label: 'Bank Statements', subLabel: 'Money Trail', x: 400, y: 300, refId: 'E003' },
            { id: 'SN-W001', type: 'witness', label: 'R. Kumar', subLabel: 'Credibility: 95', x: 550, y: 150, refId: 'W001' },
        ],
        boardConnections: [
            { id: 'conn-001', from: 'SN-S001', to: 'SN-E001', label: 'Created fake vendors', strength: 'strong', source: 'manual' },
            { id: 'conn-002', from: 'SN-S001', to: 'SN-E003', label: 'Funds to his account', strength: 'strong', source: 'ai' },
            { id: 'conn-003', from: 'SN-W001', to: 'SN-E001', label: 'Discovered fraud', strength: 'strong', source: 'manual' },
        ],
        aiAnalysis: null, notes: 'SFIO investigation initiated. Accounts frozen. Passport impounded. Arrest imminent.',
        reports: [], seniorReview: null, locked: false,
        createdAt: '2025-02-20T08:00:00Z', updatedAt: '2025-02-22T18:00:00Z',
    },
    {
        id: 'CASE-2025-013', title: 'Siddhivinayak Temple Burglary', type: 'Burglary',
        status: 'Open', priority: false,
        dateFiled: '2025-03-01', incidentDate: '2025-02-28',
        location: 'Prabhadevi, Mumbai', lat: 19.017, lng: 72.830,
        description: 'Gold ornaments worth Rs 1.2Cr stolen from temple donation vault overnight. Security guard Mohan Patil was found unconscious (drugged). Vault lock was opened with a duplicate key. Former temple trustee Hemant Joshi, who was removed for financial irregularities 2 months ago, had access to key molds and was identified on CCTV near temple at 2am. His fingerprints found inside the vault.',
        officer: 'Det. James Harlow', officerBadge: 'INV-4471',
        evidence: [
            { id: 'E001', type: 'Physical Item', name: 'Duplicate Vault Key', description: 'Duplicate key found discarded behind temple compound wall. Key cutting pattern traced to Sharma Key Makers in Dadar. Owner confirms Hemant Joshi brought original key for duplication on Feb 20.', dateCollected: '2025-03-01', locationCollected: 'Temple Compound', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-03-01T08:00:00Z'], tags: ['key', 'duplicate', 'physical'], checksum: 'brg001a' },
            { id: 'E002', type: 'Image', name: 'CCTV – Street Camera', description: 'Municipal CCTV shows Hemant Joshi walking toward temple rear entrance at 1:52am and leaving at 3:15am carrying two cloth bags. He arrived in an auto-rickshaw and left on foot. Face clearly visible.', dateCollected: '2025-03-01', locationCollected: 'BMC CCTV Control Room', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-03-01T10:00:00Z'], tags: ['cctv', 'identification', 'timeline'], checksum: 'brg002b' },
            { id: 'E003', type: 'Document', name: 'Fingerprint Report – Vault Interior', description: 'Joshi fingerprints found on vault interior shelves, donation box lids, and rear door handle. His prints should NOT be in the vault as he was removed from trustee position and access 2 months ago.', dateCollected: '2025-03-01', locationCollected: 'Forensics Lab', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-03-01T16:00:00Z'], tags: ['fingerprints', 'forensics', 'vault'], checksum: 'brg003c' },
            { id: 'E004', type: 'Document', name: 'Drugged Tea – Toxicology', description: 'Guard Mohan Patil\'s thermos contained traces of Zolpidem (sleeping medication). Patil confirms someone left a chai outside his post at 1am. Joshi\'s pharmacy records show he purchased Zolpidem on Feb 25.', dateCollected: '2025-03-01', locationCollected: 'Hospital Lab', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-03-01T14:00:00Z'], tags: ['toxicology', 'drugging', 'sedative'], checksum: 'brg004d' },
            { id: 'E005', type: 'Text Note', name: 'Gold Dealer Tip', description: 'Confidential informant reports Joshi tried to sell gold ornaments with temple engravings to a dealer in Zaveri Bazaar on Mar 1. Dealer recognized temple markings and refused. Provided description matching Joshi.', dateCollected: '2025-03-02', locationCollected: 'Informant', collectedBy: 'Det. James Harlow', custody: ['Uploaded by Det. James Harlow at 2025-03-02T09:00:00Z'], tags: ['informant', 'gold', 'sale-attempt'], checksum: 'brg005e' },
        ],
        witnesses: [
            { id: 'W001', name: 'Mohan Patil (Security Guard)', anonymous: false, statement: 'Someone left a cup of chai near my post around 1am. I thought it was from the night janitor. I drank it and woke up at 6am on the floor. The vault door was open. I feel terrible. I know Hemant sir — he used to come to the temple when he was trustee.', date: '2025-03-01', credibilityScore: 85, aiConsistencyScore: 88, consistencyFlag: 'High Consistency', notes: 'Victim of drugging. Involuntary role.' },
            { id: 'W002', name: 'Pandit Suresh Shastri (Head Priest)', anonymous: false, statement: 'Hemant was removed as trustee after we found Rs 4L missing from accounts. He was very angry and said he would make us regret it. He knew the vault location, knew the guard schedule, and had access to the original keys before removal.', date: '2025-03-01', credibilityScore: 94, aiConsistencyScore: 95, consistencyFlag: 'High Consistency', notes: 'Head priest. Details Joshi\'s knowledge and motive.' },
            { id: 'W003', name: 'Auto Driver Ganesh', anonymous: false, statement: 'I dropped a man matching the photo at the temple back lane at 1:45am. He told me to wait but after 1.5 hours he didn\'t come back so I left. I remember because it was very late and unusual. He paid me Rs 200.', date: '2025-03-02', credibilityScore: 80, aiConsistencyScore: 83, consistencyFlag: 'High Consistency', notes: 'Auto driver. Confirms drop-off at temple area.' },
        ],
        suspects: [
            { id: 'S001', name: 'Hemant Joshi', age: 55, gender: 'Male', priorRecord: true, priorOffenses: 'Misappropriation of temple funds (complaint filed 2 months ago)', physicalDescription: '5\'7", heavy build, balding, usually wears white kurta-pajama', physicalScore: 80, logicalScore: 95, finalScore: 86, alibi: 'Claims he was at home sleeping. Wife says she did not see him between midnight and 4am. She is unsure.', alibiVerificationScore: 12, stage: 'Primary Suspect', behavioralProfile: 'Disgraced former trustee with revenge motive and insider knowledge. Had duplicate key made in advance proving premeditation. Purchased sedative to drug guard. Attempted to sell stolen goods.', reoffenseRisk: 'High', notes: 'Fingerprints in vault. CCTV shows him at scene. Made duplicate key. Bought sedative. Tried to sell stolen goods. Former access and insider knowledge.', knownAssociates: '' },
            { id: 'S002', name: 'Ramesh (Night Janitor)', age: 35, gender: 'Male', priorRecord: false, priorOffenses: '', physicalDescription: '5\'5", thin, dark complexion', physicalScore: 15, logicalScore: 10, finalScore: 13, alibi: 'Signed out at 11pm per logbook. Home CCTV shows him arriving at 11:20pm. Did not return to temple.', alibiVerificationScore: 92, stage: 'Person of Interest', behavioralProfile: 'Initially suspected because guard thought chai was from janitor. Alibi confirmed via home CCTV and temple logbook.', reoffenseRisk: 'Low', notes: 'Cleared. Left temple at 11pm, did not return.', knownAssociates: '' },
        ],
        boardNodes: [
            { id: 'SN-S001', type: 'suspect', label: 'Hemant Joshi', subLabel: 'Score: 86', x: 200, y: 80, refId: 'S001' },
            { id: 'SN-E001', type: 'evidence', label: 'Duplicate Key', subLabel: 'Physical', x: 100, y: 300, refId: 'E001' },
            { id: 'SN-E002', type: 'evidence', label: 'CCTV Footage', subLabel: 'Image', x: 400, y: 300, refId: 'E002' },
            { id: 'SN-W002', type: 'witness', label: 'P. Shastri', subLabel: 'Credibility: 94', x: 550, y: 150, refId: 'W002' },
        ],
        boardConnections: [
            { id: 'conn-001', from: 'SN-S001', to: 'SN-E001', label: 'Made duplicate key', strength: 'strong', source: 'manual' },
            { id: 'conn-002', from: 'SN-S001', to: 'SN-E002', label: 'Face on CCTV', strength: 'strong', source: 'manual' },
            { id: 'conn-003', from: 'SN-W002', to: 'SN-S001', label: 'Confirms motive and access', strength: 'strong', source: 'manual' },
        ],
        aiAnalysis: null, notes: 'Arrest warrant issued. Stolen gold not yet recovered. Zaveri Bazaar dealers alerted.',
        reports: [], seniorReview: null, locked: false,
        createdAt: '2025-03-01T07:00:00Z', updatedAt: '2025-03-03T18:00:00Z',
    },
]

export const DEMO_AUDIT = [
    { id: 'AUD-001', timestamp: '2024-11-15T09:00:00Z', user: 'Det. James Harlow', userRole: 'officer', badge: 'INV-4471', action: 'CASE_CREATED', caseId: 'CASE-2024-001', details: 'Created: Downtown Bank Heist' },
    { id: 'AUD-002', timestamp: '2024-10-22T08:00:00Z', user: 'Det. James Harlow', userRole: 'officer', badge: 'INV-4471', action: 'CASE_CREATED', caseId: 'CASE-2024-002', details: 'Created: Northside Arson Series' },
    { id: 'AUD-003', timestamp: '2023-11-22T14:30:00Z', user: 'Cmdr. Rachel Voss', userRole: 'senior', badge: 'SR-1102', action: 'REPORT_APPROVED', caseId: 'CASE-2023-047', details: 'Approved final report' },
    { id: 'AUD-004', timestamp: '2023-11-22T14:31:00Z', user: 'Cmdr. Rachel Voss', userRole: 'senior', badge: 'SR-1102', action: 'CASE_SEALED', caseId: 'CASE-2023-047', details: 'Case locked/sealed' },
    { id: 'AUD-005', timestamp: '2024-12-02T07:00:00Z', user: 'Det. James Harlow', userRole: 'officer', badge: 'INV-4471', action: 'CASE_CREATED', caseId: 'CASE-2024-003', details: 'Created: Marine Drive Serial Killings' },
    { id: 'AUD-006', timestamp: '2024-12-10T06:00:00Z', user: 'Det. James Harlow', userRole: 'officer', badge: 'INV-4471', action: 'CASE_CREATED', caseId: 'CASE-2024-004', details: 'Created: Powai Kidnapping - Ransom Demand' },
    { id: 'AUD-007', timestamp: '2024-11-05T08:00:00Z', user: 'Det. James Harlow', userRole: 'officer', badge: 'INV-4471', action: 'CASE_CREATED', caseId: 'CASE-2024-005', details: 'Created: HealthNet Data Breach' },
    { id: 'AUD-008', timestamp: '2024-09-18T04:00:00Z', user: 'Det. James Harlow', userRole: 'officer', badge: 'INV-4471', action: 'CASE_CREATED', caseId: 'CASE-2024-006', details: 'Created: Navi Mumbai Drug Trafficking Ring' },
    { id: 'AUD-009', timestamp: '2024-08-12T08:00:00Z', user: 'Det. James Harlow', userRole: 'officer', badge: 'INV-4471', action: 'CASE_CREATED', caseId: 'CASE-2024-007', details: 'Created: Juhu Nightclub Assault' },
    { id: 'AUD-010', timestamp: '2024-09-08T14:00:00Z', user: 'Cmdr. Rachel Voss', userRole: 'senior', badge: 'SR-1102', action: 'REPORT_APPROVED', caseId: 'CASE-2024-007', details: 'Approved final report' },
    { id: 'AUD-011', timestamp: '2024-09-08T14:01:00Z', user: 'Cmdr. Rachel Voss', userRole: 'senior', badge: 'SR-1102', action: 'CASE_SEALED', caseId: 'CASE-2024-007', details: 'Case locked/sealed' },
    { id: 'AUD-012', timestamp: '2025-01-10T07:00:00Z', user: 'Det. James Harlow', userRole: 'officer', badge: 'INV-4471', action: 'CASE_CREATED', caseId: 'CASE-2025-008', details: 'Created: Dadar Jewelry Store Murder' },
    { id: 'AUD-013', timestamp: '2025-01-20T06:00:00Z', user: 'Det. James Harlow', userRole: 'officer', badge: 'INV-4471', action: 'CASE_CREATED', caseId: 'CASE-2025-009', details: 'Created: Andheri Hit-and-Run Homicide' },
    { id: 'AUD-014', timestamp: '2025-02-05T07:00:00Z', user: 'Det. James Harlow', userRole: 'officer', badge: 'INV-4471', action: 'CASE_CREATED', caseId: 'CASE-2025-010', details: 'Created: Colaba Domestic Poisoning' },
    { id: 'AUD-015', timestamp: '2025-02-15T08:00:00Z', user: 'Det. James Harlow', userRole: 'officer', badge: 'INV-4471', action: 'CASE_CREATED', caseId: 'CASE-2025-011', details: 'Created: Goregaon College Stalking & Assault' },
    { id: 'AUD-016', timestamp: '2025-02-20T08:00:00Z', user: 'Det. James Harlow', userRole: 'officer', badge: 'INV-4471', action: 'CASE_CREATED', caseId: 'CASE-2025-012', details: 'Created: BKC Corporate Embezzlement' },
    { id: 'AUD-017', timestamp: '2025-03-01T07:00:00Z', user: 'Det. James Harlow', userRole: 'officer', badge: 'INV-4471', action: 'CASE_CREATED', caseId: 'CASE-2025-013', details: 'Created: Siddhivinayak Temple Burglary' },
]

export const GLOBAL_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=IBM+Plex+Mono:wght@400;500;700&family=Inter+Tight:wght@300;400;500;600;700&display=swap');

:root {
  --bg-primary: #0A0C0F;
  --bg-secondary: #111318;
  --bg-elevated: #1A1D24;
  --border: #2A2D35;
  --border-hover: #3A3F4E;
  --accent: #E8A020;
  --accent-dim: rgba(232,160,32,0.15);
  --accent-glow: 0 0 20px rgba(232,160,32,0.4);
  --danger: #C0392B;
  --danger-dim: rgba(192,57,43,0.15);
  --success: #27AE60;
  --info: #2980B9;
  --text-primary: #E8EAF0;
  --text-secondary: #8A8F9E;
  --text-muted: #555A6A;
  --font-head: 'Bebas Neue', cursive;
  --font-mono: 'IBM Plex Mono', monospace;
  --font-body: 'Inter Tight', sans-serif;
  --radius: 4px;
  --transition: 150ms cubic-bezier(0.4,0,0.2,1);
  --shadow-card: 0 2px 12px rgba(0,0,0,0.4),0 1px 3px rgba(0,0,0,0.6);
  --shadow-modal: 0 20px 60px rgba(0,0,0,0.8);
}

@keyframes shake {
  0%,100% { transform:translateX(0); }
  10%,50%,90% { transform:translateX(-8px); }
  30%,70% { transform:translateX(8px); }
}
@keyframes scanPulse {
  0%,100% { opacity:0.4; transform:scaleX(0.8); }
  50% { opacity:1; transform:scaleX(1); }
}
@keyframes flashAmber {
  0% { background:rgba(232,160,32,0.3); }
  100% { background:transparent; }
}
@keyframes warningGlow {
  0%,100% { box-shadow:0 0 5px rgba(232,160,32,0.3); }
  50% { box-shadow:0 0 20px rgba(232,160,32,0.8); }
}
@keyframes modalIn {
  from { opacity:0; transform:scale(0.95) translateY(-10px); }
  to { opacity:1; transform:scale(1) translateY(0); }
}
@keyframes nodeGlow {
  0%,100% { filter:drop-shadow(0 0 4px rgba(232,160,32,0.5)); }
  50% { filter:drop-shadow(0 0 12px rgba(232,160,32,0.9)); }
}
@keyframes spin {
  from { transform:rotate(0deg); }
  to { transform:rotate(360deg); }
}
@keyframes fadeIn {
  from { opacity:0; }
  to { opacity:1; }
}
@keyframes slideUp {
  from { opacity:0; transform:translateY(12px); }
  to { opacity:1; transform:translateY(0); }
}
@keyframes pulse {
  0%,100% { opacity:1; }
  50% { opacity:0.5; }
}

@media print {
  body { background:white !important; color:black !important; font-family:'Inter Tight',sans-serif; }
  .no-print { display:none !important; }
  .print-only { display:block !important; }
  .report-section { page-break-inside:avoid; margin-bottom:24px; }
  table { width:100%; border-collapse:collapse; }
  th,td { border:1px solid #ccc; padding:8px; font-size:11px; }
  .report-header { border-bottom:3px solid #000; padding-bottom:16px; margin-bottom:24px; }
  .classified-stamp { border:3px solid red; color:red; padding:4px 12px; font-weight:bold; display:inline-block; transform:rotate(-5deg); }
}
`
