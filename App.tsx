import React, { useState, useCallback, useEffect, useRef } from 'react';
import { TargetAudience, WorksheetData, TitleStyle, TextBlockStyle, ContentStyle, LayoutState, Decoration } from './types';
import { AUDIENCE_PRESETS } from './constants';
import { generateWorksheetFromText } from './services/geminiService';
import Controls from './components/Controls';
import WorksheetPreview from './components/WorksheetPreview';
import { DownloadIcon, PrintIcon, WandIcon, ReflowIcon, UndoIcon, RedoIcon, AutofitIcon, ExportIcon, StarIcon, ImportIcon, LockIcon, UnlockIcon } from './components/Icons';

declare global {
  interface Window {
    jspdf: any;
    html2canvas: any;
  }
}

// --- Contrast Checker Utility ---
function hexToRgb(hex: string): { r: number, g: number, b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

function getLuminance(r: number, g: number, b: number): number {
  const a = [r, g, b].map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  if (!rgb1 || !rgb2) return 1;

  const lum1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
  const lum2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);

  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return (brightest + 0.05) / (darkest + 0.05);
}

function getSuggestedColor(background: string): string {
    const rgb = hexToRgb(background);
    if (!rgb) return '#000000';
    const lum = getLuminance(rgb.r, rgb.g, rgb.b);
    return lum > 0.5 ? '#000000' : '#FFFFFF';
}
// --- End Utility ---


