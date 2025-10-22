import React, { useRef, useEffect, useState } from 'react';
import { PrintArea } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Square, Move, Trash2, Copy, MousePointer } from 'lucide-react';
import { Badge } from '../ui/badge';

interface EnhancedPrintAreaEditorProps {
  width: number;
  height: number;
  printAreas: PrintArea[];
  restrictionAreas: PrintArea[];
  onUpdatePrintArea: (index: number, area: PrintArea) => void;
  onRemovePrintArea: (index: number) => void;
  onAddPrintArea: (area: PrintArea) => void;
  onUpdateRestrictionArea: (index: number, area: PrintArea) => void;
  onRemoveRestrictionArea: (index: number) => void;
  onAddRestrictionArea: (area: PrintArea) => void;
}

type ToolMode = 'select' | 'draw-print' | 'draw-restriction';
type InteractionMode = 'none' | 'drawing' | 'moving' | 'resizing';
type ResizeHandle = 'tl' | 'tr' | 'bl' | 'br' | 'top' | 'right' | 'bottom' | 'left' | null;

export const EnhancedPrintAreaEditor: React.FC<EnhancedPrintAreaEditorProps> = ({
  width,
  height,
  printAreas,
  restrictionAreas,
  onUpdatePrintArea,
  onRemovePrintArea,
  onAddPrintArea,
  onUpdateRestrictionArea,
  onRemoveRestrictionArea,
  onAddRestrictionArea,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [toolMode, setToolMode] = useState<ToolMode>('select');
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('none');
  const [selectedType, setSelectedType] = useState<'print' | 'restriction' | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [tempArea, setTempArea] = useState<PrintArea | null>(null);
  const [resizeHandle, setResizeHandle] = useState<ResizeHandle>(null);
  const [hoveredHandle, setHoveredHandle] = useState<ResizeHandle>(null);

  const HANDLE_SIZE = 8;

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= width; i += 50) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let i = 0; i <= height; i += 50) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(width, i);
      ctx.stroke();
    }

    // Draw restriction areas
    restrictionAreas.forEach((area, index) => {
      const isSelected = selectedType === 'restriction' && selectedIndex === index;
      ctx.fillStyle = isSelected ? 'rgba(239, 68, 68, 0.25)' : 'rgba(239, 68, 68, 0.15)';
      ctx.fillRect(area.x, area.y, area.width, area.height);
      ctx.strokeStyle = isSelected ? '#DC2626' : '#EF4444';
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(area.x, area.y, area.width, area.height);
      ctx.setLineDash([]);

      // Label
      ctx.fillStyle = '#DC2626';
      ctx.font = 'bold 12px Arial';
      ctx.fillText(area.name || `Restriction ${index + 1}`, area.x + 5, area.y + 15);

      // Dimensions
      ctx.fillStyle = '#6B7280';
      ctx.font = '10px Arial';
      ctx.fillText(`${area.width}×${area.height}`, area.x + 5, area.y + area.height - 5);

      if (isSelected) {
        drawResizeHandles(ctx, area);
      }
    });

    // Draw print areas
    printAreas.forEach((area, index) => {
      const isSelected = selectedType === 'print' && selectedIndex === index;
      ctx.fillStyle = isSelected ? 'rgba(37, 99, 235, 0.1)' : 'rgba(37, 99, 235, 0.05)';
      ctx.fillRect(area.x, area.y, area.width, area.height);
      ctx.strokeStyle = isSelected ? '#F97316' : '#2563EB';
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.setLineDash([8, 4]);
      ctx.strokeRect(area.x, area.y, area.width, area.height);
      ctx.setLineDash([]);

      // Label
      ctx.fillStyle = isSelected ? '#F97316' : '#2563EB';
      ctx.font = 'bold 12px Arial';
      ctx.fillText(area.name || `Area ${index + 1}`, area.x + 5, area.y + 15);

      // Dimensions
      ctx.fillStyle = '#6B7280';
      ctx.font = '10px Arial';
      ctx.fillText(`${area.width}×${area.height}`, area.x + 5, area.y + area.height - 5);

      if (isSelected) {
        drawResizeHandles(ctx, area);
      }
    });

    // Draw temp area while drawing
    if (tempArea) {
      const color = toolMode === 'draw-restriction' ? '#EF4444' : '#22C55E';
      ctx.fillStyle = toolMode === 'draw-restriction' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)';
      ctx.fillRect(tempArea.x, tempArea.y, tempArea.width, tempArea.height);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(tempArea.x, tempArea.y, tempArea.width, tempArea.height);
      ctx.setLineDash([]);

      // Show dimensions while drawing
      ctx.fillStyle = color;
      ctx.font = '12px Arial';
      ctx.fillText(`${tempArea.width}×${tempArea.height}`, tempArea.x + 5, tempArea.y - 5);
    }
  }, [printAreas, restrictionAreas, selectedType, selectedIndex, tempArea, toolMode, hoveredHandle]);

  const drawResizeHandles = (ctx: CanvasRenderingContext2D, area: PrintArea) => {
    const handles = [
      { name: 'tl', x: area.x, y: area.y },
      { name: 'tr', x: area.x + area.width, y: area.y },
      { name: 'bl', x: area.x, y: area.y + area.height },
      { name: 'br', x: area.x + area.width, y: area.y + area.height },
      { name: 'top', x: area.x + area.width / 2, y: area.y },
      { name: 'right', x: area.x + area.width, y: area.y + area.height / 2 },
      { name: 'bottom', x: area.x + area.width / 2, y: area.y + area.height },
      { name: 'left', x: area.x, y: area.y + area.height / 2 },
    ];

    handles.forEach((handle) => {
      const isHovered = hoveredHandle === handle.name;
      ctx.fillStyle = isHovered ? '#F97316' : '#FFFFFF';
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 2;
      ctx.fillRect(
        handle.x - HANDLE_SIZE / 2,
        handle.y - HANDLE_SIZE / 2,
        HANDLE_SIZE,
        HANDLE_SIZE
      );
      ctx.strokeRect(
        handle.x - HANDLE_SIZE / 2,
        handle.y - HANDLE_SIZE / 2,
        HANDLE_SIZE,
        HANDLE_SIZE
      );
    });
  };

  const getCanvasCoordinates = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;

    return {
      x: Math.round((clientX - rect.left) * scaleX),
      y: Math.round((clientY - rect.top) * scaleY),
    };
  };

  const getResizeHandle = (x: number, y: number, area: PrintArea): ResizeHandle => {
    const handles = [
      { name: 'tl' as ResizeHandle, x: area.x, y: area.y },
      { name: 'tr' as ResizeHandle, x: area.x + area.width, y: area.y },
      { name: 'bl' as ResizeHandle, x: area.x, y: area.y + area.height },
      { name: 'br' as ResizeHandle, x: area.x + area.width, y: area.y + area.height },
      { name: 'top' as ResizeHandle, x: area.x + area.width / 2, y: area.y },
      { name: 'right' as ResizeHandle, x: area.x + area.width, y: area.y + area.height / 2 },
      { name: 'bottom' as ResizeHandle, x: area.x + area.width / 2, y: area.y + area.height },
      { name: 'left' as ResizeHandle, x: area.x, y: area.y + area.height / 2 },
    ];

    for (const handle of handles) {
      if (
        x >= handle.x - HANDLE_SIZE &&
        x <= handle.x + HANDLE_SIZE &&
        y >= handle.y - HANDLE_SIZE &&
        y <= handle.y + HANDLE_SIZE
      ) {
        return handle.name;
      }
    }
    return null;
  };

  const isInsideArea = (x: number, y: number, area: PrintArea) => {
    return x >= area.x && x <= area.x + area.width && y >= area.y && y <= area.y + area.height;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const coords = getCanvasCoordinates(e.clientX, e.clientY);

    if (toolMode === 'select') {
      // Check if clicking on selected area's resize handle
      if (selectedType && selectedIndex !== null) {
        const areas = selectedType === 'print' ? printAreas : restrictionAreas;
        const area = areas[selectedIndex];
        const handle = getResizeHandle(coords.x, coords.y, area);
        
        if (handle) {
          setInteractionMode('resizing');
          setResizeHandle(handle);
          setDragStart(coords);
          return;
        }
      }

      // Check if clicking on any area
      let found = false;
      
      // Check print areas first (they're on top)
      for (let i = printAreas.length - 1; i >= 0; i--) {
        if (isInsideArea(coords.x, coords.y, printAreas[i])) {
          setSelectedType('print');
          setSelectedIndex(i);
          setInteractionMode('moving');
          setDragStart({ x: coords.x - printAreas[i].x, y: coords.y - printAreas[i].y });
          found = true;
          break;
        }
      }

      if (!found) {
        // Check restriction areas
        for (let i = restrictionAreas.length - 1; i >= 0; i--) {
          if (isInsideArea(coords.x, coords.y, restrictionAreas[i])) {
            setSelectedType('restriction');
            setSelectedIndex(i);
            setInteractionMode('moving');
            setDragStart({ x: coords.x - restrictionAreas[i].x, y: coords.y - restrictionAreas[i].y });
            found = true;
            break;
          }
        }
      }

      if (!found) {
        setSelectedType(null);
        setSelectedIndex(null);
      }
    } else {
      // Drawing mode
      setInteractionMode('drawing');
      setDragStart(coords);
      setTempArea({
        id: '',
        name: '',
        x: coords.x,
        y: coords.y,
        width: 0,
        height: 0,
        isRestricted: toolMode === 'draw-restriction',
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const coords = getCanvasCoordinates(e.clientX, e.clientY);

    // Update hovered handle
    if (toolMode === 'select' && selectedType && selectedIndex !== null) {
      const areas = selectedType === 'print' ? printAreas : restrictionAreas;
      const area = areas[selectedIndex];
      setHoveredHandle(getResizeHandle(coords.x, coords.y, area));
    }

    if (!dragStart) return;

    if (interactionMode === 'drawing' && tempArea) {
      const width = coords.x - dragStart.x;
      const height = coords.y - dragStart.y;

      setTempArea({
        ...tempArea,
        x: width < 0 ? coords.x : dragStart.x,
        y: height < 0 ? coords.y : dragStart.y,
        width: Math.abs(width),
        height: Math.abs(height),
      });
    } else if (interactionMode === 'moving' && selectedType && selectedIndex !== null) {
      const newX = Math.max(0, Math.min(width - 20, coords.x - dragStart.x));
      const newY = Math.max(0, Math.min(height - 20, coords.y - dragStart.y));

      if (selectedType === 'print') {
        const area = printAreas[selectedIndex];
        onUpdatePrintArea(selectedIndex, { ...area, x: newX, y: newY });
      } else {
        const area = restrictionAreas[selectedIndex];
        onUpdateRestrictionArea(selectedIndex, { ...area, x: newX, y: newY });
      }
    } else if (interactionMode === 'resizing' && selectedType && selectedIndex !== null && resizeHandle) {
      const areas = selectedType === 'print' ? printAreas : restrictionAreas;
      const area = areas[selectedIndex];
      let newArea = { ...area };

      const dx = coords.x - (dragStart.x || 0);
      const dy = coords.y - (dragStart.y || 0);

      switch (resizeHandle) {
        case 'br':
          newArea.width = Math.max(20, area.width + dx);
          newArea.height = Math.max(20, area.height + dy);
          break;
        case 'bl':
          newArea.width = Math.max(20, area.width - dx);
          newArea.height = Math.max(20, area.height + dy);
          newArea.x = Math.min(area.x + dx, area.x + area.width - 20);
          break;
        case 'tr':
          newArea.width = Math.max(20, area.width + dx);
          newArea.height = Math.max(20, area.height - dy);
          newArea.y = Math.min(area.y + dy, area.y + area.height - 20);
          break;
        case 'tl':
          newArea.width = Math.max(20, area.width - dx);
          newArea.height = Math.max(20, area.height - dy);
          newArea.x = Math.min(area.x + dx, area.x + area.width - 20);
          newArea.y = Math.min(area.y + dy, area.y + area.height - 20);
          break;
        case 'top':
          newArea.height = Math.max(20, area.height - dy);
          newArea.y = Math.min(area.y + dy, area.y + area.height - 20);
          break;
        case 'bottom':
          newArea.height = Math.max(20, area.height + dy);
          break;
        case 'left':
          newArea.width = Math.max(20, area.width - dx);
          newArea.x = Math.min(area.x + dx, area.x + area.width - 20);
          break;
        case 'right':
          newArea.width = Math.max(20, area.width + dx);
          break;
      }

      // Bounds checking
      newArea.x = Math.max(0, Math.min(width - newArea.width, newArea.x));
      newArea.y = Math.max(0, Math.min(height - newArea.height, newArea.y));

      if (selectedType === 'print') {
        onUpdatePrintArea(selectedIndex, newArea);
      } else {
        onUpdateRestrictionArea(selectedIndex, newArea);
      }

      setDragStart(coords);
    }
  };

  const handleMouseUp = () => {
    if (interactionMode === 'drawing' && tempArea && tempArea.width >= 20 && tempArea.height >= 20) {
      if (toolMode === 'draw-print') {
        onAddPrintArea({
          ...tempArea,
          id: `area-${Date.now()}`,
          name: `Print Area ${printAreas.length + 1}`,
        });
        setSelectedType('print');
        setSelectedIndex(printAreas.length);
      } else if (toolMode === 'draw-restriction') {
        onAddRestrictionArea({
          ...tempArea,
          id: `restriction-${Date.now()}`,
          name: `Restriction ${restrictionAreas.length + 1}`,
          isRestricted: true,
        });
        setSelectedType('restriction');
        setSelectedIndex(restrictionAreas.length);
      }
      setToolMode('select');
    }

    setInteractionMode('none');
    setDragStart(null);
    setTempArea(null);
    setResizeHandle(null);
  };

  const handleDuplicate = () => {
    if (selectedType && selectedIndex !== null) {
      if (selectedType === 'print') {
        const area = printAreas[selectedIndex];
        onAddPrintArea({
          ...area,
          id: `area-${Date.now()}`,
          name: `${area.name} (Copy)`,
          x: area.x + 20,
          y: area.y + 20,
        });
      } else {
        const area = restrictionAreas[selectedIndex];
        onAddRestrictionArea({
          ...area,
          id: `restriction-${Date.now()}`,
          name: `${area.name} (Copy)`,
          x: area.x + 20,
          y: area.y + 20,
        });
      }
    }
  };

  const handleDelete = () => {
    if (selectedType && selectedIndex !== null) {
      if (selectedType === 'print') {
        onRemovePrintArea(selectedIndex);
      } else {
        onRemoveRestrictionArea(selectedIndex);
      }
      setSelectedType(null);
      setSelectedIndex(null);
    }
  };

  const selectedArea =
    selectedType && selectedIndex !== null
      ? selectedType === 'print'
        ? printAreas[selectedIndex]
        : restrictionAreas[selectedIndex]
      : null;

  const getCursorStyle = () => {
    if (toolMode !== 'select') return 'crosshair';
    if (hoveredHandle) {
      const cursors: Record<string, string> = {
        tl: 'nw-resize',
        tr: 'ne-resize',
        bl: 'sw-resize',
        br: 'se-resize',
        top: 'n-resize',
        right: 'e-resize',
        bottom: 's-resize',
        left: 'w-resize',
      };
      return cursors[hoveredHandle] || 'default';
    }
    return interactionMode === 'moving' ? 'move' : 'default';
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Drawing Tools</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={toolMode === 'select' ? 'default' : 'outline'}
              onClick={() => setToolMode('select')}
            >
              <MousePointer className="mr-2 h-4 w-4" />
              Select & Move
            </Button>
            <Button
              size="sm"
              variant={toolMode === 'draw-print' ? 'default' : 'outline'}
              onClick={() => setToolMode('draw-print')}
            >
              <Square className="mr-2 h-4 w-4" />
              Draw Print Area
            </Button>
            <Button
              size="sm"
              variant={toolMode === 'draw-restriction' ? 'destructive' : 'outline'}
              onClick={() => setToolMode('draw-restriction')}
            >
              <Square className="mr-2 h-4 w-4" />
              Draw Restriction
            </Button>
          </div>

          {selectedArea && (
            <div className="pt-3 border-t space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Selected: {selectedArea.name}</span>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={handleDuplicate}>
                    <Copy className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={handleDelete}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">X Position</Label>
                  <Input
                    type="number"
                    value={selectedArea.x}
                    onChange={(e) => {
                      const newX = parseInt(e.target.value) || 0;
                      if (selectedType === 'print') {
                        onUpdatePrintArea(selectedIndex!, { ...selectedArea, x: newX });
                      } else {
                        onUpdateRestrictionArea(selectedIndex!, { ...selectedArea, x: newX });
                      }
                    }}
                    className="h-8"
                  />
                </div>
                <div>
                  <Label className="text-xs">Y Position</Label>
                  <Input
                    type="number"
                    value={selectedArea.y}
                    onChange={(e) => {
                      const newY = parseInt(e.target.value) || 0;
                      if (selectedType === 'print') {
                        onUpdatePrintArea(selectedIndex!, { ...selectedArea, y: newY });
                      } else {
                        onUpdateRestrictionArea(selectedIndex!, { ...selectedArea, y: newY });
                      }
                    }}
                    className="h-8"
                  />
                </div>
                <div>
                  <Label className="text-xs">Width</Label>
                  <Input
                    type="number"
                    value={selectedArea.width}
                    onChange={(e) => {
                      const newWidth = Math.max(20, parseInt(e.target.value) || 20);
                      if (selectedType === 'print') {
                        onUpdatePrintArea(selectedIndex!, { ...selectedArea, width: newWidth });
                      } else {
                        onUpdateRestrictionArea(selectedIndex!, { ...selectedArea, width: newWidth });
                      }
                    }}
                    className="h-8"
                  />
                </div>
                <div>
                  <Label className="text-xs">Height</Label>
                  <Input
                    type="number"
                    value={selectedArea.height}
                    onChange={(e) => {
                      const newHeight = Math.max(20, parseInt(e.target.value) || 20);
                      if (selectedType === 'print') {
                        onUpdatePrintArea(selectedIndex!, { ...selectedArea, height: newHeight });
                      } else {
                        onUpdateRestrictionArea(selectedIndex!, { ...selectedArea, height: newHeight });
                      }
                    }}
                    className="h-8"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs">Name</Label>
                <Input
                  value={selectedArea.name}
                  onChange={(e) => {
                    if (selectedType === 'print') {
                      onUpdatePrintArea(selectedIndex!, { ...selectedArea, name: e.target.value });
                    } else {
                      onUpdateRestrictionArea(selectedIndex!, { ...selectedArea, name: e.target.value });
                    }
                  }}
                  className="h-8"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Canvas */}
      <div className="border rounded-lg overflow-hidden bg-gray-50">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="w-full"
          style={{ cursor: getCursorStyle() }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>

      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <Badge variant="outline" className="bg-blue-50 border-blue-500">Print</Badge>
          <span>{printAreas.length} areas</span>
        </div>
        <div className="flex items-center gap-1">
          <Badge variant="outline" className="bg-red-50 border-red-500">Restriction</Badge>
          <span>{restrictionAreas.length} zones</span>
        </div>
      </div>
    </div>
  );
};
