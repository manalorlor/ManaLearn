import React, { useMemo, useState } from 'react';
import { CheckCircle2, FileSpreadsheet, FileText, Presentation, RotateCcw, Sparkles } from 'lucide-react';
import { useLms } from '../context/LmsContext';
import { evaluateOfficeLab } from '../services/aiService';

type OfficeTab = 'excel' | 'word' | 'powerpoint';

const INITIAL_EXCEL_GRID: Record<string, string> = {
  A1: 'Student', B1: 'Math', C1: 'Science', D1: 'Digital', E1: 'Total', F1: 'Grade',
  A2: 'Kofi Boateng', B2: '82', C2: '78', D2: '91', E2: '=SUM(B2:D2)', F2: '=IF(E2>=240,"Merit","Pass")',
  A3: 'Amina Yusuf', B3: '90', C3: '88', D3: '94', E3: '', F3: '',
  A4: 'David Okafor', B4: '68', C4: '72', D4: '75', E4: '', F4: '',
  A5: 'Grace Mensah', B5: '95', C5: '92', D5: '89', E5: '', F5: '',
  A6: 'Class Avg', B6: '=AVERAGE(B2:B5)', C6: '=AVERAGE(C2:C5)', D6: '=AVERAGE(D2:D5)', E6: '', F6: '',
};

const COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
const ROWS = [1, 2, 3, 4, 5, 6];

function colIndex(col: string): number {
  return COLS.indexOf(col.toUpperCase());
}

function expandRange(startRef: string, endRef: string): string[] {
  const m1 = startRef.match(/^([A-F])(\d+)$/i);
  const m2 = endRef.match(/^([A-F])(\d+)$/i);
  if (!m1 || !m2) return [];
  const c1 = colIndex(m1[1]);
  const c2 = colIndex(m2[1]);
  const r1 = Number(m1[2]);
  const r2 = Number(m2[2]);
  const refs: string[] = [];
  for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) {
      refs.push(`${COLS[c]}${r}`);
    }
  }
  return refs;
}

function evalCell(ref: string, grid: Record<string, string>, depth = 0): string {
  if (depth > 8) return '#CYCLE';
  const raw = (grid[ref] ?? '').trim();
  if (!raw.startsWith('=')) return raw;

  const expr = raw.slice(1).trim();

  const sumMatch = expr.match(/^SUM\(([A-F]\d+):([A-F]\d+)\)$/i);
  if (sumMatch) {
    const refs = expandRange(sumMatch[1], sumMatch[2]);
    const nums = refs.map((r) => Number(evalCell(r, grid, depth + 1))).filter((n) => !Number.isNaN(n));
    return String(nums.reduce((a, b) => a + b, 0));
  }

  const avgMatch = expr.match(/^AVERAGE\(([A-F]\d+):([A-F]\d+)\)$/i);
  if (avgMatch) {
    const refs = expandRange(avgMatch[1], avgMatch[2]);
    const nums = refs.map((r) => Number(evalCell(r, grid, depth + 1))).filter((n) => !Number.isNaN(n));
    if (nums.length === 0) return '0';
    return (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1);
  }

  const minMatch = expr.match(/^MIN\(([A-F]\d+):([A-F]\d+)\)$/i);
  if (minMatch) {
    const refs = expandRange(minMatch[1], minMatch[2]);
    const nums = refs.map((r) => Number(evalCell(r, grid, depth + 1))).filter((n) => !Number.isNaN(n));
    return nums.length ? String(Math.min(...nums)) : '0';
  }

  const maxMatch = expr.match(/^MAX\(([A-F]\d+):([A-F]\d+)\)$/i);
  if (maxMatch) {
    const refs = expandRange(maxMatch[1], maxMatch[2]);
    const nums = refs.map((r) => Number(evalCell(r, grid, depth + 1))).filter((n) => !Number.isNaN(n));
    return nums.length ? String(Math.max(...nums)) : '0';
  }

  const countMatch = expr.match(/^COUNT\(([A-F]\d+):([A-F]\d+)\)$/i);
  if (countMatch) {
    const refs = expandRange(countMatch[1], countMatch[2]);
    const nums = refs.map((r) => evalCell(r, grid, depth + 1)).filter((v) => v !== '' && !Number.isNaN(Number(v)));
    return String(nums.length);
  }

  const ifMatch = expr.match(/^IF\(([A-F]\d+)\s*(>=|<=|>|<|=)\s*(\d+)\s*,\s*"([^"]*)"\s*,\s*"([^"]*)"\)$/i);
  if (ifMatch) {
    const leftVal = Number(evalCell(ifMatch[1].toUpperCase(), grid, depth + 1));
    const op = ifMatch[2];
    const target = Number(ifMatch[3]);
    let cond = false;
    if (op === '>=') cond = leftVal >= target;
    else if (op === '<=') cond = leftVal <= target;
    else if (op === '>') cond = leftVal > target;
    else if (op === '<') cond = leftVal < target;
    else if (op === '=') cond = leftVal === target;
    return cond ? ifMatch[4] : ifMatch[5];
  }

  const simpleBin = expr.match(/^([A-F]\d+)\s*([+\-*/])\s*([A-F]\d+)$/i);
  if (simpleBin) {
    const a = Number(evalCell(simpleBin[1].toUpperCase(), grid, depth + 1));
    const b = Number(evalCell(simpleBin[3].toUpperCase(), grid, depth + 1));
    if (simpleBin[2] === '+') return String(a + b);
    if (simpleBin[2] === '-') return String(a - b);
    if (simpleBin[2] === '*') return String(a * b);
    if (simpleBin[2] === '/') return b === 0 ? '#DIV/0!' : (a / b).toFixed(2);
  }

  return '#FORMULA?';
}

