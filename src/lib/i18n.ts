export type Language = 'en' | 'vi' | 'ne';

export const LANGUAGE_OPTIONS: { code: Language; short: string; label: string }[] = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'vi', short: 'VN', label: 'Tiếng Việt' },
  { code: 'ne', short: 'NE', label: 'नेपाली' },
];

export const LANGUAGE_LOCALE: Record<Language, string> = {
  en: 'en-GB',
  vi: 'vi-VN',
  ne: 'ne-NP',
};

export interface Translations {
  // Navigation & shell
  warehouseRoom: string;
  workspace: string;
  navHome: string;
  navHomeShort: string;
  navPhoto: string;
  navPhotoShort: string;
  navLedger: string;
  navLedgerShort: string;
  navCount: string;
  navCountShort: string;
  navTrace: string;
  navTraceShort: string;
  confidentialTitle: string;
  confidentialSub: string;
  previewReset: string;
  warehouseTeam: string;
  morningShift: string;
  searchPlaceholder: string;
  logMove: string;
  footerLeft: string;
  footerRight: string;

  // Common
  inStock: string;
  lowStock: string;
  cancel: string;
  close: string;
  done: string;
  saveItem: string;
  confirmPost: string;
  stockIn: string;
  stockOut: string;
  allItems: string;
  allCategories: string;
  exportCsv: string;
  addItem: string;
  unit: string;
  quantity: string;
  itemSku: string;
  location: string;
  onHand: string;
  reorderAt: string;
  status: string;
  type: string;
  fromToTrace: string;
  batchLocation: string;
  timeRef: string;
  receivedFromLabel: string;
  transferredToLabel: string;
  batchLotLabel: string;
  originSiteLabel: string;
  destSiteLabel: string;
  optionalEvidence: string;
  requiredTrace: string;
  hideCoords: string;
  showCoords: string;
  fromPrefix: string;
  toPrefix: string;
  clearFilters: string;
  copySummary: string;
  downloadCsv: string;
  goBack: string;
  dismiss: string;
  approveAdjust: string;
  approved: string;
  matched: string;
  needsApproval: string;
  posted: string;
  evidenceOnly: string;

  // Home screen
  homeTitle: string;
  homeDesc: string;
  scanBookPage: string;
  multiLineLog: string;
  kpiActiveSkus: string;
  kpiActiveSub: string;
  kpiLowStock: string;
  kpiLowSub: string;
  kpiMovesToday: string;
  kpiPendingReview: string;
  receiving: string;
  dispatch: string;
  stockInCardDesc: string;
  stockOutCardDesc: string;
  startStockIn: string;
  startStockOut: string;
  pinnedTitle: string;
  pinnedDesc: string;
  runningLowTitle: string;
  runningLowDesc: string;
  reviewAll: string;
  allAboveReorder: string;
  recentMovesTitle: string;
  recentMovesDesc: string;
  fullLedger: string;
  noMovementsYet: string;

  // Photo logbook
  photoKicker: string;
  photoTitle: string;
  photoDesc: string;
  uploadLedgerPhoto: string;
  safetyTitle: string;
  safetyDesc: string;
  sampleBookTitle: string;
  uploadedPhotoTitle: string;
  evidenceLabel: string;
  evidenceCaption: string;
  draftLinesTitle: string;
  draftLinesDesc: string;
  awaitingReview: string;
  matchLabel: string;
  verifyCarefully: string;
  matchedSkuLabel: string;
  qtyInBookLabel: string;
  actionLabel: string;
  addLineFromPhoto: string;
  sourceTraceLabel: string;
  keepEvidenceOnly: string;
  evidenceSavedMsg: string;
  evidenceArchiveTitle: string;
  evidenceArchiveDesc: string;

  // Ledger screen
  ledgerKicker: string;
  ledgerTitle: string;
  ledgerDesc: string;
  filterPlaceholder: string;
  noMatchingItems: string;
  noMatchingDesc: string;
  currentBalance: string;
  reorderMin: string;
  movementTrail: string;
  traceAction: string;
  noSkuMoves: string;
  internalRecord: string;

  // Cycle count
  countKicker: string;
  countTitle: string;
  countDesc: string;
  scopeFocus: string;
  scopeLow: string;
  scopeAll: string;
  countSafetyTitle: string;
  countSafetyDesc: string;
  countSheetTitle: string;
  countSheetDesc: string;
  systemQty: string;
  countedQty: string;
  variance: string;
  reason: string;
  countFooterNote: string;
  submitApproval: string;
  submittedCountsTitle: string;
  submittedCountsDesc: string;
  reasonMatches: string;
  reasonDiffers: string;
  reasonUnlogged: string;
  reasonDamaged: string;
  reasonWrongRack: string;

  // Traceability screen
  traceKicker: string;
  traceTitle: string;
  traceDesc: string;
  exportChain: string;
  batchFilterLabel: string;
  allBatches: string;
  liveChainDesc: string;
  stageOrigin: string;
  stageCompany: string;
  stageCustomer: string;
  noInYet: string;
  noOutYet: string;
  receivedFromTitle: string;
  transferredToTitle: string;
  recordedReceipts: string;
  recordedTransfers: string;
  itemInFocus: string;
  lastChecked: string;
  openItemLedger: string;
  handoffRecord: string;
  handoffDesc: string;
  exportChainCsv: string;

  // QuickLogDialog
  quickInDesc: string;
  quickOutDesc: string;
  switchIn: string;
  switchOut: string;
  traceHeadingIn: string;
  traceHeadingOut: string;
  warehouseDeskLabel: string;
  itemsInMove: string;
  wholeUnitsHint: string;
  multiLine: string;
  addAnotherLine: string;
  sameMovement: string;
  refNoteLabel: string;
  refNoteInPlaceholder: string;
  refNoteOutPlaceholder: string;
  replacePhoto: string;
  attachPhoto: string;
  auditNote: string;

  // AddItemDialog
  addSkuTitle: string;
  addSkuDesc: string;
  skuCodeLabel: string;
  categoryLabel: string;
  itemNameLabel: string;
  warehouseLocLabel: string;
  openingBalLabel: string;
  reorderPointLabel: string;

  // PhotoConfirmDialog
  confirmPhotoTitle: string;
  confirmPhotoDesc: string;

  // ExportTraceDialog
  exportTraceTitle: string;
  exportTraceDesc: string;
  csvReady: string;
  maskedDisclaimer: string;

  // PreviewInfoDialog
  previewTitle: string;
  previewDesc: string;
  previewInfo1Title: string;
  previewInfo1Desc: string;
  previewInfo2Title: string;
  previewInfo2Desc: string;
  previewInfo3Title: string;
  previewInfo3Desc: string;
  resetSampleData: string;

  // QR label & public traceability report
  labelPreviewTitle: string;
  labelPreviewDesc: string;
  dispatchedItemsTitle: string;
  qrStatusLabel: string;
  statusNotPrinted: string;
  statusPrinted: string;
  statusAttached: string;
  linkCopied: string;
  copyTraceLink: string;
  openPublicReport: string;
  downloadQr: string;
  printLabel: string;
  backToApp: string;
  reportNotFoundTitle: string;
  reportNotFoundDesc: string;
  publicVerifiedBadge: string;
  routeMapTitle: string;
  routeMapDesc: string;
  timelineTitle: string;
  attachedEvidenceTitle: string;
  readOnlyNotice: string;
  noEvidenceAttached: string;

  // Dispatch Tracking & Stock OUT origin/coords
  dispatchTrackingTitle: string;
  dispatchTrackingDesc: string;
  originOptionalLabel: string;
  originPlaceholder: string;
  viewQrLabel: string;
  openTraceReport: string;
  recentDispatchesTitle: string;
  noDispatchesYet: string;
  willGenerateQrNote: string;
  latLabel: string;
  lngLabel: string;
  coordAutoFilled: string;
  customerCoordsLabel: string;
  originCoordsLabel: string;
  traceCodeCol: string;
  routeCol: string;
  qrLabelCol: string;
  actionsCol: string;

