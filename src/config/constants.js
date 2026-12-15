export function getAppOrigin() {
  const raw = String(import.meta.env.VITE_APP_URL || '').trim();
  const cleaned = raw.replace(/^['"]+|['"]+$/g, '').replace(/\/+$/, '');
  if (cleaned) return cleaned;
  return typeof window !== 'undefined' ? window.location.origin : '';
}

export const BRAND = {
  name: 'VAUREL AURA',
  tagline: 'WEAR YOUR AURA',
  city: 'Udupi',
  state: 'Karnataka',
  country: 'India',
  gstin: '29ABCVA1234F1Z5',
  hsnCode: '3303',
  gstRatePercent: 18,
  appUrl: getAppOrigin(),
};

export const COMMERCE_RULES = {
  currencySymbol: '₹',
  currencyCode: 'INR',
  freeShippingThreshold: 999,
  standardShippingFee: 79,
  karnatakaExpressFee: 149,
  codFreeThreshold: 1000,
  codHandlingFee: 59,
  giftWrapFee: 99,
  firstOrderPromoCode: 'AURA15',
  returnWindowDays: 7,
};

export const STAFF_ROLES = {
  SUPER_ADMIN: 'super_admin',
  STORE_MANAGER: 'store_manager',
  ORDER_STAFF: 'order_staff',
  SUPPORT_STAFF: 'support_staff',
  CUSTOMER: 'customer',
};

export const ROLE_PRIORITY = [
  STAFF_ROLES.SUPER_ADMIN,
  STAFF_ROLES.STORE_MANAGER,
  STAFF_ROLES.ORDER_STAFF,
  STAFF_ROLES.SUPPORT_STAFF,
  STAFF_ROLES.CUSTOMER,
];

export const PERMISSION_CATALOG = [
  { key: 'orders.view', module: 'Orders', label: 'View Orders' },
  { key: 'orders.update_status', module: 'Orders', label: 'Update Order & Shipment Status' },
  { key: 'products.view', module: 'Catalog', label: 'View Products' },
  { key: 'products.create', module: 'Catalog', label: 'Create Products' },
  { key: 'products.update', module: 'Catalog', label: 'Edit Products & Variants' },
  { key: 'products.delete', module: 'Catalog', label: 'Delete Products' },
  { key: 'inventory.view', module: 'Inventory', label: 'View Inventory' },
  { key: 'inventory.adjust', module: 'Inventory', label: 'Adjust Stock Levels' },
  { key: 'pricing.view_cost', module: 'Pricing', label: 'View Cost & Margin Pricing' },
  { key: 'customers.view', module: 'Customers', label: 'View Customer Directory' },
  { key: 'reviews.view', module: 'Reviews', label: 'View Reviews' },
  { key: 'reviews.moderate', module: 'Reviews', label: 'Moderate Reviews' },
  { key: 'categories.manage', module: 'Catalog', label: 'Manage Categories & Scents' },
  { key: 'suppliers.manage', module: 'Procurement', label: 'Manage Suppliers' },
  { key: 'coupons.manage', module: 'Marketing', label: 'Manage Coupons' },
  { key: 'banners.manage', module: 'Marketing', label: 'Manage Banners' },
  { key: 'staff.view', module: 'Staff', label: 'View Staff & Performance' },
  { key: 'staff.manage_roles', module: 'Staff', label: 'Manage Roles, Overrides & Tasks' },
  { key: 'roles.manage', module: 'Governance', label: 'Manage Role Matrix' },
  { key: 'website_settings.manage', module: 'Governance', label: 'Manage Store & GST Settings' },
  { key: 'logs.view', module: 'Governance', label: 'View Activity Logs' },
];

export const ROLE_DEFAULT_PERMISSIONS = {
  [STAFF_ROLES.SUPER_ADMIN]: PERMISSION_CATALOG.map((p) => p.key),
  [STAFF_ROLES.STORE_MANAGER]: [
    'orders.view',
    'orders.update_status',
    'products.view',
    'products.create',
    'products.update',
    'products.delete',
    'inventory.view',
    'inventory.adjust',
    'pricing.view_cost',
    'customers.view',
    'reviews.view',
    'reviews.moderate',
    'categories.manage',
    'suppliers.manage',
    'coupons.manage',
    'banners.manage',
    'staff.view',
    'logs.view',
  ],
  [STAFF_ROLES.ORDER_STAFF]: [
    'orders.view',
    'orders.update_status',
    'products.view',
    'inventory.view',
    'inventory.adjust',
  ],
  [STAFF_ROLES.SUPPORT_STAFF]: [
    'orders.view',
    'products.view',
    'customers.view',
    'reviews.view',
    'reviews.moderate',
  ],
  [STAFF_ROLES.CUSTOMER]: [],
};

export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
];

export const SCENT_FAMILIES = [
  'Aura',
  'Noir',
  'Gold',
  'Bloom',
  'Fresh',
  'Oud',
  'Velvet',
  'Musk',
  'Luxe',
];

export const FRAGRANCE_TYPES = [
  'EDP',
  'EDT',
  'Parfum',
  'Attar',
  'Roll-On',
  'Body Mist',
  'Hair Mist',
  'Body Spray',
  'Solid',
  'Discovery',
];

export const VARIANT_FORMAT_TYPES = ['Spray', 'Roll-On', 'Mist', 'Solid'];

export const BOTTLE_SIZES = [
  '2ml',
  '3x10ml',
  '2x50ml',
  '5x10ml',
  '5x2ml',
  '6x2ml',
  '6ml',
  '10ml',
  '12ml',
  '10g',
  '15g',
  '20g',
  '50ml',
  '100ml',
  '200ml',
];

export const BANNER_PLACEMENTS = [
  'hero',
  'promo_bento',
  'announcement',
  'collection',
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];
