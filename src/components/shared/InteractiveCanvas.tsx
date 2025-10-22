import React, { useRef, useEffect, useState } from 'react';
import { DesignElement, PrintArea } from '../../types';
import { Button } from '../ui/button';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface InteractiveCanvasProps {
  width: number;
  height: number;
  backgroundColor: string;
  designs: DesignElement[];
  printArea: PrintArea;
  restrictionAreas?: PrintArea[];
  selectedDesignId?: string;
  onDesignUpdate: (designs: DesignElement[]) => void;
  onDesignSelect: (designId: string | null) => void;
}

export const InteractiveCanvas: React.FC<InteractiveCanvasProps> = ({
  width,
  height,
  backgroundColor,
  designs,
  printArea,
  restrictionAreas = [],
  selectedDesignId,
  onDesignUpdate,
  onDesignSelect,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeHandle, setResizeHandle] = useState<string | null>(null);

  const MIN_ZOOM = 0.5;
  const MAX_ZOOM = 3;

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // Draw print area
    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 4]);
    ctx.strokeRect(printArea.x, printArea.y, printArea.width, printArea.height);
    ctx.setLineDash([]);

    // Draw restriction areas
    restrictionAreas.forEach((area) => {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
      ctx.fillRect(area.x, area.y, area.width, area.height);
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(area.x, area.y, area.width, area.height);
      ctx.setLineDash([]);
    });

    // Draw designs
    designs.forEach((design) => {
      ctx.save();

      if (design.rotation) {
        const centerX = design.x + design.width / 2;
        const centerY = design.y + design.height / 2;
        ctx.translate(centerX, centerY);
        ctx.rotate((design.rotation * Math.PI) / 180);
        ctx.translate(-centerX, -centerY);
      }

      if (design.type === 'text') {
        ctx.fillStyle = '#000000';
        ctx.font = '24px Arial';
        ctx.fillText(design.content, design.x, design.y + 24);
      } else if (design.type === 'image') {
        ctx.fillStyle = '#E5E7EB';
        ctx.fillRect(design.x, design.y, design.width, design.height);
        ctx.strokeStyle = '#9CA3AF';
        ctx.lineWidth = 1;
        ctx.strokeRect(design.x, design.y, design.width, design.height);

        ctx.fillStyle = '#6B7280';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Image', design.x + design.width / 2, design.y + design.height / 2);
        ctx.textAlign = 'left';
      }

      // Draw selection box if selected
      if (design.id === selectedDesignId) {
        ctx.strokeStyle = '#2563EB';
        ctx.lineWidth = 2;
        ctx.strokeRect(design.x - 2, design.y - 2, design.width + 4, design.height + 4);

        // Draw resize handles
        const handleSize = 8;
        ctx.fillStyle = '#2563EB';
        // Top-left
        ctx.fillRect(design.x - handleSize / 2, design.y - handleSize / 2, handleSize, handleSize);
        // Top-right
        ctx.fillRect(design.x + design.width - handleSize / 2, design.y - handleSize / 2, handleSize, handleSize);
        // Bottom-left
        ctx.fillRect(design.x - handleSize / 2, design.y + design.height - handleSize / 2, handleSize, handleSize);
        // Bottom-right
        ctx.fillRect(design.x + design.width - handleSize / 2, design.y + design.height - handleSize / 2, handleSize, handleSize);
      }

      ctx.restore();
    });
  }, [width, height, backgroundColor, designs, printArea, restrictionAreas, selectedDesignId]);

  const getCanvasCoordinates = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const isInPrintArea = (x: number, y: number, w: number, h: number): boolean => {
    return (
      x >= printArea.x &&
      y >= printArea.y &&
      x + w <= printArea.x + printArea.width &&
      y + h <= printArea.y + printArea.height
    );
  };

  const isInRestrictionArea = (x: number, y: number, w: number, h: number): boolean => {
    return restrictionAreas.some((area) => {
      return !(x + w < area.x || x > area.x + area.width || y + h < area.y || y > area.y + area.height);
    });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const coords = getCanvasCoordinates(e.clientX, e.clientY);

    // Check if clicking on resize handle
    const selectedDesign = designs.find((d) => d.id === selectedDesignId);
    if (selectedDesign) {
      const handleSize = 8;
      const handles = [
        { name: 'tl', x: selectedDesign.x, y: selectedDesign.y },
        { name: 'tr', x: selectedDesign.x + selectedDesign.width, y: selectedDesign.y },
        { name: 'bl', x: selectedDesign.x, y: selectedDesign.y + selectedDesign.height },
        { name: 'br', x: selectedDesign.x + selectedDesign.width, y: selectedDesign.y + selectedDesign.height },
      ];

      for (const handle of handles) {
        if (
          coords.x >= handle.x - handleSize &&
          coords.x <= handle.x + handleSize &&
          coords.y >= handle.y - handleSize &&
          coords.y <= handle.y + handleSize
        ) {
          setIsResizing(true);
          setResizeHandle(handle.name);
          setDragStart(coords);
          return;
        }
      }
    }

    // Check if clicking on a design
    const clickedDesign = designs.find((design) => {
      return (
        coords.x >= design.x &&
        coords.x <= design.x + design.width &&
        coords.y >= design.y &&
        coords.y <= design.y + design.height
      );
    });

    if (clickedDesign) {
      onDesignSelect(clickedDesign.id);
      setIsDragging(true);
      setDragStart({ x: coords.x - clickedDesign.x, y: coords.y - clickedDesign.y });
    } else {
      onDesignSelect(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!selectedDesignId) return;

    const coords = getCanvasCoordinates(e.clientX, e.clientY);
    const selectedDesign = designs.find((d) => d.id === selectedDesignId);
    if (!selectedDesign) return;

    if (isResizing && resizeHandle) {
      const updatedDesigns = designs.map((design) => {
        if (design.id !== selectedDesignId) return design;

        let newX = design.x;
        let newY = design.y;
        let newWidth = design.width;
        let newHeight = design.height;

        switch (resizeHandle) {
          case 'br':
            newWidth = Math.max(20, coords.x - design.x);
            newHeight = Math.max(20, coords.y - design.y);
            break;
          case 'bl':
            newWidth = Math.max(20, design.width + (design.x - coords.x));
            newHeight = Math.max(20, coords.y - design.y);
            newX = Math.min(coords.x, design.x + design.width - 20);
            break;
          case 'tr':
            newWidth = Math.max(20, coords.x - design.x);
            newHeight = Math.max(20, design.height + (design.y - coords.y));
            newY = Math.min(coords.y, design.y + design.height - 20);
            break;
          case 'tl':
            newWidth = Math.max(20, design.width + (design.x - coords.x));
            newHeight = Math.max(20, design.height + (design.y - coords.y));
            newX = Math.min(coords.x, design.x + design.width - 20);
            newY = Math.min(coords.y, design.y + design.height - 20);
            break;
        }

        // Check boundaries
        if (isInPrintArea(newX, newY, newWidth, newHeight) && !isInRestrictionArea(newX, newY, newWidth, newHeight)) {
          return { ...design, x: newX, y: newY, width: newWidth, height: newHeight };
        }
        return design;
      });

      onDesignUpdate(updatedDesigns);
    } else if (isDragging) {
      const newX = coords.x - dragStart.x;
      const newY = coords.y - dragStart.y;

      if (isInPrintArea(newX, newY, selectedDesign.width, selectedDesign.height) && 
          !isInRestrictionArea(newX, newY, selectedDesign.width, selectedDesign.height)) {
        const updatedDesigns = designs.map((design) =>
          design.id === selectedDesignId ? { ...design, x: newX, y: newY } : design
        );
        onDesignUpdate(updatedDesigns);
      }
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeHandle(null);
  };

  const handleZoom = (delta: number) => {
    setZoom((prev) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev + delta)));
  };

  const resetZoom = () => {
    setZoom(1);
  };

  return (
    <div className="relative">
      <div className="absolute top-2 right-2 flex gap-2 z-10">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => handleZoom(-0.25)}
          disabled={zoom <= MIN_ZOOM}
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => handleZoom(0.25)}
          disabled={zoom >= MAX_ZOOM}
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button size="sm" variant="secondary" onClick={resetZoom}>
          <Maximize2 className="h-4 w-4" />
        </Button>
      </div>
      <div
        ref={containerRef}
        className="overflow-auto border border-border rounded-lg bg-gray-100 flex items-center justify-center"
        style={{ maxHeight: '600px' }}
      >
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="cursor-move shadow-sm"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>
      <div className="mt-2 text-sm text-muted-foreground text-center">
        Zoom: {Math.round(zoom * 100)}% • Drag designs within the blue print area
      </div>
    </div>
  );
};
