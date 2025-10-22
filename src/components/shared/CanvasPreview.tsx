import React, { useRef, useEffect } from 'react';
import { DesignElement } from '../../types';

interface CanvasPreviewProps {
  width: number;
  height: number;
  backgroundColor: string;
  designs: DesignElement[];
  printAreaX?: number;
  printAreaY?: number;
  printAreaWidth?: number;
  printAreaHeight?: number;
  showPrintArea?: boolean;
}

export const CanvasPreview: React.FC<CanvasPreviewProps> = ({
  width,
  height,
  backgroundColor,
  designs,
  printAreaX = 0,
  printAreaY = 0,
  printAreaWidth = 0,
  printAreaHeight = 0,
  showPrintArea = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);

    // Draw print area boundary
    if (showPrintArea && printAreaWidth > 0 && printAreaHeight > 0) {
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(printAreaX, printAreaY, printAreaWidth, printAreaHeight);
      ctx.setLineDash([]);
    }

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
        // Draw placeholder for uploaded image
        ctx.fillStyle = '#E5E7EB';
        ctx.fillRect(design.x, design.y, design.width, design.height);
        ctx.strokeStyle = '#9CA3AF';
        ctx.lineWidth = 1;
        ctx.strokeRect(design.x, design.y, design.width, design.height);
        
        // Draw "Image" text
        ctx.fillStyle = '#6B7280';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Image', design.x + design.width / 2, design.y + design.height / 2);
        ctx.textAlign = 'left';
      }

      ctx.restore();
    });
  }, [width, height, backgroundColor, designs, printAreaX, printAreaY, printAreaWidth, printAreaHeight, showPrintArea]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="border border-gray-200 rounded-lg shadow-sm"
    />
  );
};