  // Master Data & Media
  navMaster: string;
  navMasterShort: string;
  masterKicker: string;
  masterTitle: string;
  masterDesc: string;
  tabCompany: string;
  tabSuppliers: string;
  tabCustomers: string;
  tabProducts: string;
  companyProfileTitle: string;
  companyProfileDesc: string;
  companyNameLabel: string;
  siteDetailLabel: string;
  addressLabel: string;
  contactLabel: string;
  configuredCoordsTitle: string;
  coordsHiddenPublicNote: string;
  regionCoordsHint: string;
  autoRouteFromMaster: string;
  addSupplier: string;
  addCustomer: string;
  partnerCodeLabel: string;
  partnerNameLabel: string;
  activeStatus: string;
  inactiveStatus: string;
  editBtn: string;
  activateBtn: string;
  deactivateBtn: string;
  saveChanges: string;
  searchPartnerPlaceholder: string;
  uploadFacilityImage: string;
  uploadProductImage: string;
  removeImage: string;
  noImageYet: string;
  productImageHint: string;
  masterSavedNotice: string;
  imageUploadError: string;
  nameRequiredError: string;
  invalidCoordsError: string;
  codeFormatLabel: string;
  reportTabInfo: string;
  reportTabProducts: string;
  routeMapNoCoordsDesc: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    warehouseRoom: 'Main storeroom',
    workspace: 'Workspace',
    navHome: 'Quick log',
    navHomeShort: 'Quick log',
    navPhoto: 'Photo logbook',
    navPhotoShort: 'Logbook',
    navLedger: 'Items & ledger',
    navLedgerShort: 'Items',
    navCount: 'Cycle count',
    navCountShort: 'Count',
    navTrace: 'Traceability',
    navTraceShort: 'Trace',
    confidentialTitle: 'Confidential workspace',
    confidentialSub: 'Internal stock records only',
    previewReset: 'Preview & reset',
    warehouseTeam: 'Warehouse team',
    morningShift: 'Morning shift',
    searchPlaceholder: 'Search item, SKU, or rack',
    logMove: 'Log move',
    footerLeft: 'Fieldstock · Internal warehouse stock desk',
    footerRight: 'Confidential sample preview · saved locally in this browser',

    inStock: 'In stock',
    lowStock: 'Low stock',
    cancel: 'Cancel',
    close: 'Close',
    done: 'Done',
    saveItem: 'Save item',
    confirmPost: 'Confirm & Post',
    stockIn: 'Stock IN',
    stockOut: 'Stock OUT',
    allItems: 'All items',
    allCategories: 'All categories',
    exportCsv: 'Export CSV',
    addItem: 'Add item',
    unit: 'Unit',
    quantity: 'Quantity',
    itemSku: 'Item / SKU',
    location: 'Location',
    onHand: 'On hand',
    reorderAt: 'Reorder at',
    status: 'Status',
    type: 'Type',
    fromToTrace: 'From / To (Trace)',
    batchLocation: 'Batch / Location',
    timeRef: 'Time / ref',
    receivedFromLabel: 'Received from (Supplier)',
    transferredToLabel: 'Transferred to (Customer)',
    batchLotLabel: 'Batch / lot code',
    originSiteLabel: 'Origin site / gate',
    destSiteLabel: 'Destination site',
    optionalEvidence: 'Optional evidence',
    requiredTrace: 'Required for chain of custody',
    hideCoords: 'Hide coordinates',
    showCoords: 'Show coordinates',
    fromPrefix: 'From',
    toPrefix: 'To',
    clearFilters: 'Clear filters',
    copySummary: 'Copy summary',
    downloadCsv: 'Download CSV',
    goBack: 'Go back',
    dismiss: 'Dismiss',
    approveAdjust: 'Approve & adjust',
    approved: 'Approved',
    matched: 'Matched',
    needsApproval: 'Needs approval',
    posted: 'Posted',
    evidenceOnly: 'Evidence only',

    homeTitle: 'Stock desk',
    homeDesc: 'Log daily Stock IN and Stock OUT moves with full source and recipient traceability.',
    scanBookPage: 'Scan book page',
    multiLineLog: 'Multi-line log',
    kpiActiveSkus: 'Active SKUs',
    kpiActiveSub: '1,000+ catalogue',
    kpiLowStock: 'Low stock alerts',
    kpiLowSub: 'At or below reorder threshold',
    kpiMovesToday: 'Moves today',
    kpiPendingReview: 'Pending review',
    receiving: 'Receiving',
    dispatch: 'Dispatch',
    stockInCardDesc: 'Log incoming deliveries with supplier source and batch code.',
    stockOutCardDesc: 'Record items transferred to customers, teams, or project sites.',
    startStockIn: 'Start Stock IN',
    startStockOut: 'Start Stock OUT',
    pinnedTitle: 'Pinned items',
    pinnedDesc: 'High-turnover SKUs your shift reaches for most.',
    runningLowTitle: 'Running low',
    runningLowDesc: 'Items currently at or below reorder level.',
    reviewAll: 'Review all',
    allAboveReorder: 'Every item is above its reorder threshold.',
    recentMovesTitle: 'Recent movements',
    recentMovesDesc: 'Append-only history — every Stock IN and OUT records who sent or received it.',
    fullLedger: 'Full ledger',
    noMovementsYet: 'No movements recorded yet. Log Stock IN or Stock OUT to begin.',

    photoKicker: 'Paper-to-digital bridge',
    photoTitle: 'Photo logbook',
    photoDesc: 'Photograph handwritten store books and confirm every line before it updates stock.',
    uploadLedgerPhoto: 'Upload ledger photo',
    safetyTitle: 'Nothing posts automatically.',
    safetyDesc: 'Review each extracted item and quantity first. Balances update only after operator confirmation.',
    sampleBookTitle: 'Sample store book page',
    uploadedPhotoTitle: 'Uploaded ledger photo',
    evidenceLabel: 'Evidence',
    evidenceCaption: 'Original photo remains attached to every confirmed movement.',
    draftLinesTitle: 'Draft line items',
    draftLinesDesc: 'Verify SKU and quantity below before posting.',
    awaitingReview: 'Awaiting review',
    matchLabel: 'match',
    verifyCarefully: 'verify carefully',
    matchedSkuLabel: 'Matched SKU',
    qtyInBookLabel: 'Quantity in book',
    actionLabel: 'Action',
    addLineFromPhoto: 'Add line from photo',
    sourceTraceLabel: 'Source traceability',
    keepEvidenceOnly: 'Keep as evidence only',
    evidenceSavedMsg: 'Saved as evidence only. Add a line or upload a new photo to post stock.',
    evidenceArchiveTitle: 'Photo evidence archive',
    evidenceArchiveDesc: 'Recent pages saved alongside stock movements.',

    ledgerKicker: 'Stock catalogue',
    ledgerTitle: 'Items & ledger',
    ledgerDesc: 'Search SKUs by name or rack, check live stock, and follow every recorded movement.',
    filterPlaceholder: 'Filter by name, SKU, category, or rack',
    noMatchingItems: 'No matching items',
    noMatchingDesc: 'Try clearing a category filter or searching a shorter SKU.',
    currentBalance: 'Current balance',
    reorderMin: 'Reorder min',
    movementTrail: 'Movement trail',
    traceAction: 'Trace',
    noSkuMoves: 'No movements logged for this SKU yet.',
    internalRecord: 'Internal confidential record',

    countKicker: 'Physical stock check',
    countTitle: 'Cycle count',
    countDesc: 'Count what sits on the shelf. Variances wait for supervisor approval before changing balances.',
    scopeFocus: 'Focus aisles',
    scopeLow: 'Low stock',
    scopeAll: 'All SKUs',
    countSafetyTitle: 'Count first, reconcile second.',
    countSafetyDesc: 'System stock remains untouched until a supervisor reviews and approves any variance.',
    countSheetTitle: 'Count sheet',
    countSheetDesc: 'Enter physical quantities counted on the rack.',
    systemQty: 'System qty',
    countedQty: 'Counted qty',
    variance: 'Variance',
    reason: 'Reason',
    countFooterNote: 'Variances create audited adjustment movements only upon approval.',
    submitApproval: 'Submit for approval',
    submittedCountsTitle: 'Submitted counts & approvals',
    submittedCountsDesc: 'Review pending variances and apply official adjustment movements.',
    reasonMatches: 'Matches shelf',
    reasonDiffers: 'Shelf count differs',
    reasonUnlogged: 'Unlogged delivery',
    reasonDamaged: 'Damaged / lost',
    reasonWrongRack: 'Wrong rack entry',

    traceKicker: 'Stock IN / OUT chain of custody',
    traceTitle: 'Traceability',
    traceDesc: 'See exactly who supplied each batch and which customer received every transfer.',
    exportChain: 'Export chain',
    batchFilterLabel: 'Batch filter',
    allBatches: 'All batches',
    liveChainDesc: 'Live chain built from your Stock IN receipts and Stock OUT transfers.',
    stageOrigin: 'Origin · Received from',
    stageCompany: 'Company · Stored at',
    stageCustomer: 'Customer · Transferred to',
    noInYet: 'No Stock IN receipts logged for this selection yet.',
    noOutYet: 'No Stock OUT transfers logged for this selection yet.',
    receivedFromTitle: 'Received from (Stock IN)',
    transferredToTitle: 'Transferred to (Stock OUT)',
    recordedReceipts: 'supplier receipt(s)',
    recordedTransfers: 'customer transfer(s)',
    itemInFocus: 'Item in focus',
    lastChecked: 'Last checked',
    openItemLedger: 'Open item ledger',
    handoffRecord: 'Hand-off record',
    handoffDesc: 'Export all incoming supplier receipts and outgoing customer transfers for this SKU as CSV.',
    exportChainCsv: 'Export chain CSV',