const App: React.FC = () => {
  const [textContent, setTextContent] = useState<string>('');
  const [audience, setAudience] = useState<TargetAudience>(TargetAudience.Kids);
  const [selectedPaletteIndex, setSelectedPaletteIndex] = useState(0);
  const [selectedFontIndex, setSelectedFontIndex] = useState(0);
  const [worksheet, setWorksheet] = useState<WorksheetData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  // --- Layout and Styling State ---
  const [titleStyle, setTitleStyle] = useState<TitleStyle>({
    position: { x: 64, y: 60 }, fontSize: 48, fontFamily: '', color: '#000000', isDragging: false, offset: { x: 0, y: 0 },
  });
  const [textBlockStyles, setTextBlockStyles] = useState<TextBlockStyle[]>([]);
  const [contentStyle, setContentStyle] = useState<ContentStyle>({
    fontSize: 16, lineHeight: 1.5, paragraphSpacing: 16,
  });
  const [decorations, setDecorations] = useState<Decoration[]>([]);
  const [resizeMode, setResizeMode] = useState<'reflow' | 'scale'>('reflow');


  // --- History State ---
  const [history, setHistory] = useState<LayoutState[]>([]);
  const [future, setFuture] = useState<LayoutState[]>([]);
  const currentLayout: LayoutState = { titleStyle, textBlockStyles, contentStyle, decorations };
  
  // --- Style Presets ---
  const preset = AUDIENCE_PRESETS[audience];
  const palette = preset.palettes[selectedPaletteIndex];
  const font = preset.fonts[selectedFontIndex];
  
  useEffect(() => {
    setTitleStyle(s => ({ ...s, color: palette.title }));
  }, [palette.title]);
  
  // --- State Management Functions (History, Autosave) ---
  const saveCurrentStateToHistory = useCallback(() => {
    setHistory(prev => [...prev.slice(-19), currentLayout]); // Keep last 20 states
    setFuture([]);
  }, [currentLayout]);

  const handleUndo = () => {
    if (history.length === 0) return;
    const previousState = history[history.length - 1];
    setFuture([currentLayout, ...future]);
    setHistory(history.slice(0, history.length - 1));
    setTitleStyle(previousState.titleStyle);
    setTextBlockStyles(previousState.textBlockStyles);
    setContentStyle(previousState.contentStyle);
    setDecorations(previousState.decorations);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const nextState = future[0];
    setHistory([...history, currentLayout]);
    setFuture(future.slice(1));
    setTitleStyle(nextState.titleStyle);
    setTextBlockStyles(nextState.textBlockStyles);
    setContentStyle(nextState.contentStyle);
    setDecorations(nextState.decorations);
  };

  const AUTOSAVE_KEY = 'aiWorksheetCreatorState_v3';
  useEffect(() => {
    try {
      const savedStateJSON = localStorage.getItem(AUTOSAVE_KEY);
      if (savedStateJSON) {
        const savedState = JSON.parse(savedStateJSON);
        if(savedState.textContent) setTextContent(savedState.textContent);
        if(savedState.audience) setAudience(savedState.audience);
        if(savedState.worksheet) setWorksheet(savedState.worksheet);
        if(savedState.layout) {
          setTitleStyle(savedState.layout.titleStyle);
          setTextBlockStyles(savedState.layout.textBlockStyles || []);
          setContentStyle(savedState.layout.contentStyle);
          setDecorations(savedState.layout.decorations || []);
        }
      }
    } catch (e) { console.error("Failed to load state", e); }
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
        try {
            const stateToSave = { textContent, audience, worksheet, layout: currentLayout };
            localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(stateToSave));
        } catch (e) { console.error("Failed to save state", e); }
    }, 1000);
    return () => clearTimeout(handler);
  }, [textContent, audience, worksheet, currentLayout]);

  // --- UI Action Handlers ---
  const handleAudienceChange = (newAudience: TargetAudience) => {
      setAudience(newAudience);
      setSelectedPaletteIndex(0);
      setSelectedFontIndex(0);
  };

  const handleGenerate = useCallback(async () => {
    if (!textContent.trim()) {
      setError('Please paste some content first.');
      return;
    }
    setIsLoading(true); setError(null); setWorksheet(null);
    setTextBlockStyles([]); setDecorations([]); setHistory([]); setFuture([]);
    try {
      const generatedData = await generateWorksheetFromText(textContent, audience);
      setWorksheet(generatedData);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [textContent, audience]);

  const handleTitleStyleChange = (newStyle: TitleStyle, isFinalChange = false) => {
    if (isFinalChange) saveCurrentStateToHistory();
    setTitleStyle(newStyle);
  };
  
  const handleTextBlockStyleChange = (index: number, newStyle: TextBlockStyle, isFinalChange = false) => {
    const oldStyle = textBlockStyles[index];
    if (!oldStyle) return;

    if (resizeMode === 'scale' && newStyle.isResizing && oldStyle.size.width > 0) {
        const oldDiagonal = Math.sqrt(oldStyle.size.width ** 2 + oldStyle.size.height ** 2);
        const newDiagonal = Math.sqrt(newStyle.size.width ** 2 + newStyle.size.height ** 2);
        if (oldDiagonal > 0) {
            const scaleFactor = newDiagonal / oldDiagonal;
            // Apply scale factor to font size, but defer state update to avoid loops
            const newFontSize = contentStyle.fontSize * scaleFactor;
            setContentStyle(cs => ({ ...cs, fontSize: Math.max(8, Math.min(newFontSize, 120)) }));
        }
    }

    const newStyles = [...textBlockStyles];
    newStyles[index] = newStyle;

    if(isFinalChange) saveCurrentStateToHistory();
    setTextBlockStyles(newStyles);
  };

  const handleDecorationChange = (index: number, newStyle: Decoration, isFinalChange = false) => {
    const newDecos = [...decorations];
    newDecos[index] = newStyle;
    if (isFinalChange) saveCurrentStateToHistory();
    setDecorations(newDecos);
  };
  
  const handleContentStyleChange = (newContentStyle: Partial<ContentStyle>) => {
    saveCurrentStateToHistory();
    setContentStyle(prev => ({...prev, ...newContentStyle}));
  };

  const handlePagesCalculated = (numPages: number) => {
    if (textBlockStyles.length !== numPages) {
        const defaultStyle = {
            position: { x: 64, y: 120 },
            size: { width: 660, height: 800 },
            isDragging: false, isResizing: false, offset: { x: 0, y: 0 }, isLocked: false,
        };
        setTextBlockStyles(currentStyles => {
            const newStyles = Array(numPages).fill(null);
            for(let i = 0; i < numPages; i++) {
                newStyles[i] = currentStyles[i] || defaultStyle;
            }
            return newStyles;
        });
    }
  };

  const handleReflow = () => {
    saveCurrentStateToHistory();
    setTextBlockStyles(currentStyles => 
        currentStyles.map((style) => ({
          ...style,
          position: { x: 64, y: 120 },
          size: { width: 660, height: 800 },
        }))
    );
  };
  
  const handleAutofit = () => {
    if (contentStyle.fontSize > 11) {
      handleContentStyleChange({ fontSize: contentStyle.fontSize - 1 });
    }
  };
  
  const toggleTextBlockLock = (index: number) => {
    saveCurrentStateToHistory();
    setTextBlockStyles(styles => styles.map((style, i) => i === index ? { ...style, isLocked: !style.isLocked } : style));
  };


  const addDecoration = (type: 'star') => {
    saveCurrentStateToHistory();
    const newDeco: Decoration = {
        id: `deco-${Date.now()}`,
        type: type,
        position: { x: 30, y: 30 },
        size: 32,
        isDragging: false,
        isResizing: false,
        offset: {x: 0, y: 0}
    };
    setDecorations(prev => [...prev, newDeco]);
  }

  const handleExportSnapshot = () => {
    try {
        const snapshot = { worksheet, layout: currentLayout, audience, selectedPaletteIndex, selectedFontIndex };
        const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'worksheet-snapshot.json'; a.click();
        URL.revokeObjectURL(url);
    } catch (e) { setError("Failed to export snapshot."); console.error(e); }
  };
  
  const handleTriggerImport = () => importInputRef.current?.click();

  const handleImportSnapshot = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
          try {
              const text = e.target?.result as string;
              const snapshot = JSON.parse(text);
              if (snapshot.layout && snapshot.audience) {
                  saveCurrentStateToHistory();
                  setWorksheet(snapshot.worksheet || null);
                  setTitleStyle(snapshot.layout.titleStyle);
                  setTextBlockStyles(snapshot.layout.textBlockStyles || []);
                  setContentStyle(snapshot.layout.contentStyle);
                  setDecorations(snapshot.layout.decorations || []);
                  setAudience(snapshot.audience);
                  setSelectedPaletteIndex(snapshot.selectedPaletteIndex || 0);
                  setSelectedFontIndex(snapshot.selectedFontIndex || 0);
              } else { throw new Error("Invalid snapshot format"); }
          } catch (err) { setError("Failed to import snapshot."); console.error(err); }
      };
      reader.readAsText(file);
      event.target.value = '';
  };


  const handleDownloadPDF = async () => {
    const printArea = document.getElementById('print-area');
    if (!printArea) return;
    const { jsPDF } = window.jspdf;
    const pages = Array.from(printArea.querySelectorAll('.page-container'));
    if (pages.length === 0) return;
    const pdf = new jsPDF('p', 'mm', 'a4');
    for (let i = 0; i < pages.length; i++) {
        const page = pages[i] as HTMLElement;
        const tempInteractiveElements = Array.from(page.querySelectorAll('.resize-handle, .text-block-overlay'));
        tempInteractiveElements.forEach(el => (el as HTMLElement).style.display = 'none');
        
        const canvas = await window.html2canvas(page, { scale: 2, logging: false, useCORS: true });
        
        tempInteractiveElements.forEach(el => (el as HTMLElement).style.display = '');
        
        const imgData = canvas.toDataURL('image/png');
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
    }
    pdf.save('worksheet.pdf');
  };

  const handlePrint = () => window.print();
  
  const titleContrastRatio = getContrastRatio(titleStyle.color, palette.header);
  const showContrastWarning = titleContrastRatio < 3;
  const suggestedTitleColor = getSuggestedColor(palette.header);

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      <main className="container mx-auto p-4 md:p-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800">AI Worksheet Creator</h1>
        </header>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel */}
          <div className="flex flex-col space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-3">1. Add Content</h2>
                <textarea value={textContent} onChange={(e) => setTextContent(e.target.value)} placeholder="Paste your lesson content, text, or questions here..." className="w-full h-48 p-4 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150" aria-label="Worksheet Content Input" />
            </div>
            
            <div>
              <h2 className="text-xl font-semibold mb-3 ml-1">2. Choose Style</h2>
              <Controls audience={audience} setAudience={handleAudienceChange} selectedPaletteIndex={selectedPaletteIndex} setSelectedPaletteIndex={setSelectedPaletteIndex} selectedFontIndex={selectedFontIndex} setSelectedFontIndex={setSelectedFontIndex} />
            </div>

            <button onClick={handleGenerate} disabled={isLoading} className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed">
              <WandIcon className="w-5 h-5 mr-2" />
              {isLoading ? 'Generating...' : '3. Generate Worksheet'}
            </button>
            
            {worksheet && (
              <>
                <div>
                  <h2 className="text-xl font-semibold mb-3 ml-1">4. Customize Layout</h2>
                  <div className="bg-white p-6 rounded-lg shadow-md space-y-6">
                      <details open><summary className="font-medium cursor-pointer">Title Style</summary>
                        <div className="mt-4 space-y-4">
                            <div><label htmlFor="title-size-slider" className="block text-sm font-medium text-gray-700 mb-2">Title Size: {titleStyle.fontSize}px</label><input id="title-size-slider" type="range" min="24" max="96" value={titleStyle.fontSize} onMouseUp={() => saveCurrentStateToHistory()} onTouchEnd={() => saveCurrentStateToHistory()} onChange={(e) => setTitleStyle({...titleStyle, fontSize: Number(e.target.value)})} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" /></div>
                            <div><label htmlFor="title-color" className="block text-sm font-medium text-gray-700 mb-2">Title Color</label>
                                <div className="flex items-center space-x-2">
                                  <input id="title-color" type="color" value={titleStyle.color} onChange={(e) => { saveCurrentStateToHistory(); setTitleStyle({...titleStyle, color: e.target.value}); }} className="p-1 h-10 w-14 block bg-white border border-gray-300 rounded-md cursor-pointer" />
                                  {showContrastWarning && <span title={`Low contrast. Suggested color: ${suggestedTitleColor}`} onClick={() => handleTitleStyleChange({...titleStyle, color: suggestedTitleColor}, true)} className="text-yellow-500 cursor-pointer p-1 rounded-full hover:bg-yellow-100">⚠️</span>}
                                </div>
                            </div>
                        </div>
                      </details>
                      <details open><summary className="font-medium cursor-pointer">Content Style</summary>
                         <div className="mt-4 space-y-4">
                            <div className="flex items-center justify-between">
                                <label className="text-sm font-medium text-gray-700">Resize Mode: <span className="font-bold">{resizeMode}</span></label>
                                <button onClick={() => setResizeMode(m => m === 'reflow' ? 'scale' : 'reflow')} className="px-3 py-1 text-sm bg-gray-200 rounded-md hover:bg-gray-300">{resizeMode === 'reflow' ? 'Switch to Scale' : 'Switch to Reflow'}</button>
                            </div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-2">Font Size: {contentStyle.fontSize}px</label><div className="flex items-center space-x-2"><button onClick={() => handleContentStyleChange({ fontSize: contentStyle.fontSize - 1 })} className="px-2 py-1 bg-gray-200 rounded">-</button><input type="range" min="10" max="32" step="1" value={contentStyle.fontSize} onChange={(e) => setContentStyle({ ...contentStyle, fontSize: Number(e.target.value) })} onMouseUp={() => saveCurrentStateToHistory()} onTouchEnd={() => saveCurrentStateToHistory()} className="w-full" /><button onClick={() => handleContentStyleChange({ fontSize: contentStyle.fontSize + 1 })} className="px-2 py-1 bg-gray-200 rounded">+</button></div></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-2">Line Height: {contentStyle.lineHeight.toFixed(2)}</label><div className="flex items-center space-x-2"><button onClick={() => handleContentStyleChange({ lineHeight: Number((contentStyle.lineHeight - 0.1).toFixed(2)) })} className="px-2 py-1 bg-gray-200 rounded">-</button><input type="range" min="1.0" max="2.0" step="0.05" value={contentStyle.lineHeight} onChange={(e) => setContentStyle({ ...contentStyle, lineHeight: Number(e.target.value) })} onMouseUp={() => saveCurrentStateToHistory()} onTouchEnd={() => saveCurrentStateToHistory()} className="w-full" /><button onClick={() => handleContentStyleChange({ lineHeight: Number((contentStyle.lineHeight + 0.1).toFixed(2)) })} className="px-2 py-1 bg-gray-200 rounded">+</button></div></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-2">Paragraph Spacing: {contentStyle.paragraphSpacing}px</label><input type="range" min="0" max="48" step="2" value={contentStyle.paragraphSpacing} onChange={(e) => setContentStyle({ ...contentStyle, paragraphSpacing: Number(e.target.value) })} onMouseUp={() => saveCurrentStateToHistory()} onTouchEnd={() => saveCurrentStateToHistory()} className="w-full" /></div>
                         </div>
                      </details>
                      <details><summary className="font-medium cursor-pointer">Decorations</summary>
                        <div className="mt-4 space-y-4">
                            <p className="text-sm text-gray-600">Click to add a decoration to the header.</p>
                            <div className="flex items-center space-x-2">
                                <button onClick={() => addDecoration('star')} className="p-2 border rounded-md hover:bg-gray-100"><StarIcon className="w-6 h-6 text-gray-600" /></button>
                            </div>
                        </div>
                      </details>
                  </div>
                </div>

                 <div className="bg-white p-4 rounded-lg shadow-md">
                     <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                        <button onClick={handleUndo} disabled={history.length === 0} className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"><UndoIcon className="w-4 h-4 mr-2" /> Undo</button>
                        <button onClick={handleRedo} disabled={future.length === 0} className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"><RedoIcon className="w-4 h-4 mr-2" /> Redo</button>
                        <button onClick={handleAutofit} title="Reduce font size to fit overflowing content" className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"><AutofitIcon className="w-4 h-4 mr-2" /> Auto-fit</button>
                        <button onClick={handleReflow} className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"><ReflowIcon className="w-4 h-4 mr-2" /> Reflow</button>
                        {textBlockStyles.length > 0 && <button onClick={() => toggleTextBlockLock(0)} className="col-span-full inline-flex items-center justify-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">{textBlockStyles[0]?.isLocked ? <><UnlockIcon className="w-4 h-4 mr-2" /> Unlock Block</> : <><LockIcon className="w-4 h-4 mr-2"/> Lock Block</>}</button>}
                     </div>
                     <hr className="my-3"/>
                     <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
                        <button onClick={handleDownloadPDF} className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"><DownloadIcon className="w-4 h-4 mr-2" /> PDF</button>
                        <button onClick={handlePrint} className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"><PrintIcon className="w-4 h-4 mr-2" /> Print</button>
                        <button onClick={handleExportSnapshot} title="Download a snapshot of your current worksheet design" className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"><ExportIcon className="w-4 h-4 mr-2" /> Export</button>
                        <button onClick={handleTriggerImport} title="Import a worksheet design from a snapshot file" className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"><ImportIcon className="w-4 h-4 mr-2" /> Import</button>
                        <input type="file" ref={importInputRef} onChange={handleImportSnapshot} accept=".json" className="hidden" />
                     </div>
                 </div>
              </>
            )}
            {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          </div>

          {/* Right Panel */}
          <div className="flex items-start justify-center">
            <div className="w-full max-w-xl">
                 <WorksheetPreview 
                    worksheet={worksheet} 
                    palette={palette} 
                    font={font} 
                    preset={preset}
                    audience={audience}
                    titleStyle={titleStyle}
                    onTitleStyleChange={handleTitleStyleChange}
                    textBlockStyles={textBlockStyles}
                    onTextBlockStyleChange={handleTextBlockStyleChange}
                    contentStyle={contentStyle}
                    decorations={decorations}
                    onDecorationChange={handleDecorationChange}
                    onPagesCalculated={handlePagesCalculated}
                    resizeMode={resizeMode}
                 />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;