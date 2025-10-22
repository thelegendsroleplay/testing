import { Product, Fabric, PrintType, WooCommerceCategory, WooCommerceColor } from '../types';

// Mock WooCommerce Categories
export const wooCommerceCategories: WooCommerceCategory[] = [
  { id: 1, name: 'T-Shirts', slug: 't-shirts' },
  { id: 2, name: 'Hoodies', slug: 'hoodies' },
  { id: 3, name: 'Tank Tops', slug: 'tank-tops' },
  { id: 4, name: 'Sweatshirts', slug: 'sweatshirts' },
  { id: 5, name: 'Long Sleeve', slug: 'long-sleeve' },
];

// Mock WooCommerce Colors
export const wooCommerceColors: WooCommerceColor[] = [
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Black', hex: '#000000' },
  { name: 'Navy Blue', hex: '#1E3A8A' },
  { name: 'Red', hex: '#DC2626' },
  { name: 'Forest Green', hex: '#16A34A' },
  { name: 'Royal Blue', hex: '#2563EB' },
  { name: 'Charcoal', hex: '#374151' },
  { name: 'Maroon', hex: '#991B1B' },
  { name: 'Gold', hex: '#FBBF24' },
  { name: 'Light Blue', hex: '#60A5FA' },
  { name: 'Pink', hex: '#EC4899' },
  { name: 'Purple', hex: '#9333EA' },
  { name: 'Orange', hex: '#F97316' },
  { name: 'Heather Grey', hex: '#9CA3AF' },
  { name: 'Olive', hex: '#84CC16' },
];

export const printTypes: PrintType[] = [
  {
    id: 'dtf',
    name: 'DTF (Direct to Film)',
    description: 'High-quality, vibrant prints with excellent durability',
    pricingModel: 'per-inch',
    price: 0.35, // per square inch
  },
  {
    id: 'dtg',
    name: 'DTG (Direct to Garment)',
    description: 'Soft feel, ideal for detailed designs',
    pricingModel: 'per-inch',
    price: 0.28,
  },
  {
    id: 'rubber',
    name: 'Rubber Print',
    description: 'Raised, textured print with bold appearance',
    pricingModel: 'per-inch',
    price: 0.45,
  },
  {
    id: 'vinyl',
    name: 'Vinyl Print',
    description: 'Durable and long-lasting, great for logos',
    pricingModel: 'fixed',
    price: 8.99,
  },
  {
    id: 'embroidery',
    name: 'Embroidery',
    description: 'Premium stitched designs for a professional look',
    pricingModel: 'per-inch',
    price: 0.55,
  },
];

export const fabrics: Fabric[] = [
  {
    id: 'cotton-100',
    name: '100% Cotton',
    description: 'Soft, breathable, and comfortable',
    price: 0,
  },
  {
    id: 'poly-cotton',
    name: 'Poly-Cotton Blend',
    description: 'Durable and wrinkle-resistant',
    price: 0,
  },
  {
    id: 'organic-cotton',
    name: 'Organic Cotton',
    description: 'Eco-friendly and sustainable',
    price: 0,
  },
  {
    id: 'performance',
    name: 'Performance Fabric',
    description: 'Moisture-wicking and quick-dry',
    price: 0,
  },
];