    quickInDesc: 'Record who supplied this batch and where it entered the warehouse.',
    quickOutDesc: 'Record who receives this shipment and which batch leaves the warehouse.',
    switchIn: 'Stock IN · Receiving',
    switchOut: 'Stock OUT · Dispatch',
    traceHeadingIn: 'Traceability · Origin → Company',
    traceHeadingOut: 'Traceability · Company → Customer',
    warehouseDeskLabel: 'Warehouse desk',
    itemsInMove: 'Items in this move',
    wholeUnitsHint: 'Choose SKUs and enter whole-unit quantities.',
    multiLine: 'Multi-line',
    addAnotherLine: 'Add another line',
    sameMovement: 'same movement record',
    refNoteLabel: 'Reference note (optional)',
    refNoteInPlaceholder: 'Supplier delivery note, vehicle number, or gate ref',
    refNoteOutPlaceholder: 'Recipient team, project site, or dispatch slip',
    replacePhoto: 'Replace photo',
    attachPhoto: 'Attach receipt or book photo',
    auditNote: 'Creates a new movement record. Past stock history is never overwritten.',

    addSkuTitle: 'Add SKU to catalogue',
    addSkuDesc: 'Register a new item with its rack location, opening balance, and reorder point.',
    skuCodeLabel: 'SKU code',
    categoryLabel: 'Category',
    itemNameLabel: 'Item name & spec',
    warehouseLocLabel: 'Warehouse location',
    openingBalLabel: 'Opening balance',
    reorderPointLabel: 'Reorder point',

    confirmPhotoTitle: 'Post these reviewed lines?',
    confirmPhotoDesc: 'Original photo stays attached as evidence.',

    exportTraceTitle: 'Traceability export preview',
    exportTraceDesc: 'Chain of custody for',
    csvReady: 'CSV ready',
    maskedDisclaimer: 'Coordinates remain masked unless explicitly revealed.',

    previewTitle: 'About this client preview',
    previewDesc: 'Fieldstock demonstrates replacing manual paper stock books with traceable IN/OUT flows.',
    previewInfo1Title: 'Confidential internal design',
    previewInfo1Desc: 'Built with sample records only so no real company data is exposed.',
    previewInfo2Title: 'Saved locally in this browser',
    previewInfo2Desc: 'Changes stay after refresh until you reset the sample data below.',
    previewInfo3Title: 'Ready for full rollout',
    previewInfo3Desc: 'Structured for 600+ active items and 1,000+ SKUs with full supplier-to-customer tracking.',
    resetSampleData: 'Reset sample data',

    labelPreviewTitle: 'Traceability QR Label',
    labelPreviewDesc: 'Print and attach directly to the carton or item',
    dispatchedItemsTitle: 'Dispatched items',
    qrStatusLabel: 'Label status',
    statusNotPrinted: 'Not printed',
    statusPrinted: 'Printed',
    statusAttached: 'Attached',
    linkCopied: 'Link copied',
    copyTraceLink: 'Copy public link',
    openPublicReport: 'Open public report',
    downloadQr: 'Download QR PNG',
    printLabel: 'Print label',
    backToApp: 'Back to Fieldstock',
    reportNotFoundTitle: 'Traceability record not found',
    reportNotFoundDesc: 'This QR code does not match any dispatch saved in this browser yet.',
    publicVerifiedBadge: 'Verified dispatch record',
    routeMapTitle: 'Multi-point route map',
    routeMapDesc: 'Coordinates connected in sequence: Origin → Warehouse → Customer.',
    timelineTitle: 'Dispatch timeline',
    attachedEvidenceTitle: 'Attached evidence document',
    readOnlyNotice: 'Read-only public verification view',
    noEvidenceAttached: 'No document photo was attached to this dispatch.',

    dispatchTrackingTitle: 'Dispatch tracking & QR labels',
    dispatchTrackingDesc: 'Verify which SKU, batch, and quantity went to each customer along with QR label status.',
    originOptionalLabel: 'Origin / Supplier (optional)',
    originPlaceholder: 'Leave blank if internal stock only',
    viewQrLabel: 'QR Label',
    openTraceReport: 'Trace report',
    recentDispatchesTitle: 'Recent dispatches with QR',
    noDispatchesYet: 'No Stock OUT dispatches with QR codes yet.',
    willGenerateQrNote: 'Confirming Stock OUT automatically generates a unique traceability code and opens the printable QR label.',
    latLabel: 'Latitude',
    lngLabel: 'Longitude',
    coordAutoFilled: 'Auto-filled from preset site',
    customerCoordsLabel: 'Customer coordinates',
    originCoordsLabel: 'Origin coordinates (optional)',
    traceCodeCol: 'Trace code',
    routeCol: 'Route',
    qrLabelCol: 'QR status',
    actionsCol: 'Actions',

