import { requireAuthenticatedUser } from '@/lib/auth';
import mammoth from 'mammoth';
import { NextResponse } from 'next/server';
import { PDFParse } from 'pdf-parse';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 30;

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_CHARS = 12000;

const PDF_MIME = 'application/pdf';
const DOCX_MIME =
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

function getExtension(fileName) {
    if (typeof fileName !== 'string') return '';
    const dot = fileName.lastIndexOf('.');
    return dot >= 0 ? fileName.slice(dot).toLowerCase() : '';
}

function cleanExtractedText(raw) {
    if (typeof raw !== 'string') return '';
    return raw
        .replace(/\r\n/g, '\n')
        .replace(/(?:^|\n)[ \t]*--\s*\d+\s+of\s+\d+\s*--[ \t]*(?=\n|$)/gi, '\n')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

export async function POST(req) {
    const { errorResponse: authError } = await requireAuthenticatedUser();
    if (authError) return authError;

    let formData;
    try {
        formData = await req.formData();
    } catch {
        return NextResponse.json(
            { error: 'Expected a multipart FormData upload.' },
            { status: 400 }
        );
    }

    const file = formData.get('file');
    if (!file || typeof file.arrayBuffer !== 'function') {
        return NextResponse.json(
            { error: 'No file provided. Please upload a .pdf or .docx file.' },
            { status: 400 }
        );
    }

    if (file.size === 0) {
        return NextResponse.json({ error: 'Uploaded file is empty.' }, { status: 400 });
    }

    if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
            { error: 'File exceeds the 5 MB upload limit.' },
            { status: 400 }
        );
    }

    const fileName = file.name || 'document';
    const ext = getExtension(fileName);
    const mime = (file.type || '').toLowerCase();

    const isPdf = ext === '.pdf' || mime === PDF_MIME;
    const isDocx = ext === '.docx' || mime === DOCX_MIME;

    if (!isPdf && !isDocx) {
        return NextResponse.json(
            { error: 'Unsupported file type. Only .pdf and .docx files are accepted.' },
            { status: 400 }
        );
    }

    try {
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        let rawText = '';

        if (isPdf) {
            const parser = new PDFParse({ data: buffer });
            try {
                const parsed = await parser.getText();
                rawText = parsed?.text || '';
            } finally {
                await parser.destroy().catch(() => {});
            }
        } else {
            const result = await mammoth.extractRawText({ buffer });
            rawText = result?.value || '';
        }

        const cleaned = cleanExtractedText(rawText);
        if (!cleaned) {
            return NextResponse.json(
                {
                    error: isPdf
                        ? 'No readable text found in this PDF (it may be scanned/image-only).'
                        : 'No readable text found in this file.',
                },
                { status: 400 }
            );
        }

        const truncated = cleaned.length > MAX_CHARS;
        const text = truncated ? cleaned.slice(0, MAX_CHARS) : cleaned;

        return NextResponse.json(
            {
                text,
                truncated,
                originalLength: cleaned.length,
                fileName,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('File text extraction failed:', error?.message || error);
        return NextResponse.json(
            {
                error: isPdf
                    ? 'Could not read this PDF file. Please ensure it is not password-protected or corrupted.'
                    : isDocx
                        ? 'Could not read this DOCX file. Please ensure it is a valid Word document.'
                        : 'Could not extract text from the uploaded file.',
            },
            { status: 500 }
        );
    }
}
