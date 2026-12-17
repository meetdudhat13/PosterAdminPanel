import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  FileUp,
  Layers,
  Loader2,
  PenTool,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../components/common/Button';
import { PageRenderer } from '../../components/common/PageRenderer';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PageHeader } from '../../components/layout/PageHeader';
import { fetchStudioData } from '../../services/studioApi';
import type { usePdfImportScreen } from '../../hooks/useStudioScreens';
import type { ExtractionStepItem, ExtractionTaskStatus, TemplatePage } from '../../types';
import { ElementReviewStep } from '../extraction-review/ElementReviewStep';

type WorkflowStep = 'upload' | 'analysis' | 'summary' | 'review';

const INITIAL_PIPELINE_STEPS: ExtractionStepItem[] = [
  { id: 'st-struct', label: 'PDF Structure Analysis', detail: 'Parsing XRef streams, media boxes & page tree', status: 'Pending', progress: 0 },
  { id: 'st-text', label: 'Text Extraction', detail: 'Reading Unicode & embedded Gujarati glyphs', status: 'Pending', progress: 0 },
  { id: 'st-img', label: 'Image Extraction', detail: 'Decompressing embedded raster artwork & borders', status: 'Pending', progress: 0 },
  { id: 'st-vec', label: 'Vector Detection', detail: 'Converting Bézier paths & frame strokes to SVG', status: 'Pending', progress: 0 },
  { id: 'st-font', label: 'Font Identification', detail: 'Matching Gujarati display typefaces against Font Library', status: 'Pending', progress: 0 },
  { id: 'st-page', label: 'Page Analysis', detail: 'Detecting background layers, z-order & bleed margins', status: 'Pending', progress: 0 },
  { id: 'st-ocr', label: 'OCR Processing', detail: 'Running Gujarati Hybrid OCR on outlined headline curves', status: 'Pending', progress: 0 },
];

