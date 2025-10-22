export type PricingModel = 'fixed' | 'per-inch' | 'per-px';

export interface PrintType {
  id: string;
  name: string;
  description: string;
  previewImage?: string;
  pricingModel: PricingModel;
  price: number; // base price or price per unit
}

export interface Fabric {
  id: string;
  name: string;
  description: string;
  texture?: string;
  price: number;
}

export interface PrintArea {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isRestricted?: boolean; // restriction zones where designs can't be placed
}

export interface ProductSide {
  id: string;
  name: string;
  printAreas: PrintArea[];
  restrictionAreas?: PrintArea[]; // areas where design cannot be placed
  mockupImage?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  salePrice?: number;
  category: string;
  woocommerceId?: string;
  colors: string[]; // Available colors for this product (hex values)
  sides: ProductSide[];
  availablePrintTypes: string[];
  isActive: boolean;
  createdAt: string;
  thumbnail?: string;
}

export interface DesignElement {
  id: string;
  type: 'image' | 'text';
  content: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  scale?: number;
}

export interface CustomerDesign {
  productId: string;
  selectedPrintType: string;
  selectedSide: string;
  designs: {
    [sideId: string]: DesignElement[];
  };
}

// Mock WooCommerce data structures
export interface WooCommerceCategory {
  id: number;
  name: string;
  slug: string;
}

export interface WooCommerceColor {
  name: string;
  hex: string;
}
