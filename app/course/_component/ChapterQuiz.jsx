"use client"
import { Button } from '@/components/ui/button';
import axios from 'axios';
import {
    ArrowRight,
    Award,
    CheckCircle2,
    HelpCircle,
    Loader2,
    RotateCcw,
    Sparkles,
    Trophy,
    XCircle,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function getBestAttempt(attempts) {
    if (!Array.isArray(attempts) || attempts.length === 0) return null;
    return attempts.reduce((best, curr) => {
        const bestRatio = best.totalQuestions > 0 ? best.score / best.totalQuestions : 0;
        const currRatio = curr.totalQuestions > 0 ? curr.score / curr.totalQuestions : 0;
        return currRatio > bestRatio ? curr : best;
    }, attempts[0]);
}

function ChapterQuiz({ courseId, chapterIndex, chapter }) {
    const cachedQuiz = useMemo(() => {
        return Array.isArray(chapter?.quiz) && chapter.quiz.length === 5
            ? chapter.quiz
            : null;
    }, [chapter]);

    const hasChapterContent = Boolean(
        Array.isArray(chapter?.courseData?.topics) &&
        chapter.courseData.topics.length > 0
    );

    const [quiz, setQuiz] = useState(cachedQuiz);
    const [mode, setMode] = useState('idle'); // 'idle' | 'active' | 'summary'
    const [loadingQuiz, setLoadingQuiz] = useState(false);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [attempts, setAttempts] = useState([]);
    const [savingScore, setSavingScore] = useState(false);
    const [scoreSaved, setScoreSaved] = useState(false);
    const savingRef = useRef(false);

    // Reset quiz UI whenever the learner switches chapters
    useEffect(() => {
        setQuiz(cachedQuiz);
        setMode('idle');
        setCurrentIdx(0);
        setSelectedAnswers({});
        setSavingScore(false);
        setScoreSaved(false);
        savingRef.current = false;
    }, [courseId, chapterIndex, cachedQuiz]);

    // Load prior attempts for this chapter so returning learners see their best score
    useEffect(() => {
        if (!courseId || chapterIndex === undefined || chapterIndex === null) return;
        let active = true;
        setAttempts([]);
        axios
            .get(`/api/quiz-attempt?courseId=${encodeURIComponent(courseId)}&chapterIndex=${chapterIndex}`)
            .then((res) => {
                if (active && Array.isArray(res.data?.attempts)) {
                    setAttempts(res.data.attempts);
                }
            })
            .catch(() => {
                // Non-fatal: simply hide previous best badge if lookup fails
            });
        return () => {
            active = false;
        };
    }, [courseId, chapterIndex]);

    const bestAttempt = useMemo(() => getBestAttempt(attempts), [attempts]);

    const startQuiz = async () => {
        if (!hasChapterContent) {
            toast.error('This chapter does not have lesson content yet.');
            return;
        }

        if (quiz && quiz.length === 5) {
            setCurrentIdx(0);
            setSelectedAnswers({});
            setScoreSaved(false);
            savingRef.current = false;
            setMode('active');
            return;
        }

        setLoadingQuiz(true);
        try {
            const res = await axios.post('/api/generate-quiz', {
                courseId,
                chapterIndex,
            });
            const questions = res.data?.quiz;
            if (!Array.isArray(questions) || questions.length === 0) {
                throw new Error('Could not load quiz questions.');
            }
            setQuiz(questions);
            setCurrentIdx(0);
            setSelectedAnswers({});
            setScoreSaved(false);
            savingRef.current = false;
            setMode('active');
            if (!res.data?.cached) {
                toast.success('Chapter quiz ready!');
            }
        } catch (err) {
            toast.error(
                err?.response?.data?.error || 'Failed to generate chapter quiz. Please try again.'
            );
        } finally {
            setLoadingQuiz(false);
        }
    };

    const currentQuestion = quiz?.[currentIdx];
    const selectedOption = selectedAnswers[currentIdx];
    const isAnswered = selectedOption !== undefined;

    const handleSelectOption = (optionIndex) => {
        if (isAnswered) return;
        setSelectedAnswers((prev) => ({ ...prev, [currentIdx]: optionIndex }));
    };

    const computeScore = (answersMap, questions) => {
        if (!Array.isArray(questions)) return 0;
        return questions.reduce(
            (sum, q, idx) => sum + (answersMap[idx] === q.correctIndex ? 1 : 0),
            0
        );
    };

    const finishQuiz = async () => {
        if (!quiz || savingRef.current) return;
        const finalScore = computeScore(selectedAnswers, quiz);
        const totalQuestions = quiz.length;

        setMode('summary');
        setSavingScore(true);
        savingRef.current = true;

        try {
            const res = await axios.post('/api/quiz-attempt', {
                courseId,
                chapterIndex,
                score: finalScore,
                totalQuestions,
            });
            if (res.data?.attempt) {
                setAttempts((prev) => [res.data.attempt, ...prev]);
            }
            setScoreSaved(true);
            toast.success(`Quiz saved: ${finalScore}/${totalQuestions}`);
        } catch (err) {
            toast.error(err?.response?.data?.error || 'Score could not be saved.');
        } finally {
            setSavingScore(false);
        }
    };

    const handleNext = () => {
        if (!quiz) return;
        if (currentIdx < quiz.length - 1) {
            setCurrentIdx((prev) => prev + 1);
        } else {
            finishQuiz();
        }
    };

    const finalScore = computeScore(selectedAnswers, quiz);
    const totalQuestions = quiz?.length || 5;
    const scorePercent = totalQuestions > 0 ? Math.round((finalScore / totalQuestions) * 100) : 0;
    const passed = scorePercent >= 60;

    return (
        <div className='mt-14 pt-10 border-t border-border dark:border-white/10'>
            <div className='flex flex-wrap items-center justify-between gap-3 mb-6'>
                <div className='flex items-center gap-2.5'>
                    <HelpCircle className='h-6 w-6 text-indigo-400' />
                    <h2 className='font-bold text-2xl text-foreground dark:text-white'>Take Chapter Quiz</h2>
                </div>

                {bestAttempt && (
                    <span className='inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300'>
                        <Trophy className='h-3.5 w-3.5' />
                        Best: {bestAttempt.score}/{bestAttempt.totalQuestions} (
                        {Math.round((bestAttempt.score / bestAttempt.totalQuestions) * 100)}%)
                    </span>
                )}
            </div>

            {/* Idle state */}
            {mode === 'idle' && (
                <div className='relative overflow-hidden rounded-3xl border border-border dark:border-white/10 bg-card/80 dark:bg-white/5 p-6 md:p-8 backdrop-blur-sm'>
                    <div className='pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-indigo-500/20 blur-[70px]' />
                    <div className='relative flex flex-col sm:flex-row sm:items-center justify-between gap-6'>
                        <div className='space-y-1.5'>
                            <h3 className='text-lg font-bold text-foreground dark:text-white'>
                                Ready to test your understanding?
                            </h3>
                            <p className='text-sm text-muted-foreground dark:text-white/55 max-w-xl'>
                                Take a quick 5-question multiple-choice quiz grounded in{' '}
                                <span className='text-foreground dark:text-white/80 font-medium'>
                                    {chapter?.courseData?.chapterName || `Chapter ${chapterIndex + 1}`}
                                </span>
                                . Get instant feedback, explanations, and track your best score.
                            </p>
                        </div>

                        <Button
                            type='button'
                            onClick={startQuiz}
                            disabled={loadingQuiz || !hasChapterContent}
                            className='rounded-xl px-6 py-6 text-sm font-bold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:scale-[1.03] hover:shadow-[0_0_30px_-8px_rgba(168,85,247,0.6)] transition-all duration-300 flex-shrink-0 disabled:opacity-50'
                        >
                            {loadingQuiz ? (
                                <>
                                    <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                                    Generating Quiz…
                                </>
                            ) : (
                                <>
                                    <Sparkles className='h-4 w-4 mr-2' />
                                    {bestAttempt ? 'Retake Quiz' : 'Start Quiz'}
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            )}

            {/* Active quiz state */}
            {mode === 'active' && currentQuestion && (
                <div className='rounded-3xl border border-border dark:border-white/10 bg-card/80 dark:bg-white/5 p-6 md:p-8 backdrop-blur-sm space-y-6'>
                    {/* Progress */}
                    <div className='space-y-2'>
                        <div className='flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground dark:text-white/50'>
                            <span>
                                Question {currentIdx + 1} of {quiz.length}
                            </span>
                            <span className='text-primary dark:text-purple-300'>
                                {Math.round(((currentIdx + (isAnswered ? 1 : 0)) / quiz.length) * 100)}%
                            </span>
                        </div>
                        <div className='h-2 w-full overflow-hidden rounded-full bg-secondary dark:bg-white/10'>
                            <div
                                className='h-full rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 transition-all duration-300'
                                style={{
                                    width: `${((currentIdx + (isAnswered ? 1 : 0)) / quiz.length) * 100}%`,
                                }}
                            />
                        </div>
                    </div>

                    {/* Question text */}
                    <h3 className='text-lg md:text-xl font-bold text-foreground dark:text-white leading-snug'>
                        {currentQuestion.question}
                    </h3>

                    {/* Options */}
                    <div className='grid grid-cols-1 gap-3'>
                        {currentQuestion.options.map((option, optIdx) => {
                            const isSelected = selectedOption === optIdx;
                            const isCorrect = optIdx === currentQuestion.correctIndex;

                            let cardClass =
                                'border-border dark:border-white/10 bg-secondary/40 dark:bg-white/[0.04] text-foreground dark:text-white/85 hover:border-purple-400/50 hover:bg-purple-500/10 cursor-pointer';
                            if (isAnswered) {
                                if (isCorrect) {
                                    cardClass =
                                        'border-emerald-500/60 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100';
                                } else if (isSelected) {
                                    cardClass =
                                        'border-rose-500/60 bg-rose-500/15 text-rose-900 dark:text-rose-100';
                                } else {
                                    cardClass =
                                        'border-border/50 dark:border-white/5 bg-secondary/20 dark:bg-white/[0.02] text-muted-foreground dark:text-white/40';
                                }
                            }

                            return (
                                <button
                                    key={optIdx}
                                    type='button'
                                    disabled={isAnswered}
                                    onClick={() => handleSelectOption(optIdx)}
                                    className={`w-full flex items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left text-sm transition-all duration-200 ${cardClass}`}
                                >
                                    <span className='flex h-7 w-7 items-center justify-center rounded-lg bg-foreground/10 dark:bg-white/10 text-xs font-bold flex-shrink-0'>
                                        {OPTION_LETTERS[optIdx] || optIdx + 1}
                                    </span>
                                    <span className='flex-1 leading-relaxed'>{option}</span>
                                    {isAnswered && isCorrect && (
                                        <CheckCircle2 className='h-5 w-5 text-emerald-500 dark:text-emerald-400 flex-shrink-0' />
                                    )}
                                    {isAnswered && isSelected && !isCorrect && (
                                        <XCircle className='h-5 w-5 text-rose-500 dark:text-rose-400 flex-shrink-0' />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Instant explanation */}
                    {isAnswered && (
                        <div
                            className={`rounded-2xl border p-4 text-sm leading-relaxed ${
                                selectedOption === currentQuestion.correctIndex
                                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100'
                                    : 'border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-100'
                            }`}
                        >
                            <p className='font-bold mb-1'>
                                {selectedOption === currentQuestion.correctIndex
                                    ? 'Correct!'
                                    : `Not quite — the correct answer is ${OPTION_LETTERS[currentQuestion.correctIndex]}.`}
                            </p>
                            <p className='text-foreground/80 dark:text-white/80'>{currentQuestion.explanation}</p>
                        </div>
                    )}

                    {/* Navigation */}
                    <div className='flex justify-end'>
                        <Button
                            type='button'
                            onClick={handleNext}
                            disabled={!isAnswered}
                            className='rounded-xl px-6 py-5 text-sm font-bold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 disabled:opacity-40'
                        >
                            {currentIdx < quiz.length - 1 ? 'Next Question' : 'Finish Quiz'}
                            <ArrowRight className='h-4 w-4 ml-2' />
                        </Button>
                    </div>
                </div>
            )}

            {/* Summary state */}
            {mode === 'summary' && quiz && (
                <div className='rounded-3xl border border-border dark:border-white/10 bg-card/80 dark:bg-white/5 p-6 md:p-8 backdrop-blur-sm space-y-6'>
                    <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border dark:border-white/10'>
                        <div className='flex items-center gap-4'>
                            <div
                                className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${
                                    passed
                                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                                        : 'border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                                }`}
                            >
                                <Award className='h-7 w-7' />
                            </div>
                            <div>
                                <p className='text-xs font-semibold uppercase tracking-wider text-muted-foreground dark:text-white/45'>
                                    Quiz Complete
                                </p>
                                <h3 className='text-3xl font-black text-foreground dark:text-white'>
                                    {finalScore} / {totalQuestions}
                                    <span className='ml-2 text-lg font-bold text-primary dark:text-purple-300'>
                                        ({scorePercent}%)
                                    </span>
                                </h3>
                                <p className='text-xs mt-0.5 text-muted-foreground dark:text-white/60'>
                                    {savingScore
                                        ? 'Saving your score…'
                                        : scoreSaved
                                            ? passed
                                                ? 'Great job! Score saved to your progress.'
                                                : 'Score saved — review below and try again anytime!'
                                            : passed
                                                ? 'Great job!'
                                                : 'Review the explanations below and try again.'}
                                </p>
                            </div>
                        </div>

                        <Button
                            type='button'
                            onClick={startQuiz}
                            variant='outline'
                            className='rounded-xl border-border dark:border-white/20 bg-secondary/40 dark:bg-white/5 text-foreground dark:text-white hover:bg-purple-500/20 hover:border-purple-400/40'
                        >
                            <RotateCcw className='h-4 w-4 mr-2' />
                            Retake Quiz
                        </Button>
                    </div>

                    {/* Question-by-question review */}
                    <div className='space-y-3'>
                        {quiz.map((q, idx) => {
                            const userAns = selectedAnswers[idx];
                            const correct = userAns === q.correctIndex;
                            return (
                                <div
                                    key={idx}
                                    className={`rounded-2xl border p-4 space-y-1.5 ${
                                        correct
                                            ? 'border-emerald-500/25 bg-emerald-500/[0.06]'
                                            : 'border-rose-500/25 bg-rose-500/[0.06]'
                                    }`}
                                >
                                    <div className='flex items-start gap-2.5'>
                                        {correct ? (
                                            <CheckCircle2 className='h-4 w-4 text-emerald-500 dark:text-emerald-400 mt-0.5 flex-shrink-0' />
                                        ) : (
                                            <XCircle className='h-4 w-4 text-rose-500 dark:text-rose-400 mt-0.5 flex-shrink-0' />
                                        )}
                                        <div className='min-w-0 space-y-1 text-sm'>
                                            <p className='font-semibold text-foreground dark:text-white'>
                                                {idx + 1}. {q.question}
                                            </p>
                                            {!correct && (
                                                <p className='text-xs text-rose-700 dark:text-rose-200'>
                                                    Your answer: {OPTION_LETTERS[userAns]}. {q.options[userAns]}
                                                </p>
                                            )}
                                            <p className='text-xs text-emerald-700 dark:text-emerald-200'>
                                                Correct answer: {OPTION_LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                                            </p>
                                            <p className='text-xs text-muted-foreground dark:text-white/60 leading-relaxed'>
                                                {q.explanation}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

export default ChapterQuiz;