export const products: Product[] = [
  {
    id: 'prod-001',
    name: 'Classic Cotton T-Shirt - White',
    description: 'Comfortable everyday t-shirt perfect for custom printing',
    basePrice: 12.99,
    salePrice: 9.99,
    category: 'T-Shirts',
    woocommerceId: 'wc-101',
    colors: ['#FFFFFF', '#000000', '#1E3A8A', '#DC2626', '#16A34A', '#2563EB'],
    sides: [
      {
        id: 'front',
        name: 'Front',
        printAreas: [
          {
            id: 'front-chest',
            name: 'Front Chest',
            x: 150,
            y: 100,
            width: 200,
            height: 250,
          },
        ],
        restrictionAreas: [
          {
            id: 'front-collar',
            name: 'Collar Area',
            x: 200,
            y: 50,
            width: 100,
            height: 40,
            isRestricted: true,
          },
        ],
      },
      {
        id: 'back',
        name: 'Back',
        printAreas: [
          {
            id: 'back-full',
            name: 'Back Full',
            x: 150,
            y: 80,
            width: 200,
            height: 280,
          },
        ],
      },
      {
        id: 'left-sleeve',
        name: 'Left Sleeve',
        printAreas: [
          {
            id: 'left-sleeve-area',
            name: 'Left Sleeve',
            x: 50,
            y: 150,
            width: 80,
            height: 80,
          },
        ],
      },
      {
        id: 'right-sleeve',
        name: 'Right Sleeve',
        printAreas: [
          {
            id: 'right-sleeve-area',
            name: 'Right Sleeve',
            x: 370,
            y: 150,
            width: 80,
            height: 80,
          },
        ],
      },
    ],
    availablePrintTypes: ['dtf', 'dtg', 'rubber'],
    isActive: true,
    createdAt: '2025-01-15',
  },
  {
    id: 'prod-002',
    name: 'Premium Hoodie - Navy Blue',
    description: 'Warm and cozy hoodie with ample print space',
    basePrice: 34.99,
    salePrice: 29.99,
    category: 'Hoodies',
    woocommerceId: 'wc-102',
    colors: ['#1E3A8A', '#000000', '#6B7280', '#DC2626', '#FFFFFF'],
    sides: [
      {
        id: 'front',
        name: 'Front',
        printAreas: [
          {
            id: 'front-center',
            name: 'Front Center',
            x: 150,
            y: 120,
            width: 200,
            height: 200,
          },
        ],
      },
      {
        id: 'back',
        name: 'Back',
        printAreas: [
          {
            id: 'back-large',
            name: 'Back Large',
            x: 100,
            y: 100,
            width: 300,
            height: 300,
          },
        ],
      },
    ],
    availablePrintTypes: ['dtf', 'dtg', 'vinyl', 'embroidery'],
    isActive: true,
    createdAt: '2025-01-18',
  },
  {
    id: 'prod-003',
    name: 'Athletic Tank Top - Black',
    description: 'Sleeveless athletic tank top for active lifestyles',
    basePrice: 9.99,
    category: 'Tank Tops',
    woocommerceId: 'wc-103',
    colors: ['#000000', '#FFFFFF', '#DC2626', '#2563EB', '#10B981'],
    sides: [
      {
        id: 'front',
        name: 'Front',
        printAreas: [
          {
            id: 'front-chest',
            name: 'Front Chest',
            x: 175,
            y: 120,
            width: 150,
            height: 200,
          },
        ],
      },
      {
        id: 'back',
        name: 'Back',
        printAreas: [
          {
            id: 'back-center',
            name: 'Back Center',
            x: 175,
            y: 100,
            width: 150,
            height: 220,
          },
        ],
      },
    ],
    availablePrintTypes: ['dtf', 'dtg'],
    isActive: true,
    createdAt: '2025-02-01',
  },
  {
    id: 'prod-004',
    name: 'Long Sleeve Tee - Grey',
    description: 'Classic long sleeve design for cooler weather',
    basePrice: 16.99,
    salePrice: 14.99,
    category: 'Long Sleeve',
    woocommerceId: 'wc-104',
    colors: ['#9CA3AF', '#000000', '#FFFFFF', '#1E3A8A', '#DC2626'],
    sides: [
      {
        id: 'front',
        name: 'Front',
        printAreas: [
          {
            id: 'front-chest',
            name: 'Front Chest',
            x: 150,
            y: 100,
            width: 200,
            height: 250,
          },
        ],
      },
      {
        id: 'back',
        name: 'Back',
        printAreas: [
          {
            id: 'back-full',
            name: 'Back Full',
            x: 150,
            y: 80,
            width: 200,
            height: 280,
          },
        ],
      },
    ],
    availablePrintTypes: ['dtf', 'dtg', 'vinyl'],
    isActive: false,
    createdAt: '2025-02-05',
  },
];
