"use client"
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { getCertificateId, getCourseCompletion } from '@/lib/certificate';
import { useUser } from '@clerk/nextjs';
import { Award, Copy, Printer } from 'lucide-react';
import React from 'react';
import { toast } from 'sonner';

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatCompletionDate(rawDate) {
    const date = rawDate ? new Date(rawDate) : new Date();
    if (Number.isNaN(date.getTime())) {
        return new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

export default function CertificateModal({
    open,
    onOpenChange,
    learnerName: learnerNameProp,
    courseTitle: courseTitleProp,
    courseCategory: courseCategoryProp,
    courseLevel: courseLevelProp,
    completionDate: completionDateProp,
    certificateId: certificateIdProp,
    course,
    enrollCourse,
}) {
    const { user } = useUser();
    const userEmail = user?.primaryEmailAddress?.emailAddress || '';

    const learnerName =
        learnerNameProp ||
        user?.fullName ||
        [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
        userEmail ||
        'Eduplex Learner';

    const courseTitle =
        courseTitleProp ||
        course?.courseJson?.course?.name ||
        course?.name ||
        'Untitled Course';
    const courseCategory =
        courseCategoryProp ||
        course?.courseJson?.course?.category ||
        course?.category ||
        '';
    const courseLevel =
        courseLevelProp ||
        course?.courseJson?.course?.level ||
        course?.level ||
        '';
    const { totalChapters } = getCourseCompletion(course, enrollCourse);
    const completionDate = formatCompletionDate(
        completionDateProp || enrollCourse?.updatedAt
    );
    const certificateId =
        certificateIdProp || getCertificateId(course?.cid, userEmail);

    const handleDownloadPdf = () => {
        const printWindow = window.open('', '_blank', 'width=1120,height=790');
        if (!printWindow) {
            toast.error('Pop-up blocked. Please allow pop-ups to print or save your certificate as PDF.');
            return;
        }

        const logoUrl = `${window.location.origin}/logo.png`;
        const safeLogoUrl = escapeHtml(logoUrl);
        const safeName = escapeHtml(learnerName);
        const safeCourse = escapeHtml(courseTitle);
        const safeCategory = escapeHtml(
            courseCategory ? courseCategory.split(',')[0].trim() : ''
        );
        const safeLevel = escapeHtml(
            courseLevel
                ? courseLevel.charAt(0).toUpperCase() + courseLevel.slice(1)
                : ''
        );
        const safeDate = escapeHtml(completionDate);
        const safeId = escapeHtml(certificateId);
        const metaParts = [
            totalChapters > 0 ? `${totalChapters} Chapters` : '',
            safeCategory,
            safeLevel ? `${safeLevel} Level` : '',
        ].filter(Boolean);

        const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${safeCourse} — Eduplex Certificate</title>
<style>
  @page { size: landscape; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    background: #ffffff;
    color: #111827;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    padding: 20px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .cert {
    position: relative;
    width: 1040px;
    height: 710px;
    background: radial-gradient(circle at top left, rgba(168,85,247,0.22), transparent 46%),
                radial-gradient(circle at bottom right, rgba(236,72,153,0.18), transparent 46%),
                #0f0f1a;
    color: #ffffff;
    border: 3px solid rgba(168,85,247,0.55);
    border-radius: 20px;
    padding: 46px 64px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    text-align: center;
    overflow: hidden;
  }
  .inner-frame {
    position: absolute;
    inset: 16px;
    border: 1px solid rgba(255,255,255,0.16);
    border-radius: 12px;
    pointer-events: none;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin: 0 auto;
    font-weight: 800;
    font-size: 16px;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    color: #e9d5ff;
  }
  .brand img {
    width: 30px;
    height: 30px;
    object-fit: contain;
    border-radius: 6px;
  }
  .title {
    margin-top: 16px;
    font-size: 46px;
    font-weight: 800;
    letter-spacing: -0.02em;
    background: linear-gradient(90deg, #ffffff, #e9d5ff, #fbcfe8);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .subtitle {
    margin-top: 24px;
    font-size: 14px;
    text-transform: uppercase;
    letter-spacing: 0.2em;
    color: rgba(255,255,255,0.58);
  }
  .learner {
    margin-top: 14px;
    font-size: 48px;
    font-weight: 800;
    color: #ffffff;
    border-bottom: 2px solid rgba(168,85,247,0.55);
    display: inline-block;
    padding: 0 36px 8px;
  }
  .desc {
    margin-top: 20px;
    font-size: 16px;
    color: rgba(255,255,255,0.7);
  }
  .course {
    margin-top: 10px;
    font-size: 28px;
    font-weight: 700;
    color: #f3e8ff;
    line-height: 1.3;
  }
  .meta {
    margin-top: 12px;
    font-size: 12px;
    color: rgba(255,255,255,0.58);
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .footer {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    padding-top: 20px;
    border-top: 1px solid rgba(255,255,255,0.14);
    text-align: left;
  }
  .sig-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.16em;
    color: rgba(255,255,255,0.48);
  }
  .sig-val {
    margin-top: 6px;
    font-size: 16px;
    font-weight: 700;
    color: #ffffff;
  }
  .seal {
    text-align: center;
    padding: 9px 18px;
    border-radius: 999px;
    border: 1px solid rgba(168,85,247,0.5);
    background: rgba(168,85,247,0.16);
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: #e9d5ff;
    text-transform: uppercase;
  }
  @media print {
    body { padding: 0; margin: 0; background: #0f0f1a; }
    .cert { width: 100vw; height: 100vh; border-radius: 0; }
  }
</style>
</head>
<body>
  <div class="cert">
    <div class="inner-frame"></div>
    <div>
      <div class="brand">
        <img src="${safeLogoUrl}" alt="Eduplex" />
        <span>EDUPLEX</span>
      </div>
      <div class="title">Certificate of Completion</div>
    </div>

    <div>
      <div class="subtitle">This certifies that</div>
      <div class="learner">${safeName}</div>
      <div class="desc">has successfully completed the course</div>
      <div class="course">${safeCourse}</div>
      <div class="meta">${metaParts.join(' &nbsp;•&nbsp; ')}</div>
    </div>

    <div class="footer">
      <div>
        <div class="sig-label">Date Completed</div>
        <div class="sig-val">${safeDate}</div>
      </div>
      <div class="seal">ID: ${safeId}</div>
      <div style="text-align:right;">
        <div class="sig-label">Issued By</div>
        <div class="sig-val">Eduplex Platform</div>
      </div>
    </div>
  </div>
  <script>
    window.addEventListener('load', () => {
      setTimeout(() => { window.print(); }, 300);
    });
  </script>
</body>
</html>`;

        printWindow.document.open();
        printWindow.document.write(html);
        printWindow.document.close();
    };

    const handleCopyId = async () => {
        try {
            await navigator.clipboard.writeText(certificateId);
            toast.success(`Certificate ID ${certificateId} copied!`);
        } catch {
            toast.error('Could not copy Certificate ID.');
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className='sm:max-w-3xl p-0 overflow-hidden rounded-3xl border border-purple-500/30 bg-[#0b0b14] text-white shadow-2xl'>
                <DialogHeader className='sr-only'>
                    <DialogTitle>Certificate of Completion</DialogTitle>
                </DialogHeader>

                {/* Landscape Certificate Preview */}
                <div className='relative p-6 sm:p-10 text-center overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(168,85,247,0.22),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(236,72,153,0.18),transparent_48%)]'>
                    <div className='pointer-events-none absolute inset-3 rounded-2xl border border-white/15' />
                    <div className='relative space-y-5'>
                        <div className='inline-flex items-center gap-2.5 rounded-full border border-purple-500/30 bg-purple-500/15 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.24em] text-purple-200'>
                            <img
                                src='/logo.png'
                                alt='Eduplex logo'
                                className='h-5 w-5 object-contain rounded-sm'
                            />
                            EDUPLEX
                        </div>

                        <h2 className='text-2xl sm:text-4xl font-black tracking-tight bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent'>
                            Certificate of Completion
                        </h2>

                        <div className='pt-1'>
                            <p className='text-xs uppercase tracking-[0.2em] text-white/50'>
                                This certifies that
                            </p>
                            <p className='mt-2 inline-block border-b-2 border-purple-500/55 px-6 pb-1.5 text-2xl sm:text-4xl font-extrabold text-white'>
                                {learnerName}
                            </p>
                        </div>

                        <div>
                            <p className='text-sm text-white/65'>
                                has successfully completed{totalChapters > 0 ? ` all ${totalChapters} chapters of` : ''}
                            </p>
                            <p className='mt-1.5 text-xl sm:text-2xl font-bold text-purple-100'>
                                {courseTitle}
                            </p>
                            <div className='mt-2.5 flex flex-wrap items-center justify-center gap-2'>
                                {courseCategory && (
                                    <span className='rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-purple-200'>
                                        {courseCategory.split(',')[0].trim()}
                                    </span>
                                )}
                                {courseLevel && (
                                    <span className='rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white/70'>
                                        {courseLevel} Level
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className='mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs'>
                            <div className='text-center sm:text-left'>
                                <p className='uppercase tracking-[0.15em] text-white/40'>Date Completed</p>
                                <p className='mt-0.5 font-semibold text-white'>{completionDate}</p>
                            </div>
                            <div className='inline-flex items-center gap-1.5 rounded-full border border-purple-500/35 bg-purple-500/15 px-3.5 py-1 font-bold uppercase tracking-wider text-purple-200'>
                                <Award className='h-3.5 w-3.5 text-amber-300' />
                                {certificateId}
                            </div>
                            <div className='text-center sm:text-right'>
                                <p className='uppercase tracking-[0.15em] text-white/40'>Issued By</p>
                                <p className='mt-0.5 font-semibold text-white'>Eduplex Platform</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Bar */}
                <div className='flex flex-col sm:flex-row items-center justify-end gap-3 px-6 py-4 border-t border-white/10 bg-black/40'>
                    <Button
                        type='button'
                        variant='outline'
                        onClick={handleCopyId}
                        className='w-full sm:w-auto rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10'
                    >
                        <Copy className='h-4 w-4 mr-2' />
                        Copy Certificate ID
                    </Button>
                    <Button
                        type='button'
                        onClick={handleDownloadPdf}
                        className='w-full sm:w-auto rounded-xl gradient-primary text-white font-semibold shadow-md shadow-pink-500/25 hover:opacity-95'
                    >
                        <Printer className='h-4 w-4 mr-2' />
                        Download PDF / Print
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
