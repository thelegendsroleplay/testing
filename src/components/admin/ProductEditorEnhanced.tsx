import React, { useState, useRef, useEffect } from 'react';
import { Product, ProductSide, PrintArea, PrintType, WooCommerceCategory } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Separator } from '../ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Plus, Trash2, Save, X, Move, Square } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface ProductEditorEnhancedProps {
  product: Product;
  printTypes: PrintType[];
  categories: WooCommerceCategory[];
  onSave: (product: Product) => void;
  onCancel: () => void;
}

export const ProductEditorEnhanced: React.FC<ProductEditorEnhancedProps> = ({
  product: initialProduct,
  printTypes,
  categories,
  onSave,
  onCancel,
}) => {
  const [product, setProduct] = useState<Product>(initialProduct);
  const [selectedSideIndex, setSelectedSideIndex] = useState(0);
  const [selectedAreaIndex, setSelectedAreaIndex] = useState<number | null>(null);
  const [selectedRestrictionIndex, setSelectedRestrictionIndex] = useState<number | null>(null);
  const [drawMode, setDrawMode] = useState<'none' | 'print-area' | 'restriction'>('none');
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null);
  const [tempArea, setTempArea] = useState<PrintArea | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const CANVAS_WIDTH = 500;
  const CANVAS_HEIGHT = 500;

  const updateProduct = (updates: Partial<Product>) => {
    setProduct({ ...product, ...updates });
  };

  const updateSide = (index: number, updates: Partial<ProductSide>) => {
    const newSides = [...product.sides];
    newSides[index] = { ...newSides[index], ...updates };
    updateProduct({ sides: newSides });
  };

  const addSide = () => {
    const newSide: ProductSide = {
      id: `side-${Date.now()}`,
      name: 'New Side',
      printAreas: [],
      restrictionAreas: [],
    };
    updateProduct({ sides: [...product.sides, newSide] });
  };

  const removeSide = (index: number) => {
    const newSides = product.sides.filter((_, i) => i !== index);
    updateProduct({ sides: newSides });
    if (selectedSideIndex >= newSides.length) {
      setSelectedSideIndex(Math.max(0, newSides.length - 1));
    }
  };

  const updatePrintArea = (sideIndex: number, areaIndex: number, updates: Partial<PrintArea>) => {
    const side = product.sides[sideIndex];
    const newAreas = [...side.printAreas];
    newAreas[areaIndex] = { ...newAreas[areaIndex], ...updates };
    updateSide(sideIndex, { printAreas: newAreas });
  };

  const removePrintArea = (sideIndex: number, areaIndex: number) => {
    const side = product.sides[sideIndex];
    const newAreas = side.printAreas.filter((_, i) => i !== areaIndex);
    updateSide(sideIndex, { printAreas: newAreas });
    if (selectedAreaIndex === areaIndex) setSelectedAreaIndex(null);
  };

  const addRestrictionArea = (area: PrintArea) => {
    const side = product.sides[selectedSideIndex];
    updateSide(selectedSideIndex, {
      restrictionAreas: [...(side.restrictionAreas || []), area],
    });
  };

  const updateRestrictionArea = (sideIndex: number, areaIndex: number, updates: Partial<PrintArea>) => {
    const side = product.sides[sideIndex];
    const newAreas = [...(side.restrictionAreas || [])];
    newAreas[areaIndex] = { ...newAreas[areaIndex], ...updates };
    updateSide(sideIndex, { restrictionAreas: newAreas });
  };

  const removeRestrictionArea = (sideIndex: number, areaIndex: number) => {
    const side = product.sides[sideIndex];
    const newAreas = (side.restrictionAreas || []).filter((_, i) => i !== areaIndex);
    updateSide(sideIndex, { restrictionAreas: newAreas });
    if (selectedRestrictionIndex === areaIndex) setSelectedRestrictionIndex(null);
  };

  const togglePrintType = (printTypeId: string) => {
    const newPrintTypes = product.availablePrintTypes.includes(printTypeId)
      ? product.availablePrintTypes.filter((id) => id !== printTypeId)
      : [...product.availablePrintTypes, printTypeId];
    updateProduct({ availablePrintTypes: newPrintTypes });
  };

  // Canvas drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const currentSide = product.sides[selectedSideIndex];
    if (!currentSide) return;

    // Draw restriction areas first
    (currentSide.restrictionAreas || []).forEach((area, index) => {
      ctx.fillStyle = selectedRestrictionIndex === index ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.1)';
      ctx.fillRect(area.x, area.y, area.width, area.height);
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = selectedRestrictionIndex === index ? 2 : 1;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(area.x, area.y, area.width, area.height);
      ctx.setLineDash([]);

      ctx.fillStyle = '#EF4444';
      ctx.font = '12px Arial';
      ctx.fillText(area.name || 'Restriction', area.x + 5, area.y + 15);
    });

    // Draw print areas
    currentSide.printAreas.forEach((area, index) => {
      ctx.strokeStyle = selectedAreaIndex === index ? '#F97316' : '#2563EB';
      ctx.lineWidth = selectedAreaIndex === index ? 3 : 2;
      ctx.setLineDash([8, 4]);
      ctx.strokeRect(area.x, area.y, area.width, area.height);
      ctx.setLineDash([]);

      ctx.fillStyle = selectedAreaIndex === index ? '#F97316' : '#2563EB';
      ctx.font = '12px Arial';
      ctx.fillText(area.name, area.x + 5, area.y - 5);
    });

    // Draw temp area while drawing
    if (tempArea) {
      ctx.strokeStyle = drawMode === 'restriction' ? '#EF4444' : '#22C55E';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(tempArea.x, tempArea.y, tempArea.width, tempArea.height);
      ctx.fillStyle = drawMode === 'restriction' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)';
      ctx.fillRect(tempArea.x, tempArea.y, tempArea.width, tempArea.height);
      ctx.setLineDash([]);
    }
  }, [product.sides, selectedSideIndex, selectedAreaIndex, selectedRestrictionIndex, tempArea, drawMode]);

  const getCanvasCoordinates = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;

    return {
      x: Math.round((clientX - rect.left) * scaleX),
      y: Math.round((clientY - rect.top) * scaleY),
    };
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (drawMode === 'none') return;

    const coords = getCanvasCoordinates(e.clientX, e.clientY);
    setIsDrawing(true);
    setDrawStart(coords);
    setTempArea({
      id: '',
      name: '',
      x: coords.x,
      y: coords.y,
      width: 0,
      height: 0,
      isRestricted: drawMode === 'restriction',
    });
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing || !drawStart) return;

    const coords = getCanvasCoordinates(e.clientX, e.clientY);
    const width = coords.x - drawStart.x;
    const height = coords.y - drawStart.y;

    setTempArea({
      id: '',
      name: '',
      x: width < 0 ? coords.x : drawStart.x,
      y: height < 0 ? coords.y : drawStart.y,
      width: Math.abs(width),
      height: Math.abs(height),
      isRestricted: drawMode === 'restriction',
    });
  };

  const handleCanvasMouseUp = () => {
    if (!isDrawing || !tempArea || tempArea.width < 20 || tempArea.height < 20) {
      setIsDrawing(false);
      setDrawStart(null);
      setTempArea(null);
      return;
    }

    if (drawMode === 'print-area') {
      const newArea: PrintArea = {
        ...tempArea,
        id: `area-${Date.now()}`,
        name: `Print Area ${product.sides[selectedSideIndex].printAreas.length + 1}`,
      };
      const side = product.sides[selectedSideIndex];
      updateSide(selectedSideIndex, {
        printAreas: [...side.printAreas, newArea],
      });
      toast.success('Print area added');
    } else if (drawMode === 'restriction') {
      const newArea: PrintArea = {
        ...tempArea,
        id: `restriction-${Date.now()}`,
        name: `Restriction ${(product.sides[selectedSideIndex].restrictionAreas || []).length + 1}`,
        isRestricted: true,
      };
      addRestrictionArea(newArea);
      toast.success('Restriction area added');
    }

    setIsDrawing(false);
    setDrawStart(null);
    setTempArea(null);
    setDrawMode('none');
  };

  const handleSave = () => {
    if (!product.name || !product.category || product.sides.length === 0) {
      toast.error('Please fill in required fields and add at least one product side');
      return;
    }

    onSave(product);
    toast.success('Product saved successfully');
  };

  const currentSide = product.sides[selectedSideIndex];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2>Edit Product</h2>
          <p className="text-muted-foreground mt-1">Configure product settings and customization options</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel}>
            <X className="mr-2 h-4 w-4" />
            Cancel
          </Button>
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </div>

      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="sides">Sides & Print Areas</TabsTrigger>
          <TabsTrigger value="prints">Print Types</TabsTrigger>
        </TabsList>

        {/* Basic Information Tab */}
        <TabsContent value="basic" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Product Information</CardTitle>
              <CardDescription>Basic details about the product</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={product.name}
                  onChange={(e) => updateProduct({ name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={product.description}
                  onChange={(e) => updateProduct({ description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="basePrice">Base Price ($) *</Label>
                  <Input
                    id="basePrice"
                    type="number"
                    step="0.01"
                    value={product.basePrice}
                    onChange={(e) => updateProduct({ basePrice: parseFloat(e.target.value) || 0 })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="salePrice">Sale Price ($)</Label>
                  <Input
                    id="salePrice"
                    type="number"
                    step="0.01"
                    value={product.salePrice || ''}
                    onChange={(e) => updateProduct({ salePrice: parseFloat(e.target.value) || undefined })}
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category (WooCommerce) *</Label>
                <Select value={product.category} onValueChange={(value) => updateProduct({ category: value })}>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.name}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="wooId">WooCommerce Product ID</Label>
                <Input
                  id="wooId"
                  value={product.woocommerceId || ''}
                  onChange={(e) => updateProduct({ woocommerceId: e.target.value })}
                  placeholder="e.g., wc-101"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sides & Print Areas Tab */}
        <TabsContent value="sides" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Product Sides & Print Areas</CardTitle>
                  <CardDescription>Draw print areas and restriction zones</CardDescription>
                </div>
                <Button onClick={addSide} size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Side
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {product.sides.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No sides configured. Add a side to get started.
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Side Selector */}
                  <div className="flex flex-wrap gap-2">
                    {product.sides.map((side, index) => (
                      <Button
                        key={side.id}
                        variant={selectedSideIndex === index ? 'default' : 'outline'}
                        onClick={() => {
                          setSelectedSideIndex(index);
                          setSelectedAreaIndex(null);
                          setDrawMode('none');
                        }}
                        size="sm"
                      >
                        {side.name}
                      </Button>
                    ))}
                  </div>

                  {currentSide && (
                    <div className="space-y-4">
                      <Separator />

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Canvas Editor */}
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <Label>Visual Editor</Label>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant={drawMode === 'print-area' ? 'default' : 'outline'}
                                onClick={() => setDrawMode(drawMode === 'print-area' ? 'none' : 'print-area')}
                              >
                                <Square className="mr-2 h-4 w-4" />
                                Draw Print Area
                              </Button>
                              <Button
                                size="sm"
                                variant={drawMode === 'restriction' ? 'destructive' : 'outline'}
                                onClick={() => setDrawMode(drawMode === 'restriction' ? 'none' : 'restriction')}
                              >
                                <Square className="mr-2 h-4 w-4" />
                                Draw Restriction
                              </Button>
                            </div>
                          </div>

                          <div className="border rounded-lg overflow-hidden">
                            <canvas
                              ref={canvasRef}
                              width={CANVAS_WIDTH}
                              height={CANVAS_HEIGHT}
                              className={`w-full ${drawMode !== 'none' ? 'cursor-crosshair' : 'cursor-default'}`}
                              onMouseDown={handleCanvasMouseDown}
                              onMouseMove={handleCanvasMouseMove}
                              onMouseUp={handleCanvasMouseUp}
                              onMouseLeave={handleCanvasMouseUp}
                            />
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {drawMode === 'none'
                              ? 'Select a tool above to draw print areas or restrictions'
                              : `Click and drag to draw a ${drawMode === 'print-area' ? 'print area' : 'restriction zone'}`}
                          </p>
                        </div>

                        {/* Side Configuration */}
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <h3>Side Configuration</h3>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => removeSide(selectedSideIndex)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Remove Side
                            </Button>
                          </div>

                          <div className="space-y-2">
                            <Label>Side Name</Label>
                            <Input
                              value={currentSide.name}
                              onChange={(e) =>
                                updateSide(selectedSideIndex, { name: e.target.value })
                              }
                            />
                          </div>

                          <Separator />

                          {/* Print Areas List */}
                          <div className="space-y-2">
                            <Label>Print Areas ({currentSide.printAreas.length})</Label>
                            {currentSide.printAreas.length > 0 ? (
                              <div className="space-y-2 max-h-40 overflow-y-auto">
                                {currentSide.printAreas.map((area, index) => (
                                  <div
                                    key={area.id}
                                    className={`p-2 border rounded-lg cursor-pointer transition-colors ${
                                      selectedAreaIndex === index ? 'border-accent bg-accent/10' : 'hover:bg-accent/5'
                                    }`}
                                    onClick={() => setSelectedAreaIndex(index)}
                                  >
                                    <div className="flex justify-between items-center">
                                      <span className="text-sm">{area.name}</span>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          removePrintArea(selectedSideIndex, index);
                                        }}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                    <div className="text-xs text-muted-foreground mt-1">
                                      {area.width} × {area.height} px at ({area.x}, {area.y})
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-muted-foreground">No print areas defined</p>
                            )}
                          </div>

                          <Separator />

                          {/* Restriction Areas List */}
                          <div className="space-y-2">
                            <Label>Restriction Areas ({(currentSide.restrictionAreas || []).length})</Label>
                            {(currentSide.restrictionAreas || []).length > 0 ? (
                              <div className="space-y-2 max-h-40 overflow-y-auto">
                                {(currentSide.restrictionAreas || []).map((area, index) => (
                                  <div
                                    key={area.id}
                                    className={`p-2 border border-destructive/50 rounded-lg cursor-pointer transition-colors ${
                                      selectedRestrictionIndex === index ? 'bg-destructive/10' : 'hover:bg-destructive/5'
                                    }`}
                                    onClick={() => setSelectedRestrictionIndex(index)}
                                  >
                                    <div className="flex justify-between items-center">
                                      <span className="text-sm">{area.name}</span>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          removeRestrictionArea(selectedSideIndex, index);
                                        }}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                    <div className="text-xs text-muted-foreground mt-1">
                                      {area.width} × {area.height} px at ({area.x}, {area.y})
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-muted-foreground">No restriction areas defined</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Print Types Tab */}
        <TabsContent value="prints" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Available Print Types</CardTitle>
              <CardDescription>Select which print methods are available for this product</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {printTypes.map((printType) => (
                  <div
                    key={printType.id}
                    className="flex items-start space-x-3 p-4 border rounded-lg"
                  >
                    <Checkbox
                      id={`print-${printType.id}`}
                      checked={product.availablePrintTypes.includes(printType.id)}
                      onCheckedChange={() => togglePrintType(printType.id)}
                    />
                    <div className="flex-1">
                      <Label htmlFor={`print-${printType.id}`} className="cursor-pointer">
                        <div className="flex items-center justify-between mb-1">
                          <span>{printType.name}</span>
                          <div className="flex gap-2">
                            <Badge variant="secondary">
                              {printType.pricingModel === 'fixed'
                                ? `$${printType.price.toFixed(2)}`
                                : printType.pricingModel === 'per-inch'
                                ? `$${printType.price.toFixed(2)}/sq in`
                                : `$${printType.price.toFixed(4)}/px²`}
                            </Badge>
                            <Badge variant="outline">
                              {printType.pricingModel === 'fixed' ? 'Fixed' : printType.pricingModel === 'per-inch' ? 'Per Inch' : 'Per Pixel'}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">{printType.description}</p>
                      </Label>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
