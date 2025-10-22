import React, { useState } from 'react';
import { Fabric, WooCommerceColor } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { Plus, Edit, Trash2, Palette } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface FabricManagementProps {
  fabrics: Fabric[];
  wooCommerceColors: WooCommerceColor[];
  onUpdate: (fabrics: Fabric[]) => void;
}

export const FabricManagement: React.FC<FabricManagementProps> = ({
  fabrics,
  wooCommerceColors,
  onUpdate,
}) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFabric, setEditingFabric] = useState<Fabric | null>(null);
  const [formData, setFormData] = useState<Partial<Fabric>>({
    name: '',
    description: '',
    price: 0,
  });

  const openDialog = (fabric?: Fabric) => {
    if (fabric) {
      setEditingFabric(fabric);
      setFormData(fabric);
    } else {
      setEditingFabric(null);
      setFormData({
        name: '',
        description: '',
        price: 0,
      });
    }
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingFabric(null);
    setFormData({
      name: '',
      description: '',
      price: 0,
      colors: [],
    });
  };

  const handleSave = () => {
    if (!formData.name || !formData.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    let updatedFabrics: Fabric[];
    
    if (editingFabric) {
      updatedFabrics = fabrics.map((f) =>
        f.id === editingFabric.id ? { ...f, ...formData } as Fabric : f
      );
      toast.success('Fabric updated successfully');
    } else {
      const newFabric: Fabric = {
        id: `fabric-${Date.now()}`,
        name: formData.name!,
        description: formData.description!,
        price: formData.price || 0,
      };
      updatedFabrics = [...fabrics, newFabric];
      toast.success('Fabric created successfully');
    }

    onUpdate(updatedFabrics);
    closeDialog();
  };

  const handleDelete = (fabricId: string) => {
    if (confirm('Are you sure you want to delete this fabric?')) {
      const updatedFabrics = fabrics.filter((f) => f.id !== fabricId);
      onUpdate(updatedFabrics);
      toast.success('Fabric deleted successfully');
    }
  };



  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2>Fabric Management</h2>
          <p className="text-muted-foreground mt-1">
            Manage fabric types and available colors
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Add Fabric
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingFabric ? 'Edit Fabric' : 'Create New Fabric'}</DialogTitle>
              <DialogDescription>
                {editingFabric
                  ? 'Update the fabric details below'
                  : 'Add a new fabric type with available colors'}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Fabric Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., 100% Cotton"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the fabric material and properties"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Additional Price ($)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                />
                <p className="text-xs text-muted-foreground">
                  Extra cost added to base product price (0 for no additional cost)
                </p>
              </div>


            </div>

            <DialogFooter>
              <Button variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                {editingFabric ? 'Update Fabric' : 'Create Fabric'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="pt-6">
          {fabrics.length > 0 ? (
            <div className="space-y-4">
              {fabrics.map((fabric) => (
                <div
                  key={fabric.id}
                  className="flex flex-col sm:flex-row justify-between p-4 border rounded-lg gap-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3>{fabric.name}</h3>
                      {fabric.price > 0 && (
                        <Badge variant="secondary">+${fabric.price.toFixed(2)}</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{fabric.description}</p>
                  </div>
                  <div className="flex sm:flex-col gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openDialog(fabric)}
                      className="flex-1 sm:flex-none"
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(fabric.id)}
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
              <Palette className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4">No fabrics configured</h3>
              <p className="mt-2 text-muted-foreground">
                Create your first fabric type to get started
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
