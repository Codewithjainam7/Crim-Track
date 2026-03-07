import { NextResponse } from 'next/server'
import { prisma } from '../../../lib/prisma'
import { DEMO_CASES } from '../../crimtrack/constants'

export async function GET() {
    try {
        // Only seed if empty
        const count = await prisma.case.count()
        if (count > 0) {
            return NextResponse.json({ message: 'Database already seeded', count })
        }

        console.log('Seeding demo cases to SQLite DB...')

        for (const data of DEMO_CASES) {
            await prisma.case.create({
                data: {
                    id: data.id,
                    title: data.title,
                    type: data.type,
                    status: data.status,
                    priority: !!data.priority,
                    description: data.description,
                    location: data.location,
                    lat: data.lat,
                    lng: data.lng,
                    officer: data.officer,
                    officerBadge: data.officerBadge,
                    dateFiled: data.dateFiled,
                    incidentDate: data.incidentDate,
                    aiAnalysis: data.aiAnalysis,
                    notes: data.notes,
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
                }
            })
        }

        return NextResponse.json({ success: true, message: 'Seeded demo cases successfully!' })
    } catch (e) {
        console.error('Seed errors:', e)
        return NextResponse.json({ error: e.message }, { status: 500 })
    }
}
