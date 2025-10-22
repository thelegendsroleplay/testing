import React, { useState } from 'react';
import { Product, ProductSide, PrintArea, Fabric, PrintType } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Separator } from '../ui/separator';
import { Plus, Trash2, Save, X } from 'lucide-react';
import { CanvasPreview } from '../shared/CanvasPreview';

interface ProductEditorProps {
  product: Product;
  fabrics: Fabric[];
  printTypes: PrintType[];
  onSave: (product: Product) => void;
  onCancel: () => void;
}

export const ProductEditor: React.FC<ProductEditorProps> = ({
  product: initialProduct,
  fabrics,
  printTypes,
  onSave,
  onCancel,
}) => {
  const [product, setProduct] = useState<Product>(initialProduct);
  const [selectedSideIndex, setSelectedSideIndex] = useState(0);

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

  const addPrintArea = (sideIndex: number) => {
    const newPrintArea: PrintArea = {
      id: `area-${Date.now()}`,
      name: 'New Print Area',
      x: 150,
      y: 150,
      width: 200,
      height: 200,
    };
    const side = product.sides[sideIndex];
    updateSide(sideIndex, {
      printAreas: [...side.printAreas, newPrintArea],
    });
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
  };

  const toggleFabric = (fabricId: string) => {
    const newFabrics = product.availableFabrics.includes(fabricId)
      ? product.availableFabrics.filter((id) => id !== fabricId)
      : [...product.availableFabrics, fabricId];
    updateProduct({ availableFabrics: newFabrics });
  };

  const togglePrintType = (printTypeId: string) => {
    const newPrintTypes = product.availablePrintTypes.includes(printTypeId)
      ? product.availablePrintTypes.filter((id) => id !== printTypeId)
      : [...product.availablePrintTypes, printTypeId];
    updateProduct({ availablePrintTypes: newPrintTypes });
  };

  const currentSide = product.sides[selectedSideIndex];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-gray-900">Edit Product</h2>
          <p className="text-gray-600 mt-1">Configure product settings and customization options</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel}>
            <X className="mr-2 h-4 w-4" />
            Cancel
          </Button>
          <Button onClick={() => onSave(product)}>
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </div>

      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="sides">Sides & Print Areas</TabsTrigger>
          <TabsTrigger value="fabrics">Fabrics</TabsTrigger>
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
                <Label htmlFor="name">Product Name</Label>
                <Input
                  id="name"
                  value={product.name}
                  onChange={(e) => updateProduct({ name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={product.description}
                  onChange={(e) => updateProduct({ description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="basePrice">Base Price ($)</Label>
                  <Input
                    id="basePrice"
                    type="number"
                    step="0.01"
                    value={product.basePrice}
                    onChange={(e) => updateProduct({ basePrice: parseFloat(e.target.value) })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    value={product.category}
                    onChange={(e) => updateProduct({ category: e.target.value })}
                  />
                </div>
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
                  <CardTitle>Product Sides</CardTitle>
                  <CardDescription>Configure available sides and print areas</CardDescription>
                </div>
                <Button onClick={addSide} size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Side
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {product.sides.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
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
                        onClick={() => setSelectedSideIndex(index)}
                        size="sm"
                      >
                        {side.name}
                      </Button>
                    ))}
                  </div>

                  {currentSide && (
                    <div className="space-y-4">
                      <Separator />

                      {/* Side Details */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <h3 className="text-gray-900">Side Configuration</h3>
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

                          {/* Print Areas */}
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <Label>Print Areas</Label>
                              <Button
                                onClick={() => addPrintArea(selectedSideIndex)}
                                size="sm"
                                variant="outline"
                              >
                                <Plus className="mr-2 h-3 w-3" />
                                Add Area
                              </Button>
                            </div>

                            {currentSide.printAreas.map((area, areaIndex) => (
                              <Card key={area.id} className="p-3">
                                <div className="space-y-3">
                                  <div className="flex justify-between items-center">
                                    <Input
                                      value={area.name}
                                      onChange={(e) =>
                                        updatePrintArea(selectedSideIndex, areaIndex, {
                                          name: e.target.value,
                                        })
                                      }
                                      className="flex-1 mr-2"
                                    />
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => removePrintArea(selectedSideIndex, areaIndex)}
                                    >
                                      <Trash2 className="h-4 w-4 text-red-600" />
                                    </Button>
                                  </div>

                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <Label className="text-xs">X Position</Label>
                                      <Input
                                        type="number"
                                        value={area.x}
                                        onChange={(e) =>
                                          updatePrintArea(selectedSideIndex, areaIndex, {
                                            x: parseInt(e.target.value),
                                          })
                                        }
                                        className="h-8"
                                      />
                                    </div>
                                    <div>
                                      <Label className="text-xs">Y Position</Label>
                                      <Input
                                        type="number"
                                        value={area.y}
                                        onChange={(e) =>
                                          updatePrintArea(selectedSideIndex, areaIndex, {
                                            y: parseInt(e.target.value),
                                          })
                                        }
                                        className="h-8"
                                      />
                                    </div>
                                    <div>
                                      <Label className="text-xs">Width</Label>
                                      <Input
                                        type="number"
                                        value={area.width}
                                        onChange={(e) =>
                                          updatePrintArea(selectedSideIndex, areaIndex, {
                                            width: parseInt(e.target.value),
                                          })
                                        }
                                        className="h-8"
                                      />
                                    </div>
                                    <div>
                                      <Label className="text-xs">Height</Label>
                                      <Input
                                        type="number"
                                        value={area.height}
                                        onChange={(e) =>
                                          updatePrintArea(selectedSideIndex, areaIndex, {
                                            height: parseInt(e.target.value),
                                          })
                                        }
                                        className="h-8"
                                      />
                                    </div>
                                  </div>
                                </div>
                              </Card>
                            ))}
                          </div>
                        </div>

                        {/* Preview */}
                        <div className="space-y-2">
                          <Label>Preview</Label>
                          <div className="border rounded-lg p-4 bg-gray-50">
                            <CanvasPreview
                              width={400}
                              height={400}
                              backgroundColor="#FFFFFF"
                              designs={[]}
                              printAreaX={currentSide.printAreas[0]?.x}
                              printAreaY={currentSide.printAreas[0]?.y}
                              printAreaWidth={currentSide.printAreas[0]?.width}
                              printAreaHeight={currentSide.printAreas[0]?.height}
                              showPrintArea={true}
                            />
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

        {/* Fabrics Tab */}
        <TabsContent value="fabrics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Available Fabrics</CardTitle>
              <CardDescription>Select which fabrics are available for this product</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {fabrics.map((fabric) => (
                  <div
                    key={fabric.id}
                    className="flex items-start space-x-3 p-4 border rounded-lg"
                  >
                    <Checkbox
                      id={`fabric-${fabric.id}`}
                      checked={product.availableFabrics.includes(fabric.id)}
                      onCheckedChange={() => toggleFabric(fabric.id)}
                    />
                    <div className="flex-1">
                      <Label htmlFor={`fabric-${fabric.id}`} className="cursor-pointer">
                        <div className="flex items-center justify-between mb-1">
                          <span>{fabric.name}</span>
                          <Badge variant="secondary">+${fabric.price.toFixed(2)}</Badge>
                        </div>
                        <p className="text-sm text-gray-600">{fabric.description}</p>
                        <div className="flex gap-2 mt-2">
                          {fabric.colors.map((color) => (
                            <div
                              key={color}
                              className="w-6 h-6 rounded border border-gray-300"
                              style={{ backgroundColor: color }}
                              title={color}
                            />
                          ))}
                        </div>
                      </Label>
                    </div>
                  </div>
                ))}
              </div>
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
                          <Badge variant="secondary">+${printType.price.toFixed(2)}</Badge>
                        </div>
                        <p className="text-sm text-gray-600">{printType.description}</p>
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