export const PdfImportScreen: React.FC<ReturnType<typeof usePdfImportScreen>> = ({
  activePdfFile,
  setActivePdfFile,
  extractionHistory,
  extractedElements,
  setExtractedElements,
  reconstructAndOpenInBuilder,
  notify,
}) => {
  const [step, setStep] = useState<WorkflowStep>(activePdfFile ? 'upload' : 'upload');
  const [dragOver, setDragOver] = useState(false);
  const [pipeline, setPipeline] = useState<ExtractionStepItem[]>(INITIAL_PIPELINE_STEPS);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSelectFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      notify('Unsupported file format', 'Please select a valid .pdf file.', 'error');
      return;
    }
    const mb = (file.size / (1024 * 1024)).toFixed(2);
    setActivePdfFile({
      name: file.name,
      size: `${Number(mb) > 0 ? mb : '1.4'} MB`,
      pageCount: 2,
    });
    setExtractedElements([]);
    notify('PDF loaded', `${file.name} ready for analysis.`);
  };

  const handleLoadLatestReview = async () => {
    const savedImport = extractionHistory[0];
    if (!savedImport) {
      notify('No saved PDF import available', 'Upload a PDF to begin an import.', 'info');
      return;
    }
    try {
      const savedData = await fetchStudioData();
      setActivePdfFile({
        name: savedImport.fileName,
        size: savedImport.fileSize,
        pageCount: savedImport.pageCount,
      });
      setExtractedElements(savedData.extractedElements);
      notify('Saved PDF import loaded', `${savedImport.pageCount} pages ready for review.`);
    } catch (error) {
      notify(
        'Could not load the saved PDF import',
        error instanceof Error ? error.message : 'Please try again.',
        'error'
      );
    }
  };

  // Simulated deterministic extraction pipeline
  const startAnalysis = () => {
    if (!activePdfFile) return;
    setPipeline(INITIAL_PIPELINE_STEPS.map((s) => ({ ...s, status: 'Pending', progress: 0 })));
    setStep('analysis');
    setIsAnalyzing(true);
  };

  useEffect(() => {
    if (!isAnalyzing || step !== 'analysis') return;

    let tick = 0;
    const timer = window.setInterval(() => {
      tick += 1;
      setPipeline((prev) => {
        const next = prev.map((item, idx) => {
          const threshold = (idx + 1) * 3;
          if (tick >= threshold) {
            const finalStatus: ExtractionTaskStatus =
              item.id === 'st-ocr' || item.id === 'st-font' ? 'Needs Review' : 'Completed';
            return { ...item, status: finalStatus, progress: 100 };
          }
          if (tick >= threshold - 2) {
            return {
              ...item,
              status: 'Processing' as const,
              progress: Math.min(90, (tick - (threshold - 3)) * 35),
            };
          }
          return item;
        });

        const allDone = next.every(
          (i) => i.status === 'Completed' || i.status === 'Needs Review' || i.status === 'Failed'
        );
        if (allDone) {
          setIsAnalyzing(false);
        }
        return next;
      });
    }, 280);

    return () => window.clearInterval(timer);
  }, [isAnalyzing, step]);

  const analysisFinished = useMemo(
    () =>
      pipeline.every(
        (i) => i.status === 'Completed' || i.status === 'Needs Review' || i.status === 'Failed'
      ),
    [pipeline]
  );

  // Statistics for Step 3
  const summaryStats = useMemo(() => {
    const count = (cat: string) => extractedElements.filter((e) => e.category === cat).length;
    return [
      { label: 'Text Blocks', value: count('text'), note: `${extractedElements.filter((e) => e.method === 'ocr').length} via OCR` },
      { label: 'Images', value: count('images'), note: 'Embedded artwork' },
      { label: 'Vector Objects', value: count('vectors'), note: 'Converted paths' },
      { label: 'Backgrounds', value: count('backgrounds'), note: 'Paper & fills' },
      { label: 'Decorative Elements', value: count('decorations'), note: 'Dividers & mandaps' },
      { label: 'Unknown Objects', value: count('unknown'), note: 'Needs manual check' },
    ];
  }, [extractedElements]);

  // Build preview pages for Step 1 & Step 3
  const previewPages: TemplatePage[] = useMemo(() => {
    const nums = Array.from(new Set(extractedElements.map((e) => e.pageNumber))).sort((a, b) => a - b);
    return nums.map((n) => {
      const pageEls = extractedElements.filter((e) => e.pageNumber === n);
      const bg = pageEls.find((e) => e.isBackground || e.category === 'backgrounds');
      return {
        id: `sum-p-${n}`,
        name: `Page ${n}`,
        width: 420,
        height: 594,
        backgroundColor: bg?.fill ?? '#FFFBF2',
        backgroundPattern: 'parchment',
        elements: pageEls
          .filter((e) => e.id !== bg?.id)
          .map((e) => ({
            id: e.id,
            name: e.name,
            type: e.targetType,
            x: e.x,
            y: e.y,
            width: e.width,
            height: e.height,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            text: e.text,
            fontFamily: e.fontFamily ?? 'Noto Sans Gujarati',
            fontSize: e.fontSize ?? 14,
            fontWeight: 600,
            color: e.color ?? '#252333',
            textAlign: 'center',
            lineHeight: 1.45,
            artworkKey: e.artworkKey,
            tintColor: '#D1A65A',
          })),
      };
    });
  }, [extractedElements]);

  const stepsMeta: Array<{ id: WorkflowStep; num: number; label: string }> = [
    { id: 'upload', num: 1, label: 'Upload PDF' },
    { id: 'analysis', num: 2, label: 'PDF Analysis' },
    { id: 'summary', num: 3, label: 'Extraction Summary' },
    { id: 'review', num: 4, label: 'Element Review & Reconstruct' },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="PDF Import & Element Extraction"
        description="Convert existing print Kankotri PDFs into structured, editable multi-page templates."
      />

      {/* Stepper */}
      <div className="bg-white border border-[#E8E5E0] rounded-lg px-4 py-3 flex flex-wrap items-center gap-3">
        {stepsMeta.map((s, idx) => {
          const isCurrent = step === s.id;
          const stepIndex = stepsMeta.findIndex((x) => x.id === step);
          const isDone = idx < stepIndex;
          return (
            <React.Fragment key={s.id}>
              <button
                type="button"
                disabled={!activePdfFile && s.id !== 'upload'}
                onClick={() => {
                  if (s.id === 'upload' || activePdfFile) setStep(s.id);
                }}
                className={`inline-flex items-center gap-2 text-xs font-medium px-2.5 py-1 rounded transition-colors ${
                  isCurrent
                    ? 'bg-[#862C43] text-white'
                    : isDone
                      ? 'bg-[#E9F5EF] text-[#27845B]'
                      : 'text-[#777481] hover:bg-[#F7F6F3]'
                } disabled:opacity-45`}
              >
                <span className="w-4 h-4 rounded-full text-[10px] font-semibold flex items-center justify-center bg-black/10">
                  {isDone ? '✓' : s.num}
                </span>
                <span>{s.label}</span>
              </button>
              {idx < stepsMeta.length - 1 && (
                <div className="hidden sm:block h-px w-6 bg-[#E8E5E0]" />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* STEP 1: UPLOAD PDF */}
      {step === 'upload' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white border border-[#E8E5E0] rounded-lg p-6 space-y-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const dropped = e.dataTransfer.files[0];
                if (dropped) handleSelectFile(dropped);
              }}
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragOver
                  ? 'border-[#862C43] bg-[#FCF7F8]'
                  : 'border-[#D8D3CA] bg-[#FAF9F7] hover:border-[#B88B45]'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-white border border-[#E8E5E0] flex items-center justify-center mx-auto mb-3 text-[#862C43]">
                <Upload className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-semibold text-[#252333]">
                Drag and drop a Gujarati Kankotri PDF here
              </h2>
              <p className="text-xs text-[#777481] mt-1">
                Supports vector & outlined-font print PDFs, single or multi-page booklets.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleSelectFile(f);
                }}
              />

              <div className="mt-4 flex items-center justify-center gap-2.5 flex-wrap">
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<FileUp className="w-3.5 h-3.5" />}
                  onClick={() => fileInputRef.current?.click()}
                >
                  Browse Files
                </Button>
                <Button variant="secondary" size="sm" onClick={handleLoadLatestReview}>
                  Load Latest Saved Review
                </Button>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E8E5E0] flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[11px] text-[#777481]">
                <span>Supported format: PDF (.pdf)</span>
                <span>Max file size: 50 MB</span>
                <span>Multi-page PDFs supported (up to 12 pages)</span>
              </div>
            </div>

            {activePdfFile && (
              <div className="p-4 rounded-lg border border-[#E8E5E0] bg-white flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-md bg-[#F6EAEF] text-[#862C43] flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#252333] truncate">
                      {activePdfFile.name}
                    </div>
                    <div className="text-xs text-[#777481]">
                      {activePdfFile.size} • {activePdfFile.pageCount} pages detected
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Trash2 className="w-3.5 h-3.5 text-[#C94C4C]" />}
                    onClick={() => setActivePdfFile(null)}
                  >
                    Remove
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                    onClick={startAnalysis}
                  >
                    Analyze PDF
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Right column: Uploaded PDF Preview */}
          <div className="lg:col-span-5 bg-white border border-[#E8E5E0] rounded-lg p-5 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#575461]">
                PDF Document Preview
              </h3>
              {activePdfFile && (
                <span className="text-[11px] text-[#777481]">{activePdfFile.pageCount} pages</span>
              )}
            </div>

            {activePdfFile ? (
              <div className="flex-1 bg-[#F2EFE9] border border-[#E8E5E0] rounded-md p-4 flex items-center justify-center gap-3 overflow-x-auto">
                {previewPages.map((pg, idx) => (
                  <div key={pg.id} className="flex flex-col items-center gap-1.5 shrink-0">
                    <div className="shadow-sm border border-[#D8D3CA] bg-white">
                      <PageRenderer page={pg} scale={0.43} />
                    </div>
                    <span className="text-[11px] text-[#575461]">Page {idx + 1}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 bg-[#FAF9F7] border border-dashed border-[#E8E5E0] rounded-md flex items-center justify-center text-xs text-[#777481] p-6 text-center">
                Upload or load a sample PDF to preview its pages before extraction.
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: PDF ANALYSIS */}
      {step === 'analysis' && (
        <div className="bg-white border border-[#E8E5E0] rounded-lg p-6 max-w-4xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8E5E0]">
            <div>
              <h2 className="text-[15px] font-semibold text-[#252333]">
                Analyzing {activePdfFile?.name}
              </h2>
              <p className="text-xs text-[#777481] mt-0.5">
                Running structural parsing, vector tracing, font matching, and Gujarati OCR.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" leftIcon={<RefreshCw className="w-3.5 h-3.5" />} onClick={startAnalysis}>
                Re-run Analysis
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={!analysisFinished}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                onClick={() => setStep('summary')}
              >
                View Extraction Summary
              </Button>
            </div>
          </div>

          <div className="divide-y divide-[#F0EDE8] border border-[#E8E5E0] rounded-md overflow-hidden">
            {pipeline.map((task) => {
              const badgeTone =
                task.status === 'Completed'
                  ? 'success'
                  : task.status === 'Needs Review'
                    ? 'warning'
                    : task.status === 'Failed'
                      ? 'danger'
                      : task.status === 'Processing'
                        ? 'brand'
                        : 'neutral';
              return (
                <div key={task.id} className="px-4 py-3 flex items-center justify-between gap-4 bg-white">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="shrink-0">
                      {task.status === 'Completed' ? (
                        <CheckCircle2 className="w-4 h-4 text-[#27845B]" />
                      ) : task.status === 'Needs Review' ? (
                        <AlertTriangle className="w-4 h-4 text-[#D49A36]" />
                      ) : task.status === 'Processing' ? (
                        <Loader2 className="w-4 h-4 text-[#862C43] animate-spin" />
                      ) : (
                        <Clock className="w-4 h-4 text-[#9895A1]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-[#252333]">{task.label}</div>
                      <div className="text-xs text-[#777481] truncate">{task.detail}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="w-24 h-1.5 bg-[#F2F0EC] rounded-full overflow-hidden hidden sm:block">
                      <div
                        className={`h-full transition-all duration-200 ${
                          task.status === 'Needs Review'
                            ? 'bg-[#D49A36]'
                            : task.status === 'Completed'
                              ? 'bg-[#27845B]'
                              : 'bg-[#862C43]'
                        }`}
                        style={{ width: `${task.progress}%` }}
                      />
                    </div>
                    <StatusBadge label={task.status} tone={badgeTone} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 3: EXTRACTION SUMMARY */}
      {step === 'summary' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E8E5E0] rounded-lg p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-[15px] font-semibold text-[#252333]">
                  Extraction Summary — {activePdfFile?.name}
                </h2>
                <p className="text-xs text-[#777481]">
                  Review detected counts before inspecting bounding boxes and OCR accuracy.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => setStep('review')} leftIcon={<Layers className="w-3.5 h-3.5" />}>
                  Inspect Elements
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<PenTool className="w-3.5 h-3.5" />}
                  onClick={() =>
                    reconstructAndOpenInBuilder(
                      activePdfFile?.name ?? 'Reconstructed_Kankotri.pdf',
                      extractedElements
                    )
                  }
                >
                  Open in Template Builder
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 border border-[#E8E5E0] rounded-md divide-y md:divide-y-0 md:divide-x divide-[#E8E5E0]">
              {summaryStats.map((st) => (
                <div key={st.label} className="p-3.5">
                  <div className="text-[11px] font-medium text-[#777481]">{st.label}</div>
                  <div className="text-2xl font-semibold text-[#252333] mt-0.5 tabular-nums">{st.value}</div>
                  <div className="text-[11px] text-[#8E8A96]">{st.note}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Page-by-page preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {previewPages.map((pg, idx) => {
              const pNum = idx + 1;
              const pEls = extractedElements.filter((e) => e.pageNumber === pNum);
              const ocrCount = pEls.filter((e) => e.method === 'ocr').length;
              const unkCount = pEls.filter((e) => e.category === 'unknown').length;
              return (
                <div
                  key={pg.id}
                  className="bg-white border border-[#E8E5E0] rounded-lg p-4 flex items-center gap-4"
                >
                  <div className="border border-[#D8D3CA] shadow-xs bg-white shrink-0">
                    <PageRenderer page={pg} scale={0.34} />
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-[#252333]">Page {pNum}</h3>
                      <StatusBadge
                        label={ocrCount + unkCount > 0 ? 'Needs Review' : 'Clean'}
                        tone={ocrCount + unkCount > 0 ? 'warning' : 'success'}
                      />
                    </div>
                    <div className="text-xs text-[#575461] space-y-1">
                      <div>Total elements: <strong className="text-[#252333]">{pEls.length}</strong></div>
                      <div>Direct PDF objects: {pEls.filter((e) => e.method === 'direct').length}</div>
                      <div>OCR text blocks: {ocrCount}</div>
                      <div>Unknown / low-confidence: {unkCount}</div>
                    </div>
                    <Button variant="secondary" size="xs" onClick={() => setStep('review')}>
                      Review Page {pNum} Elements
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 4 & 5: ELEMENT REVIEW + RECONSTRUCT */}
      {step === 'review' && (
        <ElementReviewStep
          fileName={activePdfFile?.name ?? 'Kankotri_Import.pdf'}
          pageCount={activePdfFile?.pageCount ?? 2}
          elements={extractedElements}
          onChangeElements={setExtractedElements}
          onBackToSummary={() => setStep('summary')}
          onReconstruct={() =>
            reconstructAndOpenInBuilder(
              activePdfFile?.name ?? 'Reconstructed_Kankotri.pdf',
              extractedElements
            )
          }
        />
      )}
    </div>
  );
};
