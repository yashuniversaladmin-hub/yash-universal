export interface AdminOrder {
  id: string;
  customer: string;
  zone: 'Abha' | 'Khamis Mushait' | 'Sarat Abidah';
  itemsCount: number;
  totalSar: number;
  payment: 'Online' | 'COD';
  status: 'received' | 'confirmed' | 'picking' | 'packed' | 'assigned' | 'picked_up' | 'delivered' | 'cancelled';
  rider: string | null;
  eta: string;
}

export const INITIAL_ORDERS: AdminOrder[] = [
  { id: 'YU-2026-8841', customer: 'Fahad Al-Qahtani', zone: 'Abha', itemsCount: 6, totalSar: 164.4, payment: 'Online', status: 'picking', rider: null, eta: '34 min' },
  { id: 'YU-2026-8840', customer: 'Noura Al-Shehri', zone: 'Khamis Mushait', itemsCount: 4, totalSar: 82.0, payment: 'COD', status: 'packed', rider: 'Khalid M.', eta: '28 min' },
  { id: 'YU-2026-8839', customer: 'Saeed Al-Asiri', zone: 'Sarat Abidah', itemsCount: 9, totalSar: 218.5, payment: 'Online', status: 'picked_up', rider: 'Tariq A.', eta: '18 min' },
  { id: 'YU-2026-8838', customer: 'Maha Al-Harbi', zone: 'Abha', itemsCount: 3, totalSar: 45.0, payment: 'COD', status: 'delivered', rider: 'Khalid M.', eta: 'Delivered' },
];

export const ADMIN_NAV_GROUPS = [
  {
    groupEn: 'Core Operations',
    groupAr: 'العمليات الأساسية',
    items: [
      { id: '02', href: '/', en: 'Overview', ar: 'نظرة عامة' },
      { id: '03', href: '/analytics', en: 'Sales Analytics', ar: 'تحليلات المبيعات' },
      { id: '04', href: '/orders', en: 'Order Management', ar: 'إدارة الطلبات' },
      { id: '06', href: '/customers', en: 'Customers', ar: 'العملاء' },
      { id: '28', href: '/complaints', en: 'Complaints & SLA', ar: 'الشكاوى' },
    ],
  },
  {
    groupEn: 'Catalog & Pricing',
    groupAr: 'الكتالوج والتسعير',
    items: [
      { id: '07', href: '/products', en: 'Products', ar: 'المنتجات' },
      { id: '08', href: '/categories', en: 'Categories', ar: 'الأقسام' },
      { id: '09', href: '/brands', en: 'Brands', ar: 'العلامات التجارية' },
      { id: '10', href: '/pricing', en: 'Pricing', ar: 'التسعير' },
    ],
  },
  {
    groupEn: 'Warehouse & Procurement',
    groupAr: 'المستودع والمشتريات',
    items: [
      { id: '11', href: '/inventory', en: 'Inventory', ar: 'المخزون' },
      { id: '12', href: '/warehouse', en: 'Warehouse Zones', ar: 'المستودع المركزي' },
      { id: '13', href: '/stock-movement', en: 'Stock Movement', ar: 'حركة المخزون' },
      { id: '14', href: '/purchase-orders', en: 'Purchase Orders', ar: 'أوامر الشراء' },
      { id: '15', href: '/suppliers', en: 'Suppliers', ar: 'الموردون' },
      { id: '16', href: '/goods-receiving', en: 'Goods Receiving', ar: 'استلام البضائع' },
      { id: '17', href: '/batch-expiry', en: 'Batch / Expiry (FEFO)', ar: 'الدفعات والصلاحية' },
      { id: '18', href: '/low-stock', en: 'Low Stock Alerts', ar: 'تنبيهات النقص' },
    ],
  },
  {
    groupEn: 'Delivery & Fleet',
    groupAr: 'التوصيل والمناديب',
    items: [
      { id: '19', href: '/riders', en: 'Riders', ar: 'المناديب' },
      { id: '20', href: '/live-delivery', en: 'Live Delivery Map', ar: 'التوصيل المباشر' },
      { id: '21', href: '/delivery-zones', en: 'Delivery Zones', ar: 'نطاقات التوصيل' },
    ],
  },
  {
    groupEn: 'Finance & Marketing',
    groupAr: 'المالية والتسويق',
    items: [
      { id: '22', href: '/finance', en: 'Payments & COD', ar: 'المدفوعات والتحصيل' },
      { id: '23', href: '/refunds', en: 'Refunds', ar: 'الاستردادات' },
      { id: '29', href: '/tax-invoices', en: 'Tax / Invoices', ar: 'الضرائب والفواتير' },
      { id: '30', href: '/finance-reports', en: 'Finance Reports', ar: 'التقارير المالية' },
      { id: '24', href: '/coupons', en: 'Coupons', ar: 'الكوبونات' },
      { id: '25', href: '/campaigns', en: 'Campaigns', ar: 'الحملات' },
      { id: '34', href: '/memberships', en: 'Membership & Rewards', ar: 'العضوية والمكافآت' },
    ],
  },
  {
    groupEn: 'Governance & System',
    groupAr: 'الحوكمة والنظام',
    items: [
      { id: '26', href: '/employees', en: 'Employees', ar: 'الموظفون' },
      { id: '27', href: '/roles', en: 'Roles & Permissions', ar: 'الأدوار والصلاحيات' },
      { id: '31', href: '/notifications', en: 'Notifications', ar: 'الإشعارات' },
      { id: '32', href: '/audit', en: 'Audit Logs', ar: 'سجل التدقيق' },
      { id: '33', href: '/settings', en: 'Settings', ar: 'الإعدادات' },
      { id: '01', href: '/login', en: 'Admin Login', ar: 'تسجيل الدخول' },
    ],
  },
];

