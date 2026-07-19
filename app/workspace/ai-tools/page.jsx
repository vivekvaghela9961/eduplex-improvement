"use client"

import React, { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Sparkles, Upload, Mic, MicOff, Volume2, VolumeX, FileText, Wand2 } from "lucide-react"

const MAX_CHARS = 12000

function AiToolsPage() {
    const [inputText, setInputText] = useState("")
    const [summary, setSummary] = useState("")
    const [status, setStatus] = useState("idle")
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
        if (!file) return
        const allowed = ["text/plain", "text/markdown", "application/json", "text/csv"]
        if (file.type && !allowed.includes(file.type)) {
            setError("Please upload a text-based file (.txt, .md, .json, .csv).")
            return
        }
        setError("")
        const reader = new FileReader()
        reader.onload = () => {
            const text = String(reader.result || "")
            if (!text) { setError("File is empty or unreadable."); return }
            const trimmed = text.length > MAX_CHARS ? text.slice(0, MAX_CHARS) : text
            setInputText(trimmed)
            if (text.length > MAX_CHARS) setError(`File is large. Only the first ${MAX_CHARS} characters were loaded.`)
        }
        reader.onerror = () => setError("Could not read the file.")
        reader.readAsText(file)
    }

    const handleSummarize = async () => {
        if (!inputText.trim()) { setError("Please paste text or upload a file to summarize."); return }
        setStatus("loading"); setError(""); setSummary("")
        try {
            const resp = await fetch("/api/summarize", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: inputText, preference, length, format }),
            })
            if (!resp.ok) {
                const data = await resp.json().catch(() => ({}))
                throw new Error(data?.error || "Summarization failed.")
            }
            const data = await resp.json()
            setSummary(data?.summary || "")
            setStatus("done")
        } catch (err) {
            setError(err?.message || "Something went wrong.")
            setStatus("idle")
        }
    }

    const handleSpeak = () => {
        if (typeof window === "undefined" || !window.speechSynthesis) { setError("Audio is not supported."); return }
        const text = audioSource === "summary" ? summary : inputText
        if (!text?.trim()) { setError("Please add text or generate a summary first."); return }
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
                            Summarize any content and convert to audio instantly
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                {/* ── Input panel ── */}
                <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-1">
                        <FileText className="h-4 w-4 text-primary" />
                        <h2 className="text-base font-bold text-foreground">Input</h2>
                    </div>
                    <p className="text-xs text-muted-foreground mb-5">
                        Supported: .txt, .md, .json, .csv
                    </p>

                    {/* Actions row */}
                    <div className="flex flex-wrap gap-3 mb-5">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl
                            border border-border/60 bg-secondary/50 px-4 py-2.5 text-sm font-medium
                            text-foreground hover:border-primary/40 hover:text-primary transition-all duration-200">
                            <Upload className="h-4 w-4" />
                            Upload File
                            <input
                                type="file"
                                accept=".txt,.md,.json,.csv,text/plain,text/markdown,application/json,text/csv"
                                onChange={handleFileChange}
                                className="sr-only"
                            />
                        </label>
                        <Button
                            onClick={handleSummarize}
                            disabled={status === "loading"}
                            className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white
                                gradient-primary shadow-sm shadow-pink-500/20
                                hover:shadow-pink-500/40 hover:scale-105 transition-all duration-200"
                        >
                            {status === "loading"
                                ? <><Sparkles className="mr-1.5 h-4 w-4 animate-spin" /> Summarizing…</>
                                : <><Sparkles className="mr-1.5 h-4 w-4" /> Summarize</>
                            }
                        </Button>
                    </div>

                    {/* Options */}
                    <div className="grid gap-4 sm:grid-cols-2 mb-5">
                        <div>
                            <label className={labelClass}>Focus on</label>
                            <input
                                value={preference}
                                onChange={e => setPreference(e.target.value)}
                                placeholder="e.g. key points, deadlines"
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className={labelClass}>Summary Length</label>
                            <select value={length} onChange={e => setLength(e.target.value)} className={inputClass}>
                                <option value="short">Short (3–5 bullets)</option>
                                <option value="medium">Medium (5–7 bullets)</option>
                                <option value="long">Detailed (8–12 bullets)</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Output Format</label>
                            <select value={format} onChange={e => setFormat(e.target.value)} className={inputClass}>
                                <option value="mixed">Bullets + paragraph + takeaway</option>
                                <option value="bullets">Bullets only</option>
                                <option value="paragraph">Paragraph only</option>
                            </select>
                        </div>
                    </div>

                    {/* Text area */}
                    <div className="rounded-xl border border-border/60 bg-secondary/30 p-3">
                        <textarea
                            value={inputText}
                            onChange={e => setInputText(e.target.value.slice(0, MAX_CHARS))}
                            placeholder="Paste your text here…"
                            className="h-56 w-full resize-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/40"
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

                {/* ── Summary + Voice panel ── */}
                <div className="flex flex-col gap-5">
                    {/* Summary */}
                    <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm flex-1">
                        <h2 className="text-base font-bold text-foreground mb-1">Summary</h2>
                        <p className="text-xs text-muted-foreground mb-4">
                            Key takeaways will appear here.
                        </p>
                        <div className="min-h-[200px] rounded-xl border border-dashed border-border/60
                            bg-secondary/30 p-4 text-sm text-foreground">
                            {summary ? (
                                <pre className="whitespace-pre-wrap font-sans leading-relaxed">{summary}</pre>
                            ) : (
                                <span className="text-muted-foreground/50">Your summary will appear here…</span>
                            )}
                        </div>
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
                                    <option value="summary">Summary</option>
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
