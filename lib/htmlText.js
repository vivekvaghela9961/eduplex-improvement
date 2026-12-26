export function stripHtmlToText(html) {
    if (typeof html !== 'string' || !html) return '';
    return html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr)\s*\/?>/gi, '\n')
        .replace(/<li[^>]*>/gi, '- ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'")
        .replace(/[ \t]+\n|\n[ \t]+/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
}

export function buildChapterPlainText(chapter, maxChars = 12000) {
    const chapterName = chapter?.courseData?.chapterName || 'Untitled Chapter';
    const topics = Array.isArray(chapter?.courseData?.topics)
        ? chapter.courseData.topics
        : [];

    const sections = topics.map((t, idx) => {
        const title = t?.topic || `Topic ${idx + 1}`;
        const body = stripHtmlToText(t?.content || '');
        return `## ${idx + 1}. ${title}\n${body}`;
    });

    const combined = `Chapter: ${chapterName}\n\n${sections.join('\n\n')}`.trim();
    return combined.length > maxChars
        ? `${combined.slice(0, maxChars)}\n\n[Lesson content truncated]`
        : combined;
}
