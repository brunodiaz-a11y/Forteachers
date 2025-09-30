import React, { useRef, useState, useEffect, useCallback, useLayoutEffect } from 'react';
import { WorksheetData, ColorPalette, FontConfig, StylePreset, TargetAudience, TitleStyle, WorksheetSection, TextBlockStyle, ContentStyle, Decoration } from '../types';
import Header from './Header';
import Footer from './Footer';
import ResizableTextBlock from './ResizableTextBlock';

interface WorksheetPreviewProps {
  worksheet: WorksheetData | null;
  palette: ColorPalette;
  font: FontConfig;
  preset: StylePreset;
  audience: TargetAudience;
  titleStyle: TitleStyle;
  onTitleStyleChange: (style: TitleStyle, isFinalChange?: boolean) => void;
  textBlockStyles: TextBlockStyle[];
  onTextBlockStyleChange: (index: number, style: TextBlockStyle, isFinalChange?: boolean) => void;
  contentStyle: ContentStyle;
  decorations: Decoration[];
  onDecorationChange: (index: number, style: Decoration, isFinalChange?: boolean) => void;
  onPagesCalculated: (numPages: number) => void;
  resizeMode: 'reflow' | 'scale';
}

interface PageProps {
  children: React.ReactNode;
  palette: ColorPalette;
  preset: StylePreset;
  audience: TargetAudience;
  font: FontConfig;
  pageNumber: number;
  totalPages: number;
  textBlockStyle: TextBlockStyle;
  onTextBlockStyleChange: (style: TextBlockStyle, isFinalChange?: boolean) => void;
  contentStyle: ContentStyle;
  title?: string;
  titleStyle?: TitleStyle;
  onTitleStyleChange?: (style: TitleStyle, isFinalChange?: boolean) => void;
  decorations: Decoration[];
  onDecorationChange: (index: number, style: Decoration, isFinalChange?: boolean) => void;
  resizeMode: 'reflow' | 'scale';
}

