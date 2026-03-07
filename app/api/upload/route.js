import { NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import path from 'path'

export async function POST(request) {
    try {
        const formData = await request.formData()
        const file = formData.get('file')
        const fileId = formData.get('fileId')

        if (!file || !fileId) {
            return NextResponse.json({ error: 'File and fileId are required' }, { status: 400 })
        }

        const buffer = Buffer.from(await file.arrayBuffer())

        // Save to public/uploads
        const filename = String(fileId)
        const filepath = path.join(process.cwd(), 'public/uploads', filename)

        await writeFile(filepath, buffer)

        // Return URL accessible from client
        return NextResponse.json({
            success: true,
            url: `/uploads/${filename}`,
            fileId: fileId
        })
    } catch (error) {
        console.error('POST /api/upload error:', error)
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
    }
}