export const SECTION_CONFIG: Record<
  string,
  {
    code: string;
    titleEn: string;
    titleAr: string;
    descEn: string;
    descAr: string;
    columns: string[];
    rows: string[][];
    actionLabelEn: string;
    actionLabelAr: string;
  }
> = {
  analytics: {
    code: 'AD-03',
    titleEn: 'Sales Analytics',
    titleAr: 'تحليلات المبيعات',
    descEn: 'Revenue trend, order volume, and category performance across Asir zones.',
    descAr: 'اتجاه الإيرادات وحجم الطلبات وأداء الأقسام في مناطق عسير.',
    columns: ['Zone', 'Orders', 'Revenue (SAR)', 'AOV (SAR)', 'On-Time %'],
    rows: [
      ['Abha', '412', '48,920.00', '118.74', '96.4%'],
      ['Khamis Mushait', '358', '41,150.00', '114.94', '95.1%'],
      ['Sarat Abidah', '124', '14,880.00', '120.00', '93.8%'],
    ],
    actionLabelEn: 'Export CSV Report',
    actionLabelAr: 'تصدير التقرير',
  },
  customers: {
    code: 'AD-06',
    titleEn: 'Customers',
    titleAr: 'العملاء',
    descEn: 'Customer profiles, order history, and support flags.',
    descAr: 'ملفات العملاء وسجل الطلبات وعلامات الدعم.',
    columns: ['Customer', 'Phone', 'Primary Zone', 'Orders', 'Support Flag'],
    rows: [
      ['Fahad Al-Qahtani', '+966 50 123 4567', 'Abha', '14', 'None'],
      ['Noura Al-Shehri', '+966 55 882 1102', 'Khamis Mushait', '9', 'Replacement VIP'],
      ['Saeed Al-Asiri', '+966 54 301 9981', 'Sarat Abidah', '5', 'None'],
    ],
    actionLabelEn: 'View Permitted Profile',
    actionLabelAr: 'عرض الملف المصرح',
  },
  products: {
    code: 'AD-07',
    titleEn: 'Products Catalog',
    titleAr: 'كتالوج المنتجات',
    descEn: 'SKU, bilingual name, barcode, unit, and SAR pricing.',
    descAr: 'رمز SKU والاسم الثنائي اللغة والباركود والوحدة والسعر بالريال.',
    columns: ['SKU', 'English Name', 'Arabic Name', 'Price (SAR)', 'Status'],
    rows: [
      ['YU-DRY-101', 'Almarai Fresh Milk 2L', 'حليب المراعي طازج ٢ لتر', '11.50', 'Active'],
      ['YU-BAK-204', 'Arabic Khobz Pack', 'خبز عربي طازج', '3.00', 'Low Stock'],
      ['YU-PRD-309', 'Abha Sidr Honey 500g', 'عسل سدر أبها ٥٠٠ جم', '145.00', 'Active'],
      ['YU-FRT-412', 'Fresh Red Apples (kg)', 'تفاح أحمر طازج', '8.75', 'Out of Stock'],
    ],
    actionLabelEn: 'Create / Edit SKU',
    actionLabelAr: 'إضافة / تعديل منتج',
  },
  categories: {
    code: 'AD-08',
    titleEn: 'Categories',
    titleAr: 'الأقسام',
    descEn: 'Category tree, ordering, and active state.',
    descAr: 'شجرة الأقسام والترتيب وحالة التفعيل.',
    columns: ['Order', 'Category (EN)', 'Category (AR)', 'SKUs', 'State'],
    rows: [
      ['1', 'Dairy & Eggs', 'الألبان والبيض', '42', 'Active'],
      ['2', 'Bakery', 'المخبوزات', '28', 'Active'],
      ['3', 'Fruits & Vegetables', 'الفواكه والخضروات', '64', 'Active'],
    ],
    actionLabelEn: 'Reorder Categories',
    actionLabelAr: 'إعادة ترتيب الأقسام',
  },
  brands: {
    code: 'AD-09',
    titleEn: 'Brands',
    titleAr: 'العلامات التجارية',
    descEn: 'Brand directory and SKU associations.',
    descAr: 'دليل العلامات التجارية وارتباطها بالمنتجات.',
    columns: ['Brand', 'Origin', 'Linked SKUs', 'Status'],
    rows: [
      ['Almarai', 'Saudi Arabia', '38', 'Active'],
      ['Berain', 'Saudi Arabia', '12', 'Active'],
      ['Asir Highland Farms', 'Abha, KSA', '19', 'Active'],
    ],
    actionLabelEn: 'Add Brand',
    actionLabelAr: 'إضافة علامة تجارية',
  },
  pricing: {
    code: 'AD-10',
    titleEn: 'Pricing & Tax Rules',
    titleAr: 'التسعير والضرائب',
    descEn: 'Base/sale pricing, schedules, and 15% VAT treatment (audited).',
    descAr: 'الأسعار الأساسية والعروض وضريبة القيمة المضافة ١٥٪ (خاضع للتدقيق).',
    columns: ['SKU', 'Base Price (SAR)', 'Sale Price (SAR)', 'VAT', 'Schedule'],
    rows: [
      ['YU-PRD-309', '165.00', '145.00', '15% Included', 'Dec 1 – Dec 31'],
      ['YU-BEV-501', '19.50', '16.00', '15% Included', 'Dec 10 – Dec 20'],
    ],
    actionLabelEn: 'Schedule Price Change',
    actionLabelAr: 'جدولة تعديل سعر',
  },
  warehouse: {
    code: 'AD-12',
    titleEn: 'Central Warehouse Configuration',
    titleAr: 'إعدادات المستودع المركزي',
    descEn: 'Central Abha warehouse zones, cold-chain bays, and operating hours.',
    descAr: 'نطاقات المستودع المركزي بأبها وساعات العمل.',
    columns: ['Zone Code', 'Type', 'Capacity', 'Operating Hours', 'Status'],
    rows: [
      ['Z-CHILL-01', 'Chilled (2–4°C)', '82%', '06:00 – 00:00', 'Operational'],
      ['Z-DRY-02', 'Dry Essentials', '68%', '06:00 – 00:00', 'Operational'],
      ['Z-PACK-03', 'Packing & Dispatch', '54%', '06:00 – 00:00', 'Operational'],
    ],
    actionLabelEn: 'Configure Zones',
    actionLabelAr: 'تعديل النطاقات',
  },
  'stock-movement': {
    code: 'AD-13',
    titleEn: 'Stock Movement Ledger',
    titleAr: 'سجل حركة المخزون',
    descEn: 'Receipts, picks, audited adjustments, and returns.',
    descAr: 'الاستلام والتجهيز والتسويات المدققة والمرتجعات.',
    columns: ['Timestamp', 'SKU', 'Type', 'Qty', 'Actor'],
    rows: [
      ['2026-12-13 22:10', 'YU-DRY-101', 'Pick (-)', '-2', 'WH-Staff-04'],
      ['2026-12-13 20:45', 'YU-BEV-501', 'PO Receipt (+)', '+60', 'WH-Sup-01'],
      ['2026-12-13 18:15', 'YU-FRT-412', 'Damaged Quarantine', '-5', 'WH-Sup-01'],
    ],
    actionLabelEn: 'Audit Movement',
    actionLabelAr: 'تدقيق الحركة',
  },
  'purchase-orders': {
    code: 'AD-14',
    titleEn: 'Purchase Orders',
    titleAr: 'أوامر الشراء',
    descEn: 'Internal procurement POs, supplier ETAs, and receiving status.',
    descAr: 'أوامر الشراء الداخلية ومواعيد وصول الموردين.',
    columns: ['PO Number', 'Supplier', 'Items', 'ETA', 'Status'],
    rows: [
      ['PO-2026-409', 'Almarai Distribution', '180 units', '2026-12-14 07:00', 'Approved'],
      ['PO-2026-410', 'Asir Bakery Co.', '90 packs', '2026-12-14 05:30', 'In Transit'],
    ],
    actionLabelEn: 'Create Purchase Order',
    actionLabelAr: 'إنشاء أمر شراء',
  },
  suppliers: {
    code: 'AD-15',
    titleEn: 'Suppliers',
    titleAr: 'الموردون',
    descEn: 'Approved supplier contacts, payment terms, and compliance docs.',
    descAr: 'جهات اتصال الموردين المعتمدين وشروط الدفع والوثائق.',
    columns: ['Supplier', 'Category', 'Lead Time', 'Terms', 'Status'],
    rows: [
      ['Almarai Distribution', 'Dairy', '24 hrs', 'Net 30', 'Verified'],
      ['Asir Highland Farms', 'Produce & Honey', '12 hrs', 'Net 15', 'Verified'],
    ],
    actionLabelEn: 'Add Supplier',
    actionLabelAr: 'إضافة مورد',
  },
  'goods-receiving': {
    code: 'AD-16',
    titleEn: 'Goods Receiving',
    titleAr: 'استلام البضائع',
    descEn: 'Expected vs received PO quantities and variance review.',
    descAr: 'الكميات المتوقعة مقابل المستلمة ومراجعة الفروقات.',
    columns: ['PO #', 'SKU', 'Expected', 'Received', 'Decision'],
    rows: [
      ['PO-2026-408', 'YU-BEV-501', '60', '60', 'Accepted'],
      ['PO-2026-407', 'YU-BAK-204', '50', '46', 'Partial (Flagged)'],
    ],
    actionLabelEn: 'Approve Partial Receipt',
    actionLabelAr: 'اعتماد الاستلام الجزئي',
  },
  'batch-expiry': {
    code: 'AD-17',
    titleEn: 'Batch / Expiry (FEFO)',
    titleAr: 'الدفعات وتواريخ الصلاحية',
    descEn: 'First-Expired-First-Out controls across perishable SKUs.',
    descAr: 'ضوابط الصرف حسب الأقرب انتهاءً للمنتجات الطازجة.',
    columns: ['Batch', 'SKU', 'Expiry Date', 'Qty', 'FEFO Priority'],
    rows: [
      ['B26-12B', 'YU-BAK-204', '2026-12-15', '6', 'Critical (Pick First)'],
      ['B26-12A', 'YU-DRY-101', '2026-12-20', '48', 'Normal'],
    ],
    actionLabelEn: 'Quarantine Expiring Batch',
    actionLabelAr: 'حجر الدفعة القريبة',
  },
  'low-stock': {
    code: 'AD-18',
    titleEn: 'Low Stock & Replenishment',
    titleAr: 'تنبيهات نقص المخزون',
    descEn: 'SKUs below threshold requiring purchase requests.',
    descAr: 'المنتجات الأقل من الحد الأدنى والتي تتطلب طلب شراء.',
    columns: ['SKU', 'Product', 'Available', 'Threshold', 'Action'],
    rows: [
      ['YU-BAK-204', 'Fresh Arabic Khobz Pack', '6', '15', 'Reorder Triggered'],
      ['YU-FRT-412', 'Fresh Red Apples', '0', '20', 'Urgent PO Needed'],
    ],
    actionLabelEn: 'Create Purchase Request',
    actionLabelAr: 'إنشاء طلب شراء',
  },
  'live-delivery': {
    code: 'AD-20',
    titleEn: 'Live Delivery Monitor',
    titleAr: 'مراقبة التوصيل المباشر',
    descEn: 'Active rider jobs, route status, and audited reassignment.',
    descAr: 'مهام المناديب النشطة وحالة المسار وإعادة التعيين المدققة.',
    columns: ['Order', 'Rider', 'Zone', 'ETA', 'Status'],
    rows: [
      ['YU-2026-8839', 'Tariq A.', 'Sarat Abidah', '18 min', 'Picked Up'],
      ['YU-2026-8840', 'Khalid M.', 'Khamis Mushait', '28 min', 'Assigned'],
    ],
    actionLabelEn: 'Reassign Rider (Audited)',
    actionLabelAr: 'إعادة تعيين مندوب',
  },
  'delivery-zones': {
    code: 'AD-21',
    titleEn: 'Delivery Zones & Estimates',
    titleAr: 'نطاقات التوصيل',
    descEn: 'Service polygons and ETA promises for Abha, Khamis Mushait & Sarat Abidah.',
    descAr: 'نطاقات الخدمة وأوقات التوصيل المتوقعة.',
    columns: ['Zone', 'Active Riders', 'Target ETA', 'Status'],
    rows: [
      ['Abha', '8', '30–45 min', 'Serviceable'],
      ['Khamis Mushait', '7', '30–45 min', 'Serviceable'],
      ['Sarat Abidah', '3', '35–45 min', 'Serviceable'],
    ],
    actionLabelEn: 'Test Address Coverage',
    actionLabelAr: 'اختبار تغطية عنوان',
  },
  refunds: {
    code: 'AD-23',
    titleEn: 'Refund Approvals',
    titleAr: 'موافقات الاسترداد',
    descEn: 'Reason, SAR amount, and role-based approval with audit trail.',
    descAr: 'السبب والمبلغ بالريال والموافقة حسب الصلاحية.',
    columns: ['Refund ID', 'Order', 'Amount (SAR)', 'Reason', 'Status'],
    rows: [
      ['REF-901', 'YU-2026-8812', '24.50', 'Damaged item on delivery', 'Pending Approval'],
      ['REF-900', 'YU-2026-8799', '8.75', 'Out-of-stock rejected sub', 'Approved'],
    ],
    actionLabelEn: 'Approve Selected Refund',
    actionLabelAr: 'اعتماد الاسترداد',
  },
  coupons: {
    code: 'AD-24',
    titleEn: 'Coupons',
    titleAr: 'الكوبونات',
    descEn: 'Discount codes, eligibility, dates, and usage limits.',
    descAr: 'أكواد الخصم والشروط والتواريخ وحدود الاستخدام.',
    columns: ['Code', 'Discount', 'Min Order', 'Usage', 'State'],
    rows: [
      ['YASH10', '10%', '50 SAR', '142 / 500', 'Active'],
      ['ASIRFREE', 'Free Delivery', '75 SAR', '88 / 300', 'Active'],
    ],
    actionLabelEn: 'Create Coupon',
    actionLabelAr: 'إنشاء كوبون',
  },
  campaigns: {
    code: 'AD-25',
    titleEn: 'Campaigns',
    titleAr: 'الحملات الترويجية',
    descEn: 'Bilingual banners, featured products, and schedule.',
    descAr: 'البنرات الثنائية اللغة والمنتجات المميزة والجدول الزمني.',
    columns: ['Campaign', 'Placement', 'Schedule', 'Status'],
    rows: [
      ['Winter Asir Essentials', 'Home Hero', 'Dec 1 – Dec 31', 'Published'],
      ['Fresh Bakery Morning', 'Category Banner', 'Daily 06:00–11:00', 'Published'],
    ],
    actionLabelEn: 'Publish Campaign',
    actionLabelAr: 'نشر حملة',
  },
  employees: {
    code: 'AD-26',
    titleEn: 'Employees',
    titleAr: 'الموظفون',
    descEn: 'Staff profiles, department (Warehouse / Operations / Finance), and status.',
    descAr: 'ملفات الموظفين والأقسام والحالة.',
    columns: ['ID', 'Name', 'Department', 'Role', 'Status'],
    rows: [
      ['EMP-01', 'Abdullah S.', 'Operations', 'Ops Manager', 'Active'],
      ['EMP-04', 'Majed K.', 'Warehouse', 'Senior Picker', 'Active'],
      ['EMP-09', 'Reem A.', 'Finance', 'Reconciliation Analyst', 'Active'],
    ],
    actionLabelEn: 'Add Employee',
    actionLabelAr: 'إضافة موظف',
  },
  roles: {
    code: 'AD-27',
    titleEn: 'Roles & Permission Matrix',
    titleAr: 'الأدوار ومصفوفة الصلاحيات',
    descEn: 'Least-privilege access control across Admin, Warehouse, Finance, and Support.',
    descAr: 'صلاحيات الحد الأدنى عبر الإدارة والمستودع والمالية والدعم.',
    columns: ['Role', 'Refunds', 'Stock Adjust', 'Rider Reassign', 'Audit Export'],
    rows: [
      ['Super Admin', 'Yes', 'Yes', 'Yes', 'Yes'],
      ['Ops Manager', 'Up to 100 SAR', 'No', 'Yes (Audited)', 'No'],
      ['Warehouse Supervisor', 'No', 'Yes (Audited)', 'No', 'No'],
      ['Finance Analyst', 'Approve', 'No', 'No', 'Restricted'],
    ],
    actionLabelEn: 'Update Permissions (Audited)',
    actionLabelAr: 'تحديث الصلاحيات',
  },
  complaints: {
    code: 'AD-28',
    titleEn: 'Complaints & SLA',
    titleAr: 'الشكاوى واتفاقية مستوى الخدمة',
    descEn: 'Customer tickets, priority, and SLA timers.',
    descAr: 'تذاكر العملاء والأولوية ومؤقتات SLA.',
    columns: ['Ticket', 'Order', 'Priority', 'SLA Remaining', 'Status'],
    rows: [
      ['TKT-302', 'YU-2026-8812', 'High', '01:15 hrs', 'Assigned'],
      ['TKT-299', 'YU-2026-8790', 'Normal', 'Resolved', 'Closed'],
    ],
    actionLabelEn: 'Resolve Ticket',
    actionLabelAr: 'إغلاق التذكرة',
  },
  'tax-invoices': {
    code: 'AD-29',
    titleEn: 'Tax & ZATCA Invoices',
    titleAr: 'الضرائب والفواتير',
    descEn: '15% VAT summary, invoice states, and exception review.',
    descAr: 'ملخص ضريبة القيمة المضافة ١٥٪ وحالة الفواتير.',
    columns: ['Invoice #', 'Order', 'Net (SAR)', 'VAT 15%', 'State'],
    rows: [
      ['INV-2026-8841', 'YU-2026-8841', '142.96', '21.44', 'Issued'],
      ['INV-2026-8840', 'YU-2026-8840', '71.30', '10.70', 'Issued'],
    ],
    actionLabelEn: 'Review Exceptions',
    actionLabelAr: 'مراجعة الاستثناءات',
  },
  'finance-reports': {
    code: 'AD-30',
    titleEn: 'Finance Reports & COD Reconciliation',
    titleAr: 'التقارير المالية ومطابقة الدفع عند الاستلام',
    descEn: 'Sales, refunds, and rider COD handover reconciliation.',
    descAr: 'المبيعات والاستردادات ومطابقة التحصيل النقدي من المناديب.',
    columns: ['Date', 'Online (SAR)', 'COD Collected (SAR)', 'Refunds (SAR)', 'Variance'],
    rows: [
      ['2026-12-13', '18,420.00', '6,190.00', '240.00', '0.00 SAR'],
      ['2026-12-12', '16,950.00', '5,880.00', '110.00', '0.00 SAR'],
    ],
    actionLabelEn: 'Controlled Export',
    actionLabelAr: 'تصدير مالي محكم',
  },
  notifications: {
    code: 'AD-31',
    titleEn: 'Bilingual Notifications',
    titleAr: 'إدارة الإشعارات',
    descEn: 'Arabic & English push/SMS templates for orders, replacements, and riders.',
    descAr: 'قوالب الإشعارات والرسائل النصية باللغتين العربية والإنجليزية.',
    columns: ['Template Key', 'Trigger', 'EN Preview', 'AR Preview'],
    rows: [
      ['SUB_REQUIRED', 'Out of stock', 'Approve substitute?', 'هل توافق على البديل؟'],
      ['ORDER_PICKED_UP', 'Rider pickup', 'Rider is on the way', 'المندوب في طريقه إليك'],
    ],
    actionLabelEn: 'Edit Templates',
    actionLabelAr: 'تعديل القوالب',
  },
  settings: {
    code: 'AD-33',
    titleEn: 'System Settings',
    titleAr: 'إعدادات النظام',
    descEn: 'Admin-only business config, replacement timeout, and payment provider refs.',
    descAr: 'إعدادات العمل ومهلة موافقة البديل وربط مزود الدفع (للمدير فقط).',
    columns: ['Setting', 'Current Value', 'Scope'],
    rows: [
      ['Replacement Timeout', '5 minutes (fallback: remove item)', 'Operations'],
      ['Delivery Promise', '30–45 min (when serviceable)', 'Customer Facing'],
      ['Currency', 'SAR (Saudi Riyal)', 'Global'],
    ],
    actionLabelEn: 'Save Admin Config',
    actionLabelAr: 'حفظ الإعدادات',
  },
  memberships: {
    code: 'AD-34',
    titleEn: 'Membership & Rewards',
    titleAr: 'العضوية والمكافآت',
    descEn: 'Customer membership records, editable tiers, loyalty rules, rewards and redemption operations.',
    descAr: 'سجلات العضوية والفئات وقواعد النقاط والمكافآت وعمليات الاستبدال.',
    columns: ['Program Rule', 'Current Configuration', 'Eligibility', 'Status'],
    rows: [
      ['Membership tiers', 'Silver / Gold / Platinum / Diamond', 'Thresholds managed in the live membership screen', 'Configurable'],
      ['Order bonus', 'SAR 10 = 1 point by default', 'Delivered and paid orders', 'Backend-managed'],
      ['Review bonus', '1 point by default', 'Verified paid purchase review', 'Backend-managed'],
    ],
    actionLabelEn: 'Review Membership Rules',
    actionLabelAr: 'مراجعة قواعد العضوية',
  },
};