const Page: React.FC<PageProps> = ({
  children, palette, preset, audience, font, pageNumber, totalPages,
  textBlockStyle, onTextBlockStyleChange, contentStyle, title, titleStyle, onTitleStyleChange,
  decorations, onDecorationChange, resizeMode
}) => {
  const DecorationComponent = preset.decorationComponent;
  const pageRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const [safeZone, setSafeZone] = useState({ top: 80, bottom: 80 });
  const [isOverflowing, setIsOverflowing] = useState(false);

  useLayoutEffect(() => {
    const headerHeight = headerRef.current?.clientHeight ?? 80;
    const footerHeight = footerRef.current?.clientHeight ?? 80;
    setSafeZone({ top: headerHeight, bottom: footerHeight });
  }, [audience]);

  const checkOverflow = useCallback((textBlockElement: HTMLDivElement | null) => {
    if (textBlockElement) {
      const buffer = 5;
      const hasOverflow = textBlockElement.scrollHeight > textBlockElement.clientHeight + buffer;
      setIsOverflowing(hasOverflow);
    }
  }, []);

  const handleTitleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pageRef.current || !titleStyle || !onTitleStyleChange) return;
    e.stopPropagation();
    const rect = pageRef.current.getBoundingClientRect();
    onTitleStyleChange({
      ...titleStyle,
      isDragging: true,
      offset: {
        x: e.clientX - rect.left - titleStyle.position.x,
        y: e.clientY - rect.top - titleStyle.position.y,
      }
    }, false);
  };

  const handleTitleMouseMove = useCallback((e: MouseEvent) => {
    if (titleStyle?.isDragging && pageRef.current && onTitleStyleChange) {
      const rect = pageRef.current.getBoundingClientRect();
      const titleEl = pageRef.current.querySelector('.worksheet-title') as HTMLElement;
      if (!titleEl) return;
      let newX = e.clientX - rect.left - titleStyle.offset.x;
      let newY = e.clientY - rect.top - titleStyle.offset.y;
      
      // Allow free movement within the page bounds
      newX = Math.max(0, Math.min(newX, rect.width - titleEl.offsetWidth));
      newY = Math.max(0, Math.min(newY, rect.height - titleEl.offsetHeight));
      onTitleStyleChange({ ...titleStyle, position: { x: newX, y: newY } }, false);
    }
  }, [titleStyle, onTitleStyleChange]);

  const handleTitleMouseUp = useCallback(() => {
    if (titleStyle && onTitleStyleChange) {
      onTitleStyleChange({ ...titleStyle, isDragging: false }, true);
    }
  }, [titleStyle, onTitleStyleChange]);

  useEffect(() => {
    if (titleStyle?.isDragging) {
      window.addEventListener('mousemove', handleTitleMouseMove);
      window.addEventListener('mouseup', handleTitleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleTitleMouseMove);
      window.removeEventListener('mouseup', handleTitleMouseUp);
    };
  }, [titleStyle?.isDragging, handleTitleMouseMove, handleTitleMouseUp]);

  return (
    <div ref={pageRef} className="page-container w-full aspect-a4 bg-white shadow-lg mb-8 relative overflow-hidden" style={{ color: palette.text, backgroundColor: palette.background }}>
      <div ref={headerRef} className="absolute top-0 left-0 w-full z-10">
        <Header color={palette.header} audience={audience} />
        <DecorationsLayer
          decorations={decorations}
          onDecorationChange={onDecorationChange}
          boundsRef={pageRef}
        />
      </div>
      
      {preset.decorations && DecorationComponent && <div className="absolute inset-0 z-0"><DecorationComponent color={palette.accent} /></div>}
      
      {pageNumber === 1 && title && titleStyle && (
        <h1
          className={`absolute cursor-move z-30 worksheet-title ${font.title}`}
          style={{
            color: titleStyle.color,
            left: `${titleStyle.position.x}px`,
            top: `${titleStyle.position.y}px`,
            fontSize: `${titleStyle.fontSize}px`,
            userSelect: 'none',
          }}
          onMouseDown={handleTitleMouseDown}
        >
          {title}
        </h1>
      )}

      <ResizableTextBlock
        style={textBlockStyle}
        onStyleChange={onTextBlockStyleChange}
        bounds={{
          parent: pageRef,
          safeZone: safeZone
        }}
        onContentRefChange={checkOverflow}
      >
        <div className="p-4" style={{
          fontSize: `${contentStyle.fontSize}px`,
          lineHeight: contentStyle.lineHeight,
        }}>
          {children}
        </div>
      </ResizableTextBlock>
      
      {isOverflowing && (
          <div className="absolute bottom-24 right-16 text-yellow-500 z-30" title="Content is overflowing. Try resizing the block, reducing font size, or using 'Auto-fit'.">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>
          </div>
      )}

      <div ref={footerRef} className="absolute bottom-0 left-0 w-full z-10"><Footer color={palette.footer} audience={audience} /></div>
      <div className="absolute bottom-8 right-16 text-sm z-20" style={{ color: palette.text }}>
        {pageNumber} / {totalPages}
      </div>
    </div>
  );
};

