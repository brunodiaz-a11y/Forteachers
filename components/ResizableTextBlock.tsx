import React, { useCallback, useEffect, useRef } from 'react';
import { TextBlockStyle } from '../types';

interface ResizableTextBlockProps {
  children: React.ReactNode;
  style: TextBlockStyle;
  onStyleChange: (style: TextBlockStyle, isFinalChange?: boolean) => void;
  bounds: {
    parent: React.RefObject<HTMLElement>;
    safeZone: { top: number; bottom: number };
  };
  onContentRefChange: (ref: HTMLDivElement | null) => void;
}

type ResizeDirection = 'se' | 'sw' | 'ne' | 'nw' | 'n' | 's' | 'e' | 'w';

const ResizableTextBlock: React.FC<ResizableTextBlockProps> = ({
  children,
  style,
  onStyleChange,
  bounds,
  onContentRefChange
}) => {
  const blockRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (blockRef.current) {
        onContentRefChange(blockRef.current.querySelector('.content-inner'));
    }
  }, [children, onContentRefChange, style.size]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!bounds.parent.current || style.isLocked) return;
    const rect = bounds.parent.current.getBoundingClientRect();
    onStyleChange(
      {
        ...style,
        isDragging: true,
        offset: {
          x: e.clientX - rect.left - style.position.x,
          y: e.clientY - rect.top - style.position.y,
        },
      },
      false
    );
  };

  const handleResizeMouseDown = (
    e: React.MouseEvent<HTMLDivElement>,
    direction: ResizeDirection
  ) => {
    e.stopPropagation();
    if (!bounds.parent.current || style.isLocked) return;
    onStyleChange(
      {
        ...style,
        isResizing: direction,
        offset: {
          x: e.clientX,
          y: e.clientY,
        },
      },
      false
    );
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
      if (!bounds.parent.current || (!style.isDragging && !style.isResizing)) return;
      
      const parentRect = bounds.parent.current.getBoundingClientRect();
      let newStyle = { ...style };

      if (style.isDragging) {
        let newX = e.clientX - parentRect.left - style.offset.x;
        let newY = e.clientY - parentRect.top - style.offset.y;

        newX = Math.max(0, Math.min(newX, parentRect.width - style.size.width));
        newY = Math.max(bounds.safeZone.top, Math.min(newY, parentRect.height - bounds.safeZone.bottom - style.size.height));

        newStyle.position = { x: newX, y: newY };

      } else if (style.isResizing) {
        const dx = e.clientX - style.offset.x;
        const dy = e.clientY - style.offset.y;
        let {x: newX, y: newY} = style.position;
        let {width: newW, height: newH} = style.size;
        
        const direction = style.isResizing;

        if (direction.includes('e')) newW += dx;
        if (direction.includes('w')) { newW -= dx; newX += dx; }
        if (direction.includes('s')) newH += dy;
        if (direction.includes('n')) { newH -= dy; newY += dy; }
        
        const minSize = 100;
        if (newW < minSize) { if (direction.includes('w')) newX -= minSize - newW; newW = minSize; }
        if (newH < minSize) { if (direction.includes('n')) newY -= minSize - newH; newH = minSize; }

        if (newX < 0) { newW += newX; newX = 0; }
        if (newY < bounds.safeZone.top) { newH += (newY - bounds.safeZone.top); newY = bounds.safeZone.top; }
        if (newX + newW > parentRect.width) { newW = parentRect.width - newX; }
        if (newY + newH > parentRect.height - bounds.safeZone.bottom) { newH = parentRect.height - bounds.safeZone.bottom - newY; }

        newStyle.position = {x: newX, y: newY};
        newStyle.size = {width: newW, height: newH};
        newStyle.offset = { x: e.clientX, y: e.clientY };
      }

      onStyleChange(newStyle, false);
    }, [style, bounds, onStyleChange]
  );

  const handleMouseUp = useCallback(() => {
    onStyleChange({ ...style, isDragging: false, isResizing: false }, true);
  }, [style, onStyleChange]);

  useEffect(() => {
    if (style.isDragging || style.isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [style.isDragging, style.isResizing, handleMouseMove, handleMouseUp]);

  const handleSize = 8;
  const handleBaseStyle: React.CSSProperties = {
      position: 'absolute',
      width: handleSize,
      height: handleSize,
      border: '1px solid #4f46e5',
      backgroundColor: 'white',
      zIndex: 40,
  }
  
  const handles: {dir: ResizeDirection, style: React.CSSProperties}[] = [
      {dir: 'nw', style: {top: -handleSize/2, left: -handleSize/2, cursor: 'nwse-resize'}},
      {dir: 'ne', style: {top: -handleSize/2, right: -handleSize/2, cursor: 'nesw-resize'}},
      {dir: 'sw', style: {bottom: -handleSize/2, left: -handleSize/2, cursor: 'nesw-resize'}},
      {dir: 'se', style: {bottom: -handleSize/2, right: -handleSize/2, cursor: 'nwse-resize'}},
      {dir: 'n', style: {top: -handleSize/2, left: '50%', transform: 'translateX(-50%)', cursor: 'ns-resize'}},
      {dir: 's', style: {bottom: -handleSize/2, left: '50%', transform: 'translateX(-50%)', cursor: 'ns-resize'}},
      {dir: 'w', style: {left: -handleSize/2, top: '50%', transform: 'translateY(-50%)', cursor: 'ew-resize'}},
      {dir: 'e', style: {right: -handleSize/2, top: '50%', transform: 'translateY(-50%)', cursor: 'ew-resize'}},
  ];

  return (
    <div
      ref={blockRef}
      className={`absolute z-20 ${!style.isLocked ? 'group' : ''}`}
      style={{
        left: style.position.x,
        top: style.position.y,
        width: style.size.width,
        height: style.size.height,
        userSelect: 'none',
      }}
    >
        <div 
            className={`text-block-overlay absolute inset-0 border-2 ${style.isLocked ? 'border-dashed border-gray-400' : 'cursor-move border-transparent group-hover:border-indigo-500'}`}
            onMouseDown={handleMouseDown}
        ></div>

        {!style.isLocked && handles.map(h => (
            <div key={h.dir} style={{...handleBaseStyle, ...h.style}} onMouseDown={(e) => handleResizeMouseDown(e, h.dir)} className="resize-handle hidden group-hover:block" />
        ))}
        
        <div className="content-inner w-full h-full overflow-hidden">
            {children}
        </div>
    </div>
  );
};

export default ResizableTextBlock;