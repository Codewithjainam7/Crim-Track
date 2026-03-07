import { NextResponse } from 'next/server'
import { prisma } from '../../../lib/prisma'

export async function GET() {
    try {
        const cases = await prisma.case.findMany({
            include: {
                evidence: true,
                witnesses: true,
                suspects: true,
                boardNodes: true,
                boardConnections: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        // Deserialize JSON fields
        const formattedCases = cases.map(c => ({
            ...c,
            evidence: c.evidence.map(e => ({
                ...e,
                custody: JSON.parse(e.custody || '[]'),
                tags: JSON.parse(e.tags || '[]')
            }))
        }))

        return NextResponse.json(formattedCases)
    } catch (error) {
        console.error('GET /api/cases error:', error)
        return NextResponse.json({ error: 'Failed to fetch cases' }, { status: 500 })
    }
}

export async function POST(request) {
    try {
        const data = await request.json()

        // Create the case along with all its nested relationships
        const newCase = await prisma.case.create({
            data: {
                id: data.id, // Explicitly taking ID from client if provided, else it auto-generates
                title: data.title,
                type: data.type,
                status: data.status || 'Open',
                priority: !!data.priority,
                description: data.description || '',
                location: data.location || '',
                lat: data.lat || null,
                lng: data.lng || null,
                officer: data.officer || '',
                officerBadge: data.officerBadge || '',
                dateFiled: data.dateFiled || new Date().toISOString().split('T')[0],
                incidentDate: data.incidentDate || new Date().toISOString().split('T')[0],
                aiAnalysis: data.aiAnalysis || null,
                notes: data.notes || '',
                locked: !!data.locked,

                evidence: {
                    create: (data.evidence || []).map(e => ({
                        id: e.id,
                        type: e.type,
                        name: e.name,
                        description: e.description,
                        dateCollected: e.dateCollected,
                        locationCollected: e.locationCollected,
                        collectedBy: e.collectedBy,
                        custody: JSON.stringify(e.custody || []),
                        tags: JSON.stringify(e.tags || []),
                        checksum: e.checksum || '',
                        hasImage: !!e.hasImage
                    }))
                },
                witnesses: {
                    create: (data.witnesses || []).map(w => ({
                        id: w.id,
                        name: w.name,
                        anonymous: !!w.anonymous,
                        statement: w.statement,
                        date: w.date,
                        credibilityScore: w.credibilityScore || 50,
                        aiConsistencyScore: w.aiConsistencyScore,
                        consistencyFlag: w.consistencyFlag,
                        notes: w.notes,
                        hasImage: !!w.hasImage
                    }))
                },
                suspects: {
                    create: (data.suspects || []).map(s => ({
                        id: s.id,
                        name: s.name,
                        age: s.age,
                        gender: s.gender,
                        priorRecord: !!s.priorRecord,
                        priorOffenses: s.priorOffenses,
                        physicalDescription: s.physicalDescription,
                        physicalScore: s.physicalScore || 0,
                        logicalScore: s.logicalScore || 0,
                        finalScore: s.finalScore || 0,
                        alibi: s.alibi,
                        alibiVerificationScore: s.alibiVerificationScore,
                        stage: s.stage || 'Person of Interest',
                        behavioralProfile: s.behavioralProfile,
                        reoffenseRisk: s.reoffenseRisk,
                        notes: s.notes,
                        knownAssociates: s.knownAssociates,
                        hasImage: !!s.hasImage
                    }))
                },
                boardNodes: {
                    create: (data.boardNodes || []).map(bn => ({
                        id: bn.id,
                        type: bn.type,
                        label: bn.label,
                        subLabel: bn.subLabel,
                        x: bn.x,
                        y: bn.y,
                        refId: bn.refId,
                        hasImage: !!bn.hasImage
                    }))
                },
                boardConnections: {
                    create: (data.boardConnections || []).map(bc => ({
                        id: bc.id,
                        from: bc.from,
                        to: bc.to,
                        label: bc.label,
                        strength: bc.strength,
                        source: bc.source
                    }))
                }
            },
            include: {
                evidence: true,
                witnesses: true,
                suspects: true,
                boardNodes: true,
                boardConnections: true
            }
        })

        // Format before returning
        const formattedCase = {
            ...newCase,
            evidence: newCase.evidence.map(e => ({
                ...e,
                custody: JSON.parse(e.custody || '[]'),
                tags: JSON.parse(e.tags || '[]')
            }))
        }

        return NextResponse.json(formattedCase, { status: 201 })
    } catch (error) {
        console.error('POST /api/cases error:', error)
        return NextResponse.json({ error: 'Failed to create case: ' + error.message }, { status: 500 })
    }
}
