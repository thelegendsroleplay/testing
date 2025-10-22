import React, { useState } from 'react';
import { ShopPage } from './components/customer/ShopPage';
import { ProductCustomizer } from './components/customer/ProductCustomizer';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { products as initialProducts, fabrics as initialFabrics, printTypes as initialPrintTypes, wooCommerceCategories, wooCommerceColors } from './data/mockData';
import { Product, Fabric, PrintType } from './types';
import { Button } from './components/ui/button';
import { Settings, Store } from 'lucide-react';
import { Toaster } from './components/ui/sonner';

type View = 'shop' | 'customize' | 'admin';

function App() {
  const [view, setView] = useState<View>('shop');
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [fabrics, setFabrics] = useState<Fabric[]>(initialFabrics);
  const [printTypes, setPrintTypes] = useState<PrintType[]>(initialPrintTypes);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setView('customize');
  };

  const handleBackToShop = () => {
    setSelectedProduct(null);
    setView('shop');
  };

  return (
    <div className="min-h-screen bg-background">
      <Toaster />
      
      {/* Navigation Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <div
                className="cursor-pointer"
                onClick={() => {
                  setView('shop');
                  setSelectedProduct(null);
                }}
              >
                <h1 className="text-foreground">Custom Print Studio</h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={view === 'shop' || view === 'customize' ? 'default' : 'outline'}
                onClick={() => {
                  setView('shop');
                  setSelectedProduct(null);
                }}
                size="sm"
              >
                <Store className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Shop</span>
              </Button>
              <Button
                variant={view === 'admin' ? 'default' : 'outline'}
                onClick={() => setView('admin')}
                size="sm"
              >
                <Settings className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Admin</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      {view === 'shop' && (
        <ShopPage
          products={products}
          onSelectProduct={handleSelectProduct}
        />
      )}

      {view === 'customize' && selectedProduct && (
        <ProductCustomizer
          product={selectedProduct}
          printTypes={printTypes}
          onBackToShop={handleBackToShop}
        />
      )}

      {view === 'admin' && (
        <AdminDashboard
          products={products}
          fabrics={fabrics}
          printTypes={printTypes}
          categories={wooCommerceCategories}
          wooCommerceColors={wooCommerceColors}
          onUpdateProducts={setProducts}
          onUpdateFabrics={setFabrics}
          onUpdatePrintTypes={setPrintTypes}
        />
      )}
    </div>
  );
}

export default App;
