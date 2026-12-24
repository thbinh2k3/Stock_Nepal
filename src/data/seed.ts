import type { MovementDirection } from '../lib/inventory-rules';

export type GeoPoint = {
  label: string;
  siteDetail?: string;
  address?: string;
  contact?: string;
  lat: number;
  lng: number;
  imageUrl?: string;
};

export type CompanyProfile = {
  name: string;
  siteDetail: string;
  address: string;
  phone: string;
  lat: number;
  lng: number;
  imageUrl?: string;
};

export type PartnerRecord = {
  id: string;
  code: string;
  name: string;
  siteDetail: string;
  address: string;
  contact: string;
  lat: number;
  lng: number;
  active: boolean;
  imageUrl?: string;
};

export type InventoryItem = {
  id: string;
  sku: string;
  name: string;
  category: string;
  location: string;
  unit: string;
  stock: number;
  reorder: number;
  confidential?: boolean;
  pinned?: boolean;
  imageUrl?: string;
  batchCode?: string;
  originLocation?: string;
  originCoordinates?: string;
  customerLocation?: string;
  customerCoordinates?: string;
  lastChecked?: string;
};

export type Movement = {
  id: string;
  itemId: string;
  direction: MovementDirection;
  quantity: number;
  time: string;
  dateLabel: string;
  location: string;
  actor: string;
  source: string;
  reference: string;
  counterparty: string;
  partyLocation?: string;
  batchCode?: string;
  dispatchTraceCode?: string;
  note?: string;
};

export type LabelStatus = 'pending' | 'printed' | 'attached';

export type DispatchLine = {
  itemId: string;
  sku: string;
  name: string;
  unit: string;
  quantity: number;
  batchCode?: string;
  location: string;
  imageUrl?: string;
};

export type DispatchOrder = {
  id: string;
  traceCode: string;
  reference: string;
  createdAt: string;
  dateLabel: string;
  time: string;
  actor: string;
  labelStatus: LabelStatus;
  origin?: GeoPoint;
  warehouse: GeoPoint;
  customer: GeoPoint;
  lines: DispatchLine[];
  evidencePhotoName?: string;
  evidencePhotoUrl?: string;
  note?: string;
};

export type SitePreset = {
  name: string;
  siteDetail: string;
  lat: number;
  lng: number;
};

export const WAREHOUSE_NAME = 'Kathmandu warehouse';
export const WAREHOUSE_ROOM = 'Main storeroom';
export const WAREHOUSE_COORDS = '27.7172° N · 85.3240° E';
export const WAREHOUSE_POINT: GeoPoint = {
  label: WAREHOUSE_NAME,
  siteDetail: 'Main storeroom · Dispatch bay 1',
  address: 'Ring Road Industrial Corridor, Kathmandu',
  contact: '+977 1 555 0140',
  lat: 27.7172,
  lng: 85.324,
};

export const startingCompany: CompanyProfile = {
  name: WAREHOUSE_NAME,
  siteDetail: 'Main storeroom · Dispatch bay 1',
  address: 'Ring Road Industrial Corridor, Kathmandu, Nepal',
  phone: '+977 1 555 0140',
  lat: 27.7172,
  lng: 85.324,
};

export const startingSuppliers: PartnerRecord[] = [
  {
    id: 'sup-1',
    code: 'SUP-01',
    name: 'Birgunj distribution yard',
    siteDetail: 'Birgunj · Depot A',
    address: 'Dry Port Road, Birgunj',
    contact: '+977 51 520 112',
    lat: 27.0104,
    lng: 84.8772,
    active: true,
  },
  {
    id: 'sup-2',
    code: 'SUP-02',
    name: 'Hetauda industrial depot',
    siteDetail: 'Hetauda · Bay 4',
    address: 'Industrial Estate Phase 1, Hetauda',
    contact: '+977 57 521 304',
    lat: 27.4287,
    lng: 85.0322,
    active: true,
  },
  {
    id: 'sup-3',
    code: 'SUP-03',
    name: 'Biratnagar supplier hub',
    siteDetail: 'Biratnagar · Gate 2',
    address: 'Rani Industrial Zone, Biratnagar',
    contact: '+977 21 470 881',
    lat: 26.4525,
    lng: 87.2718,
    active: true,
  },
  {
    id: 'sup-4',
    code: 'SUP-04',
    name: 'Himalaya Hardware Traders',
    siteDetail: 'Kalanki · Receiving',
    address: 'Kalanki Chowk, Kathmandu',
    contact: '+977 1 522 9040',
    lat: 27.6933,
    lng: 85.2815,
    active: true,
  },
  {
    id: 'sup-5',
    code: 'SUP-05',
    name: 'Everest Electrical Supply',
    siteDetail: 'Patan · Industrial Est.',
    address: 'Lagankhel, Lalitpur',
    contact: '+977 1 553 4421',
    lat: 27.6644,
    lng: 85.3188,
    active: true,
  },
];