export const OfficeLabsView: React.FC = () => {
  const { markLabPractice, markAiInteraction, showToast } = useLms();
  const [activeTab, setActiveTab] = useState<OfficeTab>('excel');

  // Excel State
  const [grid, setGrid] = useState<Record<string, string>>(INITIAL_EXCEL_GRID);
  const [selectedCell, setSelectedCell] = useState<string>('E3');
  const [excelCheck, setExcelCheck] = useState<{ score: number; feedback: string } | null>(null);

  // Word State
  const [wordTitle, setWordTitle] = useState('Q4 Digital Literacy Training Proposal');
  const [wordHeadingStyle, setWordHeadingStyle] = useState('Heading 1');
  const [wordAlignment, setWordAlignment] = useState<'left' | 'justify' | 'center'>('left');
  const [wordIncludeHeaderFooter, setWordIncludeHeaderFooter] = useState(true);
  const [wordIncludeToc, setWordIncludeToc] = useState(false);
  const [wordIncludeTable, setWordIncludeTable] = useState(true);
  const [wordBody, setWordBody] = useState(
    'Dear Academic Board,\n\nThis report outlines our 6-week digital skills curriculum covering Microsoft Office, Python, and AI literacy for 120 incoming students.'
  );
  const [wordCheck, setWordCheck] = useState<{ score: number; feedback: string } | null>(null);

  // PowerPoint State
  const [pptSlideTitle, setPptSlideTitle] = useState('Regional Training Impact Q3');
  const [pptLayout, setPptLayout] = useState<'Title + Chart' | 'Two Column Comparison' | 'Wall of Text'>('Title + Chart');
  const [pptBullets, setPptBullets] = useState(
    '92% learner completion across Excel modules\n45% faster report turnaround for graduates\n3 hands-on capstone projects per cohort'
  );
  const [pptNotes, setPptNotes] = useState(
    'Pause after highlighting the 92% Excel completion figure and invite questions on lab hours.'
  );
  const [pptTransition, setPptTransition] = useState<'Fade' | 'Morph' | 'Spin & Bounce'>('Morph');
  const [pptCheck, setPptCheck] = useState<{ score: number; feedback: string } | null>(null);

  const [aiCoaching, setAiCoaching] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const evaluatedGrid = useMemo(() => {
    const out: Record<string, string> = {};
    for (const r of ROWS) {
      for (const c of COLS) {
        const ref = `${c}${r}`;
        out[ref] = evalCell(ref, grid);
      }
    }
    return out;
  }, [grid]);

  const validateExcelLab = () => {
    markLabPractice('excel');
    let score = 0;
    const notes: string[] = [];

    if ((grid.E3 || '').toUpperCase().includes('SUM(B3:D3)')) {
      score += 35;
    } else {
      notes.push('Enter =SUM(B3:D3) in cell E3 for Amina Yusuf.');
    }
    if ((grid.E4 || '').toUpperCase().includes('SUM(B4:D4)') && (grid.E5 || '').toUpperCase().includes('SUM(B5:D5)')) {
      score += 35;
    } else {
      notes.push('Add =SUM(B4:D4) in E4 and =SUM(B5:D5) in E5.');
    }
    if ((grid.F3 || '').toUpperCase().includes('IF(')) {
      score += 30;
    } else {
      notes.push('Use an =IF(...) formula in F3 (for example =IF(E3>=240,"Merit","Pass")).');
    }

    const feedback =
      score === 100
        ? 'Excellent! All SUM totals and IF grading rules evaluate accurately.'
        : notes.join(' ');
    setExcelCheck({ score, feedback });
    showToast(
      score === 100 ? 'success' : 'error',
      score === 100 ? 'Excel Formulas Passed (100%)' : `Excel Check (${score}%)`,
      feedback
    );
  };

  const validateWordLab = () => {
    markLabPractice('word');
    let score = 0;
    const issues: string[] = [];
    if (wordHeadingStyle === 'Heading 1') score += 25;
    else issues.push('Apply Heading 1 style to the main document title.');
    if (wordIncludeToc) score += 25;
    else issues.push('Enable Table of Contents so readers can navigate report sections.');
    if (wordIncludeHeaderFooter && wordIncludeTable) score += 25;
    else issues.push('Include Header/Footer page numbering and a structured budget table.');
    if (wordBody.trim().length >= 80) score += 25;
    else issues.push('Expand your executive summary body text to at least 80 characters.');

    const feedback =
      score === 100
        ? 'Well structured! Your document uses proper Heading styles, Table of Contents, and clear layout.'
        : issues.join(' ');
    setWordCheck({ score, feedback });
    showToast(
      score === 100 ? 'success' : 'error',
      score === 100 ? 'Word Structure Passed (100%)' : `Word Checklist (${score}%)`,
      feedback
    );
  };

  const validatePowerPointLab = () => {
    markLabPractice('powerpoint');
    let score = 0;
    const issues: string[] = [];
    const bulletLines = pptBullets.split('\n').filter((l) => l.trim().length > 0);
    if (pptLayout !== 'Wall of Text') score += 30;
    else issues.push('Avoid Wall of Text layout; choose Title + Chart or Two Column Comparison.');
    if (bulletLines.length >= 2 && bulletLines.length <= 4) score += 30;
    else issues.push('Keep slides concise with 2–4 crisp bullet takeaways.');
    if (pptTransition !== 'Spin & Bounce') score += 20;
    else issues.push('Replace distracting Spin & Bounce transition with Fade or Morph.');
    if (pptNotes.trim().length > 15) score += 20;
    else issues.push('Add Presenter View speaker notes so the slide stays uncluttered.');

    const feedback =
      score === 100
        ? 'Strong visual storytelling! Concise slide bullets, clean Morph/Fade transition, and thoughtful Presenter View notes.'
        : issues.join(' ');
    setPptCheck({ score, feedback });
    showToast(
      score === 100 ? 'success' : 'error',
      score === 100 ? 'Slide Design Passed (100%)' : `Slide Review (${score}%)`,
      feedback
    );
  };

  const requestAiCoaching = async () => {
    setAiLoading(true);
    setAiCoaching('');
    try {
      const payload =
        activeTab === 'excel'
          ? {
              app: 'excel' as const,
              taskTitle: 'Student Performance Totals & IF Grading',
              userSubmission: { E3: grid.E3, E4: grid.E4, E5: grid.E5, F3: grid.F3 },
              expectedCriteria: 'Use =SUM(B3:D3), =SUM(B4:D4), =SUM(B5:D5), and =IF(E3>=240,"Merit","Pass")',
            }
          : activeTab === 'word'
          ? {
              app: 'word' as const,
              taskTitle: 'Formal Report Formatting',
              userSubmission: { wordTitle, wordHeadingStyle, wordIncludeToc, wordIncludeHeaderFooter, wordIncludeTable },
              expectedCriteria: 'Heading 1 style, Table of Contents, Headers/Footers, and clear body structure',
            }
          : {
              app: 'powerpoint' as const,
              taskTitle: 'Executive Slide Design & Presenter Notes',
              userSubmission: { pptSlideTitle, pptLayout, pptBullets, pptTransition, pptNotes },
              expectedCriteria: 'Clean layout, 2-4 concise bullets, subtle transition, Presenter View speaker notes',
            };
      const res = await evaluateOfficeLab(payload);
      setAiCoaching(res.feedback);
      markAiInteraction();
      showToast('success', 'AI Lab Feedback Ready');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to fetch AI feedback.';
      setAiCoaching(msg);
      showToast('error', 'AI Coaching Failed', msg);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Interactive Microsoft Office Practice Labs
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Practice live Excel formulas, Word document formatting, and PowerPoint slide storytelling.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            onClick={() => setActiveTab('excel')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'excel' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-sm' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Excel Lab</span>
          </button>
          <button
            onClick={() => setActiveTab('word')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'word' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-sm' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Word Lab</span>
          </button>
          <button
            onClick={() => setActiveTab('powerpoint')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeTab === 'powerpoint' ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-sm' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Presentation className="w-3.5 h-3.5" />
            <span>PowerPoint Lab</span>
          </button>
        </div>
      </div>

      {/* EXCEL LAB */}
      {activeTab === 'excel' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 rounded font-bold">
                  {selectedCell}
                </span>
                <input
                  aria-label="Formula bar"
                  type="text"
                  value={grid[selectedCell] ?? ''}
                  onChange={(e) => setGrid((prev) => ({ ...prev, [selectedCell]: e.target.value }))}
                  placeholder="Enter value or formula (e.g. =SUM(B3:D3))"
                  className="w-72 sm:w-96 px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded"
                />
              </div>
              <button
                onClick={() => {
                  setGrid(INITIAL_EXCEL_GRID);
                  setExcelCheck(null);
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Sheet</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <th className="w-10 p-2 border border-slate-200 dark:border-slate-700 text-center">#</th>
                    {COLS.map((c) => (
                      <th key={c} className="p-2 border border-slate-200 dark:border-slate-700 font-semibold text-center">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((r) => (
                    <tr key={r}>
                      <td className="p-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-center font-mono text-xs text-slate-500">
                        {r}
                      </td>
                      {COLS.map((c) => {
                        const ref = `${c}${r}`;
                        const isSelected = selectedCell === ref;
                        const isHeader = r === 1;
                        return (
                          <td
                            key={ref}
                            onClick={() => setSelectedCell(ref)}
                            className={`p-2 border border-slate-200 dark:border-slate-700 cursor-pointer tabular-nums ${
                              isSelected ? 'ring-2 ring-inset ring-blue-600 bg-blue-50/50 dark:bg-blue-950/30' : ''
                            } ${isHeader ? 'font-bold bg-slate-50 dark:bg-slate-800/40' : ''}`}
                          >
                            {evaluatedGrid[ref]}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={validateExcelLab}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Validate Formulas</span>
              </button>
              <button
                onClick={requestAiCoaching}
                disabled={aiLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Sparkles className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <span>{aiLoading ? 'Reviewing...' : 'Ask AI Coach'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="font-display font-bold text-base">Excel Lab Tasks</h2>
            <ol className="text-sm text-slate-600 dark:text-slate-300 space-y-2 list-decimal pl-5">
              <li>Select cell <strong>E3</strong> and enter <code className="font-mono text-xs">=SUM(B3:D3)</code>.</li>
              <li>Complete Totals for <strong>E4</strong> and <strong>E5</strong> using SUM.</li>
              <li>In <strong>F3</strong>, assign Merit or Pass using <code className="font-mono text-xs">=IF(E3&gt;=240,"Merit","Pass")</code>.</li>
            </ol>
            {excelCheck && (
              <div className={`p-3.5 rounded-lg text-xs leading-relaxed ${excelCheck.score === 100 ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200' : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200'}`}>
                <div className="font-bold mb-1 tabular-nums">Lab Score: {excelCheck.score}%</div>
                {excelCheck.feedback}
              </div>
            )}
            {aiCoaching && (
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs whitespace-pre-wrap">
                {aiCoaching}
              </div>
            )}
          </div>
        </div>
      )}

      {/* WORD LAB */}
      {activeTab === 'word' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <select
                aria-label="Heading Style"
                value={wordHeadingStyle}
                onChange={(e) => setWordHeadingStyle(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded"
              >
                <option value="Normal">Style: Normal Text</option>
                <option value="Heading 1">Style: Heading 1</option>
                <option value="Heading 2">Style: Heading 2</option>
              </select>

              <select
                aria-label="Paragraph Alignment"
                value={wordAlignment}
                onChange={(e) => setWordAlignment(e.target.value as any)}
                className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded"
              >
                <option value="left">Align Left</option>
                <option value="justify">Justify</option>
                <option value="center">Center</option>
              </select>

              <label className="text-xs inline-flex items-center gap-1.5">
                <input type="checkbox" checked={wordIncludeToc} onChange={(e) => setWordIncludeToc(e.target.checked)} />
                <span>Insert Table of Contents</span>
              </label>

              <label className="text-xs inline-flex items-center gap-1.5">
                <input type="checkbox" checked={wordIncludeHeaderFooter} onChange={(e) => setWordIncludeHeaderFooter(e.target.checked)} />
                <span>Header & Page Numbers</span>
              </label>

              <label className="text-xs inline-flex items-center gap-1.5">
                <input type="checkbox" checked={wordIncludeTable} onChange={(e) => setWordIncludeTable(e.target.checked)} />
                <span>Budget Table</span>
              </label>
            </div>

            <div className="p-6 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg space-y-4">
              {wordIncludeHeaderFooter && (
                <div className="flex justify-between text-[11px] text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-2">
                  <span>ManaLearn Formal Report</span>
                  <span>Page 1 of 2</span>
                </div>
              )}

              <input
                type="text"
                value={wordTitle}
                onChange={(e) => setWordTitle(e.target.value)}
                className={`w-full bg-transparent focus:outline-none ${
                  wordHeadingStyle === 'Heading 1' ? 'text-2xl font-bold' : wordHeadingStyle === 'Heading 2' ? 'text-lg font-semibold' : 'text-sm'
                }`}
              />

              {wordIncludeToc && (
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded text-xs space-y-1">
                  <div className="font-bold">Table of Contents</div>
                  <div className="flex justify-between"><span>1. Executive Summary</span><span>1</span></div>
                  <div className="flex justify-between"><span>2. Training Budget</span><span>2</span></div>
                </div>
              )}

              <textarea
                value={wordBody}
                onChange={(e) => setWordBody(e.target.value)}
                rows={4}
                style={{ textAlign: wordAlignment }}
                className="w-full bg-transparent text-sm leading-relaxed focus:outline-none resize-none"
              />

              {wordIncludeTable && (
                <table className="w-full text-xs border border-slate-200 dark:border-slate-700">
                  <thead className="bg-slate-100 dark:bg-slate-800">
                    <tr><th className="p-2 text-left">Module</th><th className="p-2 text-right">Hours</th></tr>
                  </thead>
                  <tbody>
                    <tr className="border-t border-slate-200 dark:border-slate-800"><td className="p-2">Microsoft Excel & Word</td><td className="p-2 text-right tabular-nums">22</td></tr>
                    <tr className="border-t border-slate-200 dark:border-slate-800"><td className="p-2">Python & AI Literacy</td><td className="p-2 text-right tabular-nums">28</td></tr>
                  </tbody>
                </table>
              )}
            </div>

            <div className="flex gap-3">
              <button onClick={validateWordLab} className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg">
                Check Word Structure
              </button>
              <button onClick={requestAiCoaching} disabled={aiLoading} className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-sm font-semibold rounded-lg">
                {aiLoading ? 'Reviewing...' : 'Ask AI Coach'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="font-display font-bold text-base">Word Lab Checklist</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Format an executive report using Heading 1 style, an automatic Table of Contents, page numbers, and a clean summary table.
            </p>
            {wordCheck && (
              <div className={`p-3.5 rounded-lg text-xs ${wordCheck.score === 100 ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200' : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200'}`}>
                <div className="font-bold mb-1 tabular-nums">Score: {wordCheck.score}%</div>
                {wordCheck.feedback}
              </div>
            )}
            {aiCoaching && (
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs whitespace-pre-wrap">
                {aiCoaching}
              </div>
            )}
          </div>
        </div>
      )}

      {/* POWERPOINT LAB */}
      {activeTab === 'powerpoint' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Slide Layout</label>
                <select
                  value={pptLayout}
                  onChange={(e) => setPptLayout(e.target.value as any)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  <option value="Title + Chart">Title + Chart</option>
                  <option value="Two Column Comparison">Two Column Comparison</option>
                  <option value="Wall of Text">Wall of Text (Dense Paragraphs)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Slide Transition</label>
                <select
                  value={pptTransition}
                  onChange={(e) => setPptTransition(e.target.value as any)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  <option value="Morph">Morph (Subtle)</option>
                  <option value="Fade">Fade (Clean)</option>
                  <option value="Spin & Bounce">Spin & Bounce (Distracting)</option>
                </select>
              </div>
            </div>

            {/* Slide Canvas */}
            <div className="aspect-[16/9] bg-slate-900 text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between border border-slate-800">
              <input
                type="text"
                value={pptSlideTitle}
                onChange={(e) => setPptSlideTitle(e.target.value)}
                className="font-display text-xl sm:text-2xl font-bold bg-transparent focus:outline-none border-b border-slate-700 pb-2"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center my-4">
                <textarea
                  value={pptBullets}
                  onChange={(e) => setPptBullets(e.target.value)}
                  rows={4}
                  className="bg-slate-800/70 p-3 rounded-lg text-xs sm:text-sm leading-relaxed focus:outline-none resize-none"
                />
                {pptLayout === 'Title + Chart' && (
                  <div className="bg-slate-800/70 rounded-lg p-4 flex items-end justify-around h-32 gap-3">
                    <div className="w-10 bg-blue-500 rounded-t h-[55%]" />
                    <div className="w-10 bg-blue-400 rounded-t h-[75%]" />
                    <div className="w-10 bg-emerald-400 rounded-t h-[92%]" />
                  </div>
                )}
              </div>
              <div className="text-[11px] text-slate-400">
                Layout: {pptLayout} · Transition: {pptTransition}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Presenter View Speaker Notes</label>
              <textarea
                value={pptNotes}
                onChange={(e) => setPptNotes(e.target.value)}
                rows={2}
                className="w-full p-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button onClick={validatePowerPointLab} className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg">
                Evaluate Slide Design
              </button>
              <button onClick={requestAiCoaching} disabled={aiLoading} className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-sm font-semibold rounded-lg">
                {aiLoading ? 'Reviewing...' : 'Ask AI Coach'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="font-display font-bold text-base">PowerPoint Storytelling Criteria</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Keep bullets crisp (2–4 points), pair text with a clean visual chart, choose Fade or Morph transitions, and move detailed talking points into Speaker Notes.
            </p>
            {pptCheck && (
              <div className={`p-3.5 rounded-lg text-xs ${pptCheck.score === 100 ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200' : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200'}`}>
                <div className="font-bold mb-1 tabular-nums">Slide Score: {pptCheck.score}%</div>
                {pptCheck.feedback}
              </div>
            )}
            {aiCoaching && (
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs whitespace-pre-wrap">
                {aiCoaching}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
