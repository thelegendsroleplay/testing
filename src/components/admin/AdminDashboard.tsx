import React, { useState } from 'react';
import { Product, Fabric, PrintType, WooCommerceCategory, WooCommerceColor } from '../../types';
import { ProductList } from './ProductList';
import { ProductEditorWithColors } from './ProductEditorWithColors';
import { FabricManagement } from './FabricManagement';
import { PrintTypeManagement } from './PrintTypeManagement';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Package, Palette, PrinterIcon, BarChart3 } from 'lucide-react';

interface AdminDashboardProps {
  products: Product[];
  fabrics: Fabric[];
  printTypes: PrintType[];
  categories: WooCommerceCategory[];
  wooCommerceColors: WooCommerceColor[];
  onUpdateProducts: (products: Product[]) => void;
  onUpdateFabrics: (fabrics: Fabric[]) => void;
  onUpdatePrintTypes: (printTypes: PrintType[]) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  fabrics,
  printTypes,
  categories,
  wooCommerceColors,
  onUpdateProducts,
  onUpdateFabrics,
  onUpdatePrintTypes,
}) => {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const handleToggleActive = (productId: string, isActive: boolean) => {
    const updatedProducts = products.map((p) =>
      p.id === productId ? { ...p, isActive } : p
    );
    onUpdateProducts(updatedProducts);
  };

  const handleSaveProduct = (product: Product) => {
    const updatedProducts = products.map((p) =>
      p.id === product.id ? product : p
    );
    onUpdateProducts(updatedProducts);
    setEditingProduct(null);
  };

  const activeProducts = products.filter((p) => p.isActive).length;
  const totalSides = products.reduce((sum, p) => sum + p.sides.length, 0);

  if (editingProduct) {
    return (
      <div className="min-h-screen bg-background py-6 px-4 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <ProductEditorWithColors
            product={editingProduct}
            printTypes={printTypes}
            categories={categories}
            wooCommerceColors={wooCommerceColors}
            onSave={handleSaveProduct}
            onCancel={() => setEditingProduct(null)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-6 px-4 md:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your product customization platform</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{products.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {activeProducts} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Total Sides</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{totalSides}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Across all products
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Fabric Options</CardTitle>
              <Palette className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{fabrics.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Available materials
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm">Print Types</CardTitle>
              <PrinterIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl">{printTypes.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Printing methods
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="products" className="w-full">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto">
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="fabrics">Fabrics</TabsTrigger>
            <TabsTrigger value="prints">Print Types</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="mt-6">
            <ProductList
              products={products}
              onEditProduct={setEditingProduct}
              onToggleActive={handleToggleActive}
            />
          </TabsContent>

          <TabsContent value="fabrics" className="mt-6">
            <FabricManagement
              fabrics={fabrics}
              wooCommerceColors={wooCommerceColors}
              onUpdate={onUpdateFabrics}
            />
          </TabsContent>

          <TabsContent value="prints" className="mt-6">
            <PrintTypeManagement
              printTypes={printTypes}
              onUpdate={onUpdatePrintTypes}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