const WorksheetPreview: React.FC<WorksheetPreviewProps> = ({ 
  worksheet, palette, font, preset, audience, titleStyle, onTitleStyleChange, 
  textBlockStyles, onTextBlockStyleChange, contentStyle, decorations, onDecorationChange, onPagesCalculated, resizeMode 
}) => {
  const [pages, setPages] = useState<React.ReactNode[][]>([]);
  
  useEffect(() => {
    if (!worksheet) {
        setPages([]);
        return;
    }
    
    let currentPageContent: React.ReactNode[] = [];
    let currentPageHeight = 0;
    const allPages: React.ReactNode[][] = [];
    const { fontSize, lineHeight, paragraphSpacing } = contentStyle;

    const estimateNodeHeight = (section: WorksheetSection, blockWidth: number) => {
      let height = 0;
      const charsPerLine = (blockWidth - 32) / (fontSize * 0.6); // Heuristic for character width
      
      if (section.title) {
        height += (fontSize * 1.25 * lineHeight) + paragraphSpacing;
      }

      switch (section.type) {
        case 'heading':
          height += (fontSize * 1.5 * lineHeight) + paragraphSpacing;
          break;
        case 'paragraph':
          const pLines = Math.ceil(section.content[0].length / charsPerLine);
          height += (pLines * fontSize * lineHeight) + paragraphSpacing;
          break;
        case 'question_list': case 'fill_in_the_blanks':
          section.content.forEach(line => {
            const numLines = Math.ceil(line.length / charsPerLine);
            height += (numLines * fontSize * lineHeight) + 4; // 4 for space-y-2
          });
          height += paragraphSpacing;
          break;
      }
      return height;
    };

    const textBlockHeight = textBlockStyles[0]?.size.height ?? 800;
    const textBlockWidth = textBlockStyles[0]?.size.width ?? 600;

    worksheet.sections.forEach((section, index) => {
        const estimatedHeight = estimateNodeHeight(section, textBlockWidth);
        const node = <WorksheetSectionComponent key={`section-${index}`} section={section} font={font} contentStyle={contentStyle} />;
        
        if (currentPageHeight + estimatedHeight > textBlockHeight && currentPageContent.length > 0) {
            allPages.push(currentPageContent);
            currentPageContent = [];
            currentPageHeight = 0;
        }
        currentPageHeight += estimatedHeight;
        currentPageContent.push(node);
    });

    if (currentPageContent.length > 0) {
        allPages.push(currentPageContent);
    }
    
    setPages(allPages);
    onPagesCalculated(allPages.length);

  }, [worksheet, font, contentStyle, textBlockStyles, onPagesCalculated]);
  
  if (!worksheet) return <div className="w-full aspect-a4 bg-gray-100 flex items-center justify-center text-gray-400 rounded-lg">Preview will appear here</div>;

  return (
    <div id="print-area" className="w-full">
      {pages.map((pageContent, index) => (
         textBlockStyles[index] ? (
            <Page 
              key={`page-${index}`} 
              pageNumber={index + 1} 
              totalPages={pages.length} 
              palette={palette} 
              preset={preset} 
              audience={audience}
              font={font}
              textBlockStyle={textBlockStyles[index]}
              onTextBlockStyleChange={(newStyle, isFinal) => onTextBlockStyleChange(index, newStyle, isFinal)}
              contentStyle={contentStyle}
              title={index === 0 ? worksheet.title : undefined}
              titleStyle={index === 0 ? titleStyle : undefined}
              onTitleStyleChange={index === 0 ? onTitleStyleChange : undefined}
              decorations={decorations}
              onDecorationChange={onDecorationChange}
              resizeMode={resizeMode}
            >
              <div className={`flex-grow`}>
                {pageContent}
              </div>
            </Page>
         ) : null
      ))}
    </div>
  );
};

const WorksheetSectionComponent: React.FC<{ section: WorksheetSection, font: FontConfig, contentStyle: ContentStyle }> = ({ section, font, contentStyle }) => {
  const sectionStyle = { marginBottom: `${contentStyle.paragraphSpacing}px`, };
  const headingStyle = { ...sectionStyle, fontSize: '1.5em' };
  const subHeadingStyle = { ...sectionStyle, fontSize: '1.25em', marginBottom: `${contentStyle.paragraphSpacing / 2}px`, };

  switch (section.type) {
    case 'heading':
      return <h2 className={`font-bold ${font.heading}`} style={headingStyle}>{section.title || section.content[0]}</h2>;
    case 'paragraph':
      return <p className={`${font.body}`} style={sectionStyle}>{section.content[0]}</p>;
    case 'question_list':
      return (
        <div style={sectionStyle}>
          {section.title && <h3 className={`font-bold ${font.heading}`} style={subHeadingStyle}>{section.title}</h3>}
          <ol className="list-decimal list-inside space-y-2">
            {section.content.map((q, i) => <li key={i} className={font.body}>{q}</li>)}
          </ol>
        </div>
      );
    case 'fill_in_the_blanks':
      return (
        <div style={sectionStyle}>
          {section.title && <h3 className={`font-bold ${font.heading}`} style={subHeadingStyle}>{section.title}</h3>}
          <div className="space-y-4">
            {section.content.map((s, i) => <p key={i} className={`${font.body} leading-loose`}>{s.replace(/___/g, '__________________')}</p>)}
          </div>
        </div>
      );
    default:
      return null;
  }
};

