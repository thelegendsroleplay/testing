import React, { useState } from 'react';
import { Product, PrintType, DesignElement } from '../../types';
import { InteractiveCanvas } from '../shared/InteractiveCanvas';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Slider } from '../ui/slider';
import { Upload, Type, Trash2, ShoppingCart, Layers, Info } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';

interface ProductCustomizerProps {
  product: Product;
  printTypes: PrintType[];
  onBackToShop: () => void;
}

export const ProductCustomizer: React.FC<ProductCustomizerProps> = ({
  product,
  printTypes,
  onBackToShop,
}) => {
  const [selectedSide, setSelectedSide] = useState(product.sides[0]?.id || '');
  const [selectedPrintType, setSelectedPrintType] = useState(product.availablePrintTypes[0] || '');
  const [designs, setDesigns] = useState<{ [sideId: string]: DesignElement[] }>({});
  const [selectedDesignId, setSelectedDesignId] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');

  const currentSide = product.sides.find((s) => s.id === selectedSide);
  const currentPrintArea = currentSide?.printAreas[0];
  const currentPrintType = printTypes.find((p) => p.id === selectedPrintType);

  const availablePrintTypes = printTypes.filter((p) => product.availablePrintTypes.includes(p.id));

  const currentDesigns = designs[selectedSide] || [];

  const addTextDesign = () => {
    if (!textInput.trim() || !currentPrintArea) return;

    const newDesign: DesignElement = {
      id: `text-${Date.now()}`,
      type: 'text',
      content: textInput,
      x: currentPrintArea.x + 20,
      y: currentPrintArea.y + 40,
      width: 150,
      height: 30,
    };

    setDesigns({
      ...designs,
      [selectedSide]: [...currentDesigns, newDesign],
    });
    setTextInput('');
    setSelectedDesignId(newDesign.id);
  };

  const addImageDesign = () => {
    if (!currentPrintArea) return;

    const newDesign: DesignElement = {
      id: `image-${Date.now()}`,
      type: 'image',
      content: 'uploaded-image.png',
      x: currentPrintArea.x + 30,
      y: currentPrintArea.y + 30,
      width: 100,
      height: 100,
    };

    setDesigns({
      ...designs,
      [selectedSide]: [...currentDesigns, newDesign],
    });
    setSelectedDesignId(newDesign.id);
  };

  const removeDesign = (designId: string) => {
    setDesigns({
      ...designs,
      [selectedSide]: currentDesigns.filter((d) => d.id !== designId),
    });
    if (selectedDesignId === designId) {
      setSelectedDesignId(null);
    }
  };

  const updateDesigns = (updatedDesigns: DesignElement[]) => {
    setDesigns({
      ...designs,
      [selectedSide]: updatedDesigns,
    });
  };

  const calculatePrintCost = (design: DesignElement): number => {
    if (!currentPrintType) return 0;

    switch (currentPrintType.pricingModel) {
      case 'fixed':
        return currentPrintType.price;
      case 'per-inch':
        const sqInches = (design.width * design.height) / 144; // assuming 1 canvas unit = 1 px, 12px = 1 inch
        return sqInches * currentPrintType.price;
      case 'per-px':
        const pixels = design.width * design.height;
        return pixels * currentPrintType.price;
      default:
        return 0;
    }
  };

  const calculateTotalPrice = () => {
    const basePrice = product.salePrice || product.basePrice;
    
    let printCost = 0;
    Object.values(designs).forEach((sideDesigns) => {
      sideDesigns.forEach((design) => {
        printCost += calculatePrintCost(design);
      });
    });

    return basePrice + printCost;
  };

  const getTotalDesignCount = () => {
    return Object.values(designs).reduce((sum, sideDesigns) => sum + sideDesigns.length, 0);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-foreground">{product.name}</h1>
              <p className="text-muted-foreground mt-1">{product.description}</p>
            </div>
            <Button variant="outline" onClick={onBackToShop}>
              Back to Shop
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Product Preview */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Product Preview</CardTitle>
                    <CardDescription>
                      {currentSide?.name} • {currentDesigns.length} design(s)
                    </CardDescription>
                  </div>
                  <Badge variant="secondary">
                    <Layers className="mr-1 h-3 w-3" />
                    {getTotalDesignCount()} total
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {currentPrintArea ? (
                  <InteractiveCanvas
                    width={500}
                    height={500}
                    backgroundColor="#FFFFFF"
                    designs={currentDesigns}
                    printArea={currentPrintArea}
                    restrictionAreas={currentSide?.restrictionAreas}
                    selectedDesignId={selectedDesignId}
                    onDesignUpdate={updateDesigns}
                    onDesignSelect={setSelectedDesignId}
                  />
                ) : (
                  <div className="h-[500px] flex items-center justify-center bg-muted rounded-lg">
                    <p className="text-muted-foreground">No print area configured</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Side Selector */}
            <Card>
              <CardHeader>
                <CardTitle>Select Side to Customize</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {product.sides.map((side) => (
                    <Button
                      key={side.id}
                      variant={selectedSide === side.id ? 'default' : 'outline'}
                      onClick={() => {
                        setSelectedSide(side.id);
                        setSelectedDesignId(null);
                      }}
                      className="w-full"
                    >
                      {side.name}
                      {designs[side.id]?.length > 0 && (
                        <Badge variant="secondary" className="ml-2">
                          {designs[side.id].length}
                        </Badge>
                      )}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Customization Options */}
          <div className="space-y-4">
            <Tabs defaultValue="design" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="design">Design</TabsTrigger>
                <TabsTrigger value="print">Print Type</TabsTrigger>
              </TabsList>

              {/* Design Tab */}
              <TabsContent value="design" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Add Your Design</CardTitle>
                    <CardDescription>
                      Upload images or add text to customize your product
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <Label>Upload Image</Label>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={addImageDesign}
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Design
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        Supports PNG, JPG, SVG • Max 10MB
                      </p>
                    </div>

                    <div className="space-y-3">
                      <Label>Add Text</Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter your text"
                          value={textInput}
                          onChange={(e) => setTextInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && addTextDesign()}
                        />
                        <Button onClick={addTextDesign} disabled={!textInput.trim()}>
                          <Type className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Design List */}
                    {currentDesigns.length > 0 && (
                      <div className="space-y-2">
                        <Label>Current Designs on {currentSide?.name}</Label>
                        <div className="space-y-2">
                          {currentDesigns.map((design) => (
                            <div
                              key={design.id}
                              className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                                selectedDesignId === design.id
                                  ? 'border-primary bg-primary/5'
                                  : 'border-border bg-card hover:bg-accent'
                              }`}
                              onClick={() => setSelectedDesignId(design.id)}
                            >
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm">
                                    {design.type === 'text' ? design.content : 'Uploaded Image'}
                                  </span>
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  Size: {Math.round(design.width)} × {Math.round(design.height)} px
                                  {currentPrintType && (
                                    <> • Cost: ${calculatePrintCost(design).toFixed(2)}</>
                                  )}
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeDesign(design.id);
                                }}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {currentDesigns.length === 0 && (
                      <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                          Add images or text to start customizing. Drag and resize designs within the print area.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Print Type Tab */}
              <TabsContent value="print" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Select Print Method</CardTitle>
                    <CardDescription>
                      Choose how your design will be printed
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup value={selectedPrintType} onValueChange={setSelectedPrintType}>
                      <div className="space-y-3">
                        {availablePrintTypes.map((printType) => (
                          <div
                            key={printType.id}
                            className="flex items-start space-x-3 p-4 border rounded-lg hover:border-primary transition-colors"
                          >
                            <RadioGroupItem value={printType.id} id={printType.id} />
                            <div className="flex-1">
                              <Label htmlFor={printType.id} className="cursor-pointer">
                                <div className="flex items-center justify-between mb-1">
                                  <span>{printType.name}</span>
                                  <Badge variant="secondary">
                                    {printType.pricingModel === 'fixed'
                                      ? `$${printType.price.toFixed(2)}`
                                      : printType.pricingModel === 'per-inch'
                                      ? `$${printType.price.toFixed(2)}/sq in`
                                      : `$${printType.price.toFixed(4)}/px²`}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">{printType.description}</p>
                              </Label>
                            </div>
                          </div>
                        ))}
                      </div>
                    </RadioGroup>
                  </CardContent>
                </Card>

                {currentPrintType && getTotalDesignCount() > 0 && (
                  <Card className="border-primary/50">
                    <CardHeader>
                      <CardTitle className="text-sm">Pricing Calculation</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      {Object.entries(designs).map(([sideId, sideDesigns]) => {
                        if (sideDesigns.length === 0) return null;
                        const side = product.sides.find((s) => s.id === sideId);
                        const sideCost = sideDesigns.reduce((sum, d) => sum + calculatePrintCost(d), 0);
                        
                        return (
                          <div key={sideId} className="flex justify-between">
                            <span className="text-muted-foreground">
                              {side?.name} ({sideDesigns.length} design{sideDesigns.length > 1 ? 's' : ''}):
                            </span>
                            <span>${sideCost.toFixed(2)}</span>
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>

            {/* Price Summary & Add to Cart */}
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Product Base Price:</span>
                    <div className="flex items-center gap-2">
                      {product.salePrice && (
                        <span className="line-through text-muted-foreground text-sm">
                          ${product.basePrice.toFixed(2)}
                        </span>
                      )}
                      <span>${(product.salePrice || product.basePrice).toFixed(2)}</span>
                    </div>
                  </div>
                  {getTotalDesignCount() > 0 && currentPrintType && (
                    <>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">
                          {currentPrintType.name} ({getTotalDesignCount()} design{getTotalDesignCount() > 1 ? 's' : ''}):
                        </span>
                        <span>
                          +$
                          {Object.values(designs)
                            .flat()
                            .reduce((sum, d) => sum + calculatePrintCost(d), 0)
                            .toFixed(2)}
                        </span>
                      </div>
                    </>
                  )}
                  <div className="border-t border-primary/20 pt-3 flex justify-between items-center">
                    <span className="text-lg">Total Price:</span>
                    <span className="text-lg text-primary">${calculateTotalPrice().toFixed(2)}</span>
                  </div>
                  <Button className="w-full" size="lg" disabled={getTotalDesignCount() === 0}>
                    <ShoppingCart className="mr-2 h-5 w-5" />
                    Add to Cart
                  </Button>
                  {getTotalDesignCount() === 0 && (
                    <p className="text-xs text-center text-muted-foreground">
                      Add at least one design to continue
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
