import React, { useState } from 'react';
import { Product, ProductSide, PrintArea, PrintType, WooCommerceCategory, WooCommerceColor } from '../../types';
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
import { Plus, Trash2, Save, X, Palette } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { EnhancedPrintAreaEditor } from './EnhancedPrintAreaEditor';

interface ProductEditorWithColorsProps {
  product: Product;
  printTypes: PrintType[];
  categories: WooCommerceCategory[];
  wooCommerceColors: WooCommerceColor[];
  onSave: (product: Product) => void;
  onCancel: () => void;
}

export const ProductEditorWithColors: React.FC<ProductEditorWithColorsProps> = ({
  product: initialProduct,
  printTypes,
  categories,
  wooCommerceColors,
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

  const togglePrintType = (printTypeId: string) => {
    const newPrintTypes = product.availablePrintTypes.includes(printTypeId)
      ? product.availablePrintTypes.filter((id) => id !== printTypeId)
      : [...product.availablePrintTypes, printTypeId];
    updateProduct({ availablePrintTypes: newPrintTypes });
  };

  const toggleColor = (colorHex: string) => {
    const newColors = product.colors.includes(colorHex)
      ? product.colors.filter((c) => c !== colorHex)
      : [...product.colors, colorHex];
    updateProduct({ colors: newColors });
  };

  const handleSave = () => {
    if (!product.name || !product.category || product.sides.length === 0 || product.colors.length === 0) {
      toast.error('Please fill in required fields, add at least one product side, and select at least one color');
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
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="colors">Colors</TabsTrigger>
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

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isActive"
                  checked={product.isActive}
                  onCheckedChange={(checked) => updateProduct({ isActive: checked as boolean })}
                />
                <Label htmlFor="isActive" className="cursor-pointer">
                  Active (visible in shop)
                </Label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Colors Tab */}
        <TabsContent value="colors" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Available Colors</CardTitle>
                  <CardDescription>Select colors available for this product from WooCommerce</CardDescription>
                </div>
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Palette className="h-3 w-3" />
                  {product.colors.length} selected
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {product.colors.length === 0 && (
                <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
                  Please select at least one color for this product
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {wooCommerceColors.map((color) => (
                  <div
                    key={color.hex}
                    className={`p-3 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md ${
                      product.colors.includes(color.hex)
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => toggleColor(color.hex)}
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={product.colors.includes(color.hex)}
                        onCheckedChange={() => toggleColor(color.hex)}
                      />
                      <div
                        className="w-10 h-10 rounded border-2 border-border shadow-sm"
                        style={{ backgroundColor: color.hex }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm truncate">{color.name}</div>
                        <div className="text-xs text-muted-foreground">{color.hex}</div>
                      </div>
                    </div>
                  </div>
                ))}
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
                  <CardDescription>Configure printable areas with advanced editing tools</CardDescription>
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
                        onClick={() => setSelectedSideIndex(index)}
                        size="sm"
                      >
                        {side.name}
                        {side.printAreas.length > 0 && (
                          <Badge variant="secondary" className="ml-2">
                            {side.printAreas.length}
                          </Badge>
                        )}
                      </Button>
                    ))}
                  </div>

                  {currentSide && (
                    <div className="space-y-4">
                      <Separator />

                      <div className="space-y-4">
                        {/* Side Configuration */}
                        <div className="flex justify-between items-center">
                          <div className="space-y-2 flex-1 max-w-md">
                            <Label>Side Name</Label>
                            <Input
                              value={currentSide.name}
                              onChange={(e) =>
                                updateSide(selectedSideIndex, { name: e.target.value })
                              }
                            />
                          </div>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => removeSide(selectedSideIndex)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Remove Side
                          </Button>
                        </div>

                        <Separator />

                        {/* Enhanced Print Area Editor */}
                        <EnhancedPrintAreaEditor
                          width={500}
                          height={500}
                          printAreas={currentSide.printAreas}
                          restrictionAreas={currentSide.restrictionAreas || []}
                          onUpdatePrintArea={(index, area) => {
                            const newAreas = [...currentSide.printAreas];
                            newAreas[index] = area;
                            updateSide(selectedSideIndex, { printAreas: newAreas });
                          }}
                          onRemovePrintArea={(index) => {
                            const newAreas = currentSide.printAreas.filter((_, i) => i !== index);
                            updateSide(selectedSideIndex, { printAreas: newAreas });
                          }}
                          onAddPrintArea={(area) => {
                            updateSide(selectedSideIndex, {
                              printAreas: [...currentSide.printAreas, area],
                            });
                          }}
                          onUpdateRestrictionArea={(index, area) => {
                            const newAreas = [...(currentSide.restrictionAreas || [])];
                            newAreas[index] = area;
                            updateSide(selectedSideIndex, { restrictionAreas: newAreas });
                          }}
                          onRemoveRestrictionArea={(index) => {
                            const newAreas = (currentSide.restrictionAreas || []).filter((_, i) => i !== index);
                            updateSide(selectedSideIndex, { restrictionAreas: newAreas });
                          }}
                          onAddRestrictionArea={(area) => {
                            updateSide(selectedSideIndex, {
                              restrictionAreas: [...(currentSide.restrictionAreas || []), area],
                            });
                          }}
                        />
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