export const startingCustomers: PartnerRecord[] = [
  {
    id: 'cus-1',
    code: 'CUS-01',
    name: 'Butwal project site',
    siteDetail: 'Butwal · Sector 3',
    address: 'Traffic Chowk East, Butwal',
    contact: '+977 71 540 220',
    lat: 27.7,
    lng: 83.448,
    active: true,
  },
  {
    id: 'cus-2',
    code: 'CUS-02',
    name: 'Pokhara municipal water project',
    siteDetail: 'Pokhara · Main line',
    address: 'Prithvi Chowk, Pokhara',
    contact: '+977 61 528 710',
    lat: 28.2096,
    lng: 83.9856,
    active: true,
  },
  {
    id: 'cus-3',
    code: 'CUS-03',
    name: 'Lalitpur site maintenance team',
    siteDetail: 'Lalitpur · Site B',
    address: 'Ekantakuna Road, Lalitpur',
    contact: '+977 1 554 1190',
    lat: 27.6588,
    lng: 85.3247,
    active: true,
  },
  {
    id: 'cus-4',
    code: 'CUS-04',
    name: 'Bhaktapur electrical contractor',
    siteDetail: 'Bhaktapur · Suryabinayak',
    address: 'Araniko Highway, Bhaktapur',
    contact: '+977 1 661 8832',
    lat: 27.671,
    lng: 85.4298,
    active: true,
  },
  {
    id: 'cus-5',
    code: 'CUS-05',
    name: 'Chitwan fabrication unit',
    siteDetail: 'Bharatpur · Block 2',
    address: 'Narayangarh Road, Chitwan',
    contact: '+977 56 520 994',
    lat: 27.6833,
    lng: 84.4333,
    active: true,
  },
  {
    id: 'cus-6',
    code: 'CUS-06',
    name: 'Internal dispatch counter',
    siteDetail: 'Packing station 1',
    address: 'Main storeroom annex, Kathmandu',
    contact: '+977 1 555 0141',
    lat: 27.712,
    lng: 85.318,
    active: true,
  },
];

export const SUPPLIER_SITES: SitePreset[] = startingSuppliers.map((s) => ({
  name: s.name,
  siteDetail: s.siteDetail,
  lat: s.lat,
  lng: s.lng,
}));

export const CUSTOMER_SITES: SitePreset[] = startingCustomers.map((c) => ({
  name: c.name,
  siteDetail: c.siteDetail,
  lat: c.lat,
  lng: c.lng,
}));

export const SUPPLIER_DIRECTORY = SUPPLIER_SITES.map((s) => s.name);
export const CUSTOMER_DIRECTORY = CUSTOMER_SITES.map((s) => s.name);

export function findSupplierPreset(name: string): SitePreset | undefined {
  const q = name.trim().toLowerCase();
  return SUPPLIER_SITES.find((s) => s.name.toLowerCase() === q);
}

export function findCustomerPreset(name: string): SitePreset | undefined {
  const q = name.trim().toLowerCase();
  return CUSTOMER_SITES.find((s) => s.name.toLowerCase() === q);
}

export type EvidenceRecord = {
  id: string;
  title: string;
  recordedAt: string;
  linesCount: number;
  status: 'posted' | 'evidence-only';
  previewUrl?: string;
  note?: string;
};

export type CycleCountSubmission = {
  id: string;
  submittedAt: string;
  actor: string;
  status: 'pending' | 'approved';
  entries: {
    itemId: string;
    systemQty: number;
    countedQty: number;
    variance: number;
    reason: string;
  }[];
};

export const ITEM_CATEGORIES = [
  'Plumbing',
  'Safety',
  'Electrical',
  'Packing',
  'Fasteners',
  'Tools',
] as const;

