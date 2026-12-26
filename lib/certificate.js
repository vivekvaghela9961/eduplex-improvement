export function isCourseCompleted(completedChapters, noOfChapters) {
    const total = Number(noOfChapters);
    if (!Array.isArray(completedChapters) || !Number.isFinite(total) || total <= 0) {
        return false;
    }
    const validUnique = new Set(
        completedChapters.filter((idx) => Number.isInteger(idx) && idx >= 0 && idx < total)
    );
    return validUnique.size >= total;
}

export function getCourseTotalChapters(course) {
    if (Array.isArray(course?.courseContent) && course.courseContent.length > 0) {
        return course.courseContent.length;
    }
    const layoutChapters = course?.courseJson?.course?.chapters;
    if (Array.isArray(layoutChapters) && layoutChapters.length > 0) {
        return layoutChapters.length;
    }
    return Number(course?.noOfChapters) || 0;
}

export function getCourseCompletion(course, enrollCourse) {
    const totalChapters = getCourseTotalChapters(course);
    const rawCompleted = Array.isArray(enrollCourse?.completedChapters)
        ? enrollCourse.completedChapters
        : [];

    const uniqueCompleted = new Set(
        rawCompleted.filter(
            (idx) =>
                Number.isInteger(idx) &&
                idx >= 0 &&
                (totalChapters === 0 || idx < totalChapters)
        )
    );

    const completedCount = uniqueCompleted.size;
    const progress =
        totalChapters > 0
            ? Math.min(100, Math.round((completedCount / totalChapters) * 100))
            : 0;
    const isCompleted = isCourseCompleted(rawCompleted, totalChapters);

    return { completedCount, totalChapters, progress, isCompleted };
}

/**
 * Generates a deterministic, learner-specific Certificate ID (e.g., EDX-3F9A21C4).
 */
export function getCertificateId(courseId, userEmail) {
    const seed = `${String(courseId || 'eduplex').trim()}:${String(userEmail || 'learner').trim().toLowerCase()}`;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i += 1) {
        hash ^= seed.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
    return `EDX-${hex}`;
}
