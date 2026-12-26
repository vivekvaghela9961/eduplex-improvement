"use client"

import React, { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Sparkles,
    Upload,
    Mic,
    MicOff,
    Volume2,
    FileText,
    Wand2,
    Loader2,
    RotateCw,
    Layers,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    LayoutGrid,
    SquareStack,
} from "lucide-react"
import { toast } from "sonner"

const MAX_CHARS = 12000
const MAX_FILE_BYTES = 5 * 1024 * 1024 // 5 MB

function getFileExtension(name = "") {
    const dot = name.lastIndexOf(".")
    return dot >= 0 ? name.slice(dot).toLowerCase() : ""
}

function FlashcardDeck({ flashcards, onActiveCardChange }) {
    const [viewMode, setViewMode] = useState("deck") // "deck" | "grid"
    const [activeIdx, setActiveIdx] = useState(0)
    const [flippedSet, setFlippedSet] = useState(() => new Set())

    useEffect(() => {
        setActiveIdx(0)
        setFlippedSet(new Set())
        onActiveCardChange?.(0, "deck")
    }, [flashcards, onActiveCardChange])

    useEffect(() => {
        onActiveCardChange?.(activeIdx, viewMode)
    }, [activeIdx, viewMode, onActiveCardChange])

    const toggleCard = (idx) => {
        setFlippedSet((prev) => {
            const next = new Set(prev)
            if (next.has(idx)) next.delete(idx)
            else next.add(idx)
            return next
        })
    }

    const goPrev = () => {
        setActiveIdx((prev) => (prev > 0 ? prev - 1 : flashcards.length - 1))
    }

    const goNext = () => {
        setActiveIdx((prev) => (prev < flashcards.length - 1 ? prev + 1 : 0))
    }

    const handleCardKeyDown = (e, idx) => {
        if (e.code === "Space" || e.key === " ") {
            e.preventDefault()
            toggleCard(idx)
        } else if (viewMode === "deck" && e.key === "ArrowLeft") {
            e.preventDefault()
            goPrev()
        } else if (viewMode === "deck" && e.key === "ArrowRight") {
            e.preventDefault()
            goNext()
        }
    }

    const allFlipped = flashcards.length > 0 && flippedSet.size === flashcards.length

    const toggleAll = () => {
        if (allFlipped) {
            setFlippedSet(new Set())
        } else {
            setFlippedSet(new Set(flashcards.map((_, i) => i)))
        }
    }

    const activeCard = flashcards[activeIdx]
    const isActiveFlipped = flippedSet.has(activeIdx)

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 font-medium">
                    <Layers className="h-3.5 w-3.5 text-primary" />
                    {viewMode === "deck"
                        ? `Card ${activeIdx + 1} of ${flashcards.length}`
                        : `${flashcards.length} flashcards`}
                </span>
                <div className="flex items-center gap-3">
                    {viewMode === "grid" && (
                        <button
                            type="button"
                            onClick={toggleAll}
                            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                        >
                            <RotateCw className="h-3 w-3" />
                            {allFlipped ? "Reset all" : "Flip all"}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => setViewMode((m) => (m === "deck" ? "grid" : "deck"))}
                        className="inline-flex items-center gap-1 rounded-lg border border-border/60 bg-secondary/40 px-2.5 py-1 font-semibold text-foreground hover:border-primary/40 transition-colors"
                    >
                        {viewMode === "deck" ? (
                            <><LayoutGrid className="h-3.5 w-3.5" /> Show All</>
                        ) : (
                            <><SquareStack className="h-3.5 w-3.5" /> Deck View</>
                        )}
                    </button>
                </div>
            </div>

            {viewMode === "deck" && activeCard ? (
                <div className="space-y-3">
                    <button
                        type="button"
                        onClick={() => toggleCard(activeIdx)}
                        onKeyDown={(e) => handleCardKeyDown(e, activeIdx)}
                        className="group relative h-56 w-full text-left [perspective:1000px] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-2xl"
                        aria-label={`Card ${activeIdx + 1} of ${flashcards.length}: ${isActiveFlipped ? "Showing answer" : "Showing question"}. Click or press Space to flip.`}
                    >
                        <div
                            className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${
                                isActiveFlipped ? "[transform:rotateY(180deg)]" : ""
                            }`}
                        >
                            {/* Front */}
                            <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-border/70 bg-secondary/50 p-5 [backface-visibility:hidden] group-hover:border-primary/40 transition-colors">
                                <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                                        Question {activeIdx + 1}
                                    </span>
                                    <RotateCw className="h-4 w-4 text-muted-foreground/60" />
                                </div>
                                <p className="text-base font-bold text-foreground leading-snug">
                                    {activeCard.question}
                                </p>
                                <span className="text-[11px] text-muted-foreground/70">
                                    Click or press Space to reveal answer
                                </span>
                            </div>

                            {/* Back */}
                            <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-purple-500/40 bg-gradient-to-br from-purple-500/15 via-pink-500/10 to-indigo-500/15 p-5 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                                <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
                                        Answer {activeIdx + 1}
                                    </span>
                                    <RotateCw className="h-4 w-4 text-purple-400/80" />
                                </div>
                                <p className="text-sm text-foreground leading-relaxed overflow-y-auto pr-1">
                                    {activeCard.answer}
                                </p>
                                <span className="text-[11px] text-muted-foreground/70">
                                    Click or press Space to see question
                                </span>
                            </div>
                        </div>
                    </button>

                    <div className="flex items-center justify-between gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={goPrev}
                            className="rounded-xl border-border/60"
                        >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            Previous
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleCard(activeIdx)}
                            className="rounded-xl text-xs font-semibold text-primary"
                        >
                            <RotateCw className="h-3.5 w-3.5 mr-1.5" />
                            Flip Card
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={goNext}
                            className="rounded-xl border-border/60"
                        >
                            Next
                            <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                    {flashcards.map((card, idx) => {
                        const isFlipped = flippedSet.has(idx)
                        return (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => toggleCard(idx)}
                                onKeyDown={(e) => handleCardKeyDown(e, idx)}
                                className="group relative h-44 w-full text-left [perspective:1000px] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-2xl"
                                aria-label={`Flashcard ${idx + 1}: ${isFlipped ? "Showing answer" : "Showing question"}`}
                            >
                                <div
                                    className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${
                                        isFlipped ? "[transform:rotateY(180deg)]" : ""
                                    }`}
                                >
                                    {/* Front (Question) */}
                                    <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-border/70 bg-secondary/50 p-4 [backface-visibility:hidden] group-hover:border-primary/40 transition-colors">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                                                Question {idx + 1}
                                            </span>
                                            <RotateCw className="h-3.5 w-3.5 text-muted-foreground/60" />
                                        </div>
                                        <p className="text-sm font-semibold text-foreground leading-snug line-clamp-4">
                                            {card.question}
                                        </p>
                                        <span className="text-[10px] text-muted-foreground/70">
                                            Click or press Space
                                        </span>
                                    </div>

                                    {/* Back (Answer) */}
                                    <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-purple-500/40 bg-gradient-to-br from-purple-500/15 via-pink-500/10 to-indigo-500/15 p-4 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
                                                Answer {idx + 1}
                                            </span>
                                            <RotateCw className="h-3.5 w-3.5 text-purple-400/80" />
                                        </div>
                                        <p className="text-xs sm:text-sm text-foreground leading-relaxed overflow-y-auto pr-1">
                                            {card.answer}
                                        </p>
                                        <span className="text-[10px] text-muted-foreground/70">
                                            Click or press Space
                                        </span>
                                    </div>
                                </div>
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

function AiToolsPage() {
    const [inputText, setInputText] = useState("")
    const [summary, setSummary] = useState("")
    const [flashcards, setFlashcards] = useState([])
    const [activeCardState, setActiveCardState] = useState({ idx: 0, viewMode: "deck" })
    const handleActiveCardChange = React.useCallback((idx, viewMode) => {
        setActiveCardState({ idx, viewMode })
    }, [])
    const [status, setStatus] = useState("idle")
    const [extracting, setExtracting] = useState(false)
    const [uploadedFileName, setUploadedFileName] = useState("")
    const [error, setError] = useState("")
    const [preference, setPreference] = useState("")
    const [length, setLength] = useState("medium")
    const [format, setFormat] = useState("mixed")
    const [voices, setVoices] = useState([])
    const [voiceUri, setVoiceUri] = useState("")
    const [rate, setRate] = useState(1)
    const [pitch, setPitch] = useState(1)
    const [speaking, setSpeaking] = useState(false)
    const [audioSource, setAudioSource] = useState("summary")

    const charInfo = useMemo(() => {
        const len = inputText.length
        return { length: len, remaining: Math.max(0, MAX_CHARS - len) }
    }, [inputText])

    useEffect(() => {
        if (typeof window === "undefined" || !window.speechSynthesis) return
        const loadVoices = () => {
            const list = window.speechSynthesis.getVoices()
            setVoices(list)
            if (!voiceUri && list.length > 0) setVoiceUri(list[0].voiceURI)
        }
        loadVoices()
        window.speechSynthesis.onvoiceschanged = loadVoices
        return () => { window.speechSynthesis.onvoiceschanged = null }
    }, [voiceUri])

    const handleFileChange = async (event) => {
        const file = event.target.files?.[0]
        // Reset input value so re-uploading the same file triggers onChange
        event.target.value = ""
        if (!file) return

        if (file.size > MAX_FILE_BYTES) {
            setError("File exceeds the 5 MB upload limit.")
            toast.error("File exceeds the 5 MB upload limit.")
            return
        }

        const ext = getFileExtension(file.name)
        const isBinaryDoc = ext === ".pdf" || ext === ".docx"
        const allowedTextExt = [".txt", ".md", ".json", ".csv"]

        if (!isBinaryDoc && !allowedTextExt.includes(ext)) {
            setError("Supported formats: .pdf, .docx, .txt, .md, .json, .csv.")
            return
        }

        setError("")
        setUploadedFileName("")

        if (isBinaryDoc) {
            setExtracting(true)
            try {
                const formData = new FormData()
                formData.append("file", file)

                const resp = await fetch("/api/extract-text", {
                    method: "POST",
                    body: formData,
                })
                const data = await resp.json().catch(() => ({}))
                if (!resp.ok) {
                    throw new Error(data?.error || "Failed to extract text from document.")
                }

                setInputText(data.text || "")
                setUploadedFileName(data.fileName || file.name)
                if (data.truncated) {
                    const truncMsg = `Document was long (${data.originalLength?.toLocaleString()} chars). Loaded the first ${MAX_CHARS.toLocaleString()} characters.`
                    setError(truncMsg)
                    toast.warning(`Extracted ${data.fileName || file.name} (trimmed to 12,000 chars)`)
                } else {
                    toast.success(`Extracted text from ${data.fileName || file.name}`)
                }
            } catch (err) {
                const message = err?.message || "Could not extract text from this file."
                setError(message)
                toast.error(message)
            } finally {
                setExtracting(false)
            }
            return
        }

        const reader = new FileReader()
        reader.onload = () => {
            const text = String(reader.result || "")
            if (!text) {
                setError("File is empty or unreadable.")
                return
            }
            const trimmed = text.length > MAX_CHARS ? text.slice(0, MAX_CHARS) : text
            setInputText(trimmed)
            setUploadedFileName(file.name)
            if (text.length > MAX_CHARS) {
                setError(`File is large. Only the first ${MAX_CHARS.toLocaleString()} characters were loaded.`)
            }
        }
        reader.onerror = () => setError("Could not read the file.")
        reader.readAsText(file)
    }

    const handleSummarize = async () => {
        if (!inputText.trim()) {
            setError("Please paste text or upload a file first.")
            return
        }
        setStatus("loading")
        setError("")
        setSummary("")
        setFlashcards([])
        try {
            const resp = await fetch("/api/summarize", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: inputText, preference, length, format }),
            })
            const data = await resp.json().catch(() => ({}))
            if (!resp.ok) {
                throw new Error(data?.error || "Summarization failed.")
            }
            if (Array.isArray(data?.flashcards) && data.flashcards.length > 0) {
                setFlashcards(data.flashcards)
            }
            setSummary(data?.summary || "")
            setStatus("done")
        } catch (err) {
            setError(err?.message || "Something went wrong.")
            setStatus("idle")
        }
    }

    const handleSpeak = () => {
        if (typeof window === "undefined" || !window.speechSynthesis) {
            setError("Audio is not supported.")
            return
        }
        let text = audioSource === "summary" ? summary : inputText
        if (
            audioSource === "summary" &&
            flashcards.length > 0 &&
            activeCardState.viewMode === "deck" &&
            flashcards[activeCardState.idx]
        ) {
            const card = flashcards[activeCardState.idx]
            text = `Question ${activeCardState.idx + 1}: ${card.question}. Answer: ${card.answer}`
        }
        if (!text?.trim()) {
            setError("Please add text or generate a summary first.")
            return
        }
        setError("")
        window.speechSynthesis.cancel()
        const utterance = new SpeechSynthesisUtterance(text)
        const selectedVoice = voices.find(v => v.voiceURI === voiceUri)
        if (selectedVoice) utterance.voice = selectedVoice
        utterance.rate = rate
        utterance.pitch = pitch
        utterance.onend = () => setSpeaking(false)
        utterance.onerror = () => setSpeaking(false)
        setSpeaking(true)
        window.speechSynthesis.speak(utterance)
    }

    const handleStop = () => {
        if (typeof window === "undefined" || !window.speechSynthesis) return
        window.speechSynthesis.cancel()
        setSpeaking(false)
    }

    const labelClass = "block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5"
    const inputClass = "w-full rounded-xl border border-border/60 bg-secondary/40 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 transition-all duration-200 placeholder:text-muted-foreground/50"

    return (
        <div className="space-y-6">
            {/* Page header */}
            <div className="rounded-2xl gradient-primary p-6 shadow-xl shadow-pink-500/20
                relative overflow-hidden">
                <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40
                    rounded-full bg-white/10 blur-2xl" />
                <div className="relative flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl
                        bg-white/15 backdrop-blur-sm">
                        <Wand2 className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-white">AI Tools</h1>
                        <p className="text-sm text-white/70 mt-0.5">
                            Summarize PDFs, Word docs, or text into notes, flashcards, and audio
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
                {/* ── Input panel ── */}
                <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-1">
                        <FileText className="h-4 w-4 text-primary" />
                        <h2 className="text-base font-bold text-foreground">Input</h2>
                    </div>
                    <p className="text-xs text-muted-foreground mb-5">
                        Supported: .pdf, .docx, .txt, .md, .json, .csv · Max 5 MB · Trimmed to 12,000 chars
                    </p>

                    {/* Actions row */}
                    <div className="flex flex-wrap items-center gap-3 mb-5">
                        <label
                            className={`inline-flex items-center gap-2 rounded-xl border border-border/60 bg-secondary/50 px-4 py-2.5 text-sm font-medium text-foreground transition-all duration-200 ${
                                extracting
                                    ? "opacity-60 cursor-not-allowed"
                                    : "cursor-pointer hover:border-primary/40 hover:text-primary"
                            }`}
                        >
                            {extracting ? (
                                <><Loader2 className="h-4 w-4 animate-spin" /> Extracting…</>
                            ) : (
                                <><Upload className="h-4 w-4" /> Upload File</>
                            )}
                            <input
                                type="file"
                                disabled={extracting}
                                accept=".pdf,.docx,.txt,.md,.json,.csv,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown,application/json,text/csv"
                                onChange={handleFileChange}
                                className="sr-only"
                            />
                        </label>
                        <Button
                            onClick={handleSummarize}
                            disabled={status === "loading" || extracting}
                            className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white
                                gradient-primary shadow-sm shadow-pink-500/20
                                hover:shadow-pink-500/40 hover:scale-105 transition-all duration-200 disabled:opacity-60 disabled:scale-100"
                        >
                            {status === "loading"
                                ? <><Sparkles className="mr-1.5 h-4 w-4 animate-spin" /> {format === "flashcards" ? "Creating Cards…" : "Summarizing…"}</>
                                : <><Sparkles className="mr-1.5 h-4 w-4" /> {format === "flashcards" ? "Generate Flashcards" : "Summarize"}</>
                            }
                        </Button>
                    </div>

                    {uploadedFileName && !extracting && (
                        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Loaded: {uploadedFileName}
                        </div>
                    )}

                    {/* Options */}
                    <div className="grid gap-4 sm:grid-cols-2 mb-5">
                        <div>
                            <label className={labelClass}>Focus on</label>
                            <input
                                value={preference}
                                onChange={e => setPreference(e.target.value)}
                                placeholder="e.g. key points, definitions"
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>
                                {format === "flashcards" ? "Card Count" : "Summary Length"}
                            </label>
                            <select value={length} onChange={e => setLength(e.target.value)} className={inputClass}>
                                <option value="short">
                                    {format === "flashcards" ? "Short (6 cards)" : "Short (3–5 bullets)"}
                                </option>
                                <option value="medium">
                                    {format === "flashcards" ? "Medium (9 cards)" : "Medium (5–7 bullets)"}
                                </option>
                                <option value="long">
                                    {format === "flashcards" ? "Detailed (12 cards)" : "Detailed (8–12 bullets)"}
                                </option>
                            </select>
                        </div>
                        <div className="sm:col-span-2">
                            <label className={labelClass}>Output Format</label>
                            <select value={format} onChange={e => setFormat(e.target.value)} className={inputClass}>
                                <option value="mixed">Bullets + paragraph + takeaway</option>
                                <option value="bullets">Bullets only</option>
                                <option value="paragraph">Paragraph only</option>
                                <option value="flashcards">Flashcards (interactive Q&amp;A flip cards)</option>
                            </select>
                        </div>
                    </div>

                    {/* Text area */}
                    <div className="rounded-xl border border-border/60 bg-secondary/30 p-3">
                        <textarea
                            value={inputText}
                            disabled={extracting}
                            onChange={e => setInputText(e.target.value.slice(0, MAX_CHARS))}
                            placeholder={
                                extracting
                                    ? "Extracting text from document…"
                                    : "Paste your text here or upload a PDF/DOCX file…"
                            }
                            className="h-56 w-full resize-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/40 disabled:opacity-60"
                        />
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground mt-2 pt-2 border-t border-border/40">
                            <span>{charInfo.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars</span>
                            <span
                                className={charInfo.remaining < 500 ? "text-rose-500 font-semibold" : ""}
                            >
                                {charInfo.remaining.toLocaleString()} remaining
                            </span>
                        </div>
                    </div>

                    {error && (
                        <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10
                            px-3 py-2 text-sm text-rose-500">
                            {error}
                        </div>
                    )}
                </div>

                {/* ── Output + Voice panel ── */}
                <div className="flex flex-col gap-5">
                    {/* Summary / Flashcards */}
                    <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm flex-1">
                        <h2 className="text-base font-bold text-foreground mb-1">
                            {flashcards.length > 0 ? "Flashcards" : "Summary"}
                        </h2>
                        <p className="text-xs text-muted-foreground mb-4">
                            {flashcards.length > 0
                                ? "Click any card to flip between question and answer."
                                : "Key takeaways or flashcards will appear here."}
                        </p>

                        {flashcards.length > 0 ? (
                            <FlashcardDeck
                                flashcards={flashcards}
                                onActiveCardChange={handleActiveCardChange}
                            />
                        ) : (
                            <div className="min-h-[200px] rounded-xl border border-dashed border-border/60
                                bg-secondary/30 p-4 text-sm text-foreground">
                                {summary ? (
                                    <pre className="whitespace-pre-wrap font-sans leading-relaxed">{summary}</pre>
                                ) : (
                                    <span className="text-muted-foreground/50">
                                        {format === "flashcards"
                                            ? "Your interactive flashcards will appear here…"
                                            : "Your summary will appear here…"}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Voice */}
                    <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
                        <div className="flex items-center gap-2 mb-1">
                            <Volume2 className="h-4 w-4 text-primary" />
                            <h3 className="text-sm font-bold text-foreground">Podcast / Voice</h3>
                        </div>
                        <p className="text-xs text-muted-foreground mb-4">
                            Convert to audio and listen instantly.
                        </p>

                        <div className="grid gap-3 sm:grid-cols-2 mb-4">
                            <div>
                                <label className={labelClass}>Audio Source</label>
                                <select value={audioSource} onChange={e => setAudioSource(e.target.value)} className={inputClass}>
                                    <option value="summary">Summary / Flashcards</option>
                                    <option value="input">Original Input</option>
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>Voice</label>
                                <select value={voiceUri} onChange={e => setVoiceUri(e.target.value)} className={inputClass}>
                                    {voices.length === 0 && <option value="">Default</option>}
                                    {voices.map(voice => (
                                        <option key={voice.voiceURI} value={voice.voiceURI}>
                                            {voice.name} ({voice.lang})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>Speed: {rate}×</label>
                                <input type="range" min="0.7" max="1.4" step="0.1" value={rate}
                                    onChange={e => setRate(Number(e.target.value))}
                                    className="w-full accent-purple-500 mt-1" />
                            </div>
                            <div>
                                <label className={labelClass}>Pitch: {pitch}</label>
                                <input type="range" min="0.7" max="1.4" step="0.1" value={pitch}
                                    onChange={e => setPitch(Number(e.target.value))}
                                    className="w-full accent-pink-500 mt-1" />
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <Button
                                onClick={handleSpeak}
                                disabled={speaking}
                                className="flex-1 rounded-xl py-4 text-sm font-semibold text-white
                                    gradient-primary shadow-sm shadow-pink-500/20
                                    hover:shadow-pink-500/40 hover:scale-[1.02] transition-all duration-200"
                            >
                                <Mic className="mr-2 h-4 w-4" />
                                {speaking ? "Playing…" : "Play Audio"}
                            </Button>
                            <Button
                                onClick={handleStop}
                                variant="outline"
                                className="rounded-xl px-4 border-border/60 hover:border-rose-500/40
                                    hover:text-rose-500 transition-all duration-200"
                            >
                                <MicOff className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AiToolsPage