export const startingItems: InventoryItem[] = [
  {
    id: 'pipe',
    sku: 'PL-2048',
    name: 'HDPE pipe · 20 mm',
    category: 'Plumbing',
    location: 'Aisle A · Rack 01',
    unit: 'lengths',
    stock: 86,
    reorder: 25,
    pinned: true,
    batchCode: 'TV2-2048',
    originLocation: 'Birgunj distribution yard',
    originCoordinates: '27.0104° N · 84.8772° E',
    customerLocation: 'Pokhara municipal water project',
    customerCoordinates: '28.2096° N · 83.9856° E',
    lastChecked: 'Today · 10:18 am',
  },
  {
    id: 'gloves',
    sku: 'SA-1106',
    name: 'Nitrile gloves · M',
    category: 'Safety',
    location: 'Aisle B · Rack 03',
    unit: 'boxes',
    stock: 14,
    reorder: 20,
    pinned: true,
    confidential: true,
    batchCode: 'TV2-1106',
    originLocation: 'Hetauda industrial depot',
    originCoordinates: '27.4287° N · 85.0322° E',
    customerLocation: 'Lalitpur site maintenance team',
    customerCoordinates: '27.6588° N · 85.3247° E',
    lastChecked: 'Today · 10:42 am',
  },
  {
    id: 'driver',
    sku: 'EL-0824',
    name: 'LED driver · 24V',
    category: 'Electrical',
    location: 'Aisle C · Rack 02',
    unit: 'pieces',
    stock: 8,
    reorder: 12,
    confidential: true,
    batchCode: 'TV2-0824',
    originLocation: 'Birgunj distribution yard',
    originCoordinates: '27.0104° N · 84.8772° E',
    customerLocation: 'Butwal project site',
    customerCoordinates: '27.7000° N · 83.4480° E',
    lastChecked: 'Today · 10:18 am',
  },
  {
    id: 'tape',
    sku: 'PK-0032',
    name: 'Packing tape · 48 mm',
    category: 'Packing',
    location: 'Aisle D · Bin 08',
    unit: 'rolls',
    stock: 142,
    reorder: 30,
    pinned: true,
    batchCode: 'TV2-0032',
    originLocation: 'Biratnagar supplier hub',
    originCoordinates: '26.4525° N · 87.2718° E',
    customerLocation: 'Internal dispatch counter',
    customerCoordinates: '27.7172° N · 85.3240° E',
    lastChecked: 'Today · 9:56 am',
  },
  {
    id: 'ties',
    sku: 'EL-0217',
    name: 'Cable ties · 200 mm',
    category: 'Electrical',
    location: 'Aisle C · Bin 11',
    unit: 'packs',
    stock: 27,
    reorder: 30,
    batchCode: 'TV2-0217',
    originLocation: 'Birgunj distribution yard',
    originCoordinates: '27.0104° N · 84.8772° E',
    customerLocation: 'Bhaktapur electrical contractor',
    customerCoordinates: '27.6710° N · 85.4298° E',
    lastChecked: 'Yesterday · 5:10 pm',
  },
  {
    id: 'glasses',
    sku: 'SA-0309',
    name: 'Safety glasses · clear',
    category: 'Safety',
    location: 'Aisle B · Rack 01',
    unit: 'pieces',
    stock: 63,
    reorder: 15,
    batchCode: 'TV2-0309',
    originLocation: 'Hetauda industrial depot',
    originCoordinates: '27.4287° N · 85.0322° E',
    customerLocation: 'Shift B field crew',
    customerCoordinates: '27.7120° N · 85.3180° E',
    lastChecked: 'Yesterday · 4:35 pm',
  },
  {
    id: 'anchor',
    sku: 'FA-4410',
    name: 'Expansion bolts · M10',
    category: 'Fasteners',
    location: 'Aisle E · Bin 04',
    unit: 'boxes',
    stock: 44,
    reorder: 18,
    batchCode: 'TV2-4410',
    originLocation: 'Birgunj distribution yard',
    originCoordinates: '27.0104° N · 84.8772° E',
    customerLocation: 'Chitwan fabrication unit',
    customerCoordinates: '27.6833° N · 84.4333° E',
    lastChecked: 'Yesterday · 3:40 pm',
  },
  {
    id: 'valve',
    sku: 'PL-1192',
    name: 'Brass ball valve · 1 in',
    category: 'Plumbing',
    location: 'Aisle A · Rack 05',
    unit: 'pieces',
    stock: 11,
    reorder: 16,
    batchCode: 'TV2-1192',
    originLocation: 'Biratnagar supplier hub',
    originCoordinates: '26.4525° N · 87.2718° E',
    customerLocation: 'Pokhara municipal water project',
    customerCoordinates: '28.2096° N · 83.9856° E',
    lastChecked: 'Yesterday · 2:15 pm',
  },
  {
    id: 'wrench',
    sku: 'TL-0604',
    name: 'Adjustable wrench · 12 in',
    category: 'Tools',
    location: 'Aisle F · Rack 02',
    unit: 'pieces',
    stock: 19,
    reorder: 8,
    batchCode: 'TV2-0604',
    originLocation: 'Hetauda industrial depot',
    originCoordinates: '27.4287° N · 85.0322° E',
    customerLocation: 'Kathmandu maintenance bay',
    customerCoordinates: '27.7172° N · 85.3240° E',
    lastChecked: '16 Aug · 11:20 am',
  },
  {
    id: 'wrap',
    sku: 'PK-0148',
    name: 'Stretch film · 500 mm',
    category: 'Packing',
    location: 'Aisle D · Rack 02',
    unit: 'rolls',
    stock: 34,
    reorder: 15,
    batchCode: 'TV2-0148',
    originLocation: 'Biratnagar supplier hub',
    originCoordinates: '26.4525° N · 87.2718° E',
    customerLocation: 'Internal dispatch counter',
    customerCoordinates: '27.7172° N · 85.3240° E',
    lastChecked: '16 Aug · 9:05 am',
  },
];