const DecorationsLayer: React.FC<{decorations: Decoration[], onDecorationChange: Function, boundsRef: React.RefObject<HTMLElement>}> = ({ decorations, onDecorationChange, boundsRef }) => {
    return (
        <div className="absolute inset-0 pointer-events-none">
            {decorations.map((deco, index) => (
                <DraggableDecoration key={deco.id} deco={deco} onDecoChange={(newDeco, isFinal) => onDecorationChange(index, newDeco, isFinal)} boundsRef={boundsRef} />
            ))}
        </div>
    )
};

const DraggableDecoration: React.FC<{deco: Decoration, onDecoChange: (deco: Decoration, isFinal: boolean) => void, boundsRef: React.RefObject<HTMLElement>}> = ({ deco, onDecoChange, boundsRef }) => {
    const handleMouseDown = (e: React.MouseEvent) => {
        if (!boundsRef.current) return;
        e.stopPropagation();
        const rect = boundsRef.current.getBoundingClientRect();
        onDecoChange({
            ...deco,
            isDragging: true,
            isResizing: false,
            offset: {
                x: e.clientX - rect.left - deco.position.x,
                y: e.clientY - rect.top - deco.position.y,
            }
        }, false);
    };

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (deco.isDragging && boundsRef.current) {
            const rect = boundsRef.current.getBoundingClientRect();
            let newX = e.clientX - rect.left - deco.offset.x;
            let newY = e.clientY - rect.top - deco.offset.y;
            newX = Math.max(0, Math.min(newX, rect.width - deco.size));
            newY = Math.max(0, Math.min(newY, 120 - deco.size)); // Confine to header area
            onDecoChange({ ...deco, position: { x: newX, y: newY } }, false);
        }
    }, [deco, onDecoChange, boundsRef]);
    
    const handleMouseUp = useCallback(() => {
        if (deco.isDragging) onDecoChange({ ...deco, isDragging: false }, true);
    }, [deco, onDecoChange]);
    
    // --- Resize Handlers ---
    const handleResizeMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        e.stopPropagation();
        onDecoChange({ ...deco, isDragging: false, isResizing: true, offset: { x: e.clientX, y: e.clientY }}, false);
    };

    const handleResizeMouseMove = useCallback((e: MouseEvent) => {
        if (deco.isResizing) {
            const dx = e.clientX - deco.offset.x;
            const dy = e.clientY - deco.offset.y;
            const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
            const newSize = Math.max(16, deco.size + delta * 2); // *2 for speed
            onDecoChange({ ...deco, size: newSize, offset: { x: e.clientX, y: e.clientY }}, false);
        }
    }, [deco, onDecoChange]);

    const handleResizeMouseUp = useCallback(() => {
        if (deco.isResizing) onDecoChange({ ...deco, isResizing: false }, true);
    }, [deco, onDecoChange]);

    useEffect(() => {
        if (deco.isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
        if (deco.isResizing) {
            window.addEventListener('mousemove', handleResizeMouseMove);
            window.addEventListener('mouseup', handleResizeMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('mousemove', handleResizeMouseMove);
            window.removeEventListener('mouseup', handleResizeMouseUp);
        };
    }, [deco.isDragging, deco.isResizing, handleMouseMove, handleMouseUp, handleResizeMouseMove, handleResizeMouseUp]);

    return (
        <div
            className="absolute group cursor-move z-20 pointer-events-auto"
            style={{
                left: deco.position.x,
                top: deco.position.y,
                width: deco.size,
                height: deco.size,
            }}
            onMouseDown={handleMouseDown}
        >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full text-yellow-400 opacity-70">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
            <div
              className="absolute -bottom-1 -right-1 w-3 h-3 bg-white border border-indigo-600 cursor-nwse-resize hidden group-hover:block"
              onMouseDown={handleResizeMouseDown}
            />
        </div>
    );
};


export default WorksheetPreview;