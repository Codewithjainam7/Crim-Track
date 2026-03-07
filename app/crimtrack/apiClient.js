import { SYSTEM_PROMPT } from './constants'

// ─── Safe JSON parser for LLM responses ──────────────
const safeParseJSON = (text, fallback = {}) => {
    try {
        // Strip markdown fences if present
        let clean = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()
        // Extract JSON object or array
        const objMatch = clean.match(/\{[\s\S]*\}/)
        const arrMatch = clean.match(/\[[\s\S]*\]/)
        const jsonStr = objMatch ? objMatch[0] : (arrMatch ? arrMatch[0] : clean)
        // Fix trailing commas before } or ]
        const fixed = jsonStr.replace(/,\s*([}\]])/g, '$1')
        return JSON.parse(fixed)
    } catch {
        try { return JSON.parse(text) } catch { return fallback }
    }
}
// ─── Groq API Configuration (env var) ──────────────
const GROQ_API_KEY = process.env.NEXT_PUBLIC_GROQ_API_KEY || ''
const GROQ_MODEL = 'llama-3.3-70b-versatile'

export const callClaudeAI = async (_apiKey, systemPrompt, userPrompt, maxTokens = 2000) => {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
            model: GROQ_MODEL,
            max_tokens: maxTokens,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ],
            temperature: 0.4,
        }),
    })
    if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err?.error?.message || `API Error: ${response.status}`)
    }
    const data = await response.json()
    return data.choices[0].message.content
}

export const analyzeEvidence = async (_apiKey, evidence, caseCtx) => {
    const prompt = `Analyze this evidence item for Case ${caseCtx.id}:
Type: ${evidence.type}
Name: ${evidence.name}
Description: ${evidence.description}
Case Summary: ${caseCtx.description}
Provide a 2-3 sentence professional forensic significance assessment.`
    return callClaudeAI(null, SYSTEM_PROMPT, prompt, 300)
}

export const analyzeWitnessConsistency = async (_apiKey, newStatement, allStatements, caseDesc) => {
    const prompt = `Evaluate the consistency of this witness statement against the case.
Case: ${caseDesc}
New Statement: "${newStatement}"
Prior Statements: ${JSON.stringify(allStatements.map(s => s.statement).filter(Boolean))}
Return ONLY JSON: { "score": <1-100>, "rationale": "<2 sentence explanation>", "flag": "<High Consistency|Minor Discrepancies|Significant Contradictions>" }`
    const text = await callClaudeAI(null, SYSTEM_PROMPT, prompt, 400)
    return safeParseJSON(text)
}

export const analyzeSuspect = async (_apiKey, suspect, caseData) => {
    const prompt = `Analyze this suspect for Case ${caseData.id}: ${caseData.title}
Suspect: ${suspect.name}, Age: ${suspect.age}, Gender: ${suspect.gender}
Prior Record: ${suspect.priorRecord ? suspect.priorOffenses : 'None'}
Physical Description: ${suspect.physicalDescription}
Alibi: ${suspect.alibi || 'None provided'}
Case: ${caseData.description}
Evidence count: ${caseData.evidence.length}, Witnesses: ${caseData.witnesses.length}
Return ONLY JSON: { "physicalScore": <0-100>, "physicalRationale": "<1 sentence>", "logicalScore": <0-100>, "logicalRationale": "<1 sentence>", "alibiVerificationScore": <0-100>, "alibiRationale": "<1 sentence>", "behavioralProfile": "<2 sentences>", "reoffenseRisk": "<High|Medium|Low|Unknown>", "interviewQuestions": ["<q1>","<q2>","<q3>"] }`
    const text = await callClaudeAI(null, SYSTEM_PROMPT, prompt, 800)
    return safeParseJSON(text)
}

export const runFullCaseAnalysis = async (_apiKey, caseData) => {
    const prompt = `Conduct a full forensic analysis of Case ${caseData.id}: "${caseData.title}"
Type: ${caseData.type} | Status: ${caseData.status} | Location: ${caseData.location}
Description: ${caseData.description}
Evidence (${caseData.evidence.length}): ${caseData.evidence.map(e => `${e.type}: ${e.name}`).join('; ')}
Witnesses (${caseData.witnesses.length}): ${caseData.witnesses.map(w => `${w.name} (credibility: ${w.credibilityScore})`).join('; ')}
Suspects (${caseData.suspects.length}): ${caseData.suspects.map(s => `${s.name} (score: ${s.finalScore}, stage: ${s.stage})`).join('; ')}
Return ONLY JSON: { "caseSummaryNarrative": "<3-4 sentence formal narrative>", "suspectRanking": [{"id":"<id>","rank":<n>,"rationale":"<1 sentence>"}], "evidenceConflicts": ["<conflict description>"], "missingEvidenceGaps": ["<gap description>"], "evidenceSufficiencyIndex": <0-100>, "recommendedNextSteps": ["<step>","<step>","<step>"], "boardConnections": [{"from":"<nodeId>","to":"<nodeId>","label":"<short label>","strength":"strong|medium|weak"}] }`
    const text = await callClaudeAI(null, SYSTEM_PROMPT, prompt, 2000)
    return safeParseJSON(text)
}