export const startingDispatches: DispatchOrder[] = [
  {
    id: 'dsp-391',
    traceCode: '8931234500029-391',
    reference: 'OUT-0904',
    createdAt: '2026-12-24T08:50:00Z',
    dateLabel: 'Today',
    time: '8:50 am',
    actor: 'Shift A',
    labelStatus: 'attached',
    origin: {
      label: 'Birgunj distribution yard',
      siteDetail: 'Birgunj · Depot A',
      lat: 27.0104,
      lng: 84.8772,
    },
    warehouse: WAREHOUSE_POINT,
    customer: {
      label: 'Butwal project site',
      siteDetail: 'Butwal · Sector 3',
      lat: 27.7,
      lng: 83.448,
    },
    lines: [
      {
        itemId: 'driver',
        sku: 'EL-0824',
        name: 'LED driver · 24V',
        unit: 'pieces',
        quantity: 4,
        batchCode: 'TV2-0824',
        location: 'Aisle C · Rack 02',
      },
    ],
    evidencePhotoName: 'courier-slip-441.jpg',
    note: 'Dispatched with courier slip #441',
  },
  {
    id: 'dsp-390',
    traceCode: '8931234500029-390',
    reference: 'OUT-1042',
    createdAt: '2026-12-24T10:42:00Z',
    dateLabel: 'Today',
    time: '10:42 am',
    actor: 'Shift A',
    labelStatus: 'printed',
    origin: {
      label: 'Hetauda industrial depot',
      siteDetail: 'Hetauda · Bay 4',
      lat: 27.4287,
      lng: 85.0322,
    },
    warehouse: WAREHOUSE_POINT,
    customer: {
      label: 'Lalitpur site maintenance team',
      siteDetail: 'Lalitpur · Site B',
      lat: 27.6588,
      lng: 85.3247,
    },
    lines: [
      {
        itemId: 'gloves',
        sku: 'SA-1106',
        name: 'Nitrile gloves · M',
        unit: 'boxes',
        quantity: 4,
        batchCode: 'TV2-1106',
        location: 'Aisle B · Rack 03',
      },
    ],
    note: 'Handed over to site supervisor',
  },
  {
    id: 'dsp-389',
    traceCode: '8931234500029-389',
    reference: 'OUT-0891',
    createdAt: '2026-12-23T16:40:00Z',
    dateLabel: 'Yesterday',
    time: '4:40 pm',
    actor: 'Shift B',
    labelStatus: 'pending',
    origin: {
      label: 'Biratnagar supplier hub',
      siteDetail: 'Biratnagar · Gate 2',
      lat: 26.4525,
      lng: 87.2718,
    },
    warehouse: WAREHOUSE_POINT,
    customer: {
      label: 'Pokhara municipal water project',
      siteDetail: 'Pokhara · Main line',
      lat: 28.2096,
      lng: 83.9856,
    },
    lines: [
      {
        itemId: 'valve',
        sku: 'PL-1192',
        name: 'Brass ball valve · 1 in',
        unit: 'pieces',
        quantity: 5,
        batchCode: 'TV2-1192',
        location: 'Aisle A · Rack 05',
      },
    ],
    note: 'Carton ready at dispatch bay',
  },
];

