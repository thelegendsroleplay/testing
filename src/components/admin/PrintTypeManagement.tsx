import React, { useState } from 'react';
import { PrintType, PricingModel } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Plus, Edit, Trash2, PrinterIcon } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface PrintTypeManagementProps {
  printTypes: PrintType[];
  onUpdate: (printTypes: PrintType[]) => void;
}

export const PrintTypeManagement: React.FC<PrintTypeManagementProps> = ({
  printTypes,
  onUpdate,
}) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPrintType, setEditingPrintType] = useState<PrintType | null>(null);
  const [formData, setFormData] = useState<Partial<PrintType>>({
    name: '',
    description: '',
    pricingModel: 'per-inch',
    price: 0,
  });

  const openDialog = (printType?: PrintType) => {
    if (printType) {
      setEditingPrintType(printType);
      setFormData(printType);
    } else {
      setEditingPrintType(null);
      setFormData({
        name: '',
        description: '',
        pricingModel: 'per-inch',
        price: 0,
      });
    }
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingPrintType(null);
    setFormData({
      name: '',
      description: '',
      pricingModel: 'per-inch',
      price: 0,
    });
  };

  const handleSave = () => {
    if (!formData.name || !formData.description || !formData.price) {
      toast.error('Please fill in all required fields');
      return;
    }

    let updatedPrintTypes: PrintType[];

    if (editingPrintType) {
      updatedPrintTypes = printTypes.map((p) =>
        p.id === editingPrintType.id ? { ...p, ...formData } as PrintType : p
      );
      toast.success('Print type updated successfully');
    } else {
      const newPrintType: PrintType = {
        id: `print-${Date.now()}`,
        name: formData.name!,
        description: formData.description!,
        pricingModel: formData.pricingModel || 'per-inch',
        price: formData.price!,
      };
      updatedPrintTypes = [...printTypes, newPrintType];
      toast.success('Print type created successfully');
    }

    onUpdate(updatedPrintTypes);
    closeDialog();
  };

  const handleDelete = (printTypeId: string) => {
    if (confirm('Are you sure you want to delete this print type?')) {
      const updatedPrintTypes = printTypes.filter((p) => p.id !== printTypeId);
      onUpdate(updatedPrintTypes);
      toast.success('Print type deleted successfully');
    }
  };

  const getPriceLabel = (model: PricingModel) => {
    switch (model) {
      case 'fixed':
        return 'Fixed Price ($)';
      case 'per-inch':
        return 'Price per Square Inch ($)';
      case 'per-px':
        return 'Price per Square Pixel ($)';
      default:
        return 'Price ($)';
    }
  };

  const getPriceDisplay = (printType: PrintType) => {
    switch (printType.pricingModel) {
      case 'fixed':
        return `$${printType.price.toFixed(2)}`;
      case 'per-inch':
        return `$${printType.price.toFixed(2)}/sq in`;
      case 'per-px':
        return `$${printType.price.toFixed(4)}/px²`;
      default:
        return `$${printType.price.toFixed(2)}`;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2>Print Type Management</h2>
          <p className="text-muted-foreground mt-1">
            Manage available printing methods and pricing
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Add Print Type
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingPrintType ? 'Edit Print Type' : 'Create New Print Type'}
              </DialogTitle>
              <DialogDescription>
                {editingPrintType
                  ? 'Update the print method details below'
                  : 'Add a new printing method with pricing configuration'}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Print Method Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., DTF (Direct to Film)"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the print method and its benefits"
                  rows={3}
                />
              </div>

              <div className="space-y-3">
                <Label>Pricing Model *</Label>
                <RadioGroup
                  value={formData.pricingModel}
                  onValueChange={(value) =>
                    setFormData({ ...formData, pricingModel: value as PricingModel })
                  }
                >
                  <div className="flex items-center space-x-2 p-3 border rounded-lg">
                    <RadioGroupItem value="fixed" id="fixed" />
                    <div className="flex-1">
                      <Label htmlFor="fixed" className="cursor-pointer">
                        <span>Fixed Price</span>
                        <p className="text-sm text-muted-foreground">
                          Same price regardless of design size
                        </p>
                      </Label>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 p-3 border rounded-lg">
                    <RadioGroupItem value="per-inch" id="per-inch" />
                    <div className="flex-1">
                      <Label htmlFor="per-inch" className="cursor-pointer">
                        <span>Per Square Inch</span>
                        <p className="text-sm text-muted-foreground">
                          Price calculated based on design area in square inches
                        </p>
                      </Label>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 p-3 border rounded-lg">
                    <RadioGroupItem value="per-px" id="per-px" />
                    <div className="flex-1">
                      <Label htmlFor="per-px" className="cursor-pointer">
                        <span>Per Square Pixel</span>
                        <p className="text-sm text-muted-foreground">
                          Price calculated based on design area in pixels
                        </p>
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">
                  {getPriceLabel(formData.pricingModel || 'per-inch')} *
                </Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                />
                <p className="text-xs text-muted-foreground">
                  {formData.pricingModel === 'fixed'
                    ? 'Total price for this print method'
                    : formData.pricingModel === 'per-inch'
                    ? 'Price multiplied by design area in square inches'
                    : 'Price multiplied by design area in square pixels'}
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                {editingPrintType ? 'Update Print Type' : 'Create Print Type'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="pt-6">
          {printTypes.length > 0 ? (
            <div className="space-y-4">
              {printTypes.map((printType) => (
                <div
                  key={printType.id}
                  className="flex flex-col sm:flex-row justify-between p-4 border rounded-lg gap-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3>{printType.name}</h3>
                      <Badge variant="secondary">{getPriceDisplay(printType)}</Badge>
                      <Badge variant="outline">
                        {printType.pricingModel === 'fixed'
                          ? 'Fixed'
                          : printType.pricingModel === 'per-inch'
                          ? 'Per Inch'
                          : 'Per Pixel'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{printType.description}</p>
                  </div>
                  <div className="flex sm:flex-col gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openDialog(printType)}
                      className="flex-1 sm:flex-none"
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(printType.id)}
                      className="flex-1 sm:flex-none"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <PrinterIcon className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4">No print types configured</h3>
              <p className="mt-2 text-muted-foreground">
                Create your first print type to get started
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
