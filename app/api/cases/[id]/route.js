import { NextResponse } from 'next/server'
import { prisma } from '../../../../lib/prisma'

export async function GET(request, { params }) {
    try {
        const caseId = params.id
        const caseData = await prisma.case.findUnique({
            where: { id: caseId },
            include: {
                evidence: true,
                witnesses: true,
                suspects: true,
                boardNodes: true,
                boardConnections: true
            }
        })

        if (!caseData) return NextResponse.json({ error: 'Case not found' }, { status: 404 })

        const formattedCase = {
            ...caseData,
            evidence: caseData.evidence.map(e => ({
                ...e,
                custody: JSON.parse(e.custody || '[]'),
                tags: JSON.parse(e.tags || '[]')
            }))
        }

        return NextResponse.json(formattedCase)
    } catch (error) {
        console.error(`GET /api/cases/${params.id} error:`, error)
        return NextResponse.json({ error: 'Failed to fetch case' }, { status: 500 })
    }
}

export async function PUT(request, { params }) {
    try {
        const caseId = params.id
        const data = await request.json()

        // Document-style replace: update the case scalars, delete old relations, insert new relations
        // This is easiest since the frontend sends the entirely mutated object back every time.

        // 1. Delete all existing relations for this case
        await prisma.$transaction([
            prisma.evidence.deleteMany({ where: { caseId } }),
            prisma.witness.deleteMany({ where: { caseId } }),
            prisma.suspect.deleteMany({ where: { caseId } }),
            prisma.boardNode.deleteMany({ where: { caseId } }),
            prisma.boardConnection.deleteMany({ where: { caseId } }),

            // 2. Update the parent case and recreate the relations
            prisma.case.update({
                where: { id: caseId },
                data: {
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
        ])

        // Fetch the updated full case to return
        const updatedCase = await prisma.case.findUnique({
            where: { id: caseId },
            include: { evidence: true, witnesses: true, suspects: true, boardNodes: true, boardConnections: true }
        })

        const formattedCase = {
            ...updatedCase,
            evidence: updatedCase.evidence.map(e => ({
                ...e,
                custody: JSON.parse(e.custody || '[]'),
                tags: JSON.parse(e.tags || '[]')
            }))
        }

        return NextResponse.json(formattedCase)
    } catch (error) {
        console.error(`PUT /api/cases/${params.id} error:`, error)
        return NextResponse.json({ error: 'Failed to update case: ' + error.message }, { status: 500 })
    }
}

export async function DELETE(request, { params }) {
    try {
        const caseId = params.id
        await prisma.case.delete({
            where: { id: caseId }
        })
        return NextResponse.json({ success: true })
    } catch (error) {
        console.error(`DELETE /api/cases/${params.id} error:`, error)
        return NextResponse.json({ error: 'Failed to delete case' }, { status: 500 })
    }
}