export const startingMovements: Movement[] = [
  {
    id: 'm-1',
    itemId: 'gloves',
    direction: 'out',
    quantity: 4,
    time: '10:42 am',
    dateLabel: 'Today',
    location: 'Aisle B · Rack 03',
    actor: 'Shift A',
    source: 'Quick log',
    reference: 'OUT-1042',
    counterparty: 'Lalitpur site maintenance team',
    partyLocation: 'Lalitpur · Site B',
    batchCode: 'TV2-1106',
    dispatchTraceCode: '8931234500029-390',
    note: 'Handed over to site supervisor',
  },
  {
    id: 'm-2',
    itemId: 'pipe',
    direction: 'in',
    quantity: 20,
    time: '10:18 am',
    dateLabel: 'Today',
    location: 'Aisle A · Rack 01',
    actor: 'Shift A',
    source: 'Delivery note',
    reference: 'IN-1018',
    counterparty: 'Birgunj distribution yard',
    partyLocation: 'Birgunj · Gate 2',
    batchCode: 'TV2-2048',
    note: 'Supplier delivery verified at gate 2',
  },
  {
    id: 'm-3',
    itemId: 'tape',
    direction: 'out',
    quantity: 6,
    time: '9:56 am',
    dateLabel: 'Today',
    location: 'Aisle D · Bin 08',
    actor: 'Shift B',
    source: 'Quick log',
    reference: 'OUT-0956',
    counterparty: 'Internal dispatch counter',
    partyLocation: 'Packing station 1',
    batchCode: 'TV2-0032',
    note: 'Issued to packing station 1',
  },
  {
    id: 'm-4',
    itemId: 'driver',
    direction: 'in',
    quantity: 12,
    time: '9:21 am',
    dateLabel: 'Today',
    location: 'Aisle C · Rack 02',
    actor: 'Shift A',
    source: 'Photo review',
    reference: 'IN-0921',
    counterparty: 'Birgunj distribution yard',
    partyLocation: 'Birgunj · Depot A',
    batchCode: 'TV2-0824',
    note: 'Confirmed from Store Book page 27',
  },
  {
    id: 'm-5',
    itemId: 'driver',
    direction: 'out',
    quantity: 4,
    time: '8:50 am',
    dateLabel: 'Today',
    location: 'Aisle C · Rack 02',
    actor: 'Shift A',
    source: 'Quick log',
    reference: 'OUT-0904',
    counterparty: 'Butwal project site',
    partyLocation: 'Butwal · Sector 3',
    batchCode: 'TV2-0824',
    dispatchTraceCode: '8931234500029-391',
    note: 'Dispatched with courier slip #441',
  },
  {
    id: 'm-6',
    itemId: 'valve',
    direction: 'out',
    quantity: 5,
    time: '4:40 pm',
    dateLabel: 'Yesterday',
    location: 'Aisle A · Rack 05',
    actor: 'Shift B',
    source: 'Quick log',
    reference: 'OUT-0891',
    counterparty: 'Pokhara municipal water project',
    partyLocation: 'Pokhara · Main line',
    batchCode: 'TV2-1192',
    dispatchTraceCode: '8931234500029-389',
  },
  {
    id: 'm-7',
    itemId: 'anchor',
    direction: 'in',
    quantity: 15,
    time: '2:12 pm',
    dateLabel: 'Yesterday',
    location: 'Aisle E · Bin 04',
    actor: 'Shift A',
    source: 'Delivery note',
    reference: 'IN-0884',
    counterparty: 'Birgunj distribution yard',
    partyLocation: 'Birgunj · Gate 1',
    batchCode: 'TV2-4410',
  },
  {
    id: 'm-8',
    itemId: 'gloves',
    direction: 'in',
    quantity: 18,
    time: '11:30 am',
    dateLabel: 'Yesterday',
    location: 'Aisle B · Rack 03',
    actor: 'Shift A',
    source: 'Delivery note',
    reference: 'IN-0872',
    counterparty: 'Hetauda industrial depot',
    partyLocation: 'Hetauda · Bay 4',
    batchCode: 'TV2-1106',
  },
];

export const startingEvidence: EvidenceRecord[] = [
  {
    id: 'ev-27',
    title: 'Delivery book · page 27',
    recordedAt: 'Yesterday, 4:18 pm',
    linesCount: 1,
    status: 'posted',
    note: 'LED driver · 24V (12 pieces IN)',
  },
  {
    id: 'ev-26',
    title: 'Receiving slip · gate 2',
    recordedAt: '16 Aug, 11:05 am',
    linesCount: 3,
    status: 'evidence-only',
    note: 'Kept for supplier cross-check',
  },
];
