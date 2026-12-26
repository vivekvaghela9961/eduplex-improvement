"use client"
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { SelectedChapterIndexContext } from '@/context/SelectedChapterIndexContext';
import {
    Bot,
    Loader2,
    Send,
    Sparkles,
    Trash2,
    User,
} from 'lucide-react';
import React, { useContext, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { toast } from 'sonner';

const QUICK_PROMPTS = [
    'Explain this chapter simply',
    'Give me a real-world example',
    'Summarize the key takeaways',
];

const MAX_HISTORY_MESSAGES = 10;

function CourseTutorDrawer({ courseInfo }) {
    const course = courseInfo?.courses;
    const courseId = course?.cid;
    const courseContent = course?.courseContent;
    const { selectedChapterIndex } = useContext(SelectedChapterIndexContext);

    const activeChapter = Array.isArray(courseContent)
        ? courseContent[selectedChapterIndex]
        : null;
    const chapterName =
        activeChapter?.courseData?.chapterName ||
        `Chapter ${selectedChapterIndex + 1}`;
    const hasLessonContent = Boolean(activeChapter?.courseData?.topics?.length);

    const [open, setOpen] = useState(false);
    const [messagesByChapter, setMessagesByChapter] = useState({});
    const [input, setInput] = useState('');
    const [loadingChapterIdx, setLoadingChapterIdx] = useState(null);
    const loading = loadingChapterIdx !== null;
    const isActiveChapterLoading = loadingChapterIdx === selectedChapterIndex;
    const abortRef = useRef(null);
    const endRef = useRef(null);

    const messages = messagesByChapter[selectedChapterIndex] || [];

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isActiveChapterLoading, open]);

    useEffect(() => {
        return () => {
            abortRef.current?.abort();
        };
    }, []);

    const updateChapterMessages = (chapterIdx, updater) => {
        setMessagesByChapter((prev) => {
            const current = prev[chapterIdx] || [];
            const next = typeof updater === 'function' ? updater(current) : updater;
            return { ...prev, [chapterIdx]: next };
        });
    };

    const handleClear = () => {
        if (loadingChapterIdx === selectedChapterIndex) {
            abortRef.current?.abort();
            abortRef.current = null;
            setLoadingChapterIdx(null);
        }
        updateChapterMessages(selectedChapterIndex, []);
    };

    const sendMessage = async (rawText) => {
        const text = (rawText ?? input).trim();
        if (!text || loading || !courseId) return;

        if (!hasLessonContent) {
            toast.error('Chapter content not available.');
            return;
        }

        const chapterIdx = selectedChapterIndex;
        const userMsg = { role: 'user', content: text };
        const historyForApi = [...messages, userMsg]
            .slice(-MAX_HISTORY_MESSAGES)
            .map(({ role, content }) => ({ role, content }));
        while (historyForApi.length > 0 && historyForApi[0].role !== 'user') {
            historyForApi.shift();
        }

        setInput('');
        setLoadingChapterIdx(chapterIdx);
        updateChapterMessages(chapterIdx, (prev) => [...prev, userMsg]);

        const controller = new AbortController();
        abortRef.current = controller;

        try {
            const res = await fetch('/api/course-tutor', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    courseId,
                    chapterIndex: chapterIdx,
                    messages: historyForApi,
                }),
                signal: controller.signal,
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data?.error || 'Failed to get response from AI Tutor.');
            }

            if (!data?.reply) {
                throw new Error('Empty reply received from AI Tutor.');
            }

            updateChapterMessages(chapterIdx, (prev) => [
                ...prev,
                { role: 'assistant', content: data.reply },
            ]);
        } catch (err) {
            if (err?.name === 'AbortError') return;
            const message = err?.message || 'AI Tutor request failed.';
            toast.error(message);
        } finally {
            if (abortRef.current === controller) {
                abortRef.current = null;
            }
            setLoadingChapterIdx(null);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            {/* Floating Trigger Button */}
            <SheetTrigger asChild>
                <Button
                    type='button'
                    className='fixed bottom-6 right-6 z-40 rounded-full px-5 py-6 text-sm font-bold text-white
                        gradient-primary shadow-xl shadow-purple-500/35
                        hover:shadow-purple-500/60 hover:scale-105 transition-all duration-300 border-0'
                >
                    <Sparkles className='h-4 w-4 mr-2' />
                    Ask AI Tutor
                </Button>
            </SheetTrigger>

            {/* Right-side Collapsible Drawer */}
            <SheetContent
                side='right'
                className='w-full sm:max-w-md lg:max-w-lg p-0 bg-card dark:bg-[#0a0a0f] border-l border-border dark:border-white/10 text-foreground dark:text-white flex flex-col gap-0'
            >
                {/* Header */}
                <SheetHeader className='px-5 py-4 pr-12 border-b border-border dark:border-white/10 bg-secondary/40 dark:bg-white/[0.02]'>
                    <div className='flex items-center justify-between gap-2'>
                        <div className='flex items-center gap-2.5 min-w-0'>
                            <div className='flex h-9 w-9 items-center justify-center rounded-xl gradient-primary shadow-md shadow-purple-500/30 flex-shrink-0'>
                                <Bot className='h-5 w-5 text-white' />
                            </div>
                            <div className='min-w-0'>
                                <SheetTitle className='text-base font-bold text-foreground dark:text-white leading-tight'>
                                    Ask AI Tutor
                                </SheetTitle>
                                <SheetDescription className='text-xs text-primary dark:text-purple-300/80 truncate'>
                                    Ch {selectedChapterIndex + 1}: {chapterName}
                                </SheetDescription>
                            </div>
                        </div>

                        {messages.length > 0 && (
                            <Button
                                type='button'
                                variant='ghost'
                                size='icon'
                                onClick={handleClear}
                                title='Clear chapter chat'
                                aria-label='Clear chat'
                                className='h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground dark:text-white/50 dark:hover:text-white dark:hover:bg-white/10 flex-shrink-0'
                            >
                                <Trash2 className='h-4 w-4' />
                            </Button>
                        )}
                    </div>
                </SheetHeader>

                {/* Messages area */}
                <div className='flex-1 overflow-y-auto px-5 py-4 space-y-4'>
                    {messages.length === 0 ? (
                        <div className='flex flex-col items-center justify-center text-center py-10 px-4'>
                            <div className='mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/15 border border-purple-500/25'>
                                <Sparkles className='h-6 w-6 text-purple-400 dark:text-purple-300' />
                            </div>
                            <h3 className='text-sm font-bold text-foreground dark:text-white'>
                                Grounded in this chapter
                            </h3>
                            <p className='mt-1.5 text-xs text-muted-foreground dark:text-white/50 max-w-xs leading-relaxed'>
                                Ask anything about <span className='text-foreground dark:text-white/80 font-medium'>{chapterName}</span> — I&apos;ll explain concepts using the lesson content.
                            </p>

                            <div className='mt-6 flex flex-wrap justify-center gap-2'>
                                {QUICK_PROMPTS.map((prompt) => (
                                    <button
                                        key={prompt}
                                        type='button'
                                        disabled={!hasLessonContent || loading}
                                        onClick={() => sendMessage(prompt)}
                                        className='rounded-full border border-purple-500/30 bg-purple-500/10 px-3.5 py-2 text-xs font-medium text-purple-700 dark:text-purple-200
                                            hover:bg-purple-500/25 hover:border-purple-400/50 transition-all duration-200 disabled:opacity-40'
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <>
                            {messages.map((msg, idx) => {
                                const isUser = msg.role === 'user';
                                return (
                                    <div
                                        key={idx}
                                        className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                                    >
                                        {!isUser && (
                                            <div className='flex h-7 w-7 items-center justify-center rounded-lg bg-purple-500/20 border border-purple-500/30 flex-shrink-0 mt-0.5'>
                                                <Bot className='h-4 w-4 text-purple-500 dark:text-purple-300' />
                                            </div>
                                        )}

                                        <div
                                            className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                                                isUser
                                                    ? 'bg-gradient-to-r from-pink-500/90 via-purple-500/90 to-indigo-500/90 text-white rounded-tr-sm whitespace-pre-wrap'
                                                    : 'bg-secondary/60 dark:bg-white/[0.06] border border-border dark:border-white/10 text-foreground dark:text-white/90 rounded-tl-sm'
                                            }`}
                                        >
                                            {isUser ? (
                                                msg.content
                                            ) : (
                                                <div
                                                    className='prose dark:prose-invert prose-sm max-w-none
                                                        prose-headings:font-bold prose-headings:mt-3 prose-headings:mb-1.5
                                                        prose-p:my-1.5 prose-p:leading-relaxed
                                                        prose-ul:my-1.5 prose-ol:my-1.5 prose-li:my-0.5 prose-li:marker:text-purple-400
                                                        prose-code:bg-secondary dark:prose-code:bg-white/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none
                                                        prose-pre:rounded-xl prose-pre:border prose-pre:border-border dark:prose-pre:border-white/10'
                                                >
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                        {msg.content}
                                                    </ReactMarkdown>
                                                </div>
                                            )}
                                        </div>

                                        {isUser && (
                                            <div className='flex h-7 w-7 items-center justify-center rounded-lg bg-secondary dark:bg-white/10 border border-border dark:border-white/15 flex-shrink-0 mt-0.5'>
                                                <User className='h-4 w-4 text-muted-foreground dark:text-white/70' />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}

                            {isActiveChapterLoading && (
                                <div className='flex gap-2.5 justify-start'>
                                    <div className='flex h-7 w-7 items-center justify-center rounded-lg bg-purple-500/20 border border-purple-500/30 flex-shrink-0 mt-0.5'>
                                        <Bot className='h-4 w-4 text-purple-500 dark:text-purple-300' />
                                    </div>
                                    <div className='rounded-2xl rounded-tl-sm bg-secondary/60 dark:bg-white/[0.06] border border-border dark:border-white/10 px-4 py-3 flex items-center gap-2 text-xs text-muted-foreground dark:text-white/50'>
                                        <Loader2 className='h-3.5 w-3.5 animate-spin text-purple-400' />
                                        Thinking…
                                    </div>
                                </div>
                            )}

                            <div ref={endRef} />
                        </>
                    )}
                </div>

                {/* Quick prompts bar when chat already started */}
                {messages.length > 0 && (
                    <div className='px-5 pt-2.5 pb-1 flex flex-wrap gap-1.5 border-t border-border/60 dark:border-white/5'>
                        {QUICK_PROMPTS.map((prompt) => (
                            <button
                                key={prompt}
                                type='button'
                                disabled={!hasLessonContent || loading}
                                onClick={() => sendMessage(prompt)}
                                className='rounded-full border border-border dark:border-white/10 bg-secondary/40 dark:bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-muted-foreground dark:text-white/60
                                    hover:text-foreground dark:hover:text-purple-200 hover:border-purple-500/30 hover:bg-purple-500/10 transition-all disabled:opacity-40'
                            >
                                {prompt}
                            </button>
                        ))}
                    </div>
                )}

                {/* Input bar */}
                <div className='p-4 border-t border-border dark:border-white/10 bg-secondary/20 dark:bg-black/30'>
                    <div className='flex items-end gap-2'>
                        <Textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={
                                hasLessonContent
                                    ? 'Ask a question about this chapter…'
                                    : 'No chapter content available yet'
                            }
                            disabled={!hasLessonContent || loading}
                            rows={2}
                            className='min-h-[44px] max-h-32 resize-none rounded-xl border-border dark:border-white/15 bg-background dark:bg-white/[0.05] text-sm focus-visible:ring-purple-500/40'
                        />
                        <Button
                            type='button'
                            size='icon'
                            onClick={() => sendMessage()}
                            disabled={!input.trim() || !hasLessonContent || loading}
                            title='Send message'
                            aria-label='Send message'
                            className='h-11 w-11 rounded-xl gradient-primary text-white shadow-md shadow-purple-500/25 hover:opacity-95 disabled:opacity-40 flex-shrink-0 border-0'
                        >
                            {loading ? (
                                <Loader2 className='h-4 w-4 animate-spin' />
                            ) : (
                                <Send className='h-4 w-4' />
                            )}
                        </Button>
                    </div>
                    <p className='mt-1.5 text-[10px] text-muted-foreground/70 dark:text-white/35 text-center'>
                        Enter to send · Shift+Enter for new line
                    </p>
                </div>
            </SheetContent>
        </Sheet>
    );
}

export default CourseTutorDrawer;