    navMaster: 'Master data',
    navMasterShort: 'Data',
    masterKicker: 'Directory & media',
    masterTitle: 'Master data',
    masterDesc: 'Manage Company, Suppliers, Customers, representative coordinates, and facility/product images.',
    tabCompany: 'Company',
    tabSuppliers: 'Suppliers',
    tabCustomers: 'Customers',
    tabProducts: 'Products',
    companyProfileTitle: 'Company / warehouse profile',
    companyProfileDesc: 'Used as the dispatch origin point and header image on public traceability reports.',
    companyNameLabel: 'Company / warehouse name',
    siteDetailLabel: 'Site / bay / region',
    addressLabel: 'Address',
    contactLabel: 'Phone / contact',
    configuredCoordsTitle: 'Map coordinates (internal)',
    coordsHiddenPublicNote: 'Used to draw the route map · hidden on public reports',
    regionCoordsHint: 'Use representative coordinates for regions',
    autoRouteFromMaster: 'Route resolved automatically from Master Data',
    addSupplier: 'Add supplier',
    addCustomer: 'Add customer',
    partnerCodeLabel: 'Code',
    partnerNameLabel: 'Name',
    activeStatus: 'Active',
    inactiveStatus: 'Inactive',
    editBtn: 'Edit',
    activateBtn: 'Activate',
    deactivateBtn: 'Deactivate',
    saveChanges: 'Save changes',
    searchPartnerPlaceholder: 'Search by code, name, or site',
    uploadFacilityImage: 'Upload facility / logo',
    uploadProductImage: 'Upload product photo',
    removeImage: 'Remove',
    noImageYet: 'No image configured',
    productImageHint: 'Photos appear on the Delivered Products tab in public QR reports.',
    masterSavedNotice: 'Master data updated.',
    imageUploadError: 'Could not read that image file.',
    nameRequiredError: 'Code and name are required.',
    invalidCoordsError: 'Enter valid latitude (-90 to 90) and longitude (-180 to 180).',
    codeFormatLabel: '2D label format',
    reportTabInfo: 'Warehouse & site',
    reportTabProducts: 'Delivered products',
    routeMapNoCoordsDesc: 'Route connected in sequence: Origin → Warehouse → Customer.',
  },

  vi: {
    warehouseRoom: 'Kho chính',
    workspace: 'Không gian làm việc',
    navHome: 'Ghi nhanh',
    navHomeShort: 'Ghi nhanh',
    navPhoto: 'Sổ ảnh chứng từ',
    navPhotoShort: 'Sổ ảnh',
    navLedger: 'Hàng hóa & sổ kho',
    navLedgerShort: 'Kho hàng',
    navCount: 'Kiểm kê kho',
    navCountShort: 'Kiểm kê',
    navTrace: 'Truy xuất nguồn gốc',
    navTraceShort: 'Truy xuất',
    confidentialTitle: 'Không gian bảo mật',
    confidentialSub: 'Chỉ dùng nội bộ kho hàng',
    previewReset: 'Thông tin & đặt lại',
    warehouseTeam: 'Đội ngũ kho',
    morningShift: 'Ca sáng',
    searchPlaceholder: 'Tìm tên hàng, mã SKU hoặc kệ',
    logMove: 'Ghi nhập/xuất',
    footerLeft: 'Fieldstock · Bàn điều hành tồn kho nội bộ',
    footerRight: 'Bản xem trước mẫu bảo mật · lưu cục bộ trên trình duyệt',

    inStock: 'Còn hàng',
    lowStock: 'Sắp hết',
    cancel: 'Hủy',
    close: 'Đóng',
    done: 'Xong',
    saveItem: 'Lưu mặt hàng',
    confirmPost: 'Xác nhận & Ghi sổ',
    stockIn: 'Nhập kho',
    stockOut: 'Xuất kho',
    allItems: 'Tất cả',
    allCategories: 'Tất cả nhóm',
    exportCsv: 'Xuất CSV',
    addItem: 'Thêm SKU',
    unit: 'Đơn vị',
    quantity: 'Số lượng',
    itemSku: 'Mặt hàng / SKU',
    location: 'Vị trí kệ',
    onHand: 'Tồn hiện tại',
    reorderAt: 'Mức đặt lại',
    status: 'Trạng thái',
    type: 'Loại',
    fromToTrace: 'Từ ai / Chuyển cho ai',
    batchLocation: 'Lô / Vị trí kệ',
    timeRef: 'Thời gian / Mã',
    receivedFromLabel: 'Nhận từ (Nhà cung cấp)',
    transferredToLabel: 'Chuyển cho (Khách hàng)',
    batchLotLabel: 'Mã lô (Batch / Lot)',
    originSiteLabel: 'Điểm xuất / Cổng nhập',
    destSiteLabel: 'Điểm nhận / Công trình',
    optionalEvidence: 'Chứng từ tùy chọn',
    requiredTrace: 'Bắt buộc để truy xuất',
    hideCoords: 'Ẩn tọa độ',
    showCoords: 'Hiện tọa độ',
    fromPrefix: 'Từ',
    toPrefix: 'Đến',
    clearFilters: 'Xóa bộ lọc',
    copySummary: 'Sao chép tóm tắt',
    downloadCsv: 'Tải CSV',
    goBack: 'Quay lại',
    dismiss: 'Đóng thông báo',
    approveAdjust: 'Duyệt & điều chỉnh',
    approved: 'Đã duyệt',
    matched: 'Khớp số liệu',
    needsApproval: 'Chờ duyệt',
    posted: 'Đã ghi sổ',
    evidenceOnly: 'Chỉ lưu ảnh',

    homeTitle: 'Bàn điều hành kho',
    homeDesc: 'Ghi nhập/xuất kho hằng ngày kèm truy xuất nguồn gốc nhận từ ai và chuyển cho ai.',
    scanBookPage: 'Chụp trang sổ',
    multiLineLog: 'Ghi nhiều dòng',
    kpiActiveSkus: 'SKU đang quản lý',
    kpiActiveSub: 'Danh mục 1.000+ SKU',
    kpiLowStock: 'Cảnh báo sắp hết',
    kpiLowSub: 'Ở mức hoặc dưới ngưỡng đặt lại',
    kpiMovesToday: 'Lượt nhập/xuất hôm nay',
    kpiPendingReview: 'Chờ xác nhận',
    receiving: 'Nhập kho',
    dispatch: 'Xuất kho',
    stockInCardDesc: 'Ghi nhận hàng về kèm nhà cung cấp và mã lô.',
    stockOutCardDesc: 'Ghi nhận hàng chuyển cho khách hàng, đội thi công hoặc công trình.',
    startStockIn: 'Bắt đầu Nhập kho',
    startStockOut: 'Bắt đầu Xuất kho',
    pinnedTitle: 'Hàng dùng thường xuyên',
    pinnedDesc: 'Các mã SKU xuất nhập liên tục trong ca.',
    runningLowTitle: 'Sắp hết hàng',
    runningLowDesc: 'Các mặt hàng cần bổ sung sớm.',
    reviewAll: 'Xem tất cả',
    allAboveReorder: 'Tất cả mặt hàng đều vượt ngưỡng đặt lại.',
    recentMovesTitle: 'Biến động gần đây',
    recentMovesDesc: 'Lịch sử chỉ ghi thêm — mọi phiếu nhập/xuất đều lưu rõ nguồn nhận và bên nhận.',
    fullLedger: 'Xem toàn bộ sổ',
    noMovementsYet: 'Chưa có lượt nhập/xuất nào.',

    photoKicker: 'Chuyển sổ giấy sang số',
    photoTitle: 'Sổ ảnh chứng từ',
    photoDesc: 'Chụp lại trang sổ viết tay và kiểm tra từng dòng trước khi cập nhật tồn kho.',
    uploadLedgerPhoto: 'Tải ảnh sổ kho',
    safetyTitle: 'Không tự động ghi sổ.',
    safetyDesc: 'Kiểm tra kỹ mặt hàng và số lượng. Tồn kho chỉ thay đổi sau khi nhân viên xác nhận.',
    sampleBookTitle: 'Trang sổ kho mẫu',
    uploadedPhotoTitle: 'Ảnh sổ kho đã tải lên',
    evidenceLabel: 'Chứng từ',
    evidenceCaption: 'Ảnh gốc luôn được đính kèm theo mỗi phiếu ghi sổ.',
    draftLinesTitle: 'Các dòng nháp trích xuất',
    draftLinesDesc: 'Xác minh lại mã SKU và số lượng bên dưới.',
    awaitingReview: 'Chờ kiểm tra',
    matchLabel: 'độ khớp',
    verifyCarefully: 'kiểm tra kỹ',
    matchedSkuLabel: 'Mã SKU khớp',
    qtyInBookLabel: 'Số lượng trên sổ',
    actionLabel: 'Loại',
    addLineFromPhoto: 'Thêm dòng từ ảnh',
    sourceTraceLabel: 'Truy xuất nguồn hàng',
    keepEvidenceOnly: 'Chỉ lưu làm chứng từ',
    evidenceSavedMsg: 'Đã lưu làm chứng từ. Thêm dòng hoặc tải ảnh mới để ghi sổ kho.',
    evidenceArchiveTitle: 'Kho lưu ảnh chứng từ',
    evidenceArchiveDesc: 'Các trang sổ gần đây được gắn cùng lịch sử biến động.',

    ledgerKicker: 'Danh mục hàng hóa',
    ledgerTitle: 'Hàng hóa & sổ kho',
    ledgerDesc: 'Tìm SKU theo tên hoặc vị trí kệ, kiểm tra tồn thực tế và theo dõi lịch sử.',
    filterPlaceholder: 'Lọc theo tên, SKU, nhóm hàng hoặc kệ',
    noMatchingItems: 'Không tìm thấy mặt hàng',
    noMatchingDesc: 'Hãy thử bỏ bộ lọc nhóm hàng hoặc nhập từ khóa ngắn hơn.',
    currentBalance: 'Tồn hiện tại',
    reorderMin: 'Ngưỡng tối thiểu',
    movementTrail: 'Lịch sử nhập/xuất',
    traceAction: 'Truy xuất',
    noSkuMoves: 'Chưa có giao dịch cho mã SKU này.',
    internalRecord: 'Hồ sơ nội bộ bảo mật',

    countKicker: 'Đối chiếu tồn kho thực tế',
    countTitle: 'Kiểm kê kho',
    countDesc: 'Đếm số lượng thực trên kệ. Chênh lệch sẽ chờ quản lý duyệt trước khi điều chỉnh.',
    scopeFocus: 'Kệ trọng điểm',
    scopeLow: 'Sắp hết hàng',
    scopeAll: 'Tất cả SKU',
    countSafetyTitle: 'Đếm trước, điều chỉnh sau.',
    countSafetyDesc: 'Số liệu hệ thống giữ nguyên cho tới khi quản lý kiểm tra và duyệt chênh lệch.',
    countSheetTitle: 'Phiếu kiểm kê',
    countSheetDesc: 'Nhập số lượng thực tế đếm được trên kệ.',
    systemQty: 'Tồn hệ thống',
    countedQty: 'Thực đếm',
    variance: 'Chênh lệch',
    reason: 'Lý do',
    countFooterNote: 'Chênh lệch chỉ tạo phiếu điều chỉnh sau khi được phê duyệt.',
    submitApproval: 'Gửi chờ duyệt',
    submittedCountsTitle: 'Phiếu kiểm kê đã gửi',
    submittedCountsDesc: 'Xem các chênh lệch chờ duyệt và áp dụng điều chỉnh.',
    reasonMatches: 'Khớp thực tế',
    reasonDiffers: 'Lệch số đếm trên kệ',
    reasonUnlogged: 'Hàng về chưa ghi sổ',
    reasonDamaged: 'Hư hỏng / thất thoát',
    reasonWrongRack: 'Ghi nhầm vị trí kệ',

    traceKicker: 'Chuỗi cung ứng Nhập / Xuất',
    traceTitle: 'Truy xuất nguồn gốc',
    traceDesc: 'Xem chính xác từng lô hàng nhận từ nhà cung cấp nào và chuyển cho khách hàng nào.',
    exportChain: 'Xuất chuỗi',
    batchFilterLabel: 'Lọc theo lô',
    allBatches: 'Tất cả lô',
    liveChainDesc: 'Chuỗi dữ liệu trực tiếp từ các phiếu Nhập kho và Xuất kho.',
    stageOrigin: 'Nguồn gốc · Nhận từ',
    stageCompany: 'Công ty · Lưu tại',
    stageCustomer: 'Khách hàng · Chuyển cho',
    noInYet: 'Chưa có phiếu Nhập kho nào cho lựa chọn này.',
    noOutYet: 'Chưa có phiếu Xuất kho nào cho lựa chọn này.',
    receivedFromTitle: 'Nhận từ ai (Nhập kho)',
    transferredToTitle: 'Chuyển cho ai (Xuất kho)',
    recordedReceipts: 'phiếu nhập nhà cung cấp',
    recordedTransfers: 'phiếu xuất khách hàng',
    itemInFocus: 'Mặt hàng đang xem',
    lastChecked: 'Kiểm tra lần cuối',
    openItemLedger: 'Mở sổ mặt hàng',
    handoffRecord: 'Báo cáo bàn giao',
    handoffDesc: 'Xuất toàn bộ lịch sử nhận hàng từ nhà cung cấp và chuyển cho khách hàng ra file CSV.',
    exportChainCsv: 'Xuất CSV truy xuất',

    quickInDesc: 'Ghi rõ nhà cung cấp giao lô hàng này và cổng/điểm nhập kho.',
    quickOutDesc: 'Ghi rõ khách hàng/đội nhận hàng và mã lô xuất khỏi kho.',
    switchIn: 'Nhập kho · Nhận hàng',
    switchOut: 'Xuất kho · Chuyển đi',
    traceHeadingIn: 'Truy xuất · Nguồn hàng → Công ty',
    traceHeadingOut: 'Truy xuất · Công ty → Khách hàng',
    warehouseDeskLabel: 'Kho tiếp nhận',
    itemsInMove: 'Hàng hóa trong phiếu',
    wholeUnitsHint: 'Chọn mã SKU và nhập số lượng nguyên.',
    multiLine: 'Nhiều dòng',
    addAnotherLine: 'Thêm dòng khác',
    sameMovement: 'cùng một phiếu',
    refNoteLabel: 'Ghi chú tham chiếu (tùy chọn)',
    refNoteInPlaceholder: 'Số phiếu giao hàng, biển số xe hoặc cổng nhập',
    refNoteOutPlaceholder: 'Tên đội nhận, công trình hoặc số phiếu xuất',
    replacePhoto: 'Đổi ảnh khác',
    attachPhoto: 'Đính kèm ảnh phiếu / sổ',
    auditNote: 'Hệ thống luôn tạo dòng lịch sử mới, không ghi đè dữ liệu cũ.',

    addSkuTitle: 'Thêm mã SKU mới',
    addSkuDesc: 'Đăng ký mặt hàng mới kèm vị trí kệ, tồn đầu kỳ và ngưỡng cảnh báo.',
    skuCodeLabel: 'Mã SKU',
    categoryLabel: 'Nhóm hàng',
    itemNameLabel: 'Tên & quy cách',
    warehouseLocLabel: 'Vị trí trong kho',
    openingBalLabel: 'Tồn đầu kỳ',
    reorderPointLabel: 'Ngưỡng đặt lại',

    confirmPhotoTitle: 'Xác nhận ghi sổ các dòng này?',
    confirmPhotoDesc: 'Ảnh gốc sẽ tiếp tục được đính kèm làm chứng từ.',

    exportTraceTitle: 'Xem trước xuất truy xuất',
    exportTraceDesc: 'Chuỗi cung ứng của mã',
    csvReady: 'Sẵn sàng CSV',
    maskedDisclaimer: 'Tọa độ luôn được ẩn cho đến khi bạn chủ động hiển thị.',

    previewTitle: 'Thông tin bản xem trước',
    previewDesc: 'Fieldstock minh họa cách thay thế sổ kho viết tay bằng hệ thống nhập/xuất có truy xuất nguồn gốc.',
    previewInfo1Title: 'Thiết kế bảo mật nội bộ',
    previewInfo1Desc: 'Sử dụng hoàn toàn dữ liệu mẫu để bảo vệ thông tin thực của doanh nghiệp.',
    previewInfo2Title: 'Lưu cục bộ trên trình duyệt',
    previewInfo2Desc: 'Mọi thay đổi được giữ lại khi tải lại trang cho đến khi bạn đặt lại dữ liệu mẫu.',
    previewInfo3Title: 'Sẵn sàng mở rộng thực tế',
    previewInfo3Desc: 'Thiết kế cho quy mô 600+ mặt hàng và 1.000+ SKU kèm truy xuất từ nhà cung cấp đến khách hàng.',
    resetSampleData: 'Đặt lại dữ liệu mẫu',

    labelPreviewTitle: 'Tem nhãn QR truy xuất',
    labelPreviewDesc: 'In và dán trực tiếp lên sản phẩm hoặc thùng hàng',
    dispatchedItemsTitle: 'Danh sách hàng đã xuất',
    qrStatusLabel: 'Trạng thái tem',
    statusNotPrinted: 'Chưa in',
    statusPrinted: 'Đã in',
    statusAttached: 'Đã dán',
    linkCopied: 'Đã sao chép link',
    copyTraceLink: 'Sao chép link công khai',
    openPublicReport: 'Mở báo cáo công khai',
    downloadQr: 'Tải ảnh QR PNG',
    printLabel: 'In tem nhãn',
    backToApp: 'Quay lại Fieldstock',
    reportNotFoundTitle: 'Không tìm thấy mã truy xuất',
    reportNotFoundDesc: 'Mã QR này chưa khớp với phiếu xuất kho nào được lưu trên trình duyệt này.',
    publicVerifiedBadge: 'Hồ sơ xuất kho đã xác thực',
    routeMapTitle: 'Bản đồ hành trình đa điểm',
    routeMapDesc: 'Thể hiện tọa độ lat/long và đường nối theo thứ tự: Origin → Kho xuất → Khách hàng.',
    timelineTitle: 'Mốc thời gian & hành trình',
    attachedEvidenceTitle: 'Chứng từ đính kèm',
    readOnlyNotice: 'Trang báo cáo truy xuất công khai (chỉ đọc)',
    noEvidenceAttached: 'Chưa có ảnh chứng từ được đính kèm cho phiếu xuất này.',

    dispatchTrackingTitle: 'Theo dõi hàng đã xuất & tem QR',
    dispatchTrackingDesc: 'Kiểm tra chính xác từng SKU, lô/batch, số lượng đã chuyển cho khách nào cùng trạng thái in/dán QR.',
    originOptionalLabel: 'Nguồn gốc / Origin (tùy chọn)',
    originPlaceholder: 'Để trống nếu xuất từ tồn kho nội bộ',
    viewQrLabel: 'Tem QR',
    openTraceReport: 'Xem báo cáo',
    recentDispatchesTitle: 'Đơn xuất gần đây có mã QR',
    noDispatchesYet: 'Chưa có phiếu xuất kho nào được tạo mã QR.',
    willGenerateQrNote: 'Sau khi xác nhận Xuất kho, hệ thống tự động tạo mã truy xuất duy nhất và mở xem trước tem QR để in ngay.',
    latLabel: 'Vĩ độ (Lat)',
    lngLabel: 'Kinh độ (Lng)',
    coordAutoFilled: 'Tự động điền từ điểm giao mẫu',
    customerCoordsLabel: 'Tọa độ khách hàng / Điểm nhận',
    originCoordsLabel: 'Tọa độ Origin (tùy chọn)',
    traceCodeCol: 'Mã truy xuất',
    routeCol: 'Lộ trình',
    qrLabelCol: 'Trạng thái QR',
    actionsCol: 'Thao tác',

    navMaster: 'Danh mục gốc',
    navMasterShort: 'Danh mục',
    masterKicker: 'Dữ liệu nền & hình ảnh',
    masterTitle: 'Quản lý Master Data',
    masterDesc: 'Cấu hình Công ty, Nhà cung cấp, Khách hàng, tọa độ bản đồ nội bộ và ảnh đại diện/sản phẩm.',
    tabCompany: 'Công ty / Kho',
    tabSuppliers: 'Nhà cung cấp',
    tabCustomers: 'Khách hàng',
    tabProducts: 'Sản phẩm / SKU',
    companyProfileTitle: 'Hồ sơ Công ty / Kho xuất',
    companyProfileDesc: 'Dùng làm điểm xuất hàng trên bản đồ và hiển thị ảnh đại diện trên báo cáo truy xuất.',
    companyNameLabel: 'Tên công ty / kho',
    siteDetailLabel: 'Khu vực / cổng / điểm giao',
    addressLabel: 'Địa chỉ',
    contactLabel: 'Điện thoại / liên hệ',
    configuredCoordsTitle: 'Tọa độ bản đồ (nội bộ)',
    coordsHiddenPublicNote: 'Chỉ dùng vẽ đường nối trên bản đồ · ẩn khỏi báo cáo công khai',
    regionCoordsHint: 'Nếu là vùng, nhập tọa độ đại diện',
    autoRouteFromMaster: 'Tự động lấy tọa độ từ Master Data',
    addSupplier: 'Thêm nhà cung cấp',
    addCustomer: 'Thêm khách hàng',
    partnerCodeLabel: 'Mã',
    partnerNameLabel: 'Tên đơn vị',
    activeStatus: 'Đang hoạt động',
    inactiveStatus: 'Ngừng hoạt động',
    editBtn: 'Sửa',
    activateBtn: 'Kích hoạt',
    deactivateBtn: 'Ngừng hoạt động',
    saveChanges: 'Lưu thay đổi',
    searchPartnerPlaceholder: 'Tìm theo mã, tên hoặc khu vực',
    uploadFacilityImage: 'Tải ảnh kho / logo',
    uploadProductImage: 'Tải ảnh sản phẩm',
    removeImage: 'Xóa ảnh',
    noImageYet: 'Chưa cấu hình hình ảnh',
    productImageHint: 'Ảnh sản phẩm sẽ hiển thị trong tab Sản phẩm đã vận chuyển trên báo cáo QR.',
    masterSavedNotice: 'Đã cập nhật dữ liệu Master Data.',
    imageUploadError: 'Không thể đọc tệp hình ảnh này.',
    nameRequiredError: 'Vui lòng nhập đầy đủ mã và tên.',
    invalidCoordsError: 'Vĩ độ (-90 đến 90) hoặc kinh độ (-180 đến 180) chưa hợp lệ.',
    codeFormatLabel: 'Định dạng tem 2D / 3D',
    reportTabInfo: 'Thông tin kho / điểm nhận',
    reportTabProducts: 'Sản phẩm đã vận chuyển',
    routeMapNoCoordsDesc: 'Hành trình nối theo thứ tự: Origin → Kho xuất → Khách hàng.',
  },

  ne: {
    warehouseRoom: 'मुख्य गोदाम',
    workspace: 'कार्यक्षेत्र',
    navHome: 'छिटो लग',
    navHomeShort: 'लग',
    navPhoto: 'फोटो खाता',
    navPhotoShort: 'फोटो',
    navLedger: 'सामान र खाता',
    navLedgerShort: 'सामान',
    navCount: 'स्टक गणना',
    navCountShort: 'गणना',
    navTrace: 'स्रोत ट्र्याकिङ',
    navTraceShort: 'ट्र्याक',
    confidentialTitle: 'गोप्य कार्यक्षेत्र',
    confidentialSub: 'आन्तरिक स्टक अभिलेख मात्र',
    previewReset: 'जानकारी र रिसेट',
    warehouseTeam: 'गोदाम टोली',
    morningShift: 'बिहानको शिफ्ट',
    searchPlaceholder: 'सामान, SKU वा र्‍याक खोज्नुहोस्',
    logMove: 'स्टक दर्ता',
    footerLeft: 'Fieldstock · आन्तरिक गोदाम स्टक डेस्क',
    footerRight: 'गोप्य नमुना पूर्वावलोकन · ब्राउजरमा सुरक्षित',

    inStock: 'उपलब्ध छ',
    lowStock: 'कम स्टक',
    cancel: 'रद्द गर्नुहोस्',
    close: 'बन्द गर्नुहोस्',
    done: 'सकियो',
    saveItem: 'सामान सुरक्षित',
    confirmPost: 'पुष्टि गरी दर्ता',
    stockIn: 'स्टक भित्र (IN)',
    stockOut: 'स्टक बाहिर (OUT)',
    allItems: 'सबै सामान',
    allCategories: 'सबै श्रेणी',
    exportCsv: 'CSV डाउनलोड',
    addItem: 'नयाँ SKU थप्नुहोस्',
    unit: 'एकाइ',
    quantity: 'परिमाण',
    itemSku: 'सामान / SKU',
    location: 'स्थान',
    onHand: 'हालको मौज्दात',
    reorderAt: 'पुनः अर्डर स्तर',
    status: 'स्थिति',
    type: 'प्रकार',
    fromToTrace: 'कहाँबाट / कसलाई',
    batchLocation: 'ब्याच / स्थान',
    timeRef: 'समय / सन्दर्भ',
    receivedFromLabel: 'प्राप्त स्रोत (आपूर्तिकर्ता)',
    transferredToLabel: 'पठाइएको (ग्राहक)',
    batchLotLabel: 'ब्याच / लट कोड',
    originSiteLabel: 'उत्पत्ति स्थल / गेट',
    destSiteLabel: 'गन्तव्य स्थल',
    optionalEvidence: 'ऐच्छिक प्रमाण',
    requiredTrace: 'स्रोत ट्र्याकिङका लागि आवश्यक',
    hideCoords: 'निर्देशांक लुकाउनुहोस्',
    showCoords: 'निर्देशांक देखाउनुहोस्',
    fromPrefix: 'बाट',
    toPrefix: 'लाई',
    clearFilters: 'फिल्टर हटाउनुहोस्',
    copySummary: 'सारांश कपी',
    downloadCsv: 'CSV डाउनलोड',
    goBack: 'पछाडि जानुहोस्',
    dismiss: 'हटाउनुहोस्',
    approveAdjust: 'स्वीकृत र मिलान',
    approved: 'स्वीकृत',
    matched: 'मिलेको',
    needsApproval: 'स्वीकृति बाँकी',
    posted: 'दर्ता भयो',
    evidenceOnly: 'प्रमाण मात्र',

    homeTitle: 'स्टक डेस्क',
    homeDesc: 'दैनिक स्टक IN र OUT दर्ता गर्नुहोस्, साथै कोबाट आयो र कसलाई गयो पूर्ण रूपमा ट्र्याक गर्नुहोस्।',
    scanBookPage: 'खाता फोटो खिच्नुहोस्',
    multiLineLog: 'बहु-लाइन लग',
    kpiActiveSkus: 'सक्रिय SKU',
    kpiActiveSub: '१,०००+ सूची',
    kpiLowStock: 'कम स्टक सूचना',
    kpiLowSub: 'पुनः अर्डर स्तर वा तल',
    kpiMovesToday: 'आजका कारोबार',
    kpiPendingReview: 'समीक्षा बाँकी',
    receiving: 'प्राप्ति',
    dispatch: 'पठाउने',
    stockInCardDesc: 'आपूर्तिकर्ता र ब्याच कोड सहित भित्रिएको सामान दर्ता गर्नुहोस्।',
    stockOutCardDesc: 'ग्राहक, टोली वा प्रोजेक्ट साइटमा पठाइएको सामान दर्ता गर्नुहोस्।',
    startStockIn: 'स्टक IN सुरु',
    startStockOut: 'स्टक OUT सुरु',
    pinnedTitle: 'बारम्बार प्रयोग हुने सामान',
    pinnedDesc: 'तपाईंको टोलीले धेरै चलाउने SKU हरू।',
    runningLowTitle: 'सकिन लागेका सामान',
    runningLowDesc: 'तुरुन्त पुनः अर्डर गर्नुपर्ने सामानहरू।',
    reviewAll: 'सबै हेर्नुहोस्',
    allAboveReorder: 'सबै सामान पर्याप्त मात्रामा छन्।',
    recentMovesTitle: 'हालैका कारोबारहरू',
    recentMovesDesc: 'सबै स्टक IN र OUT मा स्रोत र प्राप्तकर्ता सुरक्षित रहन्छन्।',
    fullLedger: 'पूर्ण खाता',
    noMovementsYet: 'अहिलेसम्म कुनै कारोबार दर्ता भएको छैन।',

    photoKicker: 'कागजी खाताबाट डिजिटलमा',
    photoTitle: 'फोटो खाता',
    photoDesc: 'हस्तलिखित खाताको फोटो खिच्नुहोस् र स्टक अद्यावधिक गर्नुअघि प्रत्येक लाइन पुष्टि गर्नुहोस्।',
    uploadLedgerPhoto: 'खाता फोटो अपलोड',
    safetyTitle: 'स्वचालित रूपमा दर्ता हुँदैन।',
    safetyDesc: 'पहिला सामान र परिमाण जाँच गर्नुहोस्। तपाईंको पुष्टि पछि मात्र स्टक परिवर्तन हुन्छ।',
    sampleBookTitle: 'नमुना खाता पृष्ठ',
    uploadedPhotoTitle: 'अपलोड गरिएको खाता फोटो',
    evidenceLabel: 'प्रमाण',
    evidenceCaption: 'मूल फोटो प्रत्येक दर्ता भएको कारोबारसँग सुरक्षित रहन्छ।',
    draftLinesTitle: 'ड्राफ्ट लाइनहरू',
    draftLinesDesc: 'दर्ता गर्नुअघि SKU र परिमाण जाँच गर्नुहोस्।',
    awaitingReview: 'समीक्षा बाँकी',
    matchLabel: 'मिलान',
    verifyCarefully: 'राम्ररी जाँच गर्नुहोस्',
    matchedSkuLabel: 'मिल्दो SKU',
    qtyInBookLabel: 'खातामा भएको परिमाण',
    actionLabel: 'कार्य',
    addLineFromPhoto: 'फोटोबाट लाइन थप्नुहोस्',
    sourceTraceLabel: 'स्रोत ट्र्याकिङ',
    keepEvidenceOnly: 'प्रमाणको रूपमा मात्र राख्नुहोस्',
    evidenceSavedMsg: 'प्रमाणको रूपमा मात्र सुरक्षित गरियो। स्टक दर्ता गर्न लाइन थप्नुहोस् वा नयाँ फोटो अपलोड गर्नुहोस्।',
    evidenceArchiveTitle: 'फोटो प्रमाण अभिलेख',
    evidenceArchiveDesc: 'कारोबारसँगै सुरक्षित गरिएका हालका पृष्ठहरू।',

    ledgerKicker: 'स्टक सूची',
    ledgerTitle: 'सामान र खाता',
    ledgerDesc: 'नाम वा र्‍याक अनुसार SKU खोज्नुहोस्, मौज्दात जाँच गर्नुहोस् र इतिहास हेर्नुहोस्।',
    filterPlaceholder: 'नाम, SKU, श्रेणी वा र्‍याक अनुसार खोज्नुहोस्',
    noMatchingItems: 'मिल्दो सामान भेटिएन',
    noMatchingDesc: 'फिल्टर हटाउनुहोस् वा छोटो SKU खोज्नुहोस्।',
    currentBalance: 'हालको मौज्दात',
    reorderMin: 'न्यूनतम स्तर',
    movementTrail: 'कारोबार इतिहास',
    traceAction: 'ट्र्याक',
    noSkuMoves: 'यस SKU को लागि कुनै कारोबार छैन।',
    internalRecord: 'आन्तरिक गोप्य अभिलेख',

    countKicker: 'भौतिक स्टक जाँच',
    countTitle: 'स्टक गणना',
    countDesc: 'र्‍याकमा भएको सामान गन्नुहोस्। फरक परेको संख्या स्वीकृति पछि मात्र मिलान हुन्छ।',
    scopeFocus: 'मुख्य र्‍याक',
    scopeLow: 'कम स्टक',
    scopeAll: 'सबै SKU',
    countSafetyTitle: 'पहिला गणना, पछि मिलान।',
    countSafetyDesc: 'सुपरभाइजरको स्वीकृति बिना प्रणालीको मौज्दात परिवर्तन हुँदैन।',
    countSheetTitle: 'गणना पाना',
    countSheetDesc: 'र्‍याकमा गनेको वास्तविक परिमाण लेख्नुहोस्।',
    systemQty: 'प्रणाली मात्रा',
    countedQty: 'गनेको मात्रा',
    variance: 'फरक',
    reason: 'कारण',
    countFooterNote: 'स्वीकृति पछि मात्र मिलान कारोबार दर्ता हुन्छ।',
    submitApproval: 'स्वीकृतिका लागि पठाउनुहोस्',
    submittedCountsTitle: 'पठाइएका गणना र स्वीकृतिहरू',
    submittedCountsDesc: 'फरक संख्या समीक्षा गरी मिलान स्वीकृत गर्नुहोस्।',
    reasonMatches: 'र्‍याकसँग मिलेको',
    reasonDiffers: 'गनेको संख्या फरक',
    reasonUnlogged: 'दर्ता नभएको आपूर्ति',
    reasonDamaged: 'बिग्रिएको / हराएको',
    reasonWrongRack: 'गलत र्‍याक प्रविष्टि',

    traceKicker: 'स्टक IN / OUT स्रोत श्रृंखला',
    traceTitle: 'स्रोत ट्र्याकिङ',
    traceDesc: 'कुन ब्याच कुन आपूर्तिकर्ताबाट आयो र कुन ग्राहकलाई गयो स्पष्ट रूपमा हेर्नुहोस्।',
    exportChain: 'चेन निर्यात',
    batchFilterLabel: 'ब्याच फिल्टर',
    allBatches: 'सबै ब्याच',
    liveChainDesc: 'तपाईंको स्टक IN र OUT कारोबारबाट बनेको प्रत्यक्ष श्रृंखला।',
    stageOrigin: 'स्रोत · बाट प्राप्त',
    stageCompany: 'कम्पनी · भण्डारण स्थल',
    stageCustomer: 'ग्राहक · पठाइएको',
    noInYet: 'यसका लागि कुनै स्टक IN दर्ता भएको छैन।',
    noOutYet: 'यसका लागि कुनै स्टक OUT दर्ता भएको छैन।',
    receivedFromTitle: 'प्राप्त स्रोत (Stock IN)',
    transferredToTitle: 'पठाइएको ग्राहक (Stock OUT)',
    recordedReceipts: 'आपूर्तिकर्ता प्राप्ति',
    recordedTransfers: 'ग्राहक हस्तान्तरण',
    itemInFocus: 'छानिएको सामान',
    lastChecked: 'अन्तिम जाँच',
    openItemLedger: 'सामानको खाता खोल्नुहोस्',
    handoffRecord: 'हस्तान्तरण अभिलेख',
    handoffDesc: 'यस SKU का सबै प्राप्ति र हस्तान्तरणहरू CSV को रूपमा डाउनलोड गर्नुहोस्।',
    exportChainCsv: 'CSV चेन निर्यात',

    quickInDesc: 'यो ब्याच कसले पठायो र कहाँबाट गोदाममा आयो दर्ता गर्नुहोस्।',
    quickOutDesc: 'यो सामान कसले प्राप्त गर्दैछ र कुन ब्याच बाहिरिँदैछ दर्ता गर्नुहोस्।',
    switchIn: 'स्टक IN · प्राप्ति',
    switchOut: 'स्टक OUT · पठाउने',
    traceHeadingIn: 'स्रोत ट्र्याकिङ · उत्पत्ति → कम्पनी',
    traceHeadingOut: 'स्रोत ट्र्याकिङ · कम्पनी → ग्राहक',
    warehouseDeskLabel: 'गोदाम डेस्क',
    itemsInMove: 'यस कारोबारका सामानहरू',
    wholeUnitsHint: 'SKU छान्नुहोस् र पूरा संख्या लेख्नुहोस्।',
    multiLine: 'बहु-लाइन',
    addAnotherLine: 'अर्को लाइन थप्नुहोस्',
    sameMovement: 'एउटै कारोबारमा',
    refNoteLabel: 'सन्दर्भ टिप्पणी (ऐच्छिक)',
    refNoteInPlaceholder: 'बिल नम्बर, गाडी नम्बर वा गेट सन्दर्भ',
    refNoteOutPlaceholder: 'प्राप्त टोली, साइट वा चलान नम्बर',
    replacePhoto: 'फोटो बदल्नुहोस्',
    attachPhoto: 'रसिद वा खाताको फोटो जोड्नुहोस्',
    auditNote: 'नयाँ अभिलेख थपिन्छ, पुरानो इतिहास कहिल्यै मेटिँदैन।',

    addSkuTitle: 'सूचीमा नयाँ SKU थप्नुहोस्',
    addSkuDesc: 'र्‍याक स्थान, सुरु मौज्दात र पुनः अर्डर स्तर सहित नयाँ सामान दर्ता गर्नुहोस्।',
    skuCodeLabel: 'SKU कोड',
    categoryLabel: 'श्रेणी',
    itemNameLabel: 'सामानको नाम र विवरण',
    warehouseLocLabel: 'गोदाम स्थान',
    openingBalLabel: 'सुरु मौज्दात',
    reorderPointLabel: 'पुनः अर्डर स्तर',

    confirmPhotoTitle: 'यी समीक्षा गरिएका लाइनहरू दर्ता गर्ने?',
    confirmPhotoDesc: 'मूल फोटो प्रमाणको रूपमा सुरक्षित रहनेछ।',

    exportTraceTitle: 'ट्र्याकिङ निर्यात पूर्वावलोकन',
    exportTraceDesc: 'स्रोत श्रृंखला',
    csvReady: 'CSV तयार',
    maskedDisclaimer: 'तपाईंले नदेखाएसम्म निर्देशांक गोप्य रहन्छन्।',

    previewTitle: 'यो ग्राहक पूर्वावलोकन बारे',
    previewDesc: 'Fieldstock ले कागजी खाताको सट्टा स्रोत ट्र्याकिङ सहितको डिजिटल प्रणाली देखाउँछ।',
    previewInfo1Title: 'गोप्य आन्तरिक डिजाइन',
    previewInfo1Desc: 'कुनै वास्तविक कम्पनी डेटा नखुल्ने गरी नमुना अभिलेख मात्र प्रयोग गरिएको छ।',
    previewInfo2Title: 'ब्राउजरमै सुरक्षित',
    previewInfo2Desc: 'रिसेट नगरेसम्म परिवर्तनहरू पृष्ठ रिफ्रेस गर्दा पनि रहिरहन्छन्।',
    previewInfo3Title: 'पूर्ण विस्तारका लागि तयार',
    previewInfo3Desc: '६००+ सक्रिय सामान र १,०००+ SKU का लागि आपूर्तिकर्ता देखि ग्राहक सम्म ट्र्याक गर्न उपयुक्त।',
    resetSampleData: 'नमुना डेटा रिसेट',

    labelPreviewTitle: 'स्रोत ट्र्याकिङ QR लेबल',
    labelPreviewDesc: 'प्रिन्ट गरी कार्टुन वा सामानमा सिधै टाँस्नुहोस्',
    dispatchedItemsTitle: 'पठाइएका सामानहरू',
    qrStatusLabel: 'लेबल स्थिति',
    statusNotPrinted: 'प्रिन्ट भएको छैन',
    statusPrinted: 'प्रिन्ट भयो',
    statusAttached: 'टाँसियो',
    linkCopied: 'लिंक कपी भयो',
    copyTraceLink: 'सार्वजनिक लिंक कपी',
    openPublicReport: 'सार्वजनिक रिपोर्ट खोल्नुहोस्',
    downloadQr: 'QR PNG डाउनलोड',
    printLabel: 'लेबल प्रिन्ट',
    backToApp: 'Fieldstock मा फर्कनुहोस्',
    reportNotFoundTitle: 'ट्र्याकिङ अभिलेख भेटिएन',
    reportNotFoundDesc: 'यो QR कोड यस ब्राउजरमा सुरक्षित कुनै पनि चलानसँग मिलेन।',
    publicVerifiedBadge: 'प्रमाणित चलान अभिलेख',
    routeMapTitle: 'बहु-बिन्दु मार्ग नक्सा',
    routeMapDesc: 'क्रम अनुसार जोडिएका निर्देशांक: स्रोत (Origin) → गोदाम → ग्राहक।',
    timelineTitle: 'चलान समयरेखा',
    attachedEvidenceTitle: 'संलग्न प्रमाण कागजात',
    readOnlyNotice: 'पढ्न मात्र मिल्ने सार्वजनिक प्रमाणीकरण दृश्य',
    noEvidenceAttached: 'यस चलानमा कुनै प्रमाण फोटो जोडिएको छैन।',

    dispatchTrackingTitle: 'पठाइएको सामान र QR लेबल ट्र्याकिङ',
    dispatchTrackingDesc: 'कुन SKU, ब्याच र परिमाण कुन ग्राहकलाई गयो र QR लेबलको स्थिति के छ स्पष्ट रूपमा हेर्नुहोस्।',
    originOptionalLabel: 'स्रोत / Origin (ऐच्छिक)',
    originPlaceholder: 'आन्तरिक स्टक मात्र भए खाली छोड्नुहोस्',
    viewQrLabel: 'QR लेबल',
    openTraceReport: 'रिपोर्ट हेर्नुहोस्',
    recentDispatchesTitle: 'QR सहितका हालैका चलानहरू',
    noDispatchesYet: 'QR कोड सहितको स्टक OUT चलान अझै छैन।',
    willGenerateQrNote: 'स्टक OUT पुष्टि गरेपछि प्रणालीले स्वतः अद्वितीय ट्र्याकिङ कोड बनाउँछ र प्रिन्ट गर्न मिल्ने QR लेबल खोल्छ।',
    latLabel: 'अक्षांश (Lat)',
    lngLabel: 'देशान्तर (Lng)',
    coordAutoFilled: 'नमुना स्थानबाट स्वतः भरियो',
    customerCoordsLabel: 'ग्राहकको निर्देशांक',
    originCoordsLabel: 'Origin निर्देशांक (ऐच्छिक)',
    traceCodeCol: 'ट्र्याक कोड',
    routeCol: 'मार्ग',
    qrLabelCol: 'QR स्थिति',
    actionsCol: 'कार्य',

    navMaster: 'मास्टर डेटा',
    navMasterShort: 'डेटा',
    masterKicker: 'निर्देशिका र तस्बिर',
    masterTitle: 'मास्टर डेटा',
    masterDesc: 'कम्पनी, आपूर्तिकर्ता, ग्राहक, आन्तरिक निर्देशांक र गोदाम/सामानको फोटो व्यवस्थापन गर्नुहोस्।',
    tabCompany: 'कम्पनी / गोदाम',
    tabSuppliers: 'आपूर्तिकर्ता',
    tabCustomers: 'ग्राहक',
    tabProducts: 'सामान / SKU',
    companyProfileTitle: 'कम्पनी / गोदाम प्रोफाइल',
    companyProfileDesc: 'सार्वजनिक रिपोर्टमा नक्साको मध्य बिन्दु र गोदामको फोटोको रूपमा प्रयोग हुन्छ।',
    companyNameLabel: 'कम्पनी / गोदामको नाम',
    siteDetailLabel: 'क्षेत्र / गेट / शाखा',
    addressLabel: 'ठेगाना',
    contactLabel: 'फोन / सम्पर्क',
    configuredCoordsTitle: 'नक्सा निर्देशांक (आन्तरिक)',
    coordsHiddenPublicNote: 'नक्सा मार्ग कोर्न मात्र · सार्वजनिक रिपोर्टमा लुकाइन्छ',
    regionCoordsHint: 'क्षेत्र भएमा प्रतिनिधि निर्देशांक राख्नुहोस्',
    autoRouteFromMaster: 'मास्टर डेटाबाट मार्ग स्वतः लिइन्छ',
    addSupplier: 'आपूर्तिकर्ता थप्नुहोस्',
    addCustomer: 'ग्राहक थप्नुहोस्',
    partnerCodeLabel: 'कोड',
    partnerNameLabel: 'नाम',
    activeStatus: 'सक्रिय',
    inactiveStatus: 'निष्क्रिय',
    editBtn: 'सम्पादन',
    activateBtn: 'सक्रिय गर्नुहोस्',
    deactivateBtn: 'निष्क्रिय गर्नुहोस्',
    saveChanges: 'परिवर्तन सुरक्षित',
    searchPartnerPlaceholder: 'कोड, नाम वा स्थान खोज्नुहोस्',
    uploadFacilityImage: 'गोदाम / लोगो फोटो',
    uploadProductImage: 'सामानको फोटो',
    removeImage: 'हटाउनुहोस्',
    noImageYet: 'फोटो राखिएको छैन',
    productImageHint: 'सामानको फोटो सार्वजनिक QR रिपोर्टको पठाइएका सामान ट्याबमा देखिन्छ।',
    masterSavedNotice: 'मास्टर डेटा अद्यावधिक भयो।',
    imageUploadError: 'यो फोटो पढ्न सकिएन।',
    nameRequiredError: 'कोड र नाम अनिवार्य छ।',
    invalidCoordsError: 'मान्य अक्षांश (-90..90) र देशान्तर (-180..180) राख्नुहोस्।',
    codeFormatLabel: 'लेबल कोड ढाँचा',
    reportTabInfo: 'गोदाम / प्राप्त स्थल',
    reportTabProducts: 'पठाइएका सामानहरू',
    routeMapNoCoordsDesc: 'क्रम अनुसार मार्ग: स्रोत (Origin) → गोदाम → ग्राहक।',
  },
};