export const getBoardConnections = async (_apiKey, caseData) => {
    const nodeList = caseData.boardNodes.map(n => `${n.id} (${n.type}: ${n.label})`).join(', ')
    const prompt = `For Case ${caseData.id}, suggest investigation board connections between these nodes: ${nodeList}
Case context: ${caseData.description}
Return ONLY JSON array: [{ "from": "<nodeId>", "to": "<nodeId>", "label": "<short connection label>", "strength": "strong|medium|weak" }]
Suggest 3-6 meaningful connections only.`
    const text = await callClaudeAI(null, SYSTEM_PROMPT, prompt, 800)
    return safeParseJSON(text, [])
}

export const generateReportDraft = async (_apiKey, caseData) => {
    const prompt = `Generate a formal law enforcement investigation report for Case ${caseData.id}: "${caseData.title}"
Type: ${caseData.type} | Status: ${caseData.status} | Filed: ${caseData.dateFiled} | Incident: ${caseData.incidentDate}
Location: ${caseData.location}
Description: ${caseData.description}
Evidence count: ${caseData.evidence.length} | Witnesses: ${caseData.witnesses.length} | Suspects: ${caseData.suspects.length}
Notes: ${caseData.notes}
Write sections: EXECUTIVE SUMMARY (3 sentences), INCIDENT NARRATIVE (4-5 sentences), EVIDENCE ASSESSMENT (3 sentences), WITNESS ASSESSMENT (2 sentences), SUSPECT ASSESSMENT (3 sentences), INVESTIGATIVE CONCLUSIONS (3 sentences), RECOMMENDATION (1-2 sentences). Use formal law enforcement report language. Separate each section with its heading in ALL CAPS followed by a colon.`
    return callClaudeAI(null, SYSTEM_PROMPT, prompt, 2000)
}

export const matchCrimePattern = async (_apiKey, newCase, allCases) => {
    const otherCases = allCases.filter(c => c.id !== newCase.id).map(c => ({
        id: c.id, title: c.title, type: c.type, location: c.location,
        description: c.description.slice(0, 150),
    }))
    const prompt = `Analyze if Case ${newCase.id} (${newCase.type}: ${newCase.description.slice(0, 200)}) matches patterns in other cases.
Other cases: ${JSON.stringify(otherCases)}
Return ONLY JSON: { "matchFound": <bool>, "matchedCases": ["<caseId>"], "patternDescription": "<2 sentence description of pattern if found>" }`
    const text = await callClaudeAI(null, SYSTEM_PROMPT, prompt, 500)
    return safeParseJSON(text)
}

export const detectEvidenceConflicts = async (_apiKey, allEvidence) => {
    const prompt = `Analyze these evidence items for logical conflicts or inconsistencies:
${allEvidence.map((e, i) => `${i + 1}. [${e.type}] ${e.name}: ${e.description}`).join('\n')}
Return ONLY JSON: { "hasConflicts": <bool>, "conflicts": ["<specific conflict description>"] }`
    const text = await callClaudeAI(null, SYSTEM_PROMPT, prompt, 600)
    return safeParseJSON(text)
}

export const generateHandoffSummary = async (_apiKey, caseData, recentActivity) => {
    const prompt = `Generate a formal case handoff memo for Case ${caseData.id}: "${caseData.title}"
Current Status: ${caseData.status}
Summary: ${caseData.description}
Open items: ${caseData.notes}
Recent activity: ${recentActivity}
Suspects: ${caseData.suspects.map(s => `${s.name} (${s.stage})`).join(', ')}
Write a concise formal handoff memo suitable for transfer to a receiving officer. Include: Case Status, Key Findings, Outstanding Actions, Critical Suspects, Evidence Status, and Immediate Priorities.`
    return callClaudeAI(null, SYSTEM_PROMPT, prompt, 800)
}

export const runCaseCorrelation = async (_apiKey, cases) => {
    const caseSummaries = cases.map(c => ({
        id: c.id, type: c.type, location: c.location,
        suspects: c.suspects.map(s => s.name),
        description: c.description.slice(0, 200),
    }))
    const prompt = `Analyze these cases for correlations, shared suspects, MO patterns, or geographic links:
${JSON.stringify(caseSummaries)}
Return ONLY JSON array: [{ "case1": "<caseId>", "case2": "<caseId>", "reason": "<short reason 5-8 words>", "strength": "strong|medium|weak" }]
Only return correlations that are genuinely meaningful.`
    const text = await callClaudeAI(null, SYSTEM_PROMPT, prompt, 800)
    return safeParseJSON(text, [])
}
