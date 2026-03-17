import {
  plants, Plant, InsertPlant,
  employees, Employee, InsertEmployee,
  departments, Department, InsertDepartment,
  designations, Designation, InsertDesignation,
  users, User, InsertUser,
  userRoles, UserRole, InsertUserRole,
  parties, Party, InsertParty,
  partyContacts, PartyContact, InsertPartyContact,
  partyAddresses, PartyAddress, InsertPartyAddress,
  partyBanks, PartyBank, InsertPartyBank,
  partyDocuments, PartyDocument, InsertPartyDocument,
  industrySegments, IndustrySegment, InsertIndustrySegment,
  supplierCategories, SupplierCategory, InsertSupplierCategory,
  materialGrades, MaterialGrade, InsertMaterialGrade,
  alternativeGrades, AlternativeGrade, InsertAlternativeGrade,
  products, Product, InsertProduct, EffectiveChemistryLimits, ChemistryElement,
  customToolCategories, CustomToolCategory, InsertCustomToolCategory,
  dies, Die, InsertDie,
  dieSets, DieSet, InsertDieSet,
  dieComponents, DieComponent, InsertDieComponent,
  dieShotLogs, DieShotLog, InsertDieShotLog,
  heatNumbers, HeatNumber, InsertHeatNumber, heatNumberChemistry, HeatNumberChemistry,
  purchaseOrders, PurchaseOrder, InsertPurchaseOrder,
  purchaseOrderLines, PurchaseOrderLine, InsertPurchaseOrderLine,
  goodsReceiptNotes, GoodsReceiptNote, InsertGoodsReceiptNote,
  grnLines, GrnLine, InsertGrnLine,
  purchaseRequisitions, PurchaseRequisition, InsertPurchaseRequisition,
  purchaseRequisitionLines, PurchaseRequisitionLine, InsertPurchaseRequisitionLine,
  salesOrders, SalesOrder, InsertSalesOrder,
  salesOrderLines, SalesOrderLine, InsertSalesOrderLine,
  dispatchNotes, DispatchNote, InsertDispatchNote,
  dispatchLines, DispatchLine, InsertDispatchLine,
  workOrders, WorkOrder, InsertWorkOrder,
  invoices, Invoice, InsertInvoice,
  invoiceLines, InvoiceLine, InsertInvoiceLine,
  systemSettings,
  warehouses, Warehouse, InsertWarehouse,
  storageLocations, StorageLocation, InsertStorageLocation,
  inventoryStock, InventoryStock, InsertInventoryStock,
  stockTransactions, StockTransaction, InsertStockTransaction,
  inspectionRequests, InspectionRequest, InsertInspectionRequest,
  inspectionResults, InspectionResult, InsertInspectionResult,
  nonConformanceReports, NonConformanceReport, InsertNonConformanceReport,
  testCertificates, TestCertificate, InsertTestCertificate,
  productionLines, ProductionLine, InsertProductionLine,
  shifts, Shift, InsertShift,
  materialAllocations, MaterialAllocation, InsertMaterialAllocation,
  jobCards, JobCard, InsertJobCard,
  productionLogs, ProductionLog, InsertProductionLog,
  scrapReasons, ScrapReason, InsertScrapReason,
  downtimeReasons, DowntimeReason, InsertDowntimeReason,
  downtimeLogs, DowntimeLog, InsertDowntimeLog,
  workCenters,
  chartOfAccounts, ChartOfAccount, InsertChartOfAccount,
  journalEntries, JournalEntry, InsertJournalEntry,
  journalEntryLines, JournalEntryLine, InsertJournalEntryLine,
  payables, Payable, InsertPayable,
  receivables, Receivable, InsertReceivable,
  gstReturns, GstReturn, InsertGstReturn,
  payments, Payment, InsertPayment,
  paymentAllocations, PaymentAllocation, InsertPaymentAllocation,
  equipment, Equipment, InsertEquipment,
  maintenanceWorkOrders, MaintenanceWorkOrder, InsertMaintenanceWorkOrder,
  spareParts, SparePart, InsertSparePart,
  schedulingResources, SchedulingResource, InsertSchedulingResource,
  productionSchedule, ProductionSchedule, InsertProductionSchedule,
  dieRepairRequests, DieRepairRequest, InsertDieRepairRequest,
  dieMovements, DieMovement, InsertDieMovement,
  safetyIncidents, SafetyIncident, InsertSafetyIncident,
  safetyTraining, SafetyTraining, InsertSafetyTraining,
  employeeTrainingRecords, EmployeeTrainingRecord, InsertEmployeeTrainingRecord,
  customerPortalUsers, CustomerPortalUser, InsertCustomerPortalUser,
  customerComplaints, CustomerComplaint, InsertCustomerComplaint,
  billOfMaterials, BillOfMaterial, InsertBillOfMaterial,
  routingOperations, RoutingOperation, InsertRoutingOperation,
  inspectionCharacteristics, InspectionCharacteristic, InsertInspectionCharacteristic,
  customerProductSettings, CustomerProductSetting, InsertCustomerProductSetting,
  auditLogs,
  costingMasterRates, CostingMasterRate, InsertCostingMasterRate,
  costingTerms, CostingTerm, InsertCostingTerm,
  enquiries, Enquiry, InsertEnquiry,
  enquiryLines, EnquiryLine, InsertEnquiryLine,
  enquiryContacts, EnquiryContact, InsertEnquiryContact,
  enquiryDocuments, EnquiryDocument, InsertEnquiryDocument,
  enquiryActivities, EnquiryActivity, InsertEnquiryActivity,
  enquiryLineCosting, EnquiryLineCosting, InsertEnquiryLineCosting,
  quotations, Quotation, InsertQuotation,
  quotationLines, QuotationLine, InsertQuotationLine,
  quotationCosting, QuotationCosting, InsertQuotationCosting,
  toolingCosting, ToolingCosting, InsertToolingCosting,
  productCostings, ProductCosting, InsertProductCosting,
  actualCostings, ActualCosting, InsertActualCosting,
  productTests, ProductTest, InsertProductTest,
  productDocumentsRequired, ProductDocumentRequired, InsertProductDocumentRequired,
  dailyProgressEntries, InsertDailyProgressEntry, DailyProgressEntry,
  operatorKpiSnapshots, InsertOperatorKpiSnapshot, OperatorKpiSnapshot,
  kpiDefinitions, KpiDefinition, InsertKpiDefinition,
  userKpiAssignments, UserKpiAssignment, InsertUserKpiAssignment,
  actionItems, ActionItem, InsertActionItem,
  customerPurchaseOrders, CustomerPurchaseOrder, InsertCustomerPurchaseOrder,
  customerPurchaseOrderLines, CustomerPurchaseOrderLine, InsertCustomerPurchaseOrderLine,
  productSetupSheets, ProductSetupSheet, InsertProductSetupSheet,
  setupSheetItems, SetupSheetItem, InsertSetupSheetItem,
  connectedApps, ConnectedApp, InsertConnectedApp,
  integrationMessages, IntegrationMessage, InsertIntegrationMessage,
  integrationWebhooks, IntegrationWebhook, InsertIntegrationWebhook,
  heatTreatmentConditions, HeatTreatmentCondition, InsertHeatTreatmentCondition,
  jominyData, JominyData, InsertJominyData,
  insertHeatTreatmentConditionSchema, insertJominyDataSchema,
  productRmOptions, ProductRmOption, InsertProductRmOption,
  productProcessStages, ProductProcessStage, InsertProductProcessStage,
  productStageOperations, ProductStageOperation, InsertProductStageOperation,
  productMachiningOperations, ProductMachiningOperation, InsertProductMachiningOperation,
  productStageTooling, ProductStageTooling, InsertProductStageTooling,
  byProductEntries, ByProductEntry, InsertByProductEntry,
  scrapSales, ScrapSale, InsertScrapSale,
  weightReconciliations, WeightReconciliation, InsertWeightReconciliation,
  equipmentDocuments, EquipmentDocument, InsertEquipmentDocument,
  pmChecklistTemplates, PmChecklistTemplate, InsertPmChecklistTemplate,
  pmChecklistItems, PmChecklistItem, InsertPmChecklistItem,
  pmChecklistRecords, PmChecklistRecord, InsertPmChecklistRecord,
  pmChecklistItemResults, PmChecklistItemResult, InsertPmChecklistItemResult,
  sparePartsConsumption, SparePartsConsumption, InsertSparePartsConsumption,
  meterReadings, MeterReading, InsertMeterReading,
  lubricationSchedules, LubricationSchedule, InsertLubricationSchedule,
  lubricationLogs, LubricationLog, InsertLubricationLog,
  shiftHandoverRecords, ShiftHandoverRecord, InsertShiftHandoverRecord,
  dieMountingLogs, DieMountingLog, InsertDieMountingLog,
  breakdownAnalyses, BreakdownAnalysis, InsertBreakdownAnalysis,
  calibrationRecords, CalibrationRecord, InsertCalibrationRecord,
  conditionMonitoringReadings, ConditionMonitoringReading, InsertConditionMonitoringReading,
  equipmentSubAssemblies, EquipmentSubAssembly, InsertEquipmentSubAssembly,
  equipmentTransfers, EquipmentTransfer, InsertEquipmentTransfer,
  vendorAmcContracts, VendorAmcContract, InsertVendorAmcContract,
  warrantyClaims, WarrantyClaim, InsertWarrantyClaim,
  equipmentInsurance, EquipmentInsurance, InsertEquipmentInsurance,
  statutoryCertificates, StatutoryCertificate, InsertStatutoryCertificate,
  safetyInspections, SafetyInspection, InsertSafetyInspection,
  permitToWork, PermitToWork, InsertPermitToWork,
  shutdownPlans, ShutdownPlan, InsertShutdownPlan,
  shutdownTasks, ShutdownTask, InsertShutdownTask,
  predictiveMaintenanceRules, PredictiveMaintenanceRule, InsertPredictiveMaintenanceRule,
  maintenanceSlaConfig, MaintenanceSlaConfig, InsertMaintenanceSlaConfig,
  equipmentAuditTrail, EquipmentAuditTrail, InsertEquipmentAuditTrail,
  costingNegotiations, CostingNegotiation, InsertCostingNegotiation,
  leads, Lead, InsertLead,
  crmActivities, CrmActivity, InsertCrmActivity,
  winLossAnalysis, WinLossAnalysis, InsertWinLossAnalysis,
  customerVisitReports, CustomerVisitReport, InsertCustomerVisitReport,
  salesTargets, SalesTarget, InsertSalesTarget,
  vendorRfqHeaders, VendorRfqHeader, InsertVendorRfqHeader,
  vendorRfqLines, VendorRfqLine, InsertVendorRfqLine,
  vendorRfqSuppliers, VendorRfqSupplier, InsertVendorRfqSupplier,
  vendorQuotations, VendorQuotation, InsertVendorQuotation,
  vendorQuotationLines, VendorQuotationLine, InsertVendorQuotationLine,
  payableLines, PayableLine, InsertPayableLine,
  purchaseReturns, PurchaseReturn, InsertPurchaseReturn,
  purchaseReturnLines, PurchaseReturnLine, InsertPurchaseReturnLine,
  jobWorkOrders, JobWorkOrder, InsertJobWorkOrder,
  jobWorkOrderLines, JobWorkOrderLine, InsertJobWorkOrderLine,
  rateContracts, RateContract, InsertRateContract,
  rateContractLines, RateContractLine, InsertRateContractLine,
  tdsChallans, TdsChallan, InsertTdsChallan,
  avlSuppliers, AvlSupplier, InsertAvlSupplier,
  avlAuditLog, AvlAuditLogEntry, InsertAvlAuditLog,
  stockTakes, StockTake, InsertStockTake,
  stockTakeLines, StockTakeLine, InsertStockTakeLine,
  orderAcknowledgements, OrderAcknowledgement, InsertOA,
  orderAcknowledgementLines, OrderAcknowledgementLine, InsertOALine,
  elementDefinitions, ElementDefinition,
  materialElements, MaterialElement, InsertMaterialElement,
  materialDocuments, MaterialDocument, InsertMaterialDocument,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, count, desc, asc, inArray, sql, gte, lte, ilike } from "drizzle-orm";
import { encryptField, decryptField } from "./encryption";

const SENSITIVE_EMPLOYEE_FIELDS = ["aadharNumber", "panNumber", "uanNumber", "bankAccountNumber", "bankIfscCode", "bankName"] as const;

function encryptEmployee<T extends Partial<InsertEmployee>>(data: T): T {
  const result = { ...data };
  for (const field of SENSITIVE_EMPLOYEE_FIELDS) {
    if (field in result && result[field] !== undefined) {
      (result as any)[field] = encryptField((result as any)[field]);
    }
  }
  return result;
}

function decryptEmployee(emp: Employee): Employee {
  const result = { ...emp };
  for (const field of SENSITIVE_EMPLOYEE_FIELDS) {
    if ((result as any)[field]) {
      (result as any)[field] = decryptField((result as any)[field]);
    }
  }
  return result;
}

// 360 Summary Types
export interface Customer360Summary {
  totalOrders: number;
  totalOrderValue: number;
  pendingOrders: number;
  totalInvoices: number;
  totalInvoiceValue: number;
  outstandingAmount: number;
  overdueAmount: number;
  totalDispatches: number;
  totalNCRs: number;
  lastOrderDate: string | null;
  lastInvoiceDate: string | null;
}

export interface Supplier360Summary {
  totalPOs: number;
  totalPOValue: number;
  pendingPOs: number;
  totalGRNs: number;
  totalGRNValue: number;
  payableAmount: number;
  overduePayableAmount: number;
  totalNCRs: number;
  qualityRating: number | null;
  deliveryRating: number | null;
  priceRating: number | null;
  lastPODate: string | null;
  lastGRNDate: string | null;
}

export interface CustomerProduct {
  productId: string;
  partNumber: string;
  partName: string;
  totalQuantity: number;
  totalValue: number;
  orderCount: number;
  lastOrderDate: string | null;
}

export interface SupplierProduct {
  productId: string;
  partNumber: string;
  partName: string;
  totalQuantity: number;
  totalValue: number;
  poCount: number;
  lastPODate: string | null;
}

// Helper to determine source for a chemistry value - product override takes precedence
function getValueWithSource(productVal: string | null | undefined, gradeVal: string | null | undefined): { value: string | null; source: 'product' | 'grade' | 'none' } {
  if (productVal !== null && productVal !== undefined && productVal !== '') {
    return { value: productVal, source: 'product' };
  }
  if (gradeVal !== null && gradeVal !== undefined && gradeVal !== '') {
    return { value: gradeVal, source: 'grade' };
  }
  return { value: null, source: 'none' };
}

// Shared function to build effective chemistry limits
function buildEffectiveChemistryLimits(product: Product, materialGrade: MaterialGrade | undefined): EffectiveChemistryLimits {
  const elementKeys = [
    'carbon', 'manganese', 'silicon', 'phosphorus', 'sulphur',
    'chromium', 'nickel', 'molybdenum', 'vanadium', 'copper',
    'aluminum', 'titanium', 'niobium', 'boron',
  ] as const;

  const elements: ChemistryElement[] = elementKeys.map(key => {
    const minKey = `${key}Min` as keyof Product;
    const maxKey = `${key}Max` as keyof Product;
    const gradeMinKey = `${key}Min` as keyof MaterialGrade;
    const gradeMaxKey = `${key}Max` as keyof MaterialGrade;
    const minResult = getValueWithSource(product[minKey] as string | null, materialGrade?.[gradeMinKey] as string | null | undefined);
    const maxResult = getValueWithSource(product[maxKey] as string | null, materialGrade?.[gradeMaxKey] as string | null | undefined);
    return { element: key, min: minResult.value, max: maxResult.value, minSource: minResult.source, maxSource: maxResult.source };
  });

  return {
    productId: product.id,
    productPartNumber: product.partNumber,
    materialGradeId: product.materialGradeId,
    materialGradeCode: materialGrade?.gradeCode ?? null,
    elements,
  };
}

// Shared function to validate chemistry values
async function validateChemistryImpl(storage: IStorage, productId: string, actualValues: Record<string, number>): Promise<{ valid: boolean; violations: string[] }> {
  const allowedElements = ['carbon', 'manganese', 'silicon', 'phosphorus', 'sulphur', 'chromium', 'nickel', 'molybdenum', 'vanadium', 'copper', 'aluminum', 'titanium', 'niobium', 'boron'];
  const invalidElements = Object.keys(actualValues).filter(k => !allowedElements.includes(k));
  if (invalidElements.length > 0) {
    return { valid: false, violations: [`Invalid elements: ${invalidElements.join(', ')}`] };
  }

  for (const [key, value] of Object.entries(actualValues)) {
    if (typeof value !== 'number' || isNaN(value) || value < 0 || value > 100) {
      return { valid: false, violations: [`${key}: value must be a number between 0 and 100`] };
    }
  }

  const limits = await storage.getEffectiveChemistryLimits(productId);
  if (!limits) return { valid: false, violations: ['Product not found'] };

  const violations: string[] = [];
  for (const element of limits.elements) {
    const value = actualValues[element.element];
    const min = element.min ? parseFloat(element.min) : null;
    const max = element.max ? parseFloat(element.max) : null;

    if (value === undefined) {
      if (min !== null || max !== null) {
        violations.push(`${element.element}: not tested (required by product specification)`);
      }
      continue;
    }

    if (min !== null && value < min) {
      violations.push(`${element.element}: ${value}% is below minimum ${min}%`);
    }
    if (max !== null && value > max) {
      violations.push(`${element.element}: ${value}% exceeds maximum ${max}%`);
    }
  }

  return { valid: violations.length === 0, violations };
}

export interface IStorage {
  // Users
  getUsers(): Promise<User[]>;
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getUserRoles(userId: string): Promise<UserRole[]>;
  setUserRoles(userId: string, roles: { role: string; department?: string | null }[]): Promise<UserRole[]>;
  
  // Employees
  getEmployees(): Promise<Employee[]>;
  getEmployee(id: string): Promise<Employee | undefined>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, updates: Partial<InsertEmployee>): Promise<Employee | undefined>;
  deleteEmployee(id: string): Promise<boolean>;
  getEmployeesByDepartment(departmentId: string): Promise<Employee[]>;
  getEmployeesByReportingTo(managerId: string): Promise<Employee[]>;
  searchEmployees(query: string): Promise<Employee[]>;
  getNextEmployeeCode(): Promise<string>;

  // Departments
  getDepartments(): Promise<Department[]>;
  getDepartment(id: string): Promise<Department | undefined>;
  createDepartment(department: InsertDepartment): Promise<Department>;
  updateDepartment(id: string, updates: Partial<InsertDepartment>): Promise<Department | undefined>;

  // Designations
  getDesignations(): Promise<Designation[]>;
  getDesignation(id: string): Promise<Designation | undefined>;
  createDesignation(designation: InsertDesignation): Promise<Designation>;
  updateDesignation(id: string, updates: Partial<InsertDesignation>): Promise<Designation | undefined>;
  
  // Plants
  getPlants(): Promise<Plant[]>;
  getPlant(id: string): Promise<Plant | undefined>;
  createPlant(plant: InsertPlant): Promise<Plant>;
  
  // Parties (Customers/Suppliers)
  getParties(): Promise<Party[]>;
  getParty(id: string): Promise<Party | undefined>;
  getPartyByGstin(gstin: string, excludeId?: string): Promise<Party | undefined>;
  getCustomers(): Promise<Party[]>;
  getSuppliers(): Promise<Party[]>;
  createParty(party: InsertParty): Promise<Party>;
  updateParty(id: string, updates: Partial<Party>): Promise<Party | undefined>;
  getNextPartyCode(prefix: string): Promise<string>;
  
  // Party Contacts
  getPartyContacts(partyId: string): Promise<PartyContact[]>;
  getPartyContact(id: string): Promise<PartyContact | undefined>;
  createPartyContact(contact: InsertPartyContact): Promise<PartyContact>;
  updatePartyContact(id: string, updates: Partial<PartyContact>): Promise<PartyContact | undefined>;
  deletePartyContact(id: string): Promise<boolean>;
  
  // Party Addresses
  getPartyAddresses(partyId: string): Promise<PartyAddress[]>;
  getPartyAddress(id: string): Promise<PartyAddress | undefined>;
  createPartyAddress(address: InsertPartyAddress): Promise<PartyAddress>;
  updatePartyAddress(id: string, updates: Partial<PartyAddress>): Promise<PartyAddress | undefined>;
  deletePartyAddress(id: string): Promise<boolean>;
  
  // Party Banks
  getPartyBanks(partyId: string): Promise<PartyBank[]>;
  getPartyBank(id: string): Promise<PartyBank | undefined>;
  createPartyBank(bank: InsertPartyBank): Promise<PartyBank>;
  updatePartyBank(id: string, updates: Partial<PartyBank>): Promise<PartyBank | undefined>;
  deletePartyBank(id: string): Promise<boolean>;
  
  // Party Documents
  getPartyDocuments(partyId: string): Promise<PartyDocument[]>;
  getPartyDocument(id: string): Promise<PartyDocument | undefined>;
  createPartyDocument(doc: InsertPartyDocument): Promise<PartyDocument>;
  updatePartyDocument(id: string, updates: Partial<PartyDocument>): Promise<PartyDocument | undefined>;
  deletePartyDocument(id: string): Promise<boolean>;
  
  // Party 360 Views
  getCustomer360Summary(partyId: string): Promise<Customer360Summary>;
  getCustomerSalesOrders(partyId: string): Promise<SalesOrder[]>;
  getCustomerInvoices(partyId: string): Promise<Invoice[]>;
  getCustomerDispatches(partyId: string): Promise<DispatchNote[]>;
  getCustomerReceivables(partyId: string): Promise<Receivable[]>;
  getCustomerNCRs(partyId: string): Promise<NonConformanceReport[]>;
  getSupplier360Summary(partyId: string): Promise<Supplier360Summary>;
  getSupplierPurchaseOrders(partyId: string): Promise<PurchaseOrder[]>;
  getSupplierGRNs(partyId: string): Promise<GoodsReceiptNote[]>;
  getSupplierPayables(partyId: string): Promise<Payable[]>;
  getSupplierNCRs(partyId: string): Promise<NonConformanceReport[]>;
  getCustomerProducts(partyId: string): Promise<CustomerProduct[]>;
  getSupplierProducts(partyId: string): Promise<SupplierProduct[]>;
  
  // Industry Segments
  getIndustrySegments(): Promise<IndustrySegment[]>;
  getIndustrySegment(id: string): Promise<IndustrySegment | undefined>;
  createIndustrySegment(segment: InsertIndustrySegment): Promise<IndustrySegment>;
  
  // Supplier Categories
  getSupplierCategories(): Promise<SupplierCategory[]>;
  getSupplierCategory(id: string): Promise<SupplierCategory | undefined>;
  createSupplierCategory(category: InsertSupplierCategory): Promise<SupplierCategory>;
  
  // Material Grades
  getMaterialGrades(): Promise<MaterialGrade[]>;
  getMaterialGrade(id: string): Promise<MaterialGrade | undefined>;
  createMaterialGrade(grade: InsertMaterialGrade): Promise<MaterialGrade>;
  updateMaterialGrade(id: string, updates: Partial<MaterialGrade>): Promise<MaterialGrade | undefined>;
  
  // Alternative Grades
  getAlternativeGrades(gradeId: string): Promise<AlternativeGrade[]>;
  createAlternativeGrade(alt: InsertAlternativeGrade): Promise<AlternativeGrade>;
  deleteAlternativeGrade(id: string): Promise<boolean>;
  
  // Heat Treatment Conditions
  getHeatTreatmentConditions(gradeId: string): Promise<HeatTreatmentCondition[]>;
  createHeatTreatmentCondition(condition: InsertHeatTreatmentCondition): Promise<HeatTreatmentCondition>;
  deleteHeatTreatmentConditions(gradeId: string): Promise<void>;
  
  // Jominy Data
  getJominyData(gradeId: string): Promise<JominyData[]>;
  createJominyData(data: InsertJominyData): Promise<JominyData>;
  deleteJominyData(gradeId: string): Promise<void>;
  deleteJominyPoint(pointId: string): Promise<void>;
  
  // Equivalent Grades cleanup
  deleteEquivalentGrades(primaryGradeId: string): Promise<void>;
  
  // Plants (add update)
  updatePlant(id: string, updates: Partial<Plant>): Promise<Plant | undefined>;
  
  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined>;
  
  // Effective Chemistry Limits (Product Override Pattern)
  getEffectiveChemistryLimits(productId: string): Promise<EffectiveChemistryLimits | undefined>;
  validateChemistry(productId: string, actualValues: Record<string, number>): Promise<{ valid: boolean; violations: string[] }>;
  
  // Custom Tool Categories
  getCustomToolCategories(): Promise<CustomToolCategory[]>;
  getCustomToolCategory(id: string): Promise<CustomToolCategory | undefined>;
  createCustomToolCategory(data: InsertCustomToolCategory): Promise<CustomToolCategory>;
  updateCustomToolCategory(id: string, data: Partial<InsertCustomToolCategory>): Promise<CustomToolCategory | undefined>;
  deleteCustomToolCategory(id: string): Promise<boolean>;

  // Dies
  getDies(): Promise<Die[]>;
  getDie(id: string): Promise<Die | undefined>;
  createDie(die: InsertDie): Promise<Die>;
  updateDie(id: string, updates: Partial<Die>): Promise<Die | undefined>;
  
  // Die Sets
  getDieSets(): Promise<DieSet[]>;
  getDieSet(id: string): Promise<DieSet | undefined>;
  createDieSet(data: InsertDieSet): Promise<DieSet>;
  updateDieSet(id: string, data: Partial<InsertDieSet>): Promise<DieSet | undefined>;
  getDiesInSet(setId: string): Promise<Die[]>;
  
  // Die Components
  getDieComponents(dieId: string): Promise<DieComponent[]>;
  getDieComponent(id: string): Promise<DieComponent | undefined>;
  createDieComponent(data: InsertDieComponent): Promise<DieComponent>;
  updateDieComponent(id: string, data: Partial<InsertDieComponent>): Promise<DieComponent | undefined>;
  deleteDieComponent(id: string): Promise<boolean>;
  
  // Die Shot Logs
  getDieShotLogs(dieId: string): Promise<DieShotLog[]>;
  createDieShotLog(data: InsertDieShotLog): Promise<DieShotLog>;
  getDieShotLogsByDateRange(dieId: string, startDate: Date, endDate: Date): Promise<DieShotLog[]>;
  
  // Heat Numbers
  getHeatNumbers(): Promise<HeatNumber[]>;
  getHeatNumber(id: string): Promise<HeatNumber | undefined>;
  getHeatNumberByCode(heatNumber: string): Promise<HeatNumber | undefined>;
  createHeatNumber(heat: InsertHeatNumber): Promise<HeatNumber>;
  updateHeatNumber(id: string, updates: Partial<HeatNumber>): Promise<HeatNumber | undefined>;
  getHeatNumberChemistry(heatNumberId: string): Promise<HeatNumberChemistry[]>;
  upsertHeatNumberChemistry(heatNumberId: string, entries: { elementSymbol: string; elementName?: string; actualValue?: string | null; minValue?: string; maxValue?: string; isOutOfSpec?: boolean }[], replaceAll?: boolean): Promise<HeatNumberChemistry[]>;
  
  // Warehouses
  getWarehouses(): Promise<Warehouse[]>;
  getWarehouse(id: string): Promise<Warehouse | undefined>;
  createWarehouse(warehouse: InsertWarehouse): Promise<Warehouse>;
  updateWarehouse(id: string, updates: Partial<Warehouse>): Promise<Warehouse | undefined>;
  
  // Storage Locations
  getStorageLocations(): Promise<StorageLocation[]>;
  getStorageLocation(id: string): Promise<StorageLocation | undefined>;
  getStorageLocationsByWarehouse(warehouseId: string): Promise<StorageLocation[]>;
  createStorageLocation(location: InsertStorageLocation): Promise<StorageLocation>;
  updateStorageLocation(id: string, updates: Partial<StorageLocation>): Promise<StorageLocation | undefined>;
  
  // Inventory Stock
  getInventoryStock(): Promise<InventoryStock[]>;
  getInventoryStockByWarehouse(warehouseId: string): Promise<InventoryStock[]>;
  getInventoryStockByHeat(heatNumberId: string): Promise<InventoryStock[]>;
  createInventoryStock(stock: InsertInventoryStock): Promise<InventoryStock>;
  updateInventoryStock(id: string, updates: Partial<InventoryStock>): Promise<InventoryStock | undefined>;
  
  // Stock Transactions
  getStockTransactions(): Promise<StockTransaction[]>;
  getStockTransaction(id: string): Promise<StockTransaction | undefined>;
  createStockTransaction(transaction: InsertStockTransaction): Promise<StockTransaction>;

  // By-product entries
  getByProductEntries(): Promise<ByProductEntry[]>;
  createByProductEntry(entry: InsertByProductEntry): Promise<ByProductEntry>;

  // Weight reconciliations
  getWeightReconciliations(): Promise<WeightReconciliation[]>;
  getWeightReconciliation(id: string): Promise<WeightReconciliation | undefined>;
  createWeightReconciliation(data: InsertWeightReconciliation): Promise<WeightReconciliation>;

  // Scrap sales
  getScrapSales(): Promise<ScrapSale[]>;
  createScrapSale(data: InsertScrapSale): Promise<ScrapSale>;
  
  // Purchase Orders
  getPurchaseOrders(): Promise<PurchaseOrder[]>;
  getPurchaseOrder(id: string): Promise<PurchaseOrder | undefined>;
  getPurchaseOrderByNumber(poNumber: string): Promise<PurchaseOrder | undefined>;
  createPurchaseOrder(po: InsertPurchaseOrder): Promise<PurchaseOrder>;
  updatePurchaseOrder(id: string, data: Partial<InsertPurchaseOrder>): Promise<PurchaseOrder | undefined>;
  
  // Purchase Order Lines
  getPurchaseOrderLines(poId: string): Promise<PurchaseOrderLine[]>;
  createPurchaseOrderLine(data: InsertPurchaseOrderLine): Promise<PurchaseOrderLine>;
  updatePurchaseOrderLine(id: string, data: Partial<InsertPurchaseOrderLine>): Promise<PurchaseOrderLine | undefined>;
  deletePurchaseOrderLine(id: string): Promise<boolean>;
  
  // Goods Receipt Notes
  getGoodsReceiptNotes(): Promise<GoodsReceiptNote[]>;
  getGoodsReceiptNote(id: string): Promise<GoodsReceiptNote | undefined>;
  getGoodsReceiptNoteByNumber(grnNumber: string): Promise<GoodsReceiptNote | undefined>;
  getGoodsReceiptNotesByPO(poId: string): Promise<GoodsReceiptNote[]>;
  createGoodsReceiptNote(data: InsertGoodsReceiptNote): Promise<GoodsReceiptNote>;
  updateGoodsReceiptNote(id: string, data: Partial<InsertGoodsReceiptNote>): Promise<GoodsReceiptNote | undefined>;
  
  // GRN Lines
  getGrnLines(grnId: string): Promise<GrnLine[]>;
  createGrnLine(data: InsertGrnLine): Promise<GrnLine>;
  updateGrnLine(id: string, data: Partial<InsertGrnLine>): Promise<GrnLine | undefined>;
  deleteGrnLine(id: string): Promise<boolean>;
  
  // Purchase Requisitions
  getPurchaseRequisitions(): Promise<PurchaseRequisition[]>;
  getPurchaseRequisition(id: string): Promise<PurchaseRequisition | undefined>;
  getPurchaseRequisitionByNumber(prNumber: string): Promise<PurchaseRequisition | undefined>;
  createPurchaseRequisition(data: InsertPurchaseRequisition): Promise<PurchaseRequisition>;
  updatePurchaseRequisition(id: string, data: Partial<InsertPurchaseRequisition>): Promise<PurchaseRequisition | undefined>;
  
  // Purchase Requisition Lines
  getPurchaseRequisitionLines(prId: string): Promise<PurchaseRequisitionLine[]>;
  createPurchaseRequisitionLine(data: InsertPurchaseRequisitionLine): Promise<PurchaseRequisitionLine>;
  updatePurchaseRequisitionLine(id: string, data: Partial<InsertPurchaseRequisitionLine>): Promise<PurchaseRequisitionLine | undefined>;
  deletePurchaseRequisitionLine(id: string): Promise<boolean>;
  
  // Sales Orders
  getSalesOrders(): Promise<SalesOrder[]>;
  getSalesOrder(id: string): Promise<SalesOrder | undefined>;
  createSalesOrder(so: InsertSalesOrder): Promise<SalesOrder>;
  
  // Work Orders
  getWorkOrders(): Promise<WorkOrder[]>;
  getWorkOrder(id: string): Promise<WorkOrder | undefined>;
  createWorkOrder(wo: InsertWorkOrder): Promise<WorkOrder>;
  
  // Invoices
  getInvoices(): Promise<Invoice[]>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  
  // System Settings
  getSystemSettings(): Promise<{ settingKey: string; settingValue: string | null; description: string | null }[]>;
  getSystemSetting(key: string): Promise<{ settingKey: string; settingValue: string | null; description: string | null } | undefined>;
  upsertSystemSetting(key: string, value: string, description?: string): Promise<{ settingKey: string; settingValue: string | null; description: string | null }>;
  
  // Dashboard Stats
  getDashboardStats(): Promise<{
    totalCustomers: number;
    totalSuppliers: number;
    totalProducts: number;
    totalDies: number;
    totalSalesOrders: number;
    openSalesOrders: number;
    totalPurchaseOrders: number;
    openPurchaseOrders: number;
    totalWorkOrders: number;
    activeWorkOrders: number;
    totalInvoices: number;
    pendingInvoices: number;
    totalMaterialGrades: number;
  }>;
  
  // Inspection Requests
  getInspectionRequests(): Promise<InspectionRequest[]>;
  getInspectionRequest(id: string): Promise<InspectionRequest | undefined>;
  getInspectionRequestByNumber(number: string): Promise<InspectionRequest | undefined>;
  createInspectionRequest(data: InsertInspectionRequest): Promise<InspectionRequest>;
  updateInspectionRequest(id: string, data: Partial<InsertInspectionRequest>): Promise<InspectionRequest | undefined>;

  // Inspection Results
  getInspectionResults(requestId: string): Promise<InspectionResult[]>;
  createInspectionResult(data: InsertInspectionResult): Promise<InspectionResult>;
  updateInspectionResult(id: string, data: Partial<InsertInspectionResult>): Promise<InspectionResult | undefined>;

  // Non-Conformance Reports
  getNonConformanceReports(): Promise<NonConformanceReport[]>;
  getNonConformanceReport(id: string): Promise<NonConformanceReport | undefined>;
  getNonConformanceReportByNumber(number: string): Promise<NonConformanceReport | undefined>;
  createNonConformanceReport(data: InsertNonConformanceReport): Promise<NonConformanceReport>;
  updateNonConformanceReport(id: string, data: Partial<InsertNonConformanceReport>): Promise<NonConformanceReport | undefined>;

  // Test Certificates
  getTestCertificates(): Promise<TestCertificate[]>;
  getTestCertificate(id: string): Promise<TestCertificate | undefined>;
  getTestCertificateByNumber(number: string): Promise<TestCertificate | undefined>;
  createTestCertificate(data: InsertTestCertificate): Promise<TestCertificate>;
  updateTestCertificate(id: string, data: Partial<InsertTestCertificate>): Promise<TestCertificate | undefined>;

  // MES: Work Orders (enhanced)
  getWorkOrderByNumber(number: string): Promise<WorkOrder | undefined>;
  updateWorkOrder(id: string, data: Partial<InsertWorkOrder>): Promise<WorkOrder | undefined>;

  // MES: Job Cards
  getJobCards(jobCardId?: string): Promise<JobCard[]>;
  getJobCard(id: string): Promise<JobCard | undefined>;
  getJobCardByNumber(number: string): Promise<JobCard | undefined>;
  createJobCard(data: InsertJobCard): Promise<JobCard>;
  updateJobCard(id: string, data: Partial<InsertJobCard>): Promise<JobCard | undefined>;

  // MES: Production Logs
  getProductionLogs(workOrderId?: string): Promise<ProductionLog[]>;
  getProductionLog(id: string): Promise<ProductionLog | undefined>;
  createProductionLog(data: InsertProductionLog): Promise<ProductionLog>;
  updateProductionLog(id: string, data: Partial<InsertProductionLog>): Promise<ProductionLog | undefined>;

  // MES: Die Management Updates
  updateDieShots(dieId: string, shotsUsed: number): Promise<Die | undefined>;

  // MES: Production Lines
  getProductionLines(): Promise<ProductionLine[]>;
  getProductionLine(id: string): Promise<ProductionLine | undefined>;
  createProductionLine(data: InsertProductionLine): Promise<ProductionLine>;
  updateProductionLine(id: string, data: Partial<InsertProductionLine>): Promise<ProductionLine | undefined>;

  // MES: Material Allocations
  getMaterialAllocations(): Promise<MaterialAllocation[]>;
  getMaterialAllocation(id: string): Promise<MaterialAllocation | undefined>;
  createMaterialAllocation(data: InsertMaterialAllocation): Promise<MaterialAllocation>;
  updateMaterialAllocation(id: string, data: Partial<InsertMaterialAllocation>): Promise<MaterialAllocation | undefined>;
  deleteMaterialAllocation(id: string): Promise<boolean>;
  getMaterialAllocationsByLine(salesOrderLineId: string): Promise<MaterialAllocation[]>;

  // MES: Work Orders By Job Card
  getWorkOrdersByJobCard(jobCardId: string): Promise<WorkOrder[]>;

  // MES: Shifts
  getShifts(): Promise<Shift[]>;
  getShift(id: string): Promise<Shift | undefined>;
  createShift(data: InsertShift): Promise<Shift>;

  // MES: Scrap Reasons
  getScrapReasons(): Promise<ScrapReason[]>;
  getScrapReason(id: string): Promise<ScrapReason | undefined>;
  createScrapReason(data: InsertScrapReason): Promise<ScrapReason>;

  // MES: Downtime Reasons
  getDowntimeReasons(): Promise<DowntimeReason[]>;
  getDowntimeReason(id: string): Promise<DowntimeReason | undefined>;
  createDowntimeReason(data: InsertDowntimeReason): Promise<DowntimeReason>;

  // MES: Downtime Logs
  getDowntimeLogs(productionLineId?: string): Promise<DowntimeLog[]>;
  getDowntimeLog(id: string): Promise<DowntimeLog | undefined>;
  createDowntimeLog(data: InsertDowntimeLog): Promise<DowntimeLog>;

  // Work Centers
  getWorkCenters(): Promise<any[]>;
  getWorkCenter(id: string): Promise<any | undefined>;

  // ===== CRM/Sales: Enhanced Sales Orders =====
  getSalesOrderByNumber(number: string): Promise<SalesOrder | undefined>;
  updateSalesOrder(id: string, data: Partial<InsertSalesOrder>): Promise<SalesOrder | undefined>;

  // ===== CRM/Sales: Sales Order Lines =====
  getSalesOrderLines(salesOrderId: string): Promise<SalesOrderLine[]>;
  createSalesOrderLine(data: InsertSalesOrderLine): Promise<SalesOrderLine>;
  updateSalesOrderLine(id: string, data: Partial<InsertSalesOrderLine>): Promise<SalesOrderLine | undefined>;

  // ===== CRM/Sales: Dispatch Notes =====
  getDispatchNotes(): Promise<DispatchNote[]>;
  getDispatchNote(id: string): Promise<DispatchNote | undefined>;
  getDispatchNoteByNumber(number: string): Promise<DispatchNote | undefined>;
  createDispatchNote(data: InsertDispatchNote): Promise<DispatchNote>;
  updateDispatchNote(id: string, data: Partial<InsertDispatchNote>): Promise<DispatchNote | undefined>;

  // ===== CRM/Sales: Dispatch Lines =====
  getDispatchLines(dispatchNoteId: string): Promise<DispatchLine[]>;
  createDispatchLine(data: InsertDispatchLine): Promise<DispatchLine>;

  // ===== CRM/Sales: Enhanced Invoices =====
  getInvoiceByNumber(number: string): Promise<Invoice | undefined>;
  updateInvoice(id: string, data: Partial<InsertInvoice>): Promise<Invoice | undefined>;

  // ===== CRM/Sales: Invoice Lines =====
  getInvoiceLines(invoiceId: string): Promise<InvoiceLine[]>;
  createInvoiceLine(data: InsertInvoiceLine): Promise<InvoiceLine>;

  // ===== FINANCE: Chart of Accounts =====
  getChartOfAccounts(): Promise<ChartOfAccount[]>;
  getChartOfAccount(id: string): Promise<ChartOfAccount | undefined>;
  getChartOfAccountByCode(code: string): Promise<ChartOfAccount | undefined>;
  createChartOfAccount(data: InsertChartOfAccount): Promise<ChartOfAccount>;
  updateChartOfAccount(id: string, data: Partial<InsertChartOfAccount>): Promise<ChartOfAccount | undefined>;

  // ===== FINANCE: Journal Entries =====
  getJournalEntries(): Promise<JournalEntry[]>;
  getJournalEntry(id: string): Promise<JournalEntry | undefined>;
  getJournalEntryByNumber(number: string): Promise<JournalEntry | undefined>;
  createJournalEntry(data: InsertJournalEntry): Promise<JournalEntry>;
  updateJournalEntry(id: string, data: Partial<InsertJournalEntry>): Promise<JournalEntry | undefined>;

  // ===== FINANCE: Journal Entry Lines =====
  getJournalEntryLines(journalEntryId: string): Promise<JournalEntryLine[]>;
  createJournalEntryLine(data: InsertJournalEntryLine): Promise<JournalEntryLine>;

  // ===== FINANCE: Payables (AP) =====
  getPayables(): Promise<Payable[]>;
  getPayable(id: string): Promise<Payable | undefined>;
  getPayablesBySupplier(supplierId: string): Promise<Payable[]>;
  createPayable(data: InsertPayable): Promise<Payable>;
  updatePayable(id: string, data: Partial<InsertPayable>): Promise<Payable | undefined>;

  // ===== FINANCE: Receivables (AR) =====
  getReceivables(): Promise<Receivable[]>;
  getReceivable(id: string): Promise<Receivable | undefined>;
  getReceivablesByCustomer(customerId: string): Promise<Receivable[]>;
  createReceivable(data: InsertReceivable): Promise<Receivable>;
  updateReceivable(id: string, data: Partial<InsertReceivable>): Promise<Receivable | undefined>;

  // ===== FINANCE: GST Returns =====
  getGstReturns(): Promise<GstReturn[]>;
  getGstReturn(id: string): Promise<GstReturn | undefined>;
  createGstReturn(data: InsertGstReturn): Promise<GstReturn>;
  updateGstReturn(id: string, data: Partial<InsertGstReturn>): Promise<GstReturn | undefined>;

  // ===== FINANCE: Payments =====
  getPayments(): Promise<Payment[]>;
  getPayment(id: string): Promise<Payment | undefined>;
  getPaymentByNumber(number: string): Promise<Payment | undefined>;
  createPayment(data: InsertPayment): Promise<Payment>;
  updatePayment(id: string, data: Partial<InsertPayment>): Promise<Payment | undefined>;

  // ===== FINANCE: Payment Allocations =====
  getPaymentAllocations(paymentId: string): Promise<PaymentAllocation[]>;
  createPaymentAllocation(data: InsertPaymentAllocation): Promise<PaymentAllocation>;

  // ===== PHASE 8: CMMS - Equipment =====
  getEquipment(): Promise<Equipment[]>;
  getEquipmentById(id: string): Promise<Equipment | undefined>;
  getEquipmentByCode(code: string): Promise<Equipment | undefined>;
  createEquipment(data: InsertEquipment): Promise<Equipment>;
  updateEquipment(id: string, data: Partial<InsertEquipment>): Promise<Equipment | undefined>;

  // ===== PHASE 8: CMMS - Maintenance Work Orders =====
  getMaintenanceWorkOrders(): Promise<MaintenanceWorkOrder[]>;
  getMaintenanceWorkOrder(id: string): Promise<MaintenanceWorkOrder | undefined>;
  getMaintenanceWorkOrderByNumber(number: string): Promise<MaintenanceWorkOrder | undefined>;
  getMaintenanceWorkOrdersByEquipment(equipmentId: string): Promise<MaintenanceWorkOrder[]>;
  createMaintenanceWorkOrder(data: InsertMaintenanceWorkOrder): Promise<MaintenanceWorkOrder>;
  updateMaintenanceWorkOrder(id: string, data: Partial<InsertMaintenanceWorkOrder>): Promise<MaintenanceWorkOrder | undefined>;

  // ===== PHASE 8: CMMS - Spare Parts =====
  getSpareParts(): Promise<SparePart[]>;
  getSparePart(id: string): Promise<SparePart | undefined>;
  getSparePartByCode(code: string): Promise<SparePart | undefined>;
  createSparePart(data: InsertSparePart): Promise<SparePart>;
  updateSparePart(id: string, data: Partial<InsertSparePart>): Promise<SparePart | undefined>;

  // ===== PHASE 8: APS - Scheduling Resources =====
  getSchedulingResources(): Promise<SchedulingResource[]>;
  getSchedulingResource(id: string): Promise<SchedulingResource | undefined>;
  getSchedulingResourceByCode(code: string): Promise<SchedulingResource | undefined>;
  createSchedulingResource(data: InsertSchedulingResource): Promise<SchedulingResource>;
  updateSchedulingResource(id: string, data: Partial<InsertSchedulingResource>): Promise<SchedulingResource | undefined>;
  deleteSchedulingResource(id: string): Promise<void>;

  // ===== PHASE 8: APS - Production Schedule =====
  getProductionSchedules(): Promise<ProductionSchedule[]>;
  getProductionSchedule(id: string): Promise<ProductionSchedule | undefined>;
  getProductionSchedulesByDate(date: string): Promise<ProductionSchedule[]>;
  getProductionSchedulesByWorkOrder(workOrderId: string): Promise<ProductionSchedule[]>;
  createProductionSchedule(data: InsertProductionSchedule): Promise<ProductionSchedule>;
  updateProductionSchedule(id: string, data: Partial<InsertProductionSchedule>): Promise<ProductionSchedule | undefined>;
  deleteProductionSchedule(id: string): Promise<void>;

  // ===== PHASE 8: Tool Room - Die Repair Requests =====
  getDieRepairRequests(): Promise<DieRepairRequest[]>;
  getDieRepairRequest(id: string): Promise<DieRepairRequest | undefined>;
  getDieRepairRequestByNumber(number: string): Promise<DieRepairRequest | undefined>;
  getDieRepairRequestsByDie(dieId: string): Promise<DieRepairRequest[]>;
  createDieRepairRequest(data: InsertDieRepairRequest): Promise<DieRepairRequest>;
  updateDieRepairRequest(id: string, data: Partial<InsertDieRepairRequest>): Promise<DieRepairRequest | undefined>;

  // ===== PHASE 8: Tool Room - Die Movements =====
  getDieMovements(): Promise<DieMovement[]>;
  getDieMovementsByDie(dieId: string): Promise<DieMovement[]>;
  createDieMovement(data: InsertDieMovement): Promise<DieMovement>;

  // ===== PHASE 8: EHS - Safety Incidents =====
  getSafetyIncidents(): Promise<SafetyIncident[]>;
  getSafetyIncident(id: string): Promise<SafetyIncident | undefined>;
  getSafetyIncidentByNumber(number: string): Promise<SafetyIncident | undefined>;
  createSafetyIncident(data: InsertSafetyIncident): Promise<SafetyIncident>;
  updateSafetyIncident(id: string, data: Partial<InsertSafetyIncident>): Promise<SafetyIncident | undefined>;

  // ===== PHASE 8: EHS - Safety Training =====
  getSafetyTrainings(): Promise<SafetyTraining[]>;
  getSafetyTraining(id: string): Promise<SafetyTraining | undefined>;
  createSafetyTraining(data: InsertSafetyTraining): Promise<SafetyTraining>;
  updateSafetyTraining(id: string, data: Partial<InsertSafetyTraining>): Promise<SafetyTraining | undefined>;

  // ===== PHASE 8: EHS - Employee Training Records =====
  getEmployeeTrainingRecords(): Promise<EmployeeTrainingRecord[]>;
  getEmployeeTrainingRecordsByEmployee(employeeId: string): Promise<EmployeeTrainingRecord[]>;
  createEmployeeTrainingRecord(data: InsertEmployeeTrainingRecord): Promise<EmployeeTrainingRecord>;
  updateEmployeeTrainingRecord(id: string, data: Partial<InsertEmployeeTrainingRecord>): Promise<EmployeeTrainingRecord | undefined>;

  // ===== PHASE 9: Customer Portal - Portal Users =====
  getCustomerPortalUsers(): Promise<CustomerPortalUser[]>;
  getCustomerPortalUser(id: string): Promise<CustomerPortalUser | undefined>;
  getCustomerPortalUserByUsername(username: string): Promise<CustomerPortalUser | undefined>;
  getCustomerPortalUsersByCustomer(customerId: string): Promise<CustomerPortalUser[]>;
  createCustomerPortalUser(data: InsertCustomerPortalUser): Promise<CustomerPortalUser>;
  updateCustomerPortalUser(id: string, data: Partial<InsertCustomerPortalUser>): Promise<CustomerPortalUser | undefined>;

  // ===== PHASE 9: Customer Portal - Complaints =====
  getCustomerComplaints(): Promise<CustomerComplaint[]>;
  getCustomerComplaint(id: string): Promise<CustomerComplaint | undefined>;
  getCustomerComplaintByNumber(number: string): Promise<CustomerComplaint | undefined>;
  getCustomerComplaintsByCustomer(customerId: string): Promise<CustomerComplaint[]>;
  createCustomerComplaint(data: InsertCustomerComplaint): Promise<CustomerComplaint>;
  updateCustomerComplaint(id: string, data: Partial<InsertCustomerComplaint>): Promise<CustomerComplaint | undefined>;
  
  // ===== PHASE 9: Additional Portal Helpers =====
  getSalesOrdersByCustomer(customerId: string): Promise<SalesOrder[]>;
  getDispatchNotesByCustomer(customerId: string): Promise<DispatchNote[]>;
  getInvoicesByCustomer(customerId: string): Promise<Invoice[]>;
  getDiesByCustomer(customerId: string): Promise<Die[]>;
  getTestCertificatesBySalesOrder(salesOrderId: string): Promise<TestCertificate[]>;

  // ===== Bill of Materials =====
  getBillOfMaterials(): Promise<BillOfMaterial[]>;
  getBillOfMaterialsByProduct(productId: string): Promise<BillOfMaterial[]>;
  createBillOfMaterial(data: InsertBillOfMaterial): Promise<BillOfMaterial>;
  updateBillOfMaterial(id: string, data: Partial<InsertBillOfMaterial>): Promise<BillOfMaterial | undefined>;
  deleteBillOfMaterial(id: string): Promise<void>;

  // ===== Routing Operations =====
  getRoutingOperations(): Promise<RoutingOperation[]>;
  getRoutingOperationsByProduct(productId: string): Promise<RoutingOperation[]>;
  createRoutingOperation(data: InsertRoutingOperation): Promise<RoutingOperation>;
  updateRoutingOperation(id: string, data: Partial<InsertRoutingOperation>): Promise<RoutingOperation | undefined>;
  deleteRoutingOperation(id: string): Promise<void>;

  // ===== Product Setup Sheets =====
  getProductSetupSheets(productId: string): Promise<ProductSetupSheet[]>;
  getSetupSheet(id: string): Promise<ProductSetupSheet | undefined>;
  createSetupSheet(data: InsertProductSetupSheet): Promise<ProductSetupSheet>;
  updateSetupSheet(id: string, data: Partial<InsertProductSetupSheet>): Promise<ProductSetupSheet | undefined>;
  deleteSetupSheet(id: string): Promise<void>;

  // ===== Setup Sheet Items =====
  getSetupSheetItems(setupSheetId: string): Promise<SetupSheetItem[]>;
  createSetupSheetItem(data: InsertSetupSheetItem): Promise<SetupSheetItem>;
  updateSetupSheetItem(id: string, data: Partial<InsertSetupSheetItem>): Promise<SetupSheetItem | undefined>;
  deleteSetupSheetItem(id: string): Promise<void>;

  // ===== Inspection Characteristics =====
  getInspectionCharacteristics(): Promise<InspectionCharacteristic[]>;
  getInspectionCharacteristicsByProduct(productId: string): Promise<InspectionCharacteristic[]>;
  createInspectionCharacteristic(data: InsertInspectionCharacteristic): Promise<InspectionCharacteristic>;
  updateInspectionCharacteristic(id: string, data: Partial<InsertInspectionCharacteristic>): Promise<InspectionCharacteristic | undefined>;
  deleteInspectionCharacteristic(id: string): Promise<void>;

  // ===== Customer Product Settings =====
  getCustomerProductSettings(): Promise<CustomerProductSetting[]>;
  getCustomerProductSettingsByCustomer(customerId: string): Promise<CustomerProductSetting[]>;
  getCustomerProductSettingsByProduct(productId: string): Promise<CustomerProductSetting[]>;
  getCustomerProductSetting(customerId: string, productId: string): Promise<CustomerProductSetting | undefined>;
  createCustomerProductSetting(data: InsertCustomerProductSetting): Promise<CustomerProductSetting>;
  updateCustomerProductSetting(id: string, data: Partial<InsertCustomerProductSetting>): Promise<CustomerProductSetting | undefined>;
  deleteCustomerProductSetting(id: string): Promise<void>;

  // ===== Product 360 =====
  getWorkOrdersByProduct(productId: string): Promise<WorkOrder[]>;
  getJobCardsByProduct(productId: string): Promise<JobCard[]>;
  getSalesOrderLinesByProduct(productId: string): Promise<SalesOrderLine[]>;
  getDispatchLinesByProduct(productId: string): Promise<DispatchLine[]>;
  getInvoiceLinesByProduct(productId: string): Promise<InvoiceLine[]>;
  getStockTransactionsByProduct(productId: string): Promise<StockTransaction[]>;
  getInspectionRequestsByProduct(productId: string): Promise<InspectionRequest[]>;
  getNonConformanceReportsByProduct(productId: string): Promise<NonConformanceReport[]>;
  getTestCertificatesByProduct(productId: string): Promise<TestCertificate[]>;
  getInventoryStockByProduct(productId: string): Promise<InventoryStock[]>;
  getPurchaseOrderLinesByProduct(productId: string): Promise<PurchaseOrderLine[]>;

  // ===== Audit Logs =====
  createAuditLog(data: { tableName: string; recordId: string; action: string; userId?: string; ipAddress?: string; oldValues?: any; newValues?: any }): Promise<void>;

  // ===== CRM: Costing Master Rates =====
  getCostingMasterRates(): Promise<CostingMasterRate[]>;
  getCostingMasterRate(id: string): Promise<CostingMasterRate | undefined>;
  getCostingMasterRatesByType(rateType: string): Promise<CostingMasterRate[]>;
  createCostingMasterRate(data: InsertCostingMasterRate): Promise<CostingMasterRate>;
  updateCostingMasterRate(id: string, data: Partial<InsertCostingMasterRate>): Promise<CostingMasterRate | undefined>;
  deleteCostingMasterRate(id: string): Promise<boolean>;

  // ===== CRM: Costing Terms =====
  getCostingTerms(): Promise<CostingTerm[]>;
  getCostingTerm(id: string): Promise<CostingTerm | undefined>;
  getCostingTermsByType(termType: string): Promise<CostingTerm[]>;
  createCostingTerm(data: InsertCostingTerm): Promise<CostingTerm>;
  updateCostingTerm(id: string, data: Partial<InsertCostingTerm>): Promise<CostingTerm | undefined>;
  deleteCostingTerm(id: string): Promise<boolean>;

  // ===== CRM: Enquiries =====
  getEnquiries(): Promise<Enquiry[]>;
  getEnquiry(id: string): Promise<Enquiry | undefined>;
  getEnquiryByNumber(number: string): Promise<Enquiry | undefined>;
  getEnquiriesByCustomer(customerId: string): Promise<Enquiry[]>;
  createEnquiry(data: InsertEnquiry): Promise<Enquiry>;
  updateEnquiry(id: string, data: Partial<InsertEnquiry>): Promise<Enquiry | undefined>;

  // ===== CRM: Enquiry Lines =====
  getEnquiryLines(enquiryId: string): Promise<EnquiryLine[]>;
  getEnquiryLine(id: string): Promise<EnquiryLine | undefined>;
  createEnquiryLine(data: InsertEnquiryLine): Promise<EnquiryLine>;
  updateEnquiryLine(id: string, data: Partial<InsertEnquiryLine>): Promise<EnquiryLine | undefined>;
  deleteEnquiryLine(id: string): Promise<boolean>;

  // ===== CRM: Enquiry Contacts =====
  getEnquiryContacts(enquiryId: string): Promise<EnquiryContact[]>;
  getEnquiryContact(id: string): Promise<EnquiryContact | undefined>;
  createEnquiryContact(data: InsertEnquiryContact): Promise<EnquiryContact>;
  updateEnquiryContact(id: string, data: Partial<InsertEnquiryContact>): Promise<EnquiryContact | undefined>;
  deleteEnquiryContact(id: string): Promise<boolean>;

  // ===== CRM: Enquiry Documents =====
  getEnquiryDocuments(enquiryId: string): Promise<EnquiryDocument[]>;
  getEnquiryDocument(id: string): Promise<EnquiryDocument | undefined>;
  createEnquiryDocument(data: InsertEnquiryDocument): Promise<EnquiryDocument>;
  updateEnquiryDocument(id: string, data: Partial<InsertEnquiryDocument>): Promise<EnquiryDocument | undefined>;
  deleteEnquiryDocument(id: string): Promise<boolean>;

  // ===== CRM: Enquiry Activities =====
  getEnquiryActivities(enquiryId: string): Promise<EnquiryActivity[]>;
  createEnquiryActivity(data: InsertEnquiryActivity): Promise<EnquiryActivity>;

  // ===== CRM: Enquiry Line Costing =====
  getEnquiryLineCosting(enquiryLineId: string): Promise<EnquiryLineCosting | undefined>;
  getEnquiryLineCostingsByLine(enquiryLineId: string): Promise<EnquiryLineCosting[]>;
  getEnquiryLineCostingsByEnquiry(enquiryId: string): Promise<EnquiryLineCosting[]>;
  createEnquiryLineCosting(data: InsertEnquiryLineCosting): Promise<EnquiryLineCosting>;
  updateEnquiryLineCosting(id: string, data: Partial<InsertEnquiryLineCosting>): Promise<EnquiryLineCosting | undefined>;
  deleteEnquiryLineCosting(id: string): Promise<boolean>;

  // ===== CRM: Enquiry 360 View =====
  getEnquiry360(id: string): Promise<{
    enquiry: Enquiry;
    customer: Party | undefined;
    lines: EnquiryLine[];
    contacts: EnquiryContact[];
    documents: EnquiryDocument[];
    activities: EnquiryActivity[];
    quotations: Quotation[];
    salesOrders: SalesOrder[];
    summary: {
      totalLines: number;
      feasibleLines: number;
      pendingReviewLines: number;
      quotedLines: number;
      totalEstimatedValue: number;
      totalQuotations: number;
      acceptedQuotations: number;
      totalSalesOrders: number;
    };
  } | undefined>;

  // ===== CRM: Quotations =====
  getQuotations(): Promise<Quotation[]>;
  getQuotation(id: string): Promise<Quotation | undefined>;
  getQuotationByNumber(number: string): Promise<Quotation | undefined>;
  getQuotationsByCustomer(customerId: string): Promise<Quotation[]>;
  getQuotationsByEnquiry(enquiryId: string): Promise<Quotation[]>;
  createQuotation(data: InsertQuotation): Promise<Quotation>;
  updateQuotation(id: string, data: Partial<InsertQuotation>): Promise<Quotation | undefined>;

  // ===== CRM: Quotation Lines =====
  getQuotationLines(quotationId: string): Promise<QuotationLine[]>;
  getQuotationLine(id: string): Promise<QuotationLine | undefined>;
  createQuotationLine(data: InsertQuotationLine): Promise<QuotationLine>;
  updateQuotationLine(id: string, data: Partial<InsertQuotationLine>): Promise<QuotationLine | undefined>;
  deleteQuotationLine(id: string): Promise<boolean>;

  // ===== CRM: Quotation Costing =====
  getQuotationCosting(quotationLineId: string): Promise<QuotationCosting | undefined>;
  createQuotationCosting(data: InsertQuotationCosting): Promise<QuotationCosting>;
  updateQuotationCosting(id: string, data: Partial<InsertQuotationCosting>): Promise<QuotationCosting | undefined>;

  // ===== CRM: Tooling Costing =====
  getToolingCosting(quotationLineId: string): Promise<ToolingCosting | undefined>;
  createToolingCosting(data: InsertToolingCosting): Promise<ToolingCosting>;
  updateToolingCosting(id: string, data: Partial<InsertToolingCosting>): Promise<ToolingCosting | undefined>;

  // ===== Product Costing (Master Templates) =====
  getAllProductCostings(): Promise<ProductCosting[]>;
  getProductCostings(productId: string): Promise<ProductCosting[]>;
  getProductCosting(id: string): Promise<ProductCosting | undefined>;
  getActiveProductCosting(productId: string): Promise<ProductCosting | undefined>;
  createProductCosting(data: InsertProductCosting): Promise<ProductCosting>;
  updateProductCosting(id: string, data: Partial<InsertProductCosting>): Promise<ProductCosting | undefined>;
  deleteProductCosting(id: string): Promise<boolean>;
  deactivateOtherProductCostings(productId: string, activeId: string): Promise<void>;
  activateProductCosting(id: string): Promise<ProductCosting | undefined>;

  // ===== Costing Negotiations =====
  getCostingNegotiations(productCostingId: string): Promise<CostingNegotiation[]>;
  createCostingNegotiation(data: InsertCostingNegotiation): Promise<CostingNegotiation>;

  // ===== CRM: Leads =====
  getLeads(filters?: { stage?: string; source?: string; assignedToUserId?: string }): Promise<Lead[]>;
  getLead(id: string): Promise<Lead | undefined>;
  createLead(data: InsertLead): Promise<Lead>;
  updateLead(id: string, data: Partial<InsertLead>): Promise<Lead | undefined>;
  deleteLead(id: string): Promise<boolean>;
  convertLead(id: string, partyId: string, enquiryId: string): Promise<Lead | undefined>;
  getNextLeadNumber(): Promise<string>;

  // ===== CRM: Activities =====
  getCrmActivities(entityType: string, entityId: string): Promise<CrmActivity[]>;
  getAllCrmActivities(filters?: { entityType?: string; overdue?: boolean; limit?: number }): Promise<CrmActivity[]>;
  createCrmActivity(data: InsertCrmActivity): Promise<CrmActivity>;
  updateCrmActivity(id: string, data: Partial<InsertCrmActivity>): Promise<CrmActivity | undefined>;

  // ===== CRM: Win/Loss Analysis =====
  getWinLossAnalysis(filters?: { enquiryId?: string; customerId?: string }): Promise<WinLossAnalysis[]>;
  createWinLossAnalysis(data: InsertWinLossAnalysis): Promise<WinLossAnalysis>;

  // ===== CRM: Customer Visit Reports =====
  getCustomerVisitReports(customerId?: string): Promise<CustomerVisitReport[]>;
  getCustomerVisitReport(id: string): Promise<CustomerVisitReport | undefined>;
  createCustomerVisitReport(data: InsertCustomerVisitReport): Promise<CustomerVisitReport>;
  updateCustomerVisitReport(id: string, data: Partial<InsertCustomerVisitReport>): Promise<CustomerVisitReport | undefined>;
  getNextVisitReportNumber(): Promise<string>;

  // ===== CRM: Sales Targets =====
  getSalesTargets(period?: string): Promise<SalesTarget[]>;
  createSalesTarget(data: InsertSalesTarget): Promise<SalesTarget>;
  updateSalesTarget(id: string, data: Partial<InsertSalesTarget>): Promise<SalesTarget | undefined>;

  // ===== Actual Costing (Production Costs) =====
  getActualCostings(productId: string): Promise<ActualCosting[]>;
  getActualCostingByJobCard(jobCardId: string): Promise<ActualCosting | undefined>;
  getActualCostingByWorkOrder(workOrderId: string): Promise<ActualCosting | undefined>;
  getActualCosting(id: string): Promise<ActualCosting | undefined>;
  createActualCosting(data: InsertActualCosting): Promise<ActualCosting>;
  updateActualCosting(id: string, data: Partial<InsertActualCosting>): Promise<ActualCosting | undefined>;
  
  // ===== Cost Variance Analysis =====
  getCostVarianceData(filters?: { productId?: string; customerId?: string; fromDate?: string; toDate?: string }): Promise<{
    summary: {
      totalQuotedRmCost: number;
      totalActualRmCost: number;
      totalQuotedMfgCost: number;
      totalActualMfgCost: number;
      totalQuotedPostCost: number;
      totalActualPostCost: number;
      totalQuotedCost: number;
      totalActualCost: number;
      overallVariance: number;
      variancePercent: number;
      recordCount: number;
    };
    items: Array<{
      id: string;
      productId: string;
      productCode: string;
      productName: string;
      quotationNumber: string;
      quotationDate: string;
      jobCardNumber: string | null;
      quotedRmCost: number;
      actualRmCost: number;
      quotedMfgCost: number;
      actualMfgCost: number;
      quotedPostCost: number;
      actualPostCost: number;
      quotedTotal: number;
      actualTotal: number;
      variance: number;
      variancePercent: number;
    }>;
  }>;

  // ===== Product Tests =====
  getProductTests(productId: string): Promise<ProductTest[]>;
  getProductTest(id: string): Promise<ProductTest | undefined>;
  createProductTest(test: InsertProductTest): Promise<ProductTest>;
  updateProductTest(id: string, test: Partial<InsertProductTest>): Promise<ProductTest>;
  deleteProductTest(id: string): Promise<void>;

  // ===== Product Documents Required =====
  getProductDocumentsRequired(productId: string): Promise<ProductDocumentRequired[]>;
  getProductDocumentRequired(id: string): Promise<ProductDocumentRequired | undefined>;
  createProductDocumentRequired(doc: InsertProductDocumentRequired): Promise<ProductDocumentRequired>;
  updateProductDocumentRequired(id: string, doc: Partial<InsertProductDocumentRequired>): Promise<ProductDocumentRequired>;
  deleteProductDocumentRequired(id: string): Promise<void>;

  getDailyProgressEntries(date?: string, operatorId?: string): Promise<DailyProgressEntry[]>;
  getDailyProgressEntry(id: string): Promise<DailyProgressEntry | undefined>;
  createDailyProgressEntry(entry: InsertDailyProgressEntry): Promise<DailyProgressEntry>;
  updateDailyProgressEntry(id: string, updates: Partial<DailyProgressEntry>): Promise<DailyProgressEntry | undefined>;
  deleteDailyProgressEntry(id: string): Promise<boolean>;
  getOperatorKpiSnapshots(operatorId?: string, dateFrom?: string, dateTo?: string): Promise<OperatorKpiSnapshot[]>;
  createOperatorKpiSnapshot(snapshot: InsertOperatorKpiSnapshot): Promise<OperatorKpiSnapshot>;
  
  // KPI Definitions
  getKpiDefinitions(department?: string): Promise<KpiDefinition[]>;
  getKpiDefinition(id: string): Promise<KpiDefinition | undefined>;
  createKpiDefinition(kpi: InsertKpiDefinition): Promise<KpiDefinition>;
  updateKpiDefinition(id: string, updates: Partial<InsertKpiDefinition>): Promise<KpiDefinition | undefined>;
  deleteKpiDefinition(id: string): Promise<boolean>;
  
  // User KPI Assignments
  getUserKpiAssignments(userId?: string, kpiId?: string): Promise<UserKpiAssignment[]>;
  createUserKpiAssignment(assignment: InsertUserKpiAssignment): Promise<UserKpiAssignment>;
  updateUserKpiAssignment(id: string, updates: Partial<InsertUserKpiAssignment>): Promise<UserKpiAssignment | undefined>;
  deleteUserKpiAssignment(id: string): Promise<boolean>;
  
  // Action Items
  getActionItems(department?: string, status?: string, assignedToId?: string): Promise<ActionItem[]>;
  getActionItem(id: string): Promise<ActionItem | undefined>;
  createActionItem(item: InsertActionItem): Promise<ActionItem>;
  updateActionItem(id: string, updates: Partial<InsertActionItem>): Promise<ActionItem | undefined>;
  deleteActionItem(id: string): Promise<boolean>;

  // ===== Customer Purchase Orders =====
  getCustomerPurchaseOrders(): Promise<CustomerPurchaseOrder[]>;
  getCustomerPurchaseOrder(id: string): Promise<CustomerPurchaseOrder | undefined>;
  getCustomerPurchaseOrderByNumber(poNumber: string): Promise<CustomerPurchaseOrder | undefined>;
  getCustomerPurchaseOrdersByCustomer(customerId: string): Promise<CustomerPurchaseOrder[]>;
  getCustomerPurchaseOrdersByEnquiry(enquiryId: string): Promise<CustomerPurchaseOrder[]>;
  createCustomerPurchaseOrder(data: InsertCustomerPurchaseOrder): Promise<CustomerPurchaseOrder>;
  updateCustomerPurchaseOrder(id: string, data: Partial<InsertCustomerPurchaseOrder>): Promise<CustomerPurchaseOrder | undefined>;
  
  // ===== Customer Purchase Order Lines =====
  getCustomerPurchaseOrderLines(poId: string): Promise<CustomerPurchaseOrderLine[]>;
  getCustomerPurchaseOrderLine(id: string): Promise<CustomerPurchaseOrderLine | undefined>;
  createCustomerPurchaseOrderLine(data: InsertCustomerPurchaseOrderLine): Promise<CustomerPurchaseOrderLine>;
  updateCustomerPurchaseOrderLine(id: string, data: Partial<InsertCustomerPurchaseOrderLine>): Promise<CustomerPurchaseOrderLine | undefined>;
  deleteCustomerPurchaseOrderLine(id: string): Promise<boolean>;

  // ===== Integration Hub =====
  getConnectedApps(): Promise<ConnectedApp[]>;
  getConnectedApp(id: string): Promise<ConnectedApp | undefined>;
  getConnectedAppByCode(appCode: string): Promise<ConnectedApp | undefined>;
  createConnectedApp(data: InsertConnectedApp): Promise<ConnectedApp>;
  updateConnectedApp(id: string, data: Partial<InsertConnectedApp>): Promise<ConnectedApp | undefined>;
  updateConnectedAppHeartbeat(id: string): Promise<ConnectedApp | undefined>;
  deleteConnectedApp(id: string): Promise<boolean>;
  getIntegrationMessages(filters?: { sourceAppCode?: string; targetAppCode?: string; messageType?: string; category?: string; status?: string; limit?: number }): Promise<IntegrationMessage[]>;
  getIntegrationMessage(id: string): Promise<IntegrationMessage | undefined>;
  getIntegrationMessageByCode(messageCode: string): Promise<IntegrationMessage | undefined>;
  getPendingMessagesForApp(appCode: string): Promise<IntegrationMessage[]>;
  createIntegrationMessage(data: InsertIntegrationMessage): Promise<IntegrationMessage>;
  updateIntegrationMessage(id: string, data: Partial<InsertIntegrationMessage>): Promise<IntegrationMessage | undefined>;
  acknowledgeIntegrationMessage(id: string): Promise<IntegrationMessage | undefined>;
  getIntegrationMessageStats(): Promise<{ total: number; pending: number; sent: number; delivered: number; acknowledged: number; failed: number }>;
  getIntegrationMessageStatsForApp(appCode: string): Promise<{ toApp: number; fromApp: number; pending: number }>;
  getIntegrationWebhooks(appId?: string): Promise<IntegrationWebhook[]>;
  createIntegrationWebhook(data: InsertIntegrationWebhook): Promise<IntegrationWebhook>;
  updateIntegrationWebhook(id: string, data: Partial<InsertIntegrationWebhook>): Promise<IntegrationWebhook | undefined>;
  deleteIntegrationWebhook(id: string): Promise<boolean>;

  // ===== Product RM Options =====
  getProductRmOptions(productId: string): Promise<ProductRmOption[]>;
  getProductRmOption(id: string): Promise<ProductRmOption | undefined>;
  createProductRmOption(data: InsertProductRmOption): Promise<ProductRmOption>;
  updateProductRmOption(id: string, data: Partial<InsertProductRmOption>): Promise<ProductRmOption | undefined>;
  deleteProductRmOption(id: string): Promise<boolean>;

  // ===== Product Process Stages =====
  getProductProcessStages(productId: string): Promise<ProductProcessStage[]>;
  getProductProcessStage(id: string): Promise<ProductProcessStage | undefined>;
  createProductProcessStage(data: InsertProductProcessStage): Promise<ProductProcessStage>;
  updateProductProcessStage(id: string, data: Partial<InsertProductProcessStage>): Promise<ProductProcessStage | undefined>;
  deleteProductProcessStage(id: string): Promise<boolean>;
  initializeProductStages(productId: string): Promise<ProductProcessStage[]>;

  // ===== Product Stage Operations =====
  getProductStageOperations(productId: string, stageId?: string): Promise<ProductStageOperation[]>;
  getProductStageOperation(id: string): Promise<ProductStageOperation | undefined>;
  createProductStageOperation(data: InsertProductStageOperation): Promise<ProductStageOperation>;
  updateProductStageOperation(id: string, data: Partial<InsertProductStageOperation>): Promise<ProductStageOperation | undefined>;
  deleteProductStageOperation(id: string): Promise<boolean>;

  // Backward compat aliases for machining operations
  getProductMachiningOperations(productId: string): Promise<ProductMachiningOperation[]>;
  getProductMachiningOperation(id: string): Promise<ProductMachiningOperation | undefined>;
  createProductMachiningOperation(data: InsertProductMachiningOperation): Promise<ProductMachiningOperation>;
  updateProductMachiningOperation(id: string, data: Partial<InsertProductMachiningOperation>): Promise<ProductMachiningOperation | undefined>;
  deleteProductMachiningOperation(id: string): Promise<boolean>;

  // ===== Product Stage Tooling =====
  getProductStageTooling(stageId: string): Promise<ProductStageTooling[]>;
  getProductStageToolingByProduct(productId: string): Promise<ProductStageTooling[]>;
  createProductStageTooling(data: InsertProductStageTooling): Promise<ProductStageTooling>;
  updateProductStageTooling(id: string, data: Partial<InsertProductStageTooling>): Promise<ProductStageTooling | undefined>;
  deleteProductStageTooling(id: string): Promise<boolean>;

  // ===== CMMS: Equipment Documents =====
  getEquipmentDocuments(equipmentId: string): Promise<EquipmentDocument[]>;
  getEquipmentDocument(id: string): Promise<EquipmentDocument | undefined>;
  createEquipmentDocument(data: InsertEquipmentDocument): Promise<EquipmentDocument>;
  updateEquipmentDocument(id: string, data: Partial<InsertEquipmentDocument>): Promise<EquipmentDocument | undefined>;
  deleteEquipmentDocument(id: string): Promise<boolean>;

  // ===== CMMS: PM Checklist Templates =====
  getPmChecklistTemplates(): Promise<PmChecklistTemplate[]>;
  getPmChecklistTemplate(id: string): Promise<PmChecklistTemplate | undefined>;
  createPmChecklistTemplate(data: InsertPmChecklistTemplate): Promise<PmChecklistTemplate>;
  updatePmChecklistTemplate(id: string, data: Partial<InsertPmChecklistTemplate>): Promise<PmChecklistTemplate | undefined>;

  // ===== CMMS: PM Checklist Items =====
  getPmChecklistItems(templateId: string): Promise<PmChecklistItem[]>;
  getPmChecklistItem(id: string): Promise<PmChecklistItem | undefined>;
  createPmChecklistItem(data: InsertPmChecklistItem): Promise<PmChecklistItem>;
  updatePmChecklistItem(id: string, data: Partial<InsertPmChecklistItem>): Promise<PmChecklistItem | undefined>;
  deletePmChecklistItem(id: string): Promise<boolean>;

  // ===== CMMS: PM Checklist Records =====
  getPmChecklistRecords(): Promise<PmChecklistRecord[]>;
  getPmChecklistRecord(id: string): Promise<PmChecklistRecord | undefined>;
  getPmChecklistRecordsByEquipment(equipmentId: string): Promise<PmChecklistRecord[]>;
  createPmChecklistRecord(data: InsertPmChecklistRecord): Promise<PmChecklistRecord>;

  // ===== CMMS: PM Checklist Item Results =====
  getPmChecklistItemResults(checklistRecordId: string): Promise<PmChecklistItemResult[]>;
  createPmChecklistItemResult(data: InsertPmChecklistItemResult): Promise<PmChecklistItemResult>;

  // ===== CMMS: Spare Parts Consumption =====
  getSparePartsConsumption(): Promise<SparePartsConsumption[]>;
  getSparePartsConsumptionByEquipment(equipmentId: string): Promise<SparePartsConsumption[]>;
  getSparePartsConsumptionByWorkOrder(workOrderId: string): Promise<SparePartsConsumption[]>;
  createSparePartsConsumption(data: InsertSparePartsConsumption): Promise<SparePartsConsumption>;
  updateSparePartsConsumption(id: string, data: Partial<InsertSparePartsConsumption>): Promise<SparePartsConsumption | undefined>;

  // ===== CMMS: Meter Readings =====
  getMeterReadings(equipmentId?: string): Promise<MeterReading[]>;
  getMeterReading(id: string): Promise<MeterReading | undefined>;
  getNextMeterReading(equipmentId: string, readingType: string): Promise<MeterReading | undefined>;
  createMeterReading(data: InsertMeterReading): Promise<MeterReading>;

  // ===== CMMS: Lubrication Schedules =====
  getLubricationSchedules(equipmentId?: string): Promise<LubricationSchedule[]>;
  getLubricationSchedule(id: string): Promise<LubricationSchedule | undefined>;
  createLubricationSchedule(data: InsertLubricationSchedule): Promise<LubricationSchedule>;
  updateLubricationSchedule(id: string, data: Partial<InsertLubricationSchedule>): Promise<LubricationSchedule | undefined>;

  // ===== CMMS: Lubrication Logs =====
  getLubricationLogs(equipmentId?: string): Promise<LubricationLog[]>;
  createLubricationLog(data: InsertLubricationLog): Promise<LubricationLog>;

  // ===== CMMS: Shift Handover Records =====
  getShiftHandoverRecords(equipmentId?: string): Promise<ShiftHandoverRecord[]>;
  getShiftHandoverRecord(id: string): Promise<ShiftHandoverRecord | undefined>;
  createShiftHandoverRecord(data: InsertShiftHandoverRecord): Promise<ShiftHandoverRecord>;
  updateShiftHandoverRecord(id: string, data: Partial<InsertShiftHandoverRecord>): Promise<ShiftHandoverRecord | undefined>;

  // ===== CMMS: Die Mounting Logs =====
  getDieMountingLogs(equipmentId?: string): Promise<DieMountingLog[]>;
  getDieMountingLog(id: string): Promise<DieMountingLog | undefined>;
  createDieMountingLog(data: InsertDieMountingLog): Promise<DieMountingLog>;
  updateDieMountingLog(id: string, data: Partial<InsertDieMountingLog>): Promise<DieMountingLog | undefined>;

  // ===== CMMS: Breakdown Analyses =====
  getBreakdownAnalyses(): Promise<BreakdownAnalysis[]>;
  getBreakdownAnalysis(id: string): Promise<BreakdownAnalysis | undefined>;
  getBreakdownAnalysesByWorkOrder(workOrderId: string): Promise<BreakdownAnalysis[]>;
  createBreakdownAnalysis(data: InsertBreakdownAnalysis): Promise<BreakdownAnalysis>;
  updateBreakdownAnalysis(id: string, data: Partial<InsertBreakdownAnalysis>): Promise<BreakdownAnalysis | undefined>;

  // ===== CMMS: Calibration Records =====
  getCalibrationRecords(equipmentId?: string): Promise<CalibrationRecord[]>;
  getCalibrationRecord(id: string): Promise<CalibrationRecord | undefined>;
  getOverdueCalibrations(): Promise<CalibrationRecord[]>;
  createCalibrationRecord(data: InsertCalibrationRecord): Promise<CalibrationRecord>;
  updateCalibrationRecord(id: string, data: Partial<InsertCalibrationRecord>): Promise<CalibrationRecord | undefined>;

  // ===== CMMS: Condition Monitoring Readings =====
  getConditionMonitoringReadings(equipmentId?: string): Promise<ConditionMonitoringReading[]>;
  createConditionMonitoringReading(data: InsertConditionMonitoringReading): Promise<ConditionMonitoringReading>;

  // ===== CMMS: Equipment Sub-Assemblies =====
  getEquipmentSubAssemblies(equipmentId: string): Promise<EquipmentSubAssembly[]>;
  getEquipmentSubAssembly(id: string): Promise<EquipmentSubAssembly | undefined>;
  createEquipmentSubAssembly(data: InsertEquipmentSubAssembly): Promise<EquipmentSubAssembly>;
  updateEquipmentSubAssembly(id: string, data: Partial<InsertEquipmentSubAssembly>): Promise<EquipmentSubAssembly | undefined>;

  // ===== CMMS: Equipment Transfers =====
  getEquipmentTransfers(equipmentId?: string): Promise<EquipmentTransfer[]>;
  createEquipmentTransfer(data: InsertEquipmentTransfer): Promise<EquipmentTransfer>;

  // ===== CMMS: Vendor AMC Contracts =====
  getVendorAmcContracts(equipmentId?: string): Promise<VendorAmcContract[]>;
  getVendorAmcContract(id: string): Promise<VendorAmcContract | undefined>;
  getExpiringContracts(daysAhead: number): Promise<VendorAmcContract[]>;
  createVendorAmcContract(data: InsertVendorAmcContract): Promise<VendorAmcContract>;
  updateVendorAmcContract(id: string, data: Partial<InsertVendorAmcContract>): Promise<VendorAmcContract | undefined>;

  // ===== CMMS: Warranty Claims =====
  getWarrantyClaims(equipmentId?: string): Promise<WarrantyClaim[]>;
  getWarrantyClaim(id: string): Promise<WarrantyClaim | undefined>;
  createWarrantyClaim(data: InsertWarrantyClaim): Promise<WarrantyClaim>;
  updateWarrantyClaim(id: string, data: Partial<InsertWarrantyClaim>): Promise<WarrantyClaim | undefined>;

  // ===== CMMS: Equipment Insurance =====
  getEquipmentInsuranceRecords(equipmentId?: string): Promise<EquipmentInsurance[]>;
  getEquipmentInsuranceRecord(id: string): Promise<EquipmentInsurance | undefined>;
  createEquipmentInsuranceRecord(data: InsertEquipmentInsurance): Promise<EquipmentInsurance>;
  updateEquipmentInsuranceRecord(id: string, data: Partial<InsertEquipmentInsurance>): Promise<EquipmentInsurance | undefined>;

  // ===== CMMS: Statutory Certificates =====
  getStatutoryCertificates(equipmentId?: string): Promise<StatutoryCertificate[]>;
  getStatutoryCertificate(id: string): Promise<StatutoryCertificate | undefined>;
  getExpiringCertificates(daysAhead: number): Promise<StatutoryCertificate[]>;
  createStatutoryCertificate(data: InsertStatutoryCertificate): Promise<StatutoryCertificate>;
  updateStatutoryCertificate(id: string, data: Partial<InsertStatutoryCertificate>): Promise<StatutoryCertificate | undefined>;

  // ===== CMMS: Safety Inspections =====
  getCmmsSafetyInspections(equipmentId?: string): Promise<SafetyInspection[]>;
  getCmmsSafetyInspection(id: string): Promise<SafetyInspection | undefined>;
  createCmmsSafetyInspection(data: InsertSafetyInspection): Promise<SafetyInspection>;
  updateCmmsSafetyInspection(id: string, data: Partial<InsertSafetyInspection>): Promise<SafetyInspection | undefined>;

  // ===== CMMS: Permit to Work =====
  getPermitsToWork(): Promise<PermitToWork[]>;
  getPermitToWork(id: string): Promise<PermitToWork | undefined>;
  createPermitToWork(data: InsertPermitToWork): Promise<PermitToWork>;
  updatePermitToWork(id: string, data: Partial<InsertPermitToWork>): Promise<PermitToWork | undefined>;

  // ===== CMMS: Shutdown Plans =====
  getShutdownPlans(): Promise<ShutdownPlan[]>;
  getShutdownPlan(id: string): Promise<ShutdownPlan | undefined>;
  createShutdownPlan(data: InsertShutdownPlan): Promise<ShutdownPlan>;
  updateShutdownPlan(id: string, data: Partial<InsertShutdownPlan>): Promise<ShutdownPlan | undefined>;

  // ===== CMMS: Shutdown Tasks =====
  getShutdownTasks(shutdownId: string): Promise<ShutdownTask[]>;
  getShutdownTask(id: string): Promise<ShutdownTask | undefined>;
  createShutdownTask(data: InsertShutdownTask): Promise<ShutdownTask>;
  updateShutdownTask(id: string, data: Partial<InsertShutdownTask>): Promise<ShutdownTask | undefined>;
  deleteShutdownTask(id: string): Promise<boolean>;

  // ===== CMMS: Predictive Maintenance Rules =====
  getPredictiveMaintenanceRules(): Promise<PredictiveMaintenanceRule[]>;
  getPredictiveMaintenanceRule(id: string): Promise<PredictiveMaintenanceRule | undefined>;
  createPredictiveMaintenanceRule(data: InsertPredictiveMaintenanceRule): Promise<PredictiveMaintenanceRule>;
  updatePredictiveMaintenanceRule(id: string, data: Partial<InsertPredictiveMaintenanceRule>): Promise<PredictiveMaintenanceRule | undefined>;

  // ===== CMMS: Maintenance SLA Config =====
  getMaintenanceSlaConfigs(): Promise<MaintenanceSlaConfig[]>;
  getMaintenanceSlaConfig(id: string): Promise<MaintenanceSlaConfig | undefined>;
  createMaintenanceSlaConfig(data: InsertMaintenanceSlaConfig): Promise<MaintenanceSlaConfig>;
  updateMaintenanceSlaConfig(id: string, data: Partial<InsertMaintenanceSlaConfig>): Promise<MaintenanceSlaConfig | undefined>;

  // ===== CMMS: Equipment Audit Trail =====
  getEquipmentAuditTrail(equipmentId: string): Promise<EquipmentAuditTrail[]>;
  logEquipmentAuditTrail(equipmentId: string, field: string, oldVal: string | null, newVal: string | null, userId: string | null, changeType: string): Promise<EquipmentAuditTrail>;

  // ===== SCM: AVL =====
  getAvlSuppliers(): Promise<AvlSupplier[]>;
  getAvlSupplier(id: string): Promise<AvlSupplier | undefined>;
  getAvlSupplierBySupplierId(supplierId: string): Promise<AvlSupplier | undefined>;
  createAvlSupplier(data: InsertAvlSupplier): Promise<AvlSupplier>;
  updateAvlSupplier(id: string, updates: Partial<AvlSupplier>): Promise<AvlSupplier | undefined>;
  getAvlAuditLogs(supplierId: string): Promise<AvlAuditLogEntry[]>;
  createAvlAuditLog(data: InsertAvlAuditLog): Promise<AvlAuditLogEntry>;

  // ===== SCM: Payables (Operational) =====
  getPayableLines(payableId: string): Promise<PayableLine[]>;
  createPayableLine(data: InsertPayableLine): Promise<PayableLine>;
  getMsmeAlerts(): Promise<Payable[]>;
  getTds194qBalance(supplierId: string, startDate: Date, endDate: Date): Promise<number>;
  getOverduePayables(): Promise<Payable[]>;

  // ===== SCM: RFQ =====
  getVendorRfqHeaders(): Promise<VendorRfqHeader[]>;
  getVendorRfqHeader(id: string): Promise<VendorRfqHeader | undefined>;
  createVendorRfqHeader(data: InsertVendorRfqHeader): Promise<VendorRfqHeader>;
  updateVendorRfqHeader(id: string, updates: Partial<VendorRfqHeader>): Promise<VendorRfqHeader | undefined>;
  getVendorRfqLines(rfqId: string): Promise<VendorRfqLine[]>;
  createVendorRfqLine(data: InsertVendorRfqLine): Promise<VendorRfqLine>;
  getVendorRfqSuppliers(rfqId: string): Promise<VendorRfqSupplier[]>;
  createVendorRfqSupplier(data: InsertVendorRfqSupplier): Promise<VendorRfqSupplier>;
  updateVendorRfqSupplier(id: string, updates: Partial<VendorRfqSupplier>): Promise<VendorRfqSupplier | undefined>;

  // ===== SCM: Vendor Quotations =====
  getVendorQuotations(rfqId?: string): Promise<VendorQuotation[]>;
  getVendorQuotation(id: string): Promise<VendorQuotation | undefined>;
  createVendorQuotation(data: InsertVendorQuotation): Promise<VendorQuotation>;
  updateVendorQuotation(id: string, updates: Partial<VendorQuotation>): Promise<VendorQuotation | undefined>;
  getVendorQuotationLines(quotationId: string): Promise<VendorQuotationLine[]>;
  createVendorQuotationLine(data: InsertVendorQuotationLine): Promise<VendorQuotationLine>;

  // ===== SCM: Purchase Returns =====
  getPurchaseReturns(): Promise<PurchaseReturn[]>;
  getPurchaseReturn(id: string): Promise<PurchaseReturn | undefined>;
  createPurchaseReturn(data: InsertPurchaseReturn): Promise<PurchaseReturn>;
  updatePurchaseReturn(id: string, updates: Partial<PurchaseReturn>): Promise<PurchaseReturn | undefined>;
  getPurchaseReturnLines(returnId: string): Promise<PurchaseReturnLine[]>;
  createPurchaseReturnLine(data: InsertPurchaseReturnLine): Promise<PurchaseReturnLine>;

  // ===== SCM: Job Work Orders =====
  getJobWorkOrders(): Promise<JobWorkOrder[]>;
  getJobWorkOrder(id: string): Promise<JobWorkOrder | undefined>;
  createJobWorkOrder(data: InsertJobWorkOrder): Promise<JobWorkOrder>;
  updateJobWorkOrder(id: string, updates: Partial<JobWorkOrder>): Promise<JobWorkOrder | undefined>;
  getJobWorkOrderLines(jwoId: string): Promise<JobWorkOrderLine[]>;
  createJobWorkOrderLine(data: InsertJobWorkOrderLine): Promise<JobWorkOrderLine>;

  // ===== SCM: Rate Contracts =====
  getRateContracts(): Promise<RateContract[]>;
  getRateContract(id: string): Promise<RateContract | undefined>;
  createRateContract(data: InsertRateContract): Promise<RateContract>;
  updateRateContract(id: string, updates: Partial<RateContract>): Promise<RateContract | undefined>;
  getRateContractLines(contractId: string): Promise<RateContractLine[]>;
  createRateContractLine(data: InsertRateContractLine): Promise<RateContractLine>;
  lookupRateContract(supplierId: string, materialGradeId: string, date: Date): Promise<RateContractLine | undefined>;

  // ===== SCM: Compliance =====
  getTdsChallans(): Promise<TdsChallan[]>;
  createTdsChallan(data: InsertTdsChallan): Promise<TdsChallan>;

  // ===== SCM: Dashboard & Analytics =====
  getSupplierScorecard(supplierId: string): Promise<any>;
  getScmDashboardStats(): Promise<any>;
  getImportPipeline(): Promise<any>;
  getLcRegister(): Promise<any>;

  // ===== WMS: Missing Update Methods =====
  updateScrapSale(id: string, data: Partial<ScrapSale>): Promise<ScrapSale | undefined>;
  updateWeightReconciliation(id: string, data: Partial<WeightReconciliation>): Promise<WeightReconciliation | undefined>;
  updateByProductEntry(id: string, data: Partial<ByProductEntry>): Promise<ByProductEntry | undefined>;

  // ===== WMS: Stock Takes =====
  getStockTakes(): Promise<StockTake[]>;
  getStockTake(id: string): Promise<StockTake | undefined>;
  createStockTake(data: InsertStockTake): Promise<StockTake>;
  updateStockTake(id: string, data: Partial<StockTake>): Promise<StockTake | undefined>;
  createStockTakeLine(data: InsertStockTakeLine): Promise<StockTakeLine>;
  getStockTakeLines(stockTakeId: string): Promise<StockTakeLine[]>;
  updateStockTakeLine(id: string, data: Partial<StockTakeLine>): Promise<StockTakeLine | undefined>;

  // ===== ORDER ACKNOWLEDGEMENTS =====
  getOrderAcknowledgements(filters?: { salesOrderId?: string; enquiryId?: string; status?: string }): Promise<OrderAcknowledgement[]>;
  getOrderAcknowledgement(id: string): Promise<OrderAcknowledgement | undefined>;
  getOrderAcknowledgementLines(oaId: string): Promise<OrderAcknowledgementLine[]>;
  createOrderAcknowledgement(data: InsertOA): Promise<OrderAcknowledgement>;
  createOrderAcknowledgementLine(data: InsertOALine): Promise<OrderAcknowledgementLine>;
  updateOrderAcknowledgement(id: string, data: Partial<InsertOA>): Promise<OrderAcknowledgement | undefined>;
  getNextOANumber(stage: string): Promise<string>;

  // OAS: Element Definitions (read-only master reference)
  getElementDefinitions(): Promise<ElementDefinition[]>;

  // OAS: Material Elements (per-grade chemistry rows)
  getMaterialElements(gradeId: string): Promise<MaterialElement[]>;
  upsertMaterialElement(data: InsertMaterialElement): Promise<MaterialElement>;
  deleteMaterialElement(gradeId: string, symbol: string): Promise<boolean>;
  syncMaterialElements(gradeId: string): Promise<MaterialElement[]>;

  // OAS: Material Documents
  getMaterialDocuments(gradeId: string): Promise<MaterialDocument[]>;
  createMaterialDocument(data: InsertMaterialDocument): Promise<MaterialDocument>;
  deleteMaterialDocument(id: string): Promise<boolean>;

  // OAS: Code generation
  generateOasCode(family: string, route: string): Promise<string>;
  generateInternalMaterialId(): Promise<string>;
}

// Helper function to filter out undefined values from an object
// This prevents shallow merge from overwriting existing values with undefined
function filterUndefined<T extends object>(obj: T): Partial<T> {
  const result: Partial<T> = {};
  for (const key of Object.keys(obj) as (keyof T)[]) {
    if (obj[key] !== undefined) {
      result[key] = obj[key];
    }
  }
  return result;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private employees: Map<string, Employee> = new Map();
  private departmentsMap: Map<string, Department> = new Map();
  private designationsMap: Map<string, Designation> = new Map();
  private plants: Map<string, Plant> = new Map();
  private parties: Map<string, Party> = new Map();
  private materialGrades: Map<string, MaterialGrade> = new Map();
  private products: Map<string, Product> = new Map();
  private customToolCategoriesMap: Map<string, CustomToolCategory> = new Map();
  private dies: Map<string, Die> = new Map();
  private heatNumbers: Map<string, HeatNumber> = new Map();
  private purchaseOrders: Map<string, PurchaseOrder> = new Map();
  private purchaseOrderLinesList: Map<string, PurchaseOrderLine> = new Map();
  private goodsReceiptNotesList: Map<string, GoodsReceiptNote> = new Map();
  private grnLinesList: Map<string, GrnLine> = new Map();
  private purchaseRequisitionsList: Map<string, PurchaseRequisition> = new Map();
  private purchaseRequisitionLinesList: Map<string, PurchaseRequisitionLine> = new Map();
  private salesOrders: Map<string, SalesOrder> = new Map();
  private workOrders: Map<string, WorkOrder> = new Map();
  private invoices: Map<string, Invoice> = new Map();
  private systemSettings: Map<string, { settingKey: string; settingValue: string | null; description: string | null }> = new Map();
  private warehouses: Map<string, Warehouse> = new Map();
  private storageLocationsList: Map<string, StorageLocation> = new Map();
  private inventoryStockList: Map<string, InventoryStock> = new Map();
  private stockTransactionsList: Map<string, StockTransaction> = new Map();
  private inspectionRequestsList: Map<string, InspectionRequest> = new Map();
  private inspectionResultsList: Map<string, InspectionResult> = new Map();
  private nonConformanceReportsList: Map<string, NonConformanceReport> = new Map();
  private testCertificatesList: Map<string, TestCertificate> = new Map();
  private jobCardsList: Map<string, JobCard> = new Map();
  private productionLogsList: Map<string, ProductionLog> = new Map();
  private salesOrderLinesList: Map<string, SalesOrderLine> = new Map();
  private dispatchNotesList: Map<string, DispatchNote> = new Map();
  private dispatchLinesList: Map<string, DispatchLine> = new Map();
  private invoiceLinesList: Map<string, InvoiceLine> = new Map();
  private chartOfAccountsList: Map<string, ChartOfAccount> = new Map();
  private journalEntriesList: Map<string, JournalEntry> = new Map();
  private journalEntryLinesList: Map<string, JournalEntryLine> = new Map();
  private payablesList: Map<string, Payable> = new Map();
  private receivablesList: Map<string, Receivable> = new Map();
  private gstReturnsList: Map<string, GstReturn> = new Map();
  private paymentsList: Map<string, Payment> = new Map();
  private paymentAllocationsList: Map<string, PaymentAllocation> = new Map();
  private equipmentList: Map<string, Equipment> = new Map();
  private maintenanceWorkOrdersList: Map<string, MaintenanceWorkOrder> = new Map();
  private sparePartsList: Map<string, SparePart> = new Map();
  private schedulingResourcesList: Map<string, SchedulingResource> = new Map();
  private productionScheduleList: Map<string, ProductionSchedule> = new Map();
  private dieRepairRequestsList: Map<string, DieRepairRequest> = new Map();
  private dieMovementsList: Map<string, DieMovement> = new Map();
  private safetyIncidentsList: Map<string, SafetyIncident> = new Map();
  private safetyTrainingList: Map<string, SafetyTraining> = new Map();
  private employeeTrainingRecordsList: Map<string, EmployeeTrainingRecord> = new Map();
  private customerPortalUsersList: Map<string, CustomerPortalUser> = new Map();
  private customerComplaintsList: Map<string, CustomerComplaint> = new Map();
  private billOfMaterialsList: Map<string, BillOfMaterial> = new Map();
  private routingOperationsList: Map<string, RoutingOperation> = new Map();
  private inspectionCharacteristicsList: Map<string, InspectionCharacteristic> = new Map();
  private customerProductSettingsList: Map<string, CustomerProductSetting> = new Map();
  private productionLinesList: Map<string, ProductionLine> = new Map();
  private shiftsList: Map<string, Shift> = new Map();
  private materialAllocationsList: Map<string, MaterialAllocation> = new Map();
  private scrapReasonsList: Map<string, ScrapReason> = new Map();
  private downtimeReasonsList: Map<string, DowntimeReason> = new Map();
  private downtimeLogsList: Map<string, DowntimeLog> = new Map();
  private industrySegmentsList: Map<string, IndustrySegment> = new Map();
  private supplierCategoriesList: Map<string, SupplierCategory> = new Map();
  private productRmOptionsMap: Map<string, ProductRmOption> = new Map();
  private productProcessStagesMap: Map<string, ProductProcessStage> = new Map();
  private productStageOperationsMap: Map<string, ProductStageOperation> = new Map();
  private productStageToolingMap: Map<string, ProductStageTooling> = new Map();
  private byProductEntriesList: Map<string, ByProductEntry> = new Map();
  private scrapSalesList: Map<string, ScrapSale> = new Map();
  private weightReconciliationsList: Map<string, WeightReconciliation> = new Map();

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const plant: Plant = {
      id: "plant-1",
      plantCode: "OFPL",
      plantName: "Ommi Forge - Main Plant",
      address: "Industrial Area",
      city: "Belgaum",
      state: "Karnataka",
      pincode: "590001",
      country: "India",
      phone: null,
      email: null,
      gstin: "29AABCO1234A1Z5",
      pan: "AABCO1234A",
      cinNumber: null,
      factoryLicense: null,
      isHeadOffice: true,
      isActive: true,
      createdAt: new Date(),
    };
    this.plants.set(plant.id, plant);
    
    // Default system settings
    const defaultSettings = [
      { settingKey: "COMPANY_NAME", settingValue: "Ommi Forge Pvt. Ltd.", description: "Company name for reports" },
      { settingKey: "BASE_CURRENCY", settingValue: "INR", description: "Base currency for transactions" },
      { settingKey: "GST_ENABLED", settingValue: "true", description: "Enable GST calculations" },
      { settingKey: "FISCAL_YEAR_START", settingValue: "04", description: "Fiscal year start month (04 = April)" },
      { settingKey: "DEFAULT_PLANT", settingValue: "plant-1", description: "Default plant for new transactions" },
      { settingKey: "DATE_FORMAT", settingValue: "DD-MM-YYYY", description: "Date display format" },
    ];
    for (const setting of defaultSettings) {
      this.systemSettings.set(setting.settingKey, setting);
    }

    // Default industry segments for forging industry
    const defaultIndustrySegments: IndustrySegment[] = [
      { id: "ind-auto", code: "AUTO", name: "Automotive", description: "Automotive components and parts", isActive: true },
      { id: "ind-agri", code: "AGRI", name: "Agriculture", description: "Agricultural machinery and equipment", isActive: true },
      { id: "ind-earth", code: "EARTH", name: "Earthmoving", description: "Earthmoving and construction equipment", isActive: true },
      { id: "ind-mining", code: "MINING", name: "Mining", description: "Mining equipment and machinery", isActive: true },
      { id: "ind-railway", code: "RAILWAY", name: "Railway", description: "Railway components and fittings", isActive: true },
      { id: "ind-marine", code: "MARINE", name: "Marine", description: "Marine and shipbuilding components", isActive: true },
      { id: "ind-oil-gas", code: "OIL_GAS", name: "Oil & Gas", description: "Oil and gas industry components", isActive: true },
      { id: "ind-power", code: "POWER", name: "Power Generation", description: "Power generation equipment", isActive: true },
      { id: "ind-defence", code: "DEFENCE", name: "Defence", description: "Defence and military equipment", isActive: true },
      { id: "ind-general", code: "GENERAL", name: "General Engineering", description: "General engineering applications", isActive: true },
    ];
    for (const segment of defaultIndustrySegments) {
      this.industrySegmentsList.set(segment.id, segment);
    }

    // Default supplier categories
    const defaultSupplierCategories: SupplierCategory[] = [
      { id: "cat-raw", code: "RAW", name: "Raw Material Suppliers", description: "Steel and metal raw material suppliers", parentId: null, isActive: true },
      { id: "cat-tool", code: "TOOL", name: "Tooling Suppliers", description: "Dies, tools, and fixtures suppliers", parentId: null, isActive: true },
      { id: "cat-consumable", code: "CONS", name: "Consumables", description: "Lubricants, abrasives, and consumables", parentId: null, isActive: true },
      { id: "cat-equipment", code: "EQUIP", name: "Equipment Suppliers", description: "Machinery and equipment suppliers", parentId: null, isActive: true },
      { id: "cat-service", code: "SERVICE", name: "Service Providers", description: "Heat treatment, testing, and other services", parentId: null, isActive: true },
      { id: "cat-transport", code: "TRANS", name: "Transporters", description: "Logistics and transportation", parentId: null, isActive: true },
    ];
    for (const category of defaultSupplierCategories) {
      this.supplierCategoriesList.set(category.id, category);
    }
  }

  // Users
  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = `user-${Date.now()}`;
    const newUser: User = {
      id,
      username: user.username,
      passwordHash: user.passwordHash,
      employeeId: user.employeeId ?? null,
      role: user.role ?? "OPERATOR",
      department: user.department ?? null,
      defaultPlantId: user.defaultPlantId ?? null,
      isActive: user.isActive ?? true,
      mustChangePassword: user.mustChangePassword ?? true,
      failedAttempts: 0,
      lockedUntil: null,
      lastLogin: null,
      createdAt: new Date(),
    };
    this.users.set(id, newUser);
    return newUser;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const filtered = filterUndefined(updates);
    const updated = { ...user, ...filtered };
    this.users.set(id, updated);
    return updated;
  }

  private userRolesMap = new Map<string, UserRole[]>();

  async getUserRoles(userId: string): Promise<UserRole[]> {
    return this.userRolesMap.get(userId) || [];
  }

  async setUserRoles(userId: string, roles: { role: string; department?: string | null }[]): Promise<UserRole[]> {
    const newRoles: UserRole[] = roles.map((r, i) => ({
      id: `ur-${userId}-${i}-${Date.now()}`,
      userId,
      role: r.role,
      department: r.department || null,
    }));
    this.userRolesMap.set(userId, newRoles);
    return newRoles;
  }

  // Employees
  async getEmployees(): Promise<Employee[]> {
    return Array.from(this.employees.values());
  }

  async getEmployee(id: string): Promise<Employee | undefined> {
    return this.employees.get(id);
  }

  async createEmployee(employee: InsertEmployee): Promise<Employee> {
    const id = `emp-${Date.now()}`;
    const newEmployee: Employee = { id, ...employee, createdAt: new Date(), updatedAt: new Date() } as Employee;
    this.employees.set(id, newEmployee);
    return newEmployee;
  }

  async updateEmployee(id: string, updates: Partial<InsertEmployee>): Promise<Employee | undefined> {
    const existing = this.employees.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.employees.set(id, updated);
    return updated;
  }

  async deleteEmployee(id: string): Promise<boolean> {
    return this.employees.delete(id);
  }

  async getEmployeesByDepartment(departmentId: string): Promise<Employee[]> {
    return Array.from(this.employees.values()).filter(e => e.departmentId === departmentId);
  }

  async getEmployeesByReportingTo(managerId: string): Promise<Employee[]> {
    return Array.from(this.employees.values()).filter(e => e.reportingTo === managerId);
  }

  async searchEmployees(query: string): Promise<Employee[]> {
    const q = query.toLowerCase();
    return Array.from(this.employees.values()).filter(e =>
      e.firstName.toLowerCase().includes(q) ||
      e.lastName.toLowerCase().includes(q) ||
      e.employeeCode.toLowerCase().includes(q) ||
      (e.email && e.email.toLowerCase().includes(q))
    );
  }

  async getNextEmployeeCode(): Promise<string> {
    const all = Array.from(this.employees.values());
    const maxNum = all.reduce((max, e) => {
      const match = e.employeeCode.match(/^EMP-(\d+)$/);
      return match ? Math.max(max, parseInt(match[1])) : max;
    }, 0);
    return `EMP-${String(maxNum + 1).padStart(4, '0')}`;
  }

  // Departments
  async getDepartments(): Promise<Department[]> {
    return Array.from(this.departmentsMap.values());
  }

  async getDepartment(id: string): Promise<Department | undefined> {
    return this.departmentsMap.get(id);
  }

  async createDepartment(department: InsertDepartment): Promise<Department> {
    const id = `dept-${Date.now()}`;
    const newDept: Department = { id, ...department, createdAt: new Date() } as Department;
    this.departmentsMap.set(id, newDept);
    return newDept;
  }

  async updateDepartment(id: string, updates: Partial<InsertDepartment>): Promise<Department | undefined> {
    const existing = this.departmentsMap.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.departmentsMap.set(id, updated);
    return updated;
  }

  // Designations
  async getDesignations(): Promise<Designation[]> {
    return Array.from(this.designationsMap.values());
  }

  async getDesignation(id: string): Promise<Designation | undefined> {
    return this.designationsMap.get(id);
  }

  async createDesignation(designation: InsertDesignation): Promise<Designation> {
    const id = `desig-${Date.now()}`;
    const newDesig: Designation = { id, ...designation, createdAt: new Date() } as Designation;
    this.designationsMap.set(id, newDesig);
    return newDesig;
  }

  async updateDesignation(id: string, updates: Partial<InsertDesignation>): Promise<Designation | undefined> {
    const existing = this.designationsMap.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.designationsMap.set(id, updated);
    return updated;
  }

  // Plants
  async getPlants(): Promise<Plant[]> {
    return Array.from(this.plants.values());
  }

  async getPlant(id: string): Promise<Plant | undefined> {
    return this.plants.get(id);
  }

  async createPlant(plant: InsertPlant): Promise<Plant> {
    const id = `plant-${Date.now()}`;
    const newPlant: Plant = {
      id,
      plantCode: plant.plantCode,
      plantName: plant.plantName,
      address: plant.address ?? null,
      city: plant.city ?? null,
      state: plant.state ?? null,
      pincode: plant.pincode ?? null,
      country: plant.country ?? "India",
      phone: plant.phone ?? null,
      email: plant.email ?? null,
      gstin: plant.gstin ?? null,
      pan: plant.pan ?? null,
      cinNumber: plant.cinNumber ?? null,
      factoryLicense: plant.factoryLicense ?? null,
      isHeadOffice: plant.isHeadOffice ?? false,
      isActive: plant.isActive ?? true,
      createdAt: new Date(),
    };
    this.plants.set(id, newPlant);
    return newPlant;
  }

  async updatePlant(id: string, updates: Partial<Plant>): Promise<Plant | undefined> {
    const plant = this.plants.get(id);
    if (!plant) return undefined;
    const filtered = filterUndefined(updates);
    const updated = { ...plant, ...filtered };
    this.plants.set(id, updated);
    return updated;
  }

  // Parties
  async getParties(): Promise<Party[]> {
    return Array.from(this.parties.values());
  }

  async getParty(id: string): Promise<Party | undefined> {
    return this.parties.get(id);
  }

  async getPartyByGstin(gstin: string, excludeId?: string): Promise<Party | undefined> {
    const normalizedGstin = gstin.toUpperCase().trim();
    return Array.from(this.parties.values()).find(
      p => p.gstin && p.gstin.toUpperCase().trim() === normalizedGstin && p.id !== excludeId
    );
  }

  async getCustomers(): Promise<Party[]> {
    return Array.from(this.parties.values()).filter(p => p.isCustomer);
  }

  async getSuppliers(): Promise<Party[]> {
    return Array.from(this.parties.values()).filter(p => p.isSupplier);
  }

  async createParty(party: InsertParty): Promise<Party> {
    const id = `party-${Date.now()}`;
    const newParty: Party = {
      id,
      partyCode: party.partyCode,
      partyName: party.partyName,
      partyType: party.partyType,
      isCustomer: party.isCustomer ?? false,
      isSupplier: party.isSupplier ?? false,
      isSubcontractor: party.isSubcontractor ?? false,
      isJobWorker: party.isJobWorker ?? false,
      isTransporter: party.isTransporter ?? false,
      gstin: party.gstin ?? null,
      gstRegistrationType: party.gstRegistrationType ?? null,
      pan: party.pan ?? null,
      tan: party.tan ?? null,
      addressLine1: party.addressLine1 ?? null,
      addressLine2: party.addressLine2 ?? null,
      city: party.city ?? null,
      state: party.state ?? null,
      stateCode: party.stateCode ?? null,
      pincode: party.pincode ?? null,
      country: party.country ?? "India",
      phone: party.phone ?? null,
      mobile: party.mobile ?? null,
      email: party.email ?? null,
      website: party.website ?? null,
      paymentTermsDays: party.paymentTermsDays ?? 30,
      creditLimit: party.creditLimit ?? "0",
      currency: party.currency ?? "INR",
      category: party.category ?? null,
      industryType: party.industryType ?? null,
      isActive: party.isActive ?? true,
      isMsme: party.isMsme ?? false,
      msmeNumber: party.msmeNumber ?? null,
      createdAt: new Date(),
    };
    this.parties.set(id, newParty);
    return newParty;
  }

  async updateParty(id: string, updates: Partial<Party>): Promise<Party | undefined> {
    const party = this.parties.get(id);
    if (!party) return undefined;
    const filtered = filterUndefined(updates);
    const updated = { ...party, ...filtered };
    this.parties.set(id, updated);
    return updated;
  }

  async getNextPartyCode(prefix: string): Promise<string> {
    const allParties = Array.from(this.parties.values());
    const matchingCodes = allParties
      .filter(p => p.partyCode.startsWith(prefix))
      .map(p => {
        const num = parseInt(p.partyCode.substring(2), 10);
        return isNaN(num) ? 0 : num;
      });
    const maxNum = matchingCodes.length > 0 ? Math.max(...matchingCodes) : 0;
    return `${prefix}${String(maxNum + 1).padStart(6, "0")}`;
  }

  // Party Contacts (MemStorage stubs - return empty for mem storage)
  async getPartyContacts(partyId: string): Promise<PartyContact[]> {
    return [];
  }
  async getPartyContact(id: string): Promise<PartyContact | undefined> {
    return undefined;
  }
  async createPartyContact(contact: InsertPartyContact): Promise<PartyContact> {
    throw new Error("Not implemented in MemStorage");
  }
  async updatePartyContact(id: string, updates: Partial<PartyContact>): Promise<PartyContact | undefined> {
    return undefined;
  }
  async deletePartyContact(id: string): Promise<boolean> {
    return false;
  }

  // Party Addresses (MemStorage stubs)
  async getPartyAddresses(partyId: string): Promise<PartyAddress[]> {
    return [];
  }
  async getPartyAddress(id: string): Promise<PartyAddress | undefined> {
    return undefined;
  }
  async createPartyAddress(address: InsertPartyAddress): Promise<PartyAddress> {
    throw new Error("Not implemented in MemStorage");
  }
  async updatePartyAddress(id: string, updates: Partial<PartyAddress>): Promise<PartyAddress | undefined> {
    return undefined;
  }
  async deletePartyAddress(id: string): Promise<boolean> {
    return false;
  }

  // Party Banks (MemStorage stubs)
  async getPartyBanks(partyId: string): Promise<PartyBank[]> {
    return [];
  }
  async getPartyBank(id: string): Promise<PartyBank | undefined> {
    return undefined;
  }
  async createPartyBank(bank: InsertPartyBank): Promise<PartyBank> {
    throw new Error("Not implemented in MemStorage");
  }
  async updatePartyBank(id: string, updates: Partial<PartyBank>): Promise<PartyBank | undefined> {
    return undefined;
  }
  async deletePartyBank(id: string): Promise<boolean> {
    return false;
  }

  // Party Documents (MemStorage stubs)
  async getPartyDocuments(partyId: string): Promise<PartyDocument[]> {
    return [];
  }
  async getPartyDocument(id: string): Promise<PartyDocument | undefined> {
    return undefined;
  }
  async createPartyDocument(doc: InsertPartyDocument): Promise<PartyDocument> {
    throw new Error("Not implemented in MemStorage");
  }
  async updatePartyDocument(id: string, updates: Partial<PartyDocument>): Promise<PartyDocument | undefined> {
    return undefined;
  }
  async deletePartyDocument(id: string): Promise<boolean> {
    return false;
  }

  // Party 360 Views (MemStorage stubs - return empty data)
  async getCustomer360Summary(partyId: string): Promise<Customer360Summary> {
    return {
      totalOrders: 0, totalOrderValue: 0, pendingOrders: 0,
      totalInvoices: 0, totalInvoiceValue: 0, outstandingAmount: 0, overdueAmount: 0,
      totalDispatches: 0, totalNCRs: 0, lastOrderDate: null, lastInvoiceDate: null
    };
  }
  async getCustomerSalesOrders(partyId: string): Promise<SalesOrder[]> { return []; }
  async getCustomerInvoices(partyId: string): Promise<Invoice[]> { return []; }
  async getCustomerDispatches(partyId: string): Promise<DispatchNote[]> { return []; }
  async getCustomerReceivables(partyId: string): Promise<Receivable[]> { return []; }
  async getCustomerNCRs(partyId: string): Promise<NonConformanceReport[]> { return []; }
  async getSupplier360Summary(partyId: string): Promise<Supplier360Summary> {
    return {
      totalPOs: 0, totalPOValue: 0, pendingPOs: 0,
      totalGRNs: 0, totalGRNValue: 0, payableAmount: 0, overduePayableAmount: 0,
      totalNCRs: 0, qualityRating: null, deliveryRating: null, priceRating: null,
      lastPODate: null, lastGRNDate: null
    };
  }
  async getSupplierPurchaseOrders(partyId: string): Promise<PurchaseOrder[]> { return []; }
  async getSupplierGRNs(partyId: string): Promise<GoodsReceiptNote[]> { return []; }
  async getSupplierPayables(partyId: string): Promise<Payable[]> { return []; }
  async getSupplierNCRs(partyId: string): Promise<NonConformanceReport[]> { return []; }
  async getCustomerProducts(partyId: string): Promise<CustomerProduct[]> { return []; }
  async getSupplierProducts(partyId: string): Promise<SupplierProduct[]> { return []; }

  // Industry Segments
  async getIndustrySegments(): Promise<IndustrySegment[]> {
    return Array.from(this.industrySegmentsList.values());
  }
  async getIndustrySegment(id: string): Promise<IndustrySegment | undefined> {
    return this.industrySegmentsList.get(id);
  }
  async createIndustrySegment(segment: InsertIndustrySegment): Promise<IndustrySegment> {
    const id = `ind-${Date.now()}`;
    const newSegment: IndustrySegment = {
      id,
      code: segment.code,
      name: segment.name,
      description: segment.description ?? null,
      isActive: segment.isActive ?? true,
    };
    this.industrySegmentsList.set(id, newSegment);
    return newSegment;
  }

  // Supplier Categories
  async getSupplierCategories(): Promise<SupplierCategory[]> {
    return Array.from(this.supplierCategoriesList.values());
  }
  async getSupplierCategory(id: string): Promise<SupplierCategory | undefined> {
    return this.supplierCategoriesList.get(id);
  }
  async createSupplierCategory(category: InsertSupplierCategory): Promise<SupplierCategory> {
    const id = `cat-${Date.now()}`;
    const newCategory: SupplierCategory = {
      id,
      code: category.code,
      name: category.name,
      description: category.description ?? null,
      parentId: category.parentId ?? null,
      isActive: category.isActive ?? true,
    };
    this.supplierCategoriesList.set(id, newCategory);
    return newCategory;
  }

  // Material Grades
  async getMaterialGrades(): Promise<MaterialGrade[]> {
    return Array.from(this.materialGrades.values());
  }

  async getMaterialGrade(id: string): Promise<MaterialGrade | undefined> {
    return this.materialGrades.get(id);
  }

  async createMaterialGrade(grade: InsertMaterialGrade): Promise<MaterialGrade> {
    const id = `grade-${Date.now()}`;
    const newGrade: MaterialGrade = {
      id,
      gradeCode: grade.gradeCode,
      gradeName: grade.gradeName,
      specification: grade.specification ?? null,
      referenceDocument: grade.referenceDocument ?? null,
      materialType: grade.materialType,
      carbonMin: grade.carbonMin ?? null,
      carbonMax: grade.carbonMax ?? null,
      manganeseMin: grade.manganeseMin ?? null,
      manganeseMax: grade.manganeseMax ?? null,
      siliconMin: grade.siliconMin ?? null,
      siliconMax: grade.siliconMax ?? null,
      sulphurMin: grade.sulphurMin ?? null,
      sulphurMax: grade.sulphurMax ?? null,
      phosphorusMin: grade.phosphorusMin ?? null,
      phosphorusMax: grade.phosphorusMax ?? null,
      chromiumMin: grade.chromiumMin ?? null,
      chromiumMax: grade.chromiumMax ?? null,
      nickelMin: grade.nickelMin ?? null,
      nickelMax: grade.nickelMax ?? null,
      molybdenumMin: grade.molybdenumMin ?? null,
      molybdenumMax: grade.molybdenumMax ?? null,
      vanadiumMin: grade.vanadiumMin ?? null,
      vanadiumMax: grade.vanadiumMax ?? null,
      copperMin: grade.copperMin ?? null,
      copperMax: grade.copperMax ?? null,
      aluminumMin: grade.aluminumMin ?? null,
      aluminumMax: grade.aluminumMax ?? null,
      titaniumMin: grade.titaniumMin ?? null,
      titaniumMax: grade.titaniumMax ?? null,
      niobiumMin: grade.niobiumMin ?? null,
      niobiumMax: grade.niobiumMax ?? null,
      boronMin: grade.boronMin ?? null,
      boronMax: grade.boronMax ?? null,
      nitrogenMin: grade.nitrogenMin ?? null,
      nitrogenMax: grade.nitrogenMax ?? null,
      tungstenMin: grade.tungstenMin ?? null,
      tungstenMax: grade.tungstenMax ?? null,
      tinMin: grade.tinMin ?? null,
      tinMax: grade.tinMax ?? null,
      tensileStrengthMin: grade.tensileStrengthMin ?? null,
      tensileStrengthMax: grade.tensileStrengthMax ?? null,
      yieldStrengthMin: grade.yieldStrengthMin ?? null,
      yieldStrengthMax: grade.yieldStrengthMax ?? null,
      elongationMin: grade.elongationMin ?? null,
      elongationMax: grade.elongationMax ?? null,
      hardnessMin: grade.hardnessMin ?? null,
      hardnessMax: grade.hardnessMax ?? null,
      hardnessScale: grade.hardnessScale ?? null,
      impactValueMin: grade.impactValueMin ?? null,
      impactTestTemp: grade.impactTestTemp ?? null,
      reductionOfAreaMin: grade.reductionOfAreaMin ?? null,
      reductionOfAreaMax: grade.reductionOfAreaMax ?? null,
      grainSize: grade.grainSize ?? null,
      microstructureType: grade.microstructureType ?? null,
      decarburizationLimit: grade.decarburizationLimit ?? null,
      inclusionRating: grade.inclusionRating ?? null,
      normalizingTemp: grade.normalizingTemp ?? null,
      hardeningTempMin: grade.hardeningTempMin ?? null,
      hardeningTempMax: grade.hardeningTempMax ?? null,
      quenchingMedium: grade.quenchingMedium ?? null,
      temperingTempMin: grade.temperingTempMin ?? null,
      temperingTempMax: grade.temperingTempMax ?? null,
      annealingTemp: grade.annealingTemp ?? null,
      achievableHardnessMin: grade.achievableHardnessMin ?? null,
      achievableHardnessMax: grade.achievableHardnessMax ?? null,
      achievableHardnessScale: grade.achievableHardnessScale ?? null,
      forgingTempMin: grade.forgingTempMin ?? null,
      forgingTempMax: grade.forgingTempMax ?? null,
      upsetRatio: grade.upsetRatio ?? null,
      dieWearFactor: grade.dieWearFactor ?? null,
      coolingRequirements: grade.coolingRequirements ?? null,
      forgeabilityRating: grade.forgeabilityRating ?? null,
      machinabilityRating: grade.machinabilityRating ?? null,
      weldabilityRating: grade.weldabilityRating ?? null,
      equivalentIS: grade.equivalentIS ?? null,
      equivalentASTM: grade.equivalentASTM ?? null,
      equivalentDIN: grade.equivalentDIN ?? null,
      equivalentJIS: grade.equivalentJIS ?? null,
      equivalentEN: grade.equivalentEN ?? null,
      equivalentSAE: grade.equivalentSAE ?? null,
      density: grade.density ?? null,
      yieldFactor: grade.yieldFactor ?? null,
      modulusOfElasticity: grade.modulusOfElasticity ?? null,
      thermalConductivity: grade.thermalConductivity ?? null,
      specificHeat: grade.specificHeat ?? null,
      thermalExpansionCoeff: grade.thermalExpansionCoeff ?? null,
      electricalResistivity: grade.electricalResistivity ?? null,
      poissonsRatio: grade.poissonsRatio ?? null,
      fatigueLimit: grade.fatigueLimit ?? null,
      carbonEquivalent: grade.carbonEquivalent ?? null,
      unsNumber: grade.unsNumber ?? null,
      preheatTemp: grade.preheatTemp ?? null,
      stressRelievingTemp: grade.stressRelievingTemp ?? null,
      maxSectionThickness: grade.maxSectionThickness ?? null,
      notes: grade.notes ?? null,
      isPrimary: grade.isPrimary ?? true,
      primaryGradeId: grade.primaryGradeId ?? null,
      legacyGradeCode: grade.legacyGradeCode ?? null,
      isActive: grade.isActive ?? true,
      createdAt: new Date(),
    };
    this.materialGrades.set(id, newGrade);
    return newGrade;
  }

  async updateMaterialGrade(id: string, updates: Partial<MaterialGrade>): Promise<MaterialGrade | undefined> {
    const grade = this.materialGrades.get(id);
    if (!grade) return undefined;
    const filtered = filterUndefined(updates);
    const updated = { ...grade, ...filtered };
    this.materialGrades.set(id, updated);
    return updated;
  }

  // Alternative Grades
  private alternativeGrades: Map<string, AlternativeGrade> = new Map();

  async getAlternativeGrades(gradeId: string): Promise<AlternativeGrade[]> {
    return Array.from(this.alternativeGrades.values()).filter(alt => alt.gradeId === gradeId && alt.isActive);
  }

  async createAlternativeGrade(alt: InsertAlternativeGrade): Promise<AlternativeGrade> {
    const id = `alt-grade-${Date.now()}`;
    const newAlt: AlternativeGrade = {
      id,
      gradeId: alt.gradeId,
      alternativeGradeId: alt.alternativeGradeId,
      equivalenceType: alt.equivalenceType ?? "EQUIVALENT",
      notes: alt.notes ?? null,
      isActive: alt.isActive ?? true,
      createdAt: new Date(),
    };
    this.alternativeGrades.set(id, newAlt);
    return newAlt;
  }

  async deleteAlternativeGrade(id: string): Promise<boolean> {
    return this.alternativeGrades.delete(id);
  }

  // Heat Treatment Conditions
  private htConditions: Map<string, HeatTreatmentCondition> = new Map();
  
  async getHeatTreatmentConditions(gradeId: string): Promise<HeatTreatmentCondition[]> {
    return Array.from(this.htConditions.values()).filter(c => c.gradeId === gradeId).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  
  async createHeatTreatmentCondition(condition: InsertHeatTreatmentCondition): Promise<HeatTreatmentCondition> {
    const id = `htc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newCondition: HeatTreatmentCondition = { id, ...condition as any, createdAt: new Date() };
    this.htConditions.set(id, newCondition);
    return newCondition;
  }
  
  async deleteHeatTreatmentConditions(gradeId: string): Promise<void> {
    for (const [k, v] of this.htConditions) { if (v.gradeId === gradeId) this.htConditions.delete(k); }
  }
  
  // Jominy Data
  private jominyDataMap: Map<string, JominyData> = new Map();
  
  async getJominyData(gradeId: string): Promise<JominyData[]> {
    return Array.from(this.jominyDataMap.values()).filter(d => d.gradeId === gradeId).sort((a, b) => Number(a.distanceMm) - Number(b.distanceMm));
  }
  
  async createJominyData(data: InsertJominyData): Promise<JominyData> {
    const id = `jom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newData: JominyData = { id, ...data as any, createdAt: new Date() };
    this.jominyDataMap.set(id, newData);
    return newData;
  }
  
  async deleteJominyData(gradeId: string): Promise<void> {
    for (const [k, v] of this.jominyDataMap) { if (v.gradeId === gradeId) this.jominyDataMap.delete(k); }
  }

  async deleteJominyPoint(pointId: string): Promise<void> {
    this.jominyDataMap.delete(pointId);
  }

  async deleteEquivalentGrades(primaryGradeId: string): Promise<void> {
    for (const [k, v] of this.materialGrades) { if (v.primaryGradeId === primaryGradeId) this.materialGrades.delete(k); }
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const id = `product-${Date.now()}`;
    const newProduct: Product = {
      id,
      partNumber: product.partNumber,
      partName: product.partName,
      customerId: product.customerId ?? null,
      customerPartNumber: product.customerPartNumber ?? null,
      revision: product.revision ?? "0",
      drawingNumber: product.drawingNumber ?? null,
      materialGradeId: product.materialGradeId ?? null,
      cutWeight: product.cutWeight ?? null,
      forgedWeight: product.forgedWeight ?? null,
      finishedWeight: product.finishedWeight ?? null,
      flashWeight: product.flashWeight ?? null,
      cutSize: product.cutSize ?? null,
      forgedSize: product.forgedSize ?? null,
      finishedSize: product.finishedSize ?? null,
      hammerType: product.hammerType ?? null,
      pressType: product.pressType ?? null,
      forgingTemp: product.forgingTemp ?? null,
      strokesPerPiece: product.strokesPerPiece ?? null,
      unitPrice: product.unitPrice ?? null,
      currency: product.currency ?? "INR",
      dieId: product.dieId ?? null,
      processNote1: product.processNote1 ?? null,
      processNote2: product.processNote2 ?? null,
      processNote3: product.processNote3 ?? null,
      hsnCode: product.hsnCode ?? null,
      status: product.status ?? "ACTIVE",
      isActive: product.isActive ?? true,
      testParameters: (product as any).testParameters ?? null,
      qualityTests: (product as any).qualityTests ?? null,
      testStandards: (product as any).testStandards ?? null,
      createdAt: new Date(),
    } as Product;
    this.products.set(id, newProduct);
    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    const filtered = filterUndefined(updates);
    const updated = { ...product, ...filtered };
    this.products.set(id, updated);
    return updated;
  }

  // Effective Chemistry Limits (Product Override Pattern)
  async getEffectiveChemistryLimits(productId: string): Promise<EffectiveChemistryLimits | undefined> {
    const product = await this.getProduct(productId);
    if (!product) return undefined;

    let materialGrade: MaterialGrade | undefined;
    if (product.materialGradeId) {
      materialGrade = await this.getMaterialGrade(product.materialGradeId);
    }

    return buildEffectiveChemistryLimits(product, materialGrade);
  }

  async validateChemistry(productId: string, actualValues: Record<string, number>): Promise<{ valid: boolean; violations: string[] }> {
    return validateChemistryImpl(this, productId, actualValues);
  }

  // Custom Tool Categories
  async getCustomToolCategories(): Promise<CustomToolCategory[]> {
    return Array.from(this.customToolCategoriesMap.values());
  }

  async getCustomToolCategory(id: string): Promise<CustomToolCategory | undefined> {
    return this.customToolCategoriesMap.get(id);
  }

  async createCustomToolCategory(data: InsertCustomToolCategory): Promise<CustomToolCategory> {
    const id = `ctc-${Date.now()}`;
    const cat: CustomToolCategory = {
      id,
      categoryCode: data.categoryCode,
      categoryName: data.categoryName,
      description: data.description ?? null,
      lifeUnit: data.lifeUnit ?? "CYCLES",
      icon: data.icon ?? null,
      isActive: data.isActive ?? true,
      createdAt: new Date(),
    };
    this.customToolCategoriesMap.set(id, cat);
    return cat;
  }

  async updateCustomToolCategory(id: string, data: Partial<InsertCustomToolCategory>): Promise<CustomToolCategory | undefined> {
    const cat = this.customToolCategoriesMap.get(id);
    if (!cat) return undefined;
    const updated = { ...cat, ...filterUndefined(data) };
    this.customToolCategoriesMap.set(id, updated);
    return updated;
  }

  async deleteCustomToolCategory(id: string): Promise<boolean> {
    return this.customToolCategoriesMap.delete(id);
  }

  // Dies
  async getDies(): Promise<Die[]> {
    return Array.from(this.dies.values());
  }

  async getDie(id: string): Promise<Die | undefined> {
    return this.dies.get(id);
  }

  async createDie(die: InsertDie): Promise<Die> {
    const id = `die-${Date.now()}`;
    const newDie: Die = {
      id,
      dieCode: die.dieCode,
      dieName: die.dieName,
      toolCategory: die.toolCategory ?? "FORGING_DIE",
      productId: die.productId ?? null,
      customerId: die.customerId ?? null,
      ownership: die.ownership ?? "OMMI",
      dieType: die.dieType,
      dieMaterial: die.dieMaterial ?? null,
      dieHardness: die.dieHardness ?? null,
      topDieHeight: die.topDieHeight ?? null,
      bottomDieHeight: die.bottomDieHeight ?? null,
      impressionDepth: die.impressionDepth ?? null,
      numberOfSinks: die.numberOfSinks ?? 1,
      piecesPerSink: die.piecesPerSink ?? 1,
      dieWeight: die.dieWeight ?? null,
      draftAngle: die.draftAngle ?? null,
      forgeType: die.forgeType ?? null,
      cavities: die.cavities ?? 1,
      flashLandWidth: die.flashLandWidth ?? null,
      preheatingRequired: die.preheatingRequired ?? false,
      preheatingTemp: die.preheatingTemp ?? null,
      preheatingTime: die.preheatingTime ?? null,
      lubricationType: die.lubricationType ?? null,
      customerDrawingNumber: die.customerDrawingNumber ?? null,
      customerDrawingRev: die.customerDrawingRev ?? null,
      internalDrawingNumber: die.internalDrawingNumber ?? null,
      cadFilePath: die.cadFilePath ?? null,
      camFilePath: die.camFilePath ?? null,
      tolerances: die.tolerances ?? null,
      cornerRadii: die.cornerRadii ?? null,
      ppapStatus: die.ppapStatus ?? null,
      ppapLevel: die.ppapLevel ?? null,
      firstArticleDate: die.firstArticleDate ?? null,
      dieSetId: die.dieSetId ?? null,
      diePosition: die.diePosition ?? null,
      designedLife: die.designedLife ?? 0,
      currentShots: die.currentShots ?? 0,
      remainingLifePercent: die.remainingLifePercent ?? "100",
      avgShotsPerRun: die.avgShotsPerRun ?? null,
      wearPatternNotes: die.wearPatternNotes ?? null,
      warningThreshold: die.warningThreshold ?? 80,
      criticalThreshold: die.criticalThreshold ?? 95,
      maxRegrindCount: die.maxRegrindCount ?? null,
      currentRegrindCount: die.currentRegrindCount ?? 0,
      dieCost: die.dieCost ?? null,
      repairCount: die.repairCount ?? 0,
      status: die.status ?? "AVAILABLE",
      currentLocationId: die.currentLocationId ?? null,
      currentWorkCenterId: die.currentWorkCenterId ?? null,
      developmentDate: die.developmentDate ?? null,
      lastRepairDate: die.lastRepairDate ?? null,
      lastUsedDate: die.lastUsedDate ?? null,
      condemnedDate: die.condemnedDate ?? null,
      createdAt: new Date(),
    };
    this.dies.set(id, newDie);
    return newDie;
  }

  async updateDie(id: string, updates: Partial<Die>): Promise<Die | undefined> {
    const die = this.dies.get(id);
    if (!die) return undefined;
    const filtered = filterUndefined(updates);
    const updated = { ...die, ...filtered };
    this.dies.set(id, updated);
    return updated;
  }

  // Die Sets
  private dieSetsMap: Map<string, DieSet> = new Map();
  
  async getDieSets(): Promise<DieSet[]> {
    return Array.from(this.dieSetsMap.values());
  }
  
  async getDieSet(id: string): Promise<DieSet | undefined> {
    return this.dieSetsMap.get(id);
  }
  
  async createDieSet(data: InsertDieSet): Promise<DieSet> {
    const id = `dieset-${Date.now()}`;
    const newSet: DieSet = {
      id,
      setCode: data.setCode,
      setName: data.setName,
      productId: data.productId ?? null,
      customerId: data.customerId ?? null,
      description: data.description ?? null,
      setType: data.setType ?? null,
      status: data.status ?? "ACTIVE",
      notes: data.notes ?? null,
      createdAt: new Date(),
    };
    this.dieSetsMap.set(id, newSet);
    return newSet;
  }
  
  async updateDieSet(id: string, data: Partial<InsertDieSet>): Promise<DieSet | undefined> {
    const set = this.dieSetsMap.get(id);
    if (!set) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...set, ...filtered };
    this.dieSetsMap.set(id, updated);
    return updated;
  }
  
  async getDiesInSet(setId: string): Promise<Die[]> {
    return Array.from(this.dies.values()).filter(d => d.dieSetId === setId);
  }
  
  // Die Components
  private dieComponentsMap: Map<string, DieComponent> = new Map();
  
  async getDieComponents(dieId: string): Promise<DieComponent[]> {
    return Array.from(this.dieComponentsMap.values()).filter(c => c.dieId === dieId);
  }
  
  async getDieComponent(id: string): Promise<DieComponent | undefined> {
    return this.dieComponentsMap.get(id);
  }
  
  async createDieComponent(data: InsertDieComponent): Promise<DieComponent> {
    const id = `diecomp-${Date.now()}`;
    const newComp: DieComponent = {
      id,
      dieId: data.dieId,
      componentCode: data.componentCode,
      componentName: data.componentName,
      componentType: data.componentType,
      materialGrade: data.materialGrade ?? null,
      quantity: data.quantity ?? 1,
      position: data.position ?? null,
      isWearPart: data.isWearPart ?? false,
      expectedLife: data.expectedLife ?? null,
      currentLife: data.currentLife ?? 0,
      lastReplacedDate: data.lastReplacedDate ?? null,
      status: data.status ?? "ACTIVE",
      notes: data.notes ?? null,
      createdAt: new Date(),
    };
    this.dieComponentsMap.set(id, newComp);
    return newComp;
  }
  
  async updateDieComponent(id: string, data: Partial<InsertDieComponent>): Promise<DieComponent | undefined> {
    const comp = this.dieComponentsMap.get(id);
    if (!comp) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...comp, ...filtered };
    this.dieComponentsMap.set(id, updated);
    return updated;
  }
  
  async deleteDieComponent(id: string): Promise<boolean> {
    return this.dieComponentsMap.delete(id);
  }
  
  // Die Shot Logs
  private dieShotLogsMap: Map<string, DieShotLog> = new Map();
  
  async getDieShotLogs(dieId: string): Promise<DieShotLog[]> {
    return Array.from(this.dieShotLogsMap.values())
      .filter(l => l.dieId === dieId)
      .sort((a, b) => new Date(b.logDate).getTime() - new Date(a.logDate).getTime());
  }
  
  async createDieShotLog(data: InsertDieShotLog): Promise<DieShotLog> {
    const id = `dieshotlog-${Date.now()}`;
    const newLog: DieShotLog = {
      id,
      dieId: data.dieId,
      logDate: data.logDate ?? new Date(),
      workCenterId: data.workCenterId ?? null,
      jobCardId: data.jobCardId ?? null,
      productionOrderId: data.productionOrderId ?? null,
      productId: data.productId ?? null,
      operatorId: data.operatorId ?? null,
      shiftId: data.shiftId ?? null,
      shotsProduced: data.shotsProduced ?? 0,
      goodParts: data.goodParts ?? 0,
      rejectParts: data.rejectParts ?? 0,
      startShotCount: data.startShotCount ?? 0,
      endShotCount: data.endShotCount ?? 0,
      mountTime: data.mountTime ?? null,
      dismountTime: data.dismountTime ?? null,
      source: data.source ?? "MANUAL",
      notes: data.notes ?? null,
      createdBy: data.createdBy ?? null,
      createdAt: new Date(),
    };
    this.dieShotLogsMap.set(id, newLog);
    return newLog;
  }
  
  async getDieShotLogsByDateRange(dieId: string, startDate: Date, endDate: Date): Promise<DieShotLog[]> {
    return Array.from(this.dieShotLogsMap.values())
      .filter(l => {
        const logDate = new Date(l.logDate);
        return l.dieId === dieId && logDate >= startDate && logDate <= endDate;
      })
      .sort((a, b) => new Date(b.logDate).getTime() - new Date(a.logDate).getTime());
  }

  // Heat Numbers
  async getHeatNumbers(): Promise<HeatNumber[]> {
    return Array.from(this.heatNumbers.values());
  }

  async getHeatNumber(id: string): Promise<HeatNumber | undefined> {
    return this.heatNumbers.get(id);
  }

  async createHeatNumber(heat: InsertHeatNumber): Promise<HeatNumber> {
    const id = `heat-${Date.now()}`;
    const newHeat: HeatNumber = {
      id,
      heatNumber: heat.heatNumber,
      supplierId: heat.supplierId ?? null,
      supplierHeatNumber: heat.supplierHeatNumber ?? null,
      materialGradeId: heat.materialGradeId,
      grnId: heat.grnId ?? null,
      carbonActual: heat.carbonActual ?? null,
      manganeseActual: heat.manganeseActual ?? null,
      siliconActual: heat.siliconActual ?? null,
      sulphurActual: heat.sulphurActual ?? null,
      phosphorusActual: heat.phosphorusActual ?? null,
      chromiumActual: heat.chromiumActual ?? null,
      nickelActual: heat.nickelActual ?? null,
      molybdenumActual: heat.molybdenumActual ?? null,
      vanadiumActual: heat.vanadiumActual ?? null,
      copperActual: heat.copperActual ?? null,
      aluminumActual: heat.aluminumActual ?? null,
      titaniumActual: heat.titaniumActual ?? null,
      niobiumActual: heat.niobiumActual ?? null,
      boronActual: heat.boronActual ?? null,
      nitrogenActual: heat.nitrogenActual ?? null,
      tensileStrengthActual: heat.tensileStrengthActual ?? null,
      yieldStrengthActual: heat.yieldStrengthActual ?? null,
      elongationActual: heat.elongationActual ?? null,
      hardnessActual: heat.hardnessActual ?? null,
      hardnessScale: heat.hardnessScale ?? null,
      impactValueActual: heat.impactValueActual ?? null,
      qcStatus: heat.qcStatus ?? "PENDING",
      chemistryMatch: heat.chemistryMatch ?? null,
      qcApprovedBy: heat.qcApprovedBy ?? null,
      qcApprovedDate: heat.qcApprovedDate ?? null,
      testCertificateNumber: heat.testCertificateNumber ?? null,
      receivedWeight: heat.receivedWeight ?? null,
      receivedBars: heat.receivedBars ?? null,
      availableWeight: heat.availableWeight ?? null,
      availableBars: heat.availableBars ?? null,
      receiptDate: heat.receiptDate ?? null,
      createdAt: new Date(),
    };
    this.heatNumbers.set(id, newHeat);
    return newHeat;
  }

  async getHeatNumberByCode(heatNumber: string): Promise<HeatNumber | undefined> {
    return Array.from(this.heatNumbers.values()).find(h => h.heatNumber === heatNumber);
  }

  async updateHeatNumber(id: string, updates: Partial<HeatNumber>): Promise<HeatNumber | undefined> {
    const heat = this.heatNumbers.get(id);
    if (!heat) return undefined;
    const filtered = filterUndefined(updates);
    const updated = { ...heat, ...filtered };
    this.heatNumbers.set(id, updated);
    return updated;
  }

  private heatNumberChemistryStore = new Map<string, HeatNumberChemistry[]>();

  async getHeatNumberChemistry(heatNumberId: string): Promise<HeatNumberChemistry[]> {
    return this.heatNumberChemistryStore.get(heatNumberId) || [];
  }

  async upsertHeatNumberChemistry(heatNumberId: string, entries: { elementSymbol: string; elementName?: string; actualValue?: string | null; minValue?: string; maxValue?: string; isOutOfSpec?: boolean }[], replaceAll?: boolean): Promise<HeatNumberChemistry[]> {
    if (replaceAll) {
      const result: HeatNumberChemistry[] = entries.map(entry => ({
        id: `hnc-${Date.now()}-${entry.elementSymbol}`,
        heatNumberId,
        elementSymbol: entry.elementSymbol,
        elementName: entry.elementName ?? null,
        actualValue: entry.actualValue ?? null,
        minValue: entry.minValue ?? null,
        maxValue: entry.maxValue ?? null,
        isOutOfSpec: entry.isOutOfSpec ?? null,
        source: "MANUAL" as const,
      }));
      this.heatNumberChemistryStore.set(heatNumberId, result);
      return result;
    }
    const existing = this.heatNumberChemistryStore.get(heatNumberId) || [];
    const result: HeatNumberChemistry[] = [];
    for (const entry of entries) {
      const found = existing.find(e => e.elementSymbol === entry.elementSymbol);
      if (found) {
        const updated = { ...found, ...entry, actualValue: entry.actualValue ?? null, minValue: entry.minValue ?? null, maxValue: entry.maxValue ?? null, isOutOfSpec: entry.isOutOfSpec ?? null };
        result.push(updated);
      } else {
        const newEntry: HeatNumberChemistry = {
          id: `hnc-${Date.now()}-${entry.elementSymbol}`,
          heatNumberId,
          elementSymbol: entry.elementSymbol,
          elementName: entry.elementName ?? null,
          actualValue: entry.actualValue ?? null,
          minValue: entry.minValue ?? null,
          maxValue: entry.maxValue ?? null,
          isOutOfSpec: entry.isOutOfSpec ?? null,
          source: "MANUAL",
        };
        result.push(newEntry);
      }
    }
    this.heatNumberChemistryStore.set(heatNumberId, result);
    return result;
  }

  // Warehouses
  async getWarehouses(): Promise<Warehouse[]> {
    return Array.from(this.warehouses.values());
  }

  async getWarehouse(id: string): Promise<Warehouse | undefined> {
    return this.warehouses.get(id);
  }

  async createWarehouse(warehouse: InsertWarehouse): Promise<Warehouse> {
    const id = `wh-${Date.now()}`;
    const newWarehouse: Warehouse = {
      id,
      plantId: warehouse.plantId,
      warehouseCode: warehouse.warehouseCode,
      warehouseName: warehouse.warehouseName,
      warehouseType: warehouse.warehouseType,
      address: warehouse.address ?? null,
      isActive: warehouse.isActive ?? true,
    };
    this.warehouses.set(id, newWarehouse);
    return newWarehouse;
  }

  async updateWarehouse(id: string, updates: Partial<Warehouse>): Promise<Warehouse | undefined> {
    const warehouse = this.warehouses.get(id);
    if (!warehouse) return undefined;
    const filtered = filterUndefined(updates);
    const updated = { ...warehouse, ...filtered };
    this.warehouses.set(id, updated);
    return updated;
  }

  // Storage Locations
  async getStorageLocations(): Promise<StorageLocation[]> {
    return Array.from(this.storageLocationsList.values());
  }

  async getStorageLocation(id: string): Promise<StorageLocation | undefined> {
    return this.storageLocationsList.get(id);
  }

  async getStorageLocationsByWarehouse(warehouseId: string): Promise<StorageLocation[]> {
    return Array.from(this.storageLocationsList.values()).filter(l => l.warehouseId === warehouseId);
  }

  async createStorageLocation(location: InsertStorageLocation): Promise<StorageLocation> {
    const id = `loc-${Date.now()}`;
    const newLocation: StorageLocation = {
      id,
      warehouseId: location.warehouseId,
      locationCode: location.locationCode,
      locationName: location.locationName ?? null,
      zone: location.zone ?? null,
      aisle: location.aisle ?? null,
      rack: location.rack ?? null,
      level: location.level ?? null,
      bin: location.bin ?? null,
      locationType: location.locationType ?? "STORAGE",
      maxWeight: location.maxWeight ?? null,
      isActive: location.isActive ?? true,
    };
    this.storageLocationsList.set(id, newLocation);
    return newLocation;
  }

  async updateStorageLocation(id: string, updates: Partial<StorageLocation>): Promise<StorageLocation | undefined> {
    const location = this.storageLocationsList.get(id);
    if (!location) return undefined;
    const filtered = filterUndefined(updates);
    const updated = { ...location, ...filtered };
    this.storageLocationsList.set(id, updated);
    return updated;
  }

  // Inventory Stock
  async getInventoryStock(): Promise<InventoryStock[]> {
    return Array.from(this.inventoryStockList.values());
  }

  async getInventoryStockByWarehouse(warehouseId: string): Promise<InventoryStock[]> {
    return Array.from(this.inventoryStockList.values()).filter(s => s.warehouseId === warehouseId);
  }

  async getInventoryStockByHeat(heatNumberId: string): Promise<InventoryStock[]> {
    return Array.from(this.inventoryStockList.values()).filter(s => s.heatNumberId === heatNumberId);
  }

  async createInventoryStock(stock: InsertInventoryStock): Promise<InventoryStock> {
    const id = `stock-${Date.now()}`;
    const newStock: InventoryStock = {
      id,
      warehouseId: stock.warehouseId,
      locationId: stock.locationId ?? null,
      productId: stock.productId ?? null,
      materialGradeId: stock.materialGradeId ?? null,
      heatNumberId: stock.heatNumberId ?? null,
      stockType: stock.stockType,
      quantity: stock.quantity ?? "0",
      uom: stock.uom ?? "KG",
      reservedQuantity: stock.reservedQuantity ?? "0",
      availableQuantity: stock.availableQuantity ?? "0",
      unitCost: stock.unitCost ?? null,
      totalValue: stock.totalValue ?? null,
      lastMovementDate: stock.lastMovementDate ?? null,
    };
    this.inventoryStockList.set(id, newStock);
    return newStock;
  }

  async updateInventoryStock(id: string, updates: Partial<InventoryStock>): Promise<InventoryStock | undefined> {
    const stock = this.inventoryStockList.get(id);
    if (!stock) return undefined;
    const filtered = filterUndefined(updates);
    const updated = { ...stock, ...filtered };
    this.inventoryStockList.set(id, updated);
    return updated;
  }

  // Stock Transactions
  async getStockTransactions(): Promise<StockTransaction[]> {
    return Array.from(this.stockTransactionsList.values());
  }

  async getStockTransaction(id: string): Promise<StockTransaction | undefined> {
    return this.stockTransactionsList.get(id);
  }

  async createStockTransaction(transaction: InsertStockTransaction): Promise<StockTransaction> {
    const id = `txn-${Date.now()}`;
    const newTransaction: StockTransaction = {
      id,
      transactionNumber: transaction.transactionNumber,
      transactionType: transaction.transactionType,
      transactionDate: transaction.transactionDate ?? new Date(),
      fromWarehouseId: transaction.fromWarehouseId ?? null,
      fromLocationId: transaction.fromLocationId ?? null,
      toWarehouseId: transaction.toWarehouseId ?? null,
      toLocationId: transaction.toLocationId ?? null,
      productId: transaction.productId ?? null,
      materialGradeId: transaction.materialGradeId ?? null,
      heatNumberId: transaction.heatNumberId ?? null,
      quantity: transaction.quantity,
      uom: transaction.uom,
      referenceType: transaction.referenceType ?? null,
      referenceId: transaction.referenceId ?? null,
      referenceNumber: transaction.referenceNumber ?? null,
      unitCost: transaction.unitCost ?? null,
      totalValue: transaction.totalValue ?? null,
      status: transaction.status ?? "COMPLETED",
      createdBy: transaction.createdBy ?? null,
      createdAt: new Date(),
    };
    this.stockTransactionsList.set(id, newTransaction);
    return newTransaction;
  }

  // Purchase Orders
  async getPurchaseOrders(): Promise<PurchaseOrder[]> {
    return Array.from(this.purchaseOrders.values());
  }

  async getPurchaseOrder(id: string): Promise<PurchaseOrder | undefined> {
    return this.purchaseOrders.get(id);
  }

  async getPurchaseOrderByNumber(poNumber: string): Promise<PurchaseOrder | undefined> {
    return Array.from(this.purchaseOrders.values()).find(po => po.poNumber === poNumber);
  }

  async createPurchaseOrder(po: InsertPurchaseOrder): Promise<PurchaseOrder> {
    const id = `po-${Date.now()}`;
    const newPO: PurchaseOrder = {
      id,
      poNumber: po.poNumber,
      plantId: po.plantId,
      supplierId: po.supplierId,
      poDate: po.poDate,
      expectedDeliveryDate: po.expectedDeliveryDate ?? null,
      subtotal: po.subtotal ?? "0",
      cgstAmount: po.cgstAmount ?? "0",
      sgstAmount: po.sgstAmount ?? "0",
      igstAmount: po.igstAmount ?? "0",
      totalAmount: po.totalAmount ?? "0",
      currency: po.currency ?? "INR",
      paymentTermsDays: po.paymentTermsDays ?? null,
      deliveryTerms: po.deliveryTerms ?? null,
      tdsApplicable: po.tdsApplicable ?? false,
      tdsSection: po.tdsSection ?? null,
      tdsRate: po.tdsRate ?? null,
      status: po.status ?? "DRAFT",
      approvalStatus: po.approvalStatus ?? "PENDING",
      approvedBy: po.approvedBy ?? null,
      approvedDate: po.approvedDate ?? null,
      remarks: po.remarks ?? null,
      termsAndConditions: po.termsAndConditions ?? null,
      createdBy: po.createdBy ?? null,
      createdAt: new Date(),
    };
    this.purchaseOrders.set(id, newPO);
    return newPO;
  }

  async updatePurchaseOrder(id: string, data: Partial<InsertPurchaseOrder>): Promise<PurchaseOrder | undefined> {
    const po = this.purchaseOrders.get(id);
    if (!po) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...po, ...filtered };
    this.purchaseOrders.set(id, updated);
    return updated;
  }

  // Purchase Order Lines
  async getPurchaseOrderLines(poId: string): Promise<PurchaseOrderLine[]> {
    return Array.from(this.purchaseOrderLinesList.values()).filter(line => line.purchaseOrderId === poId);
  }

  async createPurchaseOrderLine(data: InsertPurchaseOrderLine): Promise<PurchaseOrderLine> {
    const id = `pol-${Date.now()}`;
    const newLine: PurchaseOrderLine = {
      id,
      purchaseOrderId: data.purchaseOrderId,
      lineNumber: data.lineNumber,
      materialGradeId: data.materialGradeId ?? null,
      productId: data.productId ?? null,
      description: data.description ?? null,
      hsnCode: data.hsnCode ?? null,
      quantity: data.quantity,
      uom: data.uom,
      unitPrice: data.unitPrice,
      discountPercent: data.discountPercent ?? "0",
      lineTotal: data.lineTotal,
      gstRate: data.gstRate ?? null,
      cgstAmount: data.cgstAmount ?? null,
      sgstAmount: data.sgstAmount ?? null,
      igstAmount: data.igstAmount ?? null,
      receivedQuantity: data.receivedQuantity ?? "0",
      status: data.status ?? "OPEN",
    };
    this.purchaseOrderLinesList.set(id, newLine);
    return newLine;
  }

  async updatePurchaseOrderLine(id: string, data: Partial<InsertPurchaseOrderLine>): Promise<PurchaseOrderLine | undefined> {
    const line = this.purchaseOrderLinesList.get(id);
    if (!line) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...line, ...filtered };
    this.purchaseOrderLinesList.set(id, updated);
    return updated;
  }

  async deletePurchaseOrderLine(id: string): Promise<boolean> {
    return this.purchaseOrderLinesList.delete(id);
  }

  // Goods Receipt Notes
  async getGoodsReceiptNotes(): Promise<GoodsReceiptNote[]> {
    return Array.from(this.goodsReceiptNotesList.values());
  }

  async getGoodsReceiptNote(id: string): Promise<GoodsReceiptNote | undefined> {
    return this.goodsReceiptNotesList.get(id);
  }

  async getGoodsReceiptNoteByNumber(grnNumber: string): Promise<GoodsReceiptNote | undefined> {
    return Array.from(this.goodsReceiptNotesList.values()).find(grn => grn.grnNumber === grnNumber);
  }

  async getGoodsReceiptNotesByPO(poId: string): Promise<GoodsReceiptNote[]> {
    return Array.from(this.goodsReceiptNotesList.values()).filter(grn => grn.purchaseOrderId === poId);
  }

  async createGoodsReceiptNote(data: InsertGoodsReceiptNote): Promise<GoodsReceiptNote> {
    const id = `grn-${Date.now()}`;
    const newGRN: GoodsReceiptNote = {
      id,
      grnNumber: data.grnNumber,
      plantId: data.plantId,
      supplierId: data.supplierId,
      purchaseOrderId: data.purchaseOrderId ?? null,
      grnDate: data.grnDate,
      supplierInvoiceNumber: data.supplierInvoiceNumber ?? null,
      supplierInvoiceDate: data.supplierInvoiceDate ?? null,
      vehicleNumber: data.vehicleNumber ?? null,
      lrNumber: data.lrNumber ?? null,
      warehouseId: data.warehouseId,
      subtotal: data.subtotal ?? "0",
      freightAmount: data.freightAmount ?? "0",
      cgstAmount: data.cgstAmount ?? "0",
      sgstAmount: data.sgstAmount ?? "0",
      igstAmount: data.igstAmount ?? "0",
      totalAmount: data.totalAmount ?? "0",
      status: data.status ?? "DRAFT",
      qcStatus: data.qcStatus ?? "PENDING",
      remarks: data.remarks ?? null,
      createdBy: data.createdBy ?? null,
      createdAt: new Date(),
    };
    this.goodsReceiptNotesList.set(id, newGRN);
    return newGRN;
  }

  async updateGoodsReceiptNote(id: string, data: Partial<InsertGoodsReceiptNote>): Promise<GoodsReceiptNote | undefined> {
    const grn = this.goodsReceiptNotesList.get(id);
    if (!grn) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...grn, ...filtered };
    this.goodsReceiptNotesList.set(id, updated);
    return updated;
  }

  // GRN Lines
  async getGrnLines(grnId: string): Promise<GrnLine[]> {
    return Array.from(this.grnLinesList.values()).filter(line => line.grnId === grnId);
  }

  async createGrnLine(data: InsertGrnLine): Promise<GrnLine> {
    const id = `grnl-${Date.now()}`;
    const newLine: GrnLine = {
      id,
      grnId: data.grnId,
      lineNumber: data.lineNumber,
      poLineId: data.poLineId ?? null,
      materialGradeId: data.materialGradeId ?? null,
      heatNumber: data.heatNumber,
      supplierHeatNumber: data.supplierHeatNumber ?? null,
      dcQuantity: data.dcQuantity ?? null,
      receivedQuantity: data.receivedQuantity,
      acceptedQuantity: data.acceptedQuantity ?? null,
      rejectedQuantity: data.rejectedQuantity ?? "0",
      uom: data.uom,
      numberOfBars: data.numberOfBars ?? null,
      barSize: data.barSize ?? null,
      barLength: data.barLength ?? null,
      unitPrice: data.unitPrice ?? null,
      lineTotal: data.lineTotal ?? null,
      locationId: data.locationId ?? null,
      qcStatus: data.qcStatus ?? "PENDING",
      inspectionReportId: data.inspectionReportId ?? null,
    };
    this.grnLinesList.set(id, newLine);
    return newLine;
  }

  async updateGrnLine(id: string, data: Partial<InsertGrnLine>): Promise<GrnLine | undefined> {
    const line = this.grnLinesList.get(id);
    if (!line) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...line, ...filtered };
    this.grnLinesList.set(id, updated);
    return updated;
  }

  async deleteGrnLine(id: string): Promise<boolean> {
    return this.grnLinesList.delete(id);
  }

  // Purchase Requisitions
  async getPurchaseRequisitions(): Promise<PurchaseRequisition[]> {
    return Array.from(this.purchaseRequisitionsList.values());
  }

  async getPurchaseRequisition(id: string): Promise<PurchaseRequisition | undefined> {
    return this.purchaseRequisitionsList.get(id);
  }

  async getPurchaseRequisitionByNumber(prNumber: string): Promise<PurchaseRequisition | undefined> {
    return Array.from(this.purchaseRequisitionsList.values()).find(pr => pr.prNumber === prNumber);
  }

  async createPurchaseRequisition(data: InsertPurchaseRequisition): Promise<PurchaseRequisition> {
    const id = `pr-${Date.now()}`;
    const newPR: PurchaseRequisition = {
      id,
      prNumber: data.prNumber,
      plantId: data.plantId,
      requestedBy: data.requestedBy ?? null,
      departmentId: data.departmentId ?? null,
      requiredDate: data.requiredDate ?? null,
      priority: data.priority ?? "NORMAL",
      status: data.status ?? "DRAFT",
      totalAmount: data.totalAmount ?? "0",
      remarks: data.remarks ?? null,
      approvalHistory: data.approvalHistory ?? null,
      createdBy: data.createdBy ?? null,
      createdAt: new Date(),
    };
    this.purchaseRequisitionsList.set(id, newPR);
    return newPR;
  }

  async updatePurchaseRequisition(id: string, data: Partial<InsertPurchaseRequisition>): Promise<PurchaseRequisition | undefined> {
    const pr = this.purchaseRequisitionsList.get(id);
    if (!pr) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...pr, ...filtered };
    this.purchaseRequisitionsList.set(id, updated);
    return updated;
  }

  // Purchase Requisition Lines
  async getPurchaseRequisitionLines(prId: string): Promise<PurchaseRequisitionLine[]> {
    return Array.from(this.purchaseRequisitionLinesList.values()).filter(line => line.purchaseRequisitionId === prId);
  }

  async createPurchaseRequisitionLine(data: InsertPurchaseRequisitionLine): Promise<PurchaseRequisitionLine> {
    const id = `prl-${Date.now()}`;
    const newLine: PurchaseRequisitionLine = {
      id,
      purchaseRequisitionId: data.purchaseRequisitionId,
      lineNumber: data.lineNumber,
      materialGradeId: data.materialGradeId ?? null,
      description: data.description ?? null,
      quantity: data.quantity,
      uom: data.uom,
      estimatedRate: data.estimatedRate ?? null,
      estimatedAmount: data.estimatedAmount ?? null,
      productId: data.productId ?? null,
      chemistrySpecRequired: data.chemistrySpecRequired ?? false,
      notes: data.notes ?? null,
    };
    this.purchaseRequisitionLinesList.set(id, newLine);
    return newLine;
  }

  async updatePurchaseRequisitionLine(id: string, data: Partial<InsertPurchaseRequisitionLine>): Promise<PurchaseRequisitionLine | undefined> {
    const line = this.purchaseRequisitionLinesList.get(id);
    if (!line) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...line, ...filtered };
    this.purchaseRequisitionLinesList.set(id, updated);
    return updated;
  }

  async deletePurchaseRequisitionLine(id: string): Promise<boolean> {
    return this.purchaseRequisitionLinesList.delete(id);
  }

  // Sales Orders
  async getSalesOrders(): Promise<SalesOrder[]> {
    return Array.from(this.salesOrders.values());
  }

  async getSalesOrder(id: string): Promise<SalesOrder | undefined> {
    return this.salesOrders.get(id);
  }

  async createSalesOrder(so: InsertSalesOrder): Promise<SalesOrder> {
    const id = `so-${Date.now()}`;
    const newSO: SalesOrder = {
      id,
      orderNumber: so.orderNumber,
      plantId: so.plantId,
      customerId: so.customerId,
      customerPoNumber: so.customerPoNumber ?? null,
      customerPoDate: so.customerPoDate ?? null,
      orderDate: so.orderDate,
      subtotal: so.subtotal ?? "0",
      cgstAmount: so.cgstAmount ?? "0",
      sgstAmount: so.sgstAmount ?? "0",
      igstAmount: so.igstAmount ?? "0",
      totalAmount: so.totalAmount ?? "0",
      currency: so.currency ?? "INR",
      paymentTermsDays: so.paymentTermsDays ?? null,
      deliveryTerms: so.deliveryTerms ?? null,
      status: so.status ?? "DRAFT",
      remarks: so.remarks ?? null,
      createdBy: so.createdBy ?? null,
      createdAt: new Date(),
    };
    this.salesOrders.set(id, newSO);
    return newSO;
  }

  // Work Orders
  async getWorkOrders(): Promise<WorkOrder[]> {
    return Array.from(this.workOrders.values());
  }

  async getWorkOrder(id: string): Promise<WorkOrder | undefined> {
    return this.workOrders.get(id);
  }

  async createWorkOrder(wo: InsertWorkOrder): Promise<WorkOrder> {
    const id = `wo-${Date.now()}`;
    const newWO: WorkOrder = {
      id,
      workOrderNumber: wo.workOrderNumber,
      jobCardId: wo.jobCardId,
      productionLineId: wo.productionLineId ?? null,
      shiftId: wo.shiftId ?? null,
      operationName: wo.operationName ?? null,
      workCenterId: wo.workCenterId ?? null,
      targetQuantity: wo.targetQuantity,
      completedQuantity: wo.completedQuantity ?? 0,
      scrapQuantity: wo.scrapQuantity ?? 0,
      dieId: wo.dieId ?? null,
      dieIssuedAt: wo.dieIssuedAt ?? null,
      dieReturnedAt: wo.dieReturnedAt ?? null,
      shotsAtStart: wo.shotsAtStart ?? 0,
      shotsUsed: wo.shotsUsed ?? 0,
      operatorId: wo.operatorId ?? null,
      scheduledDate: wo.scheduledDate ?? null,
      plannedStartTime: wo.plannedStartTime ?? null,
      plannedEndTime: wo.plannedEndTime ?? null,
      actualStartTime: wo.actualStartTime ?? null,
      actualEndTime: wo.actualEndTime ?? null,
      setupStartTime: wo.setupStartTime ?? null,
      setupEndTime: wo.setupEndTime ?? null,
      setupMinutes: wo.setupMinutes ?? null,
      holdReason: wo.holdReason ?? null,
      holdStartTime: wo.holdStartTime ?? null,
      holdEndTime: wo.holdEndTime ?? null,
      status: wo.status ?? "PENDING",
      remarks: wo.remarks ?? null,
      createdBy: wo.createdBy ?? null,
      createdAt: new Date(),
    };
    this.workOrders.set(id, newWO);
    return newWO;
  }

  // Invoices
  async getInvoices(): Promise<Invoice[]> {
    return Array.from(this.invoices.values());
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    return this.invoices.get(id);
  }

  async createInvoice(invoice: InsertInvoice): Promise<Invoice> {
    const id = `inv-${Date.now()}`;
    const newInvoice: Invoice = {
      id,
      invoiceNumber: invoice.invoiceNumber,
      plantId: invoice.plantId,
      customerId: invoice.customerId,
      salesOrderId: invoice.salesOrderId ?? null,
      dispatchNoteId: invoice.dispatchNoteId ?? null,
      invoiceDate: invoice.invoiceDate,
      dueDate: invoice.dueDate ?? null,
      subtotal: invoice.subtotal,
      discountAmount: invoice.discountAmount ?? "0",
      freightAmount: invoice.freightAmount ?? "0",
      cgstAmount: invoice.cgstAmount ?? "0",
      sgstAmount: invoice.sgstAmount ?? "0",
      igstAmount: invoice.igstAmount ?? "0",
      tcsAmount: invoice.tcsAmount ?? "0",
      roundOffAmount: invoice.roundOffAmount ?? "0",
      totalAmount: invoice.totalAmount,
      irn: invoice.irn ?? null,
      irnDate: invoice.irnDate ?? null,
      qrCode: invoice.qrCode ?? null,
      acknowledgeNumber: invoice.acknowledgeNumber ?? null,
      ewayBillNumber: invoice.ewayBillNumber ?? null,
      ewayBillDate: invoice.ewayBillDate ?? null,
      status: invoice.status ?? "DRAFT",
      paidAmount: invoice.paidAmount ?? "0",
      paymentStatus: invoice.paymentStatus ?? "UNPAID",
      remarks: invoice.remarks ?? null,
      createdBy: invoice.createdBy ?? null,
      createdAt: new Date(),
    };
    this.invoices.set(id, newInvoice);
    return newInvoice;
  }

  // System Settings
  async getSystemSettings(): Promise<{ settingKey: string; settingValue: string | null; description: string | null }[]> {
    return Array.from(this.systemSettings.values());
  }

  async getSystemSetting(key: string): Promise<{ settingKey: string; settingValue: string | null; description: string | null } | undefined> {
    return this.systemSettings.get(key);
  }

  async upsertSystemSetting(key: string, value: string, description?: string): Promise<{ settingKey: string; settingValue: string | null; description: string | null }> {
    const existing = this.systemSettings.get(key);
    const setting = {
      settingKey: key,
      settingValue: value,
      description: description ?? existing?.description ?? null,
    };
    this.systemSettings.set(key, setting);
    return setting;
  }

  async getDashboardStats() {
    const allParties = Array.from(this.parties.values());
    const allSalesOrders = Array.from(this.salesOrders.values());
    const allPurchaseOrders = Array.from(this.purchaseOrders.values());
    const allWorkOrders = Array.from(this.workOrders.values());
    const allInvoices = Array.from(this.invoices.values());
    return {
      totalCustomers: allParties.filter(p => p.isCustomer || p.partyType === "CUSTOMER").length,
      totalSuppliers: allParties.filter(p => p.isSupplier || p.partyType === "SUPPLIER").length,
      totalProducts: this.products.size,
      totalDies: this.dies.size,
      totalSalesOrders: allSalesOrders.length,
      openSalesOrders: allSalesOrders.filter(so => so.status !== "CLOSED" && so.status !== "CANCELLED").length,
      totalPurchaseOrders: allPurchaseOrders.length,
      openPurchaseOrders: allPurchaseOrders.filter(po => po.status !== "COMPLETED" && po.status !== "CANCELLED").length,
      totalWorkOrders: allWorkOrders.length,
      activeWorkOrders: allWorkOrders.filter(wo => wo.status === "IN_PROGRESS" || wo.status === "RELEASED").length,
      totalInvoices: allInvoices.length,
      pendingInvoices: allInvoices.filter(inv => inv.paymentStatus !== "PAID").length,
      totalMaterialGrades: 0,
    };
  }

  // ===== QMS: Inspection Requests =====
  async getInspectionRequests(): Promise<InspectionRequest[]> {
    return Array.from(this.inspectionRequestsList.values());
  }

  async getInspectionRequest(id: string): Promise<InspectionRequest | undefined> {
    return this.inspectionRequestsList.get(id);
  }

  async getInspectionRequestByNumber(number: string): Promise<InspectionRequest | undefined> {
    return Array.from(this.inspectionRequestsList.values()).find(ir => ir.inspectionNumber === number);
  }

  async createInspectionRequest(data: InsertInspectionRequest): Promise<InspectionRequest> {
    const id = `ir-${Date.now()}`;
    const newRequest: InspectionRequest = {
      id,
      inspectionNumber: data.inspectionNumber,
      inspectionDate: data.inspectionDate,
      inspectionType: data.inspectionType,
      sourceType: data.sourceType ?? null,
      sourceId: data.sourceId ?? null,
      productId: data.productId ?? null,
      heatNumberId: data.heatNumberId ?? null,
      materialGradeId: data.materialGradeId ?? null,
      lotQuantity: data.lotQuantity ?? null,
      sampleSize: data.sampleSize ?? null,
      sampleUom: data.sampleUom ?? null,
      inspectorId: data.inspectorId ?? null,
      status: data.status ?? "PENDING",
      result: data.result ?? null,
      completedDate: data.completedDate ?? null,
      remarks: data.remarks ?? null,
      createdAt: new Date(),
    };
    this.inspectionRequestsList.set(id, newRequest);
    return newRequest;
  }

  async updateInspectionRequest(id: string, data: Partial<InsertInspectionRequest>): Promise<InspectionRequest | undefined> {
    const existing = this.inspectionRequestsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.inspectionRequestsList.set(id, updated);
    return updated;
  }

  // ===== QMS: Inspection Results =====
  async getInspectionResults(requestId: string): Promise<InspectionResult[]> {
    return Array.from(this.inspectionResultsList.values()).filter(r => r.inspectionRequestId === requestId);
  }

  async createInspectionResult(data: InsertInspectionResult): Promise<InspectionResult> {
    const id = `res-${Date.now()}`;
    const newResult: InspectionResult = {
      id,
      inspectionRequestId: data.inspectionRequestId,
      parameterName: data.parameterName,
      parameterType: data.parameterType,
      specification: data.specification ?? null,
      lowerLimit: data.lowerLimit ?? null,
      upperLimit: data.upperLimit ?? null,
      nominal: data.nominal ?? null,
      actualValue: data.actualValue ?? null,
      uom: data.uom ?? null,
      result: data.result,
      remarks: data.remarks ?? null,
      inspectedBy: data.inspectedBy ?? null,
      inspectedAt: data.inspectedAt ?? null,
    };
    this.inspectionResultsList.set(id, newResult);
    return newResult;
  }

  async updateInspectionResult(id: string, data: Partial<InsertInspectionResult>): Promise<InspectionResult | undefined> {
    const existing = this.inspectionResultsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.inspectionResultsList.set(id, updated);
    return updated;
  }

  // ===== QMS: Non-Conformance Reports =====
  async getNonConformanceReports(): Promise<NonConformanceReport[]> {
    return Array.from(this.nonConformanceReportsList.values());
  }

  async getNonConformanceReport(id: string): Promise<NonConformanceReport | undefined> {
    return this.nonConformanceReportsList.get(id);
  }

  async getNonConformanceReportByNumber(number: string): Promise<NonConformanceReport | undefined> {
    return Array.from(this.nonConformanceReportsList.values()).find(ncr => ncr.ncrNumber === number);
  }

  async createNonConformanceReport(data: InsertNonConformanceReport): Promise<NonConformanceReport> {
    const id = `ncr-${Date.now()}`;
    const newNCR: NonConformanceReport = {
      id,
      ncrNumber: data.ncrNumber,
      ncrDate: data.ncrDate,
      ncrType: data.ncrType,
      sourceType: data.sourceType ?? null,
      sourceId: data.sourceId ?? null,
      productId: data.productId ?? null,
      heatNumberId: data.heatNumberId ?? null,
      supplierId: data.supplierId ?? null,
      customerId: data.customerId ?? null,
      quantityAffected: data.quantityAffected ?? null,
      defectDescription: data.defectDescription,
      defectCategory: data.defectCategory ?? null,
      severity: data.severity,
      disposition: data.disposition ?? null,
      dispositionApprovedBy: data.dispositionApprovedBy ?? null,
      dispositionDate: data.dispositionDate ?? null,
      costOfQuality: data.costOfQuality ?? null,
      status: data.status ?? "OPEN",
      closedDate: data.closedDate ?? null,
      closedBy: data.closedBy ?? null,
      rootCause: data.rootCause ?? null,
      correctiveAction: data.correctiveAction ?? null,
      preventiveAction: data.preventiveAction ?? null,
      createdBy: data.createdBy ?? null,
      createdAt: new Date(),
    };
    this.nonConformanceReportsList.set(id, newNCR);
    return newNCR;
  }

  async updateNonConformanceReport(id: string, data: Partial<InsertNonConformanceReport>): Promise<NonConformanceReport | undefined> {
    const existing = this.nonConformanceReportsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.nonConformanceReportsList.set(id, updated);
    return updated;
  }

  // ===== QMS: Test Certificates =====
  async getTestCertificates(): Promise<TestCertificate[]> {
    return Array.from(this.testCertificatesList.values());
  }

  async getTestCertificate(id: string): Promise<TestCertificate | undefined> {
    return this.testCertificatesList.get(id);
  }

  async getTestCertificateByNumber(number: string): Promise<TestCertificate | undefined> {
    return Array.from(this.testCertificatesList.values()).find(tc => tc.tcNumber === number);
  }

  async createTestCertificate(data: InsertTestCertificate): Promise<TestCertificate> {
    const id = `tc-${Date.now()}`;
    const newTC: TestCertificate = {
      id,
      tcNumber: data.tcNumber,
      tcDate: data.tcDate,
      customerId: data.customerId,
      invoiceId: data.invoiceId ?? null,
      invoiceNumber: data.invoiceNumber ?? null,
      productId: data.productId,
      heatNumberId: data.heatNumberId,
      quantity: data.quantity ?? null,
      drawingNumber: data.drawingNumber ?? null,
      drawingRevision: data.drawingRevision ?? null,
      partNumber: data.partNumber ?? null,
      materialGradeId: data.materialGradeId ?? null,
      materialSpec: data.materialSpec ?? null,
      en10204Type: data.en10204Type ?? "3.1",
      supplyCondition: data.supplyCondition ?? null,
      mtcReference: data.mtcReference ?? null,
      pieceCount: data.pieceCount ?? null,
      weightKg: data.weightKg ?? null,
      chemC: data.chemC ?? null,
      chemMn: data.chemMn ?? null,
      chemSi: data.chemSi ?? null,
      chemS: data.chemS ?? null,
      chemP: data.chemP ?? null,
      chemCr: data.chemCr ?? null,
      chemNi: data.chemNi ?? null,
      chemMo: data.chemMo ?? null,
      chemCu: data.chemCu ?? null,
      chemV: data.chemV ?? null,
      chemAl: data.chemAl ?? null,
      chemTi: data.chemTi ?? null,
      chemNb: data.chemNb ?? null,
      chemB: data.chemB ?? null,
      chemN: data.chemN ?? null,
      mechTensile: data.mechTensile ?? null,
      mechYield: data.mechYield ?? null,
      mechElongation: data.mechElongation ?? null,
      mechReductionOfArea: data.mechReductionOfArea ?? null,
      mechHardness: data.mechHardness ?? null,
      mechHardnessUnit: data.mechHardnessUnit ?? null,
      mechImpactEnergy: data.mechImpactEnergy ?? null,
      chemistryIncluded: data.chemistryIncluded ?? true,
      mechanicalIncluded: data.mechanicalIncluded ?? false,
      dimensionalIncluded: data.dimensionalIncluded ?? false,
      salesOrderId: data.salesOrderId ?? null,
      salesOrderLineId: data.salesOrderLineId ?? null,
      dispatchId: data.dispatchId ?? null,
      inspectorName: data.inspectorName ?? null,
      inspectorDesignation: data.inspectorDesignation ?? null,
      status: data.status ?? "DRAFT",
      approvedBy: data.approvedBy ?? null,
      approvedDate: data.approvedDate ?? null,
      issuedDate: data.issuedDate ?? null,
      createdBy: data.createdBy ?? null,
      createdAt: new Date(),
    };
    this.testCertificatesList.set(id, newTC);
    return newTC;
  }

  async updateTestCertificate(id: string, data: Partial<InsertTestCertificate>): Promise<TestCertificate | undefined> {
    const existing = this.testCertificatesList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.testCertificatesList.set(id, updated);
    return updated;
  }

  // ===== MES: Work Orders (enhanced) =====
  async getWorkOrderByNumber(number: string): Promise<WorkOrder | undefined> {
    return Array.from(this.workOrders.values()).find(wo => wo.workOrderNumber === number);
  }

  async updateWorkOrder(id: string, data: Partial<InsertWorkOrder>): Promise<WorkOrder | undefined> {
    const existing = this.workOrders.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.workOrders.set(id, updated);
    return updated;
  }

  // ===== MES: Job Cards =====
  async getJobCards(jobCardId?: string): Promise<JobCard[]> {
    const all = Array.from(this.jobCardsList.values());
    if (jobCardId) {
      return all.filter(jc => jc.id === jobCardId);
    }
    return all;
  }

  async getJobCard(id: string): Promise<JobCard | undefined> {
    return this.jobCardsList.get(id);
  }

  async getJobCardByNumber(number: string): Promise<JobCard | undefined> {
    return Array.from(this.jobCardsList.values()).find(jc => jc.jobCardNumber === number);
  }

  async createJobCard(data: InsertJobCard): Promise<JobCard> {
    const id = `jc-${Date.now()}`;
    const newJobCard: JobCard = {
      id,
      jobCardNumber: data.jobCardNumber,
      materialAllocationId: data.materialAllocationId ?? null,
      salesOrderId: data.salesOrderId ?? null,
      salesOrderLineId: data.salesOrderLineId ?? null,
      plantId: data.plantId,
      customerId: data.customerId ?? null,
      productId: data.productId,
      productDescription: data.productDescription ?? null,
      heatNumberId: data.heatNumberId ?? null,
      materialGradeId: data.materialGradeId ?? null,
      barRangeStart: data.barRangeStart ?? null,
      barRangeEnd: data.barRangeEnd ?? null,
      allocatedBars: data.allocatedBars ?? null,
      billetWeight: data.billetWeight ?? null,
      billetLength: data.billetLength ?? null,
      billetsPerBar: data.billetsPerBar ?? 1,
      targetQuantity: data.targetQuantity,
      completedQuantity: data.completedQuantity ?? 0,
      scrapQuantity: data.scrapQuantity ?? 0,
      dieId: data.dieId ?? null,
      dieReserved: data.dieReserved ?? false,
      dieReservedAt: data.dieReservedAt ?? null,
      routingTemplateId: data.routingTemplateId ?? null,
      materialAllocated: data.materialAllocated ?? false,
      chemistryValidated: data.chemistryValidated ?? false,
      qualityPlanAssigned: data.qualityPlanAssigned ?? false,
      routingAssigned: data.routingAssigned ?? false,
      lineCapacityAvailable: data.lineCapacityAvailable ?? false,
      readinessStatus: data.readinessStatus ?? "PLANNED",
      dueDate: data.dueDate ?? null,
      plannedStartDate: data.plannedStartDate ?? null,
      plannedEndDate: data.plannedEndDate ?? null,
      actualStartDate: data.actualStartDate ?? null,
      actualEndDate: data.actualEndDate ?? null,
      priority: data.priority ?? "MEDIUM",
      status: data.status ?? "PLANNED",
      remarks: data.remarks ?? null,
      createdBy: data.createdBy ?? null,
      createdAt: new Date(),
    };
    this.jobCardsList.set(id, newJobCard);
    return newJobCard;
  }

  async updateJobCard(id: string, data: Partial<InsertJobCard>): Promise<JobCard | undefined> {
    const existing = this.jobCardsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.jobCardsList.set(id, updated);
    return updated;
  }

  // ===== MES: Production Logs =====
  async getProductionLogs(workOrderId?: string): Promise<ProductionLog[]> {
    const all = Array.from(this.productionLogsList.values());
    if (workOrderId) {
      return all.filter(pl => pl.workOrderId === workOrderId);
    }
    return all;
  }

  async getProductionLog(id: string): Promise<ProductionLog | undefined> {
    return this.productionLogsList.get(id);
  }

  async createProductionLog(data: InsertProductionLog): Promise<ProductionLog> {
    const id = `pl-${Date.now()}`;
    const newLog: ProductionLog = {
      id,
      workOrderId: data.workOrderId,
      jobCardId: data.jobCardId ?? null,
      logDate: data.logDate,
      logTime: data.logTime ?? null,
      shiftId: data.shiftId ?? null,
      operatorId: data.operatorId ?? null,
      productionLineId: data.productionLineId ?? null,
      producedQuantity: data.producedQuantity,
      scrapQuantity: data.scrapQuantity ?? 0,
      reworkQuantity: data.reworkQuantity ?? 0,
      barNumber: data.barNumber ?? null,
      cutWeight: data.cutWeight ?? null,
      cutLength: data.cutLength ?? null,
      forgedWeight: data.forgedWeight ?? null,
      flashWeight: data.flashWeight ?? null,
      forgingTemp: data.forgingTemp ?? null,
      dieId: data.dieId ?? null,
      shotsUsed: data.shotsUsed ?? 0,
      dieLifeAtLog: data.dieLifeAtLog ?? null,
      heatNumberId: data.heatNumberId ?? null,
      scrapReasonId: data.scrapReasonId ?? null,
      scrapRemarks: data.scrapRemarks ?? null,
      remarks: data.remarks ?? null,
      createdAt: new Date(),
    };
    this.productionLogsList.set(id, newLog);
    return newLog;
  }

  async updateProductionLog(id: string, data: Partial<InsertProductionLog>): Promise<ProductionLog | undefined> {
    const existing = this.productionLogsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.productionLogsList.set(id, updated);
    return updated;
  }

  // ===== MES: Die Management Updates =====
  async updateDieShots(dieId: string, shotsUsed: number): Promise<Die | undefined> {
    const die = this.dies.get(dieId);
    if (!die) return undefined;
    const currentShots = (die.currentShots ?? 0) + shotsUsed;
    const designedLife = die.designedLife ?? 0;
    const remainingLifePercent = designedLife > 0 
      ? Math.max(0, ((designedLife - currentShots) / designedLife) * 100).toFixed(2)
      : "0";
    const updated = { 
      ...die, 
      currentShots, 
      remainingLifePercent 
    };
    this.dies.set(dieId, updated);
    return updated;
  }

  // ===== Work Centers =====
  async getWorkCenters(): Promise<any[]> {
    return [];
  }

  async getWorkCenter(id: string): Promise<any | undefined> {
    return undefined;
  }

  // ===== MES: Production Lines =====
  async getProductionLines(): Promise<ProductionLine[]> {
    return Array.from(this.productionLinesList.values());
  }

  async getProductionLine(id: string): Promise<ProductionLine | undefined> {
    return this.productionLinesList.get(id);
  }

  async createProductionLine(data: InsertProductionLine): Promise<ProductionLine> {
    const id = `pl-${Date.now()}`;
    const newLine: ProductionLine = {
      id,
      plantId: data.plantId,
      lineCode: data.lineCode,
      lineName: data.lineName,
      lineType: data.lineType,
      hammerCapacity: data.hammerCapacity ?? null,
      capacityPerShift: data.capacityPerShift ?? null,
      currentWorkOrderId: data.currentWorkOrderId ?? null,
      currentStatus: data.currentStatus ?? "IDLE",
      lastStatusChangeAt: data.lastStatusChangeAt ?? null,
      isActive: data.isActive ?? true,
      sortOrder: data.sortOrder ?? 0,
    };
    this.productionLinesList.set(id, newLine);
    return newLine;
  }

  async updateProductionLine(id: string, data: Partial<InsertProductionLine>): Promise<ProductionLine | undefined> {
    const existing = this.productionLinesList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.productionLinesList.set(id, updated);
    return updated;
  }

  // ===== MES: Material Allocations =====
  async getMaterialAllocations(): Promise<MaterialAllocation[]> {
    return Array.from(this.materialAllocationsList.values());
  }

  async getMaterialAllocation(id: string): Promise<MaterialAllocation | undefined> {
    return this.materialAllocationsList.get(id);
  }

  async createMaterialAllocation(data: InsertMaterialAllocation): Promise<MaterialAllocation> {
    const id = `ma-${Date.now()}`;
    const newAllocation: MaterialAllocation = {
      id,
      allocationNumber: data.allocationNumber,
      salesOrderId: data.salesOrderId,
      salesOrderLineId: data.salesOrderLineId,
      productId: data.productId,
      customerId: data.customerId,
      heatNumberId: data.heatNumberId,
      materialGradeId: data.materialGradeId,
      barRangeStart: data.barRangeStart,
      barRangeEnd: data.barRangeEnd,
      allocatedBars: data.allocatedBars,
      allocatedWeight: data.allocatedWeight ?? null,
      billetWeight: data.billetWeight ?? null,
      billetLength: data.billetLength ?? null,
      billetsPerBar: data.billetsPerBar ?? 1,
      expectedPieces: data.expectedPieces,
      chemistryValidated: data.chemistryValidated ?? false,
      chemistryValidationNotes: data.chemistryValidationNotes ?? null,
      status: data.status ?? "PENDING",
      allocatedBy: data.allocatedBy ?? null,
      allocatedAt: data.allocatedAt ?? null,
      confirmedAt: data.confirmedAt ?? null,
      cancelledAt: data.cancelledAt ?? null,
      cancelReason: data.cancelReason ?? null,
      jobCardId: data.jobCardId ?? null,
      createdAt: new Date(),
    };
    this.materialAllocationsList.set(id, newAllocation);
    return newAllocation;
  }

  async updateMaterialAllocation(id: string, data: Partial<InsertMaterialAllocation>): Promise<MaterialAllocation | undefined> {
    const existing = this.materialAllocationsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.materialAllocationsList.set(id, updated);
    return updated;
  }

  async deleteMaterialAllocation(id: string): Promise<boolean> {
    return this.materialAllocationsList.delete(id);
  }

  async getMaterialAllocationsByLine(salesOrderLineId: string): Promise<MaterialAllocation[]> {
    return Array.from(this.materialAllocationsList.values()).filter(ma => ma.salesOrderLineId === salesOrderLineId);
  }

  // ===== MES: Work Orders By Job Card =====
  async getWorkOrdersByJobCard(jobCardId: string): Promise<WorkOrder[]> {
    return Array.from(this.workOrders.values()).filter(wo => wo.jobCardId === jobCardId);
  }

  // ===== MES: Shifts =====
  async getShifts(): Promise<Shift[]> {
    return Array.from(this.shiftsList.values());
  }

  async getShift(id: string): Promise<Shift | undefined> {
    return this.shiftsList.get(id);
  }

  async createShift(data: InsertShift): Promise<Shift> {
    const id = `shift-${Date.now()}`;
    const newShift: Shift = {
      id,
      shiftCode: data.shiftCode,
      shiftName: data.shiftName,
      startTime: data.startTime,
      endTime: data.endTime,
      breakMinutes: data.breakMinutes ?? 30,
      isActive: data.isActive ?? true,
    };
    this.shiftsList.set(id, newShift);
    return newShift;
  }

  // ===== MES: Scrap Reasons =====
  async getScrapReasons(): Promise<ScrapReason[]> {
    return Array.from(this.scrapReasonsList.values());
  }

  async getScrapReason(id: string): Promise<ScrapReason | undefined> {
    return this.scrapReasonsList.get(id);
  }

  async createScrapReason(data: InsertScrapReason): Promise<ScrapReason> {
    const id = `sr-${Date.now()}`;
    const newReason: ScrapReason = {
      id,
      code: data.code,
      description: data.description,
      category: data.category ?? null,
      isActive: data.isActive ?? true,
      sortOrder: data.sortOrder ?? 0,
    };
    this.scrapReasonsList.set(id, newReason);
    return newReason;
  }

  // ===== MES: Downtime Reasons =====
  async getDowntimeReasons(): Promise<DowntimeReason[]> {
    return Array.from(this.downtimeReasonsList.values());
  }

  async getDowntimeReason(id: string): Promise<DowntimeReason | undefined> {
    return this.downtimeReasonsList.get(id);
  }

  async createDowntimeReason(data: InsertDowntimeReason): Promise<DowntimeReason> {
    const id = `dr-${Date.now()}`;
    const newReason: DowntimeReason = {
      id,
      code: data.code,
      description: data.description,
      category: data.category ?? null,
      affectsOee: data.affectsOee ?? true,
      isActive: data.isActive ?? true,
      sortOrder: data.sortOrder ?? 0,
    };
    this.downtimeReasonsList.set(id, newReason);
    return newReason;
  }

  // ===== MES: Downtime Logs =====
  async getDowntimeLogs(productionLineId?: string): Promise<DowntimeLog[]> {
    const all = Array.from(this.downtimeLogsList.values());
    if (productionLineId) {
      return all.filter(dl => dl.productionLineId === productionLineId);
    }
    return all;
  }

  async getDowntimeLog(id: string): Promise<DowntimeLog | undefined> {
    return this.downtimeLogsList.get(id);
  }

  async createDowntimeLog(data: InsertDowntimeLog): Promise<DowntimeLog> {
    const id = `dl-${Date.now()}`;
    const newLog: DowntimeLog = {
      id,
      workOrderId: data.workOrderId ?? null,
      productionLineId: data.productionLineId,
      downtimeReasonId: data.downtimeReasonId,
      shiftId: data.shiftId ?? null,
      startTime: data.startTime,
      endTime: data.endTime ?? null,
      durationMinutes: data.durationMinutes ?? null,
      remarks: data.remarks ?? null,
      reportedBy: data.reportedBy ?? null,
      createdAt: new Date(),
    };
    this.downtimeLogsList.set(id, newLog);
    return newLog;
  }

  // ===== CRM/Sales: Enhanced Sales Orders =====
  async getSalesOrderByNumber(number: string): Promise<SalesOrder | undefined> {
    return Array.from(this.salesOrders.values()).find(so => so.orderNumber === number);
  }

  async updateSalesOrder(id: string, data: Partial<InsertSalesOrder>): Promise<SalesOrder | undefined> {
    const existing = this.salesOrders.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.salesOrders.set(id, updated);
    return updated;
  }

  // ===== CRM/Sales: Sales Order Lines =====
  async getSalesOrderLines(salesOrderId: string): Promise<SalesOrderLine[]> {
    return Array.from(this.salesOrderLinesList.values()).filter(line => line.salesOrderId === salesOrderId);
  }

  async createSalesOrderLine(data: InsertSalesOrderLine): Promise<SalesOrderLine> {
    const id = `sol-${Date.now()}`;
    const newLine: SalesOrderLine = {
      id,
      salesOrderId: data.salesOrderId,
      lineNumber: data.lineNumber,
      productId: data.productId,
      description: data.description ?? null,
      hsnCode: data.hsnCode ?? null,
      quantity: data.quantity,
      uom: data.uom ?? "PCS",
      unitPrice: data.unitPrice,
      discountPercent: data.discountPercent ?? "0",
      lineTotal: data.lineTotal,
      gstRate: data.gstRate ?? null,
      cgstAmount: data.cgstAmount ?? null,
      sgstAmount: data.sgstAmount ?? null,
      igstAmount: data.igstAmount ?? null,
      requestedDeliveryDate: data.requestedDeliveryDate ?? null,
      promisedDeliveryDate: data.promisedDeliveryDate ?? null,
      producedQuantity: data.producedQuantity ?? 0,
      dispatchedQuantity: data.dispatchedQuantity ?? 0,
      invoicedQuantity: data.invoicedQuantity ?? 0,
      status: data.status ?? "OPEN",
    };
    this.salesOrderLinesList.set(id, newLine);
    return newLine;
  }

  async updateSalesOrderLine(id: string, data: Partial<InsertSalesOrderLine>): Promise<SalesOrderLine | undefined> {
    const existing = this.salesOrderLinesList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.salesOrderLinesList.set(id, updated);
    return updated;
  }

  // ===== CRM/Sales: Dispatch Notes =====
  async getDispatchNotes(): Promise<DispatchNote[]> {
    return Array.from(this.dispatchNotesList.values());
  }

  async getDispatchNote(id: string): Promise<DispatchNote | undefined> {
    return this.dispatchNotesList.get(id);
  }

  async getDispatchNoteByNumber(number: string): Promise<DispatchNote | undefined> {
    return Array.from(this.dispatchNotesList.values()).find(dn => dn.dispatchNumber === number);
  }

  async createDispatchNote(data: InsertDispatchNote): Promise<DispatchNote> {
    const id = `dn-${Date.now()}`;
    const newNote: DispatchNote = {
      id,
      dispatchNumber: data.dispatchNumber,
      plantId: data.plantId,
      customerId: data.customerId,
      salesOrderId: data.salesOrderId ?? null,
      dispatchDate: data.dispatchDate,
      transporterId: data.transporterId ?? null,
      vehicleNumber: data.vehicleNumber ?? null,
      driverName: data.driverName ?? null,
      driverPhone: data.driverPhone ?? null,
      lrNumber: data.lrNumber ?? null,
      lrDate: data.lrDate ?? null,
      billingAddressId: data.billingAddressId ?? null,
      shippingAddressId: data.shippingAddressId ?? null,
      grossWeight: data.grossWeight ?? null,
      tareWeight: data.tareWeight ?? null,
      netWeight: data.netWeight ?? null,
      packingDetails: data.packingDetails ?? null,
      status: data.status ?? "DRAFT",
      eWayBillNumber: data.eWayBillNumber ?? null,
      eWayBillDate: data.eWayBillDate ?? null,
      remarks: data.remarks ?? null,
      createdBy: data.createdBy ?? null,
      createdAt: new Date(),
    };
    this.dispatchNotesList.set(id, newNote);
    return newNote;
  }

  async updateDispatchNote(id: string, data: Partial<InsertDispatchNote>): Promise<DispatchNote | undefined> {
    const existing = this.dispatchNotesList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.dispatchNotesList.set(id, updated);
    return updated;
  }

  // ===== CRM/Sales: Dispatch Lines =====
  async getDispatchLines(dispatchNoteId: string): Promise<DispatchLine[]> {
    return Array.from(this.dispatchLinesList.values()).filter(line => line.dispatchNoteId === dispatchNoteId);
  }

  async createDispatchLine(data: InsertDispatchLine): Promise<DispatchLine> {
    const id = `dl-${Date.now()}`;
    const newLine: DispatchLine = {
      id,
      dispatchNoteId: data.dispatchNoteId,
      lineNumber: data.lineNumber,
      salesOrderLineId: data.salesOrderLineId ?? null,
      productId: data.productId,
      heatNumberId: data.heatNumberId ?? null,
      quantity: data.quantity,
      weight: data.weight ?? null,
      uom: data.uom ?? "PCS",
      testCertificateId: data.testCertificateId ?? null,
    };
    this.dispatchLinesList.set(id, newLine);
    return newLine;
  }

  // ===== CRM/Sales: Enhanced Invoices =====
  async getInvoiceByNumber(number: string): Promise<Invoice | undefined> {
    return Array.from(this.invoices.values()).find(inv => inv.invoiceNumber === number);
  }

  async updateInvoice(id: string, data: Partial<InsertInvoice>): Promise<Invoice | undefined> {
    const existing = this.invoices.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.invoices.set(id, updated);
    return updated;
  }

  // ===== CRM/Sales: Invoice Lines =====
  async getInvoiceLines(invoiceId: string): Promise<InvoiceLine[]> {
    return Array.from(this.invoiceLinesList.values()).filter(line => line.invoiceId === invoiceId);
  }

  async createInvoiceLine(data: InsertInvoiceLine): Promise<InvoiceLine> {
    const id = `il-${Date.now()}`;
    const newLine: InvoiceLine = {
      id,
      invoiceId: data.invoiceId,
      lineNumber: data.lineNumber,
      dispatchLineId: data.dispatchLineId ?? null,
      productId: data.productId,
      heatNumberId: data.heatNumberId ?? null,
      description: data.description ?? null,
      hsnCode: data.hsnCode ?? null,
      quantity: data.quantity,
      uom: data.uom ?? "PCS",
      unitPrice: data.unitPrice,
      discountPercent: data.discountPercent ?? "0",
      lineTotal: data.lineTotal,
      gstRate: data.gstRate ?? null,
      cgstAmount: data.cgstAmount ?? null,
      sgstAmount: data.sgstAmount ?? null,
      igstAmount: data.igstAmount ?? null,
      testCertificateNumber: data.testCertificateNumber ?? null,
    };
    this.invoiceLinesList.set(id, newLine);
    return newLine;
  }

  // ===== FINANCE: Chart of Accounts =====
  async getChartOfAccounts(): Promise<ChartOfAccount[]> {
    return Array.from(this.chartOfAccountsList.values());
  }

  async getChartOfAccount(id: string): Promise<ChartOfAccount | undefined> {
    return this.chartOfAccountsList.get(id);
  }

  async getChartOfAccountByCode(code: string): Promise<ChartOfAccount | undefined> {
    return Array.from(this.chartOfAccountsList.values()).find(acc => acc.accountCode === code);
  }

  async createChartOfAccount(data: InsertChartOfAccount): Promise<ChartOfAccount> {
    const id = `acc-${Date.now()}`;
    const newAccount: ChartOfAccount = {
      id,
      accountCode: data.accountCode,
      accountName: data.accountName,
      accountType: data.accountType,
      parentAccountId: data.parentAccountId ?? null,
      level: data.level ?? 1,
      isGroup: data.isGroup ?? false,
      isSystemAccount: data.isSystemAccount ?? false,
      currency: data.currency ?? "INR",
      isActive: data.isActive ?? true,
      description: data.description ?? null,
      createdAt: new Date(),
    };
    this.chartOfAccountsList.set(id, newAccount);
    return newAccount;
  }

  async updateChartOfAccount(id: string, data: Partial<InsertChartOfAccount>): Promise<ChartOfAccount | undefined> {
    const existing = this.chartOfAccountsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.chartOfAccountsList.set(id, updated);
    return updated;
  }

  // ===== FINANCE: Journal Entries =====
  async getJournalEntries(): Promise<JournalEntry[]> {
    return Array.from(this.journalEntriesList.values());
  }

  async getJournalEntry(id: string): Promise<JournalEntry | undefined> {
    return this.journalEntriesList.get(id);
  }

  async getJournalEntryByNumber(number: string): Promise<JournalEntry | undefined> {
    return Array.from(this.journalEntriesList.values()).find(je => je.entryNumber === number);
  }

  async createJournalEntry(data: InsertJournalEntry): Promise<JournalEntry> {
    const id = `je-${Date.now()}`;
    const newEntry: JournalEntry = {
      id,
      entryNumber: data.entryNumber,
      entryDate: data.entryDate,
      fiscalYearId: data.fiscalYearId ?? null,
      entryType: data.entryType,
      reference: data.reference ?? null,
      sourceType: data.sourceType ?? null,
      sourceId: data.sourceId ?? null,
      narration: data.narration,
      totalDebit: data.totalDebit ?? "0",
      totalCredit: data.totalCredit ?? "0",
      status: data.status ?? "DRAFT",
      postedBy: data.postedBy ?? null,
      postedDate: data.postedDate ?? null,
      createdBy: data.createdBy ?? null,
      createdAt: new Date(),
    };
    this.journalEntriesList.set(id, newEntry);
    return newEntry;
  }

  async updateJournalEntry(id: string, data: Partial<InsertJournalEntry>): Promise<JournalEntry | undefined> {
    const existing = this.journalEntriesList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.journalEntriesList.set(id, updated);
    return updated;
  }

  // ===== FINANCE: Journal Entry Lines =====
  async getJournalEntryLines(journalEntryId: string): Promise<JournalEntryLine[]> {
    return Array.from(this.journalEntryLinesList.values()).filter(line => line.journalEntryId === journalEntryId);
  }

  async createJournalEntryLine(data: InsertJournalEntryLine): Promise<JournalEntryLine> {
    const id = `jel-${Date.now()}`;
    const newLine: JournalEntryLine = {
      id,
      journalEntryId: data.journalEntryId,
      lineNumber: data.lineNumber,
      accountId: data.accountId,
      debitAmount: data.debitAmount ?? "0",
      creditAmount: data.creditAmount ?? "0",
      partyId: data.partyId ?? null,
      narration: data.narration ?? null,
      costCenterId: data.costCenterId ?? null,
    };
    this.journalEntryLinesList.set(id, newLine);
    return newLine;
  }

  // ===== FINANCE: Payables (AP) =====
  async getPayables(): Promise<Payable[]> {
    return Array.from(this.payablesList.values());
  }

  async getPayable(id: string): Promise<Payable | undefined> {
    return this.payablesList.get(id);
  }

  async getPayablesBySupplier(supplierId: string): Promise<Payable[]> {
    return Array.from(this.payablesList.values()).filter(p => p.supplierId === supplierId);
  }

  async createPayable(data: InsertPayable): Promise<Payable> {
    const id = `pay-${Date.now()}`;
    const newPayable: Payable = {
      id,
      supplierId: data.supplierId,
      invoiceNumber: data.invoiceNumber,
      invoiceDate: data.invoiceDate,
      dueDate: data.dueDate,
      grnId: data.grnId ?? null,
      purchaseOrderId: data.purchaseOrderId ?? null,
      invoiceAmount: data.invoiceAmount,
      paidAmount: data.paidAmount ?? "0",
      balanceAmount: data.balanceAmount,
      tdsApplicable: data.tdsApplicable ?? false,
      tdsSection: data.tdsSection ?? null,
      tdsRate: data.tdsRate ?? null,
      tdsAmount: data.tdsAmount ?? "0",
      status: data.status ?? "OPEN",
      createdAt: new Date(),
    };
    this.payablesList.set(id, newPayable);
    return newPayable;
  }

  async updatePayable(id: string, data: Partial<InsertPayable>): Promise<Payable | undefined> {
    const existing = this.payablesList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.payablesList.set(id, updated);
    return updated;
  }

  // ===== FINANCE: Receivables (AR) =====
  async getReceivables(): Promise<Receivable[]> {
    return Array.from(this.receivablesList.values());
  }

  async getReceivable(id: string): Promise<Receivable | undefined> {
    return this.receivablesList.get(id);
  }

  async getReceivablesByCustomer(customerId: string): Promise<Receivable[]> {
    return Array.from(this.receivablesList.values()).filter(r => r.customerId === customerId);
  }

  async createReceivable(data: InsertReceivable): Promise<Receivable> {
    const id = `rec-${Date.now()}`;
    const newReceivable: Receivable = {
      id,
      customerId: data.customerId,
      invoiceId: data.invoiceId,
      invoiceNumber: data.invoiceNumber,
      invoiceDate: data.invoiceDate,
      dueDate: data.dueDate,
      invoiceAmount: data.invoiceAmount,
      receivedAmount: data.receivedAmount ?? "0",
      balanceAmount: data.balanceAmount,
      tcsApplicable: data.tcsApplicable ?? false,
      tcsRate: data.tcsRate ?? null,
      tcsAmount: data.tcsAmount ?? "0",
      status: data.status ?? "OPEN",
      createdAt: new Date(),
    };
    this.receivablesList.set(id, newReceivable);
    return newReceivable;
  }

  async updateReceivable(id: string, data: Partial<InsertReceivable>): Promise<Receivable | undefined> {
    const existing = this.receivablesList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.receivablesList.set(id, updated);
    return updated;
  }

  // ===== FINANCE: GST Returns =====
  async getGstReturns(): Promise<GstReturn[]> {
    return Array.from(this.gstReturnsList.values());
  }

  async getGstReturn(id: string): Promise<GstReturn | undefined> {
    return this.gstReturnsList.get(id);
  }

  async createGstReturn(data: InsertGstReturn): Promise<GstReturn> {
    const id = `gstr-${Date.now()}`;
    const newReturn: GstReturn = {
      id,
      returnType: data.returnType,
      returnPeriod: data.returnPeriod,
      fiscalYearId: data.fiscalYearId ?? null,
      taxableValue: data.taxableValue ?? "0",
      cgstAmount: data.cgstAmount ?? "0",
      sgstAmount: data.sgstAmount ?? "0",
      igstAmount: data.igstAmount ?? "0",
      cessAmount: data.cessAmount ?? "0",
      totalTaxAmount: data.totalTaxAmount ?? "0",
      filingDate: data.filingDate ?? null,
      acknowledgementNumber: data.acknowledgementNumber ?? null,
      status: data.status ?? "DRAFT",
      createdAt: new Date(),
    };
    this.gstReturnsList.set(id, newReturn);
    return newReturn;
  }

  async updateGstReturn(id: string, data: Partial<InsertGstReturn>): Promise<GstReturn | undefined> {
    const existing = this.gstReturnsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.gstReturnsList.set(id, updated);
    return updated;
  }

  // ===== FINANCE: Payments =====
  async getPayments(): Promise<Payment[]> {
    return Array.from(this.paymentsList.values());
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.paymentsList.get(id);
  }

  async getPaymentByNumber(number: string): Promise<Payment | undefined> {
    return Array.from(this.paymentsList.values()).find(p => p.paymentNumber === number);
  }

  async createPayment(data: InsertPayment): Promise<Payment> {
    const id = `pmt-${Date.now()}`;
    const newPayment: Payment = {
      id,
      paymentNumber: data.paymentNumber,
      paymentDate: data.paymentDate,
      paymentType: data.paymentType,
      partyId: data.partyId,
      paymentMode: data.paymentMode,
      bankAccountId: data.bankAccountId ?? null,
      chequeNumber: data.chequeNumber ?? null,
      chequeDate: data.chequeDate ?? null,
      transactionRef: data.transactionRef ?? null,
      amount: data.amount,
      tdsAmount: data.tdsAmount ?? "0",
      netAmount: data.netAmount,
      status: data.status ?? "DRAFT",
      narration: data.narration ?? null,
      createdBy: data.createdBy ?? null,
      createdAt: new Date(),
    };
    this.paymentsList.set(id, newPayment);
    return newPayment;
  }

  async updatePayment(id: string, data: Partial<InsertPayment>): Promise<Payment | undefined> {
    const existing = this.paymentsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.paymentsList.set(id, updated);
    return updated;
  }

  // ===== FINANCE: Payment Allocations =====
  async getPaymentAllocations(paymentId: string): Promise<PaymentAllocation[]> {
    return Array.from(this.paymentAllocationsList.values()).filter(pa => pa.paymentId === paymentId);
  }

  async createPaymentAllocation(data: InsertPaymentAllocation): Promise<PaymentAllocation> {
    const id = `pall-${Date.now()}`;
    const newAllocation: PaymentAllocation = {
      id,
      paymentId: data.paymentId,
      documentType: data.documentType,
      documentId: data.documentId,
      allocatedAmount: data.allocatedAmount,
    };
    this.paymentAllocationsList.set(id, newAllocation);
    return newAllocation;
  }

  // ===== PHASE 8: CMMS - Equipment =====
  async getEquipment(): Promise<Equipment[]> {
    return Array.from(this.equipmentList.values());
  }

  async getEquipmentById(id: string): Promise<Equipment | undefined> {
    return this.equipmentList.get(id);
  }

  async getEquipmentByCode(code: string): Promise<Equipment | undefined> {
    return Array.from(this.equipmentList.values()).find(eq => eq.equipmentCode === code);
  }

  async createEquipment(data: InsertEquipment): Promise<Equipment> {
    const id = `eqp-${Date.now()}`;
    const newEquipment: Equipment = {
      id,
      equipmentCode: data.equipmentCode,
      equipmentName: data.equipmentName,
      equipmentType: data.equipmentType,
      manufacturer: data.manufacturer ?? null,
      model: data.model ?? null,
      serialNumber: data.serialNumber ?? null,
      workCenterId: data.workCenterId ?? null,
      plantId: data.plantId,
      installationDate: data.installationDate ?? null,
      warrantyExpiryDate: data.warrantyExpiryDate ?? null,
      criticality: data.criticality ?? "MEDIUM",
      status: data.status ?? "OPERATIONAL",
      isActive: data.isActive ?? true,
    };
    this.equipmentList.set(id, newEquipment);
    return newEquipment;
  }

  async updateEquipment(id: string, data: Partial<InsertEquipment>): Promise<Equipment | undefined> {
    const existing = this.equipmentList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.equipmentList.set(id, updated);
    return updated;
  }

  // ===== PHASE 8: CMMS - Maintenance Work Orders =====
  async getMaintenanceWorkOrders(): Promise<MaintenanceWorkOrder[]> {
    return Array.from(this.maintenanceWorkOrdersList.values());
  }

  async getMaintenanceWorkOrder(id: string): Promise<MaintenanceWorkOrder | undefined> {
    return this.maintenanceWorkOrdersList.get(id);
  }

  async getMaintenanceWorkOrderByNumber(number: string): Promise<MaintenanceWorkOrder | undefined> {
    return Array.from(this.maintenanceWorkOrdersList.values()).find(mwo => mwo.workOrderNumber === number);
  }

  async getMaintenanceWorkOrdersByEquipment(equipmentId: string): Promise<MaintenanceWorkOrder[]> {
    return Array.from(this.maintenanceWorkOrdersList.values()).filter(mwo => mwo.equipmentId === equipmentId);
  }

  async createMaintenanceWorkOrder(data: InsertMaintenanceWorkOrder): Promise<MaintenanceWorkOrder> {
    const id = `mwo-${Date.now()}`;
    const newMWO: MaintenanceWorkOrder = {
      id,
      workOrderNumber: data.workOrderNumber,
      equipmentId: data.equipmentId,
      workOrderType: data.workOrderType,
      priority: data.priority ?? "MEDIUM",
      reportedDate: data.reportedDate,
      reportedBy: data.reportedBy ?? null,
      problemDescription: data.problemDescription ?? null,
      plannedStartDate: data.plannedStartDate ?? null,
      plannedEndDate: data.plannedEndDate ?? null,
      estimatedHours: data.estimatedHours ?? null,
      actualStartDate: data.actualStartDate ?? null,
      actualEndDate: data.actualEndDate ?? null,
      actualHours: data.actualHours ?? null,
      workPerformed: data.workPerformed ?? null,
      rootCause: data.rootCause ?? null,
      laborCost: data.laborCost ?? "0",
      partsCost: data.partsCost ?? "0",
      externalCost: data.externalCost ?? "0",
      totalCost: data.totalCost ?? "0",
      assignedTo: data.assignedTo ?? null,
      status: data.status ?? "OPEN",
      completedBy: data.completedBy ?? null,
      createdAt: new Date(),
    };
    this.maintenanceWorkOrdersList.set(id, newMWO);
    return newMWO;
  }

  async updateMaintenanceWorkOrder(id: string, data: Partial<InsertMaintenanceWorkOrder>): Promise<MaintenanceWorkOrder | undefined> {
    const existing = this.maintenanceWorkOrdersList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.maintenanceWorkOrdersList.set(id, updated);
    return updated;
  }

  // ===== PHASE 8: CMMS - Spare Parts =====
  async getSpareParts(): Promise<SparePart[]> {
    return Array.from(this.sparePartsList.values());
  }

  async getSparePart(id: string): Promise<SparePart | undefined> {
    return this.sparePartsList.get(id);
  }

  async getSparePartByCode(code: string): Promise<SparePart | undefined> {
    return Array.from(this.sparePartsList.values()).find(sp => sp.partCode === code);
  }

  async createSparePart(data: InsertSparePart): Promise<SparePart> {
    const id = `sp-${Date.now()}`;
    const newPart: SparePart = {
      id,
      partCode: data.partCode,
      partName: data.partName,
      category: data.category ?? null,
      equipmentId: data.equipmentId ?? null,
      reorderLevel: data.reorderLevel ?? 0,
      stockQuantity: data.stockQuantity ?? 0,
      unitCost: data.unitCost ?? null,
      warehouseId: data.warehouseId ?? null,
      isActive: data.isActive ?? true,
    };
    this.sparePartsList.set(id, newPart);
    return newPart;
  }

  async updateSparePart(id: string, data: Partial<InsertSparePart>): Promise<SparePart | undefined> {
    const existing = this.sparePartsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.sparePartsList.set(id, updated);
    return updated;
  }

  // ===== PHASE 8: APS - Scheduling Resources =====
  async getSchedulingResources(): Promise<SchedulingResource[]> {
    return Array.from(this.schedulingResourcesList.values());
  }

  async getSchedulingResource(id: string): Promise<SchedulingResource | undefined> {
    return this.schedulingResourcesList.get(id);
  }

  async getSchedulingResourceByCode(code: string): Promise<SchedulingResource | undefined> {
    return Array.from(this.schedulingResourcesList.values()).find(sr => sr.resourceCode === code);
  }

  async createSchedulingResource(data: InsertSchedulingResource): Promise<SchedulingResource> {
    const id = `sr-${Date.now()}`;
    const newResource: SchedulingResource = {
      id,
      resourceCode: data.resourceCode,
      resourceName: data.resourceName,
      resourceType: data.resourceType,
      linkedId: data.linkedId ?? null,
      plantId: data.plantId,
      availableHoursPerDay: data.availableHoursPerDay ?? "8",
      efficiencyFactor: data.efficiencyFactor ?? "1",
      maxConcurrentJobs: data.maxConcurrentJobs ?? 1,
      setupTimeMinutes: data.setupTimeMinutes ?? 0,
      isActive: data.isActive ?? true,
    };
    this.schedulingResourcesList.set(id, newResource);
    return newResource;
  }

  async updateSchedulingResource(id: string, data: Partial<InsertSchedulingResource>): Promise<SchedulingResource | undefined> {
    const existing = this.schedulingResourcesList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.schedulingResourcesList.set(id, updated);
    return updated;
  }

  async deleteSchedulingResource(id: string): Promise<void> {
    this.schedulingResourcesList.delete(id);
  }

  // ===== PHASE 8: APS - Production Schedule =====
  async getProductionSchedules(): Promise<ProductionSchedule[]> {
    return Array.from(this.productionScheduleList.values());
  }

  async getProductionSchedule(id: string): Promise<ProductionSchedule | undefined> {
    return this.productionScheduleList.get(id);
  }

  async getProductionSchedulesByDate(date: string): Promise<ProductionSchedule[]> {
    return Array.from(this.productionScheduleList.values()).filter(ps => ps.scheduleDate === date);
  }

  async getProductionSchedulesByWorkOrder(workOrderId: string): Promise<ProductionSchedule[]> {
    return Array.from(this.productionScheduleList.values()).filter(ps => ps.workOrderId === workOrderId);
  }

  async createProductionSchedule(data: InsertProductionSchedule): Promise<ProductionSchedule> {
    const id = `ps-${Date.now()}`;
    const newSchedule: ProductionSchedule = {
      id,
      scheduleDate: data.scheduleDate,
      workOrderId: data.workOrderId,
      jobCardId: data.jobCardId ?? null,
      resourceId: data.resourceId,
      scheduledStartTime: data.scheduledStartTime,
      scheduledEndTime: data.scheduledEndTime,
      scheduledQuantity: data.scheduledQuantity,
      actualStartTime: data.actualStartTime ?? null,
      actualEndTime: data.actualEndTime ?? null,
      actualQuantity: data.actualQuantity ?? 0,
      status: data.status ?? "SCHEDULED",
      delayReason: data.delayReason ?? null,
      sequence: data.sequence ?? 1,
    };
    this.productionScheduleList.set(id, newSchedule);
    return newSchedule;
  }

  async updateProductionSchedule(id: string, data: Partial<InsertProductionSchedule>): Promise<ProductionSchedule | undefined> {
    const existing = this.productionScheduleList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.productionScheduleList.set(id, updated);
    return updated;
  }

  async deleteProductionSchedule(id: string): Promise<void> {
    this.productionScheduleList.delete(id);
  }

  // ===== PHASE 8: Tool Room - Die Repair Requests =====
  async getDieRepairRequests(): Promise<DieRepairRequest[]> {
    return Array.from(this.dieRepairRequestsList.values());
  }

  async getDieRepairRequest(id: string): Promise<DieRepairRequest | undefined> {
    return this.dieRepairRequestsList.get(id);
  }

  async getDieRepairRequestByNumber(number: string): Promise<DieRepairRequest | undefined> {
    return Array.from(this.dieRepairRequestsList.values()).find(drr => drr.requestNumber === number);
  }

  async getDieRepairRequestsByDie(dieId: string): Promise<DieRepairRequest[]> {
    return Array.from(this.dieRepairRequestsList.values()).filter(drr => drr.dieId === dieId);
  }

  async createDieRepairRequest(data: InsertDieRepairRequest): Promise<DieRepairRequest> {
    const id = `drr-${Date.now()}`;
    const newRequest: DieRepairRequest = {
      id,
      requestNumber: data.requestNumber,
      dieId: data.dieId,
      requestDate: data.requestDate,
      requestedBy: data.requestedBy ?? null,
      repairType: data.repairType,
      problemDescription: data.problemDescription,
      urgency: data.urgency ?? "NORMAL",
      assessmentNotes: data.assessmentNotes ?? null,
      estimatedCost: data.estimatedCost ?? null,
      estimatedDays: data.estimatedDays ?? null,
      actualCost: data.actualCost ?? null,
      completionDate: data.completionDate ?? null,
      repairNotes: data.repairNotes ?? null,
      postRepairShots: data.postRepairShots ?? null,
      status: data.status ?? "PENDING",
      approvedBy: data.approvedBy ?? null,
      approvedDate: data.approvedDate ?? null,
      createdAt: new Date(),
    };
    this.dieRepairRequestsList.set(id, newRequest);
    return newRequest;
  }

  async updateDieRepairRequest(id: string, data: Partial<InsertDieRepairRequest>): Promise<DieRepairRequest | undefined> {
    const existing = this.dieRepairRequestsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.dieRepairRequestsList.set(id, updated);
    return updated;
  }

  // ===== PHASE 8: Tool Room - Die Movements =====
  async getDieMovements(): Promise<DieMovement[]> {
    return Array.from(this.dieMovementsList.values());
  }

  async getDieMovementsByDie(dieId: string): Promise<DieMovement[]> {
    return Array.from(this.dieMovementsList.values()).filter(dm => dm.dieId === dieId);
  }

  async createDieMovement(data: InsertDieMovement): Promise<DieMovement> {
    const id = `dm-${Date.now()}`;
    const newMovement: DieMovement = {
      id,
      dieId: data.dieId,
      movementDate: data.movementDate ?? new Date(),
      movementType: data.movementType,
      fromLocationId: data.fromLocationId ?? null,
      toLocationId: data.toLocationId ?? null,
      fromWorkCenterId: data.fromWorkCenterId ?? null,
      toWorkCenterId: data.toWorkCenterId ?? null,
      jobCardId: data.jobCardId ?? null,
      shotsAtMovement: data.shotsAtMovement ?? 0,
      movedBy: data.movedBy ?? null,
      remarks: data.remarks ?? null,
    };
    this.dieMovementsList.set(id, newMovement);
    return newMovement;
  }

  // ===== PHASE 8: EHS - Safety Incidents =====
  async getSafetyIncidents(): Promise<SafetyIncident[]> {
    return Array.from(this.safetyIncidentsList.values());
  }

  async getSafetyIncident(id: string): Promise<SafetyIncident | undefined> {
    return this.safetyIncidentsList.get(id);
  }

  async getSafetyIncidentByNumber(number: string): Promise<SafetyIncident | undefined> {
    return Array.from(this.safetyIncidentsList.values()).find(si => si.incidentNumber === number);
  }

  async createSafetyIncident(data: InsertSafetyIncident): Promise<SafetyIncident> {
    const id = `si-${Date.now()}`;
    const newIncident: SafetyIncident = {
      id,
      incidentNumber: data.incidentNumber,
      incidentDate: data.incidentDate,
      plantId: data.plantId,
      locationDescription: data.locationDescription ?? null,
      workCenterId: data.workCenterId ?? null,
      incidentType: data.incidentType,
      category: data.category ?? null,
      description: data.description,
      immediateAction: data.immediateAction ?? null,
      reportedBy: data.reportedBy ?? null,
      involvedPersonId: data.involvedPersonId ?? null,
      involvedPersonType: data.involvedPersonType ?? null,
      injuryDescription: data.injuryDescription ?? null,
      investigationNotes: data.investigationNotes ?? null,
      rootCause: data.rootCause ?? null,
      correctiveAction: data.correctiveAction ?? null,
      preventiveAction: data.preventiveAction ?? null,
      status: data.status ?? "REPORTED",
      closedDate: data.closedDate ?? null,
      closedBy: data.closedBy ?? null,
      createdAt: new Date(),
    };
    this.safetyIncidentsList.set(id, newIncident);
    return newIncident;
  }

  async updateSafetyIncident(id: string, data: Partial<InsertSafetyIncident>): Promise<SafetyIncident | undefined> {
    const existing = this.safetyIncidentsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.safetyIncidentsList.set(id, updated);
    return updated;
  }

  // ===== PHASE 8: EHS - Safety Training =====
  async getSafetyTrainings(): Promise<SafetyTraining[]> {
    return Array.from(this.safetyTrainingList.values());
  }

  async getSafetyTraining(id: string): Promise<SafetyTraining | undefined> {
    return this.safetyTrainingList.get(id);
  }

  async createSafetyTraining(data: InsertSafetyTraining): Promise<SafetyTraining> {
    const id = `st-${Date.now()}`;
    const newTraining: SafetyTraining = {
      id,
      trainingCode: data.trainingCode,
      trainingName: data.trainingName,
      trainingType: data.trainingType,
      description: data.description ?? null,
      durationHours: data.durationHours ?? null,
      validityMonths: data.validityMonths ?? null,
      isActive: data.isActive ?? true,
    };
    this.safetyTrainingList.set(id, newTraining);
    return newTraining;
  }

  async updateSafetyTraining(id: string, data: Partial<InsertSafetyTraining>): Promise<SafetyTraining | undefined> {
    const existing = this.safetyTrainingList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.safetyTrainingList.set(id, updated);
    return updated;
  }

  // ===== PHASE 8: EHS - Employee Training Records =====
  async getEmployeeTrainingRecords(): Promise<EmployeeTrainingRecord[]> {
    return Array.from(this.employeeTrainingRecordsList.values());
  }

  async getEmployeeTrainingRecordsByEmployee(employeeId: string): Promise<EmployeeTrainingRecord[]> {
    return Array.from(this.employeeTrainingRecordsList.values()).filter(etr => etr.employeeId === employeeId);
  }

  async createEmployeeTrainingRecord(data: InsertEmployeeTrainingRecord): Promise<EmployeeTrainingRecord> {
    const id = `etr-${Date.now()}`;
    const newRecord: EmployeeTrainingRecord = {
      id,
      employeeId: data.employeeId,
      trainingId: data.trainingId,
      trainingDate: data.trainingDate,
      expiryDate: data.expiryDate ?? null,
      conductedBy: data.conductedBy ?? null,
      score: data.score ?? null,
      certificateNumber: data.certificateNumber ?? null,
      status: data.status ?? "VALID",
    };
    this.employeeTrainingRecordsList.set(id, newRecord);
    return newRecord;
  }

  async updateEmployeeTrainingRecord(id: string, data: Partial<InsertEmployeeTrainingRecord>): Promise<EmployeeTrainingRecord | undefined> {
    const existing = this.employeeTrainingRecordsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.employeeTrainingRecordsList.set(id, updated);
    return updated;
  }

  // ===== PHASE 9: Customer Portal - Portal Users =====
  async getCustomerPortalUsers(): Promise<CustomerPortalUser[]> {
    return Array.from(this.customerPortalUsersList.values());
  }

  async getCustomerPortalUser(id: string): Promise<CustomerPortalUser | undefined> {
    return this.customerPortalUsersList.get(id);
  }

  async getCustomerPortalUserByUsername(username: string): Promise<CustomerPortalUser | undefined> {
    return Array.from(this.customerPortalUsersList.values()).find(u => u.username === username);
  }

  async getCustomerPortalUsersByCustomer(customerId: string): Promise<CustomerPortalUser[]> {
    return Array.from(this.customerPortalUsersList.values()).filter(u => u.customerId === customerId);
  }

  async createCustomerPortalUser(data: InsertCustomerPortalUser): Promise<CustomerPortalUser> {
    const id = `cpu-${Date.now()}`;
    const newUser: CustomerPortalUser = {
      id,
      customerId: data.customerId,
      username: data.username,
      password: data.password,
      email: data.email,
      name: data.name,
      designation: data.designation ?? null,
      phone: data.phone ?? null,
      isActive: data.isActive ?? true,
      lastLoginAt: null,
      createdAt: new Date(),
    };
    this.customerPortalUsersList.set(id, newUser);
    return newUser;
  }

  async updateCustomerPortalUser(id: string, data: Partial<InsertCustomerPortalUser>): Promise<CustomerPortalUser | undefined> {
    const existing = this.customerPortalUsersList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.customerPortalUsersList.set(id, updated);
    return updated;
  }

  // ===== PHASE 9: Customer Portal - Complaints =====
  async getCustomerComplaints(): Promise<CustomerComplaint[]> {
    return Array.from(this.customerComplaintsList.values());
  }

  async getCustomerComplaint(id: string): Promise<CustomerComplaint | undefined> {
    return this.customerComplaintsList.get(id);
  }

  async getCustomerComplaintByNumber(number: string): Promise<CustomerComplaint | undefined> {
    return Array.from(this.customerComplaintsList.values()).find(c => c.complaintNumber === number);
  }

  async getCustomerComplaintsByCustomer(customerId: string): Promise<CustomerComplaint[]> {
    return Array.from(this.customerComplaintsList.values()).filter(c => c.customerId === customerId);
  }

  async createCustomerComplaint(data: InsertCustomerComplaint): Promise<CustomerComplaint> {
    const id = `cc-${Date.now()}`;
    const newComplaint: CustomerComplaint = {
      id,
      complaintNumber: data.complaintNumber,
      customerId: data.customerId,
      portalUserId: data.portalUserId ?? null,
      salesOrderId: data.salesOrderId ?? null,
      invoiceId: data.invoiceId ?? null,
      complaintDate: data.complaintDate,
      category: data.category,
      priority: data.priority ?? "MEDIUM",
      subject: data.subject,
      description: data.description,
      attachmentUrl: data.attachmentUrl ?? null,
      assignedTo: data.assignedTo ?? null,
      resolution: data.resolution ?? null,
      resolvedDate: data.resolvedDate ?? null,
      customerFeedback: data.customerFeedback ?? null,
      status: data.status ?? "OPEN",
      createdAt: new Date(),
    };
    this.customerComplaintsList.set(id, newComplaint);
    return newComplaint;
  }

  async updateCustomerComplaint(id: string, data: Partial<InsertCustomerComplaint>): Promise<CustomerComplaint | undefined> {
    const existing = this.customerComplaintsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.customerComplaintsList.set(id, updated);
    return updated;
  }

  // ===== PHASE 9: Additional Portal Helpers =====
  async getSalesOrdersByCustomer(customerId: string): Promise<SalesOrder[]> {
    return Array.from(this.salesOrders.values()).filter(so => so.customerId === customerId);
  }

  async getDispatchNotesByCustomer(customerId: string): Promise<DispatchNote[]> {
    return Array.from(this.dispatchNotesList.values()).filter(dn => dn.customerId === customerId);
  }

  async getInvoicesByCustomer(customerId: string): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).filter(inv => inv.customerId === customerId);
  }

  async getDiesByCustomer(customerId: string): Promise<Die[]> {
    return Array.from(this.dies.values()).filter(die => die.customerId === customerId);
  }

  async getTestCertificatesBySalesOrder(salesOrderId: string): Promise<TestCertificate[]> {
    return Array.from(this.testCertificatesList.values()).filter(tc => tc.salesOrderId === salesOrderId);
  }

  // ===== Bill of Materials =====
  async getBillOfMaterials(): Promise<BillOfMaterial[]> {
    return Array.from(this.billOfMaterialsList.values());
  }

  async getBillOfMaterialsByProduct(productId: string): Promise<BillOfMaterial[]> {
    return Array.from(this.billOfMaterialsList.values()).filter(bom => bom.productId === productId);
  }

  async createBillOfMaterial(data: InsertBillOfMaterial): Promise<BillOfMaterial> {
    const id = `bom-${Date.now()}`;
    const newBom: BillOfMaterial = {
      id,
      productId: data.productId,
      lineNumber: data.lineNumber,
      componentType: data.componentType,
      materialId: data.materialId ?? null,
      description: data.description ?? null,
      quantity: data.quantity,
      uom: data.uom,
      scrapFactor: data.scrapFactor ?? "0",
      isPhantom: data.isPhantom ?? false,
      remarks: data.remarks ?? null,
      isActive: data.isActive ?? true,
      sourceType: data.sourceType ?? "MANUAL",
      setupSheetItemId: data.setupSheetItemId ?? null,
      routingOperationId: data.routingOperationId ?? null,
      unitRate: data.unitRate ?? null,
      totalCost: data.totalCost ?? null,
    };
    this.billOfMaterialsList.set(id, newBom);
    return newBom;
  }

  async updateBillOfMaterial(id: string, data: Partial<InsertBillOfMaterial>): Promise<BillOfMaterial | undefined> {
    const existing = this.billOfMaterialsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.billOfMaterialsList.set(id, updated);
    return updated;
  }

  async deleteBillOfMaterial(id: string): Promise<void> {
    this.billOfMaterialsList.delete(id);
  }

  // ===== Routing Operations =====
  async getRoutingOperations(): Promise<RoutingOperation[]> {
    return Array.from(this.routingOperationsList.values());
  }

  async getRoutingOperationsByProduct(productId: string): Promise<RoutingOperation[]> {
    return Array.from(this.routingOperationsList.values()).filter(op => op.productId === productId);
  }

  async createRoutingOperation(data: InsertRoutingOperation): Promise<RoutingOperation> {
    const id = `ro-${Date.now()}`;
    const newOp: RoutingOperation = {
      id,
      productId: data.productId,
      operationNumber: data.operationNumber,
      operationName: data.operationName,
      operationType: data.operationType,
      workCenterId: data.workCenterId ?? null,
      dieId: data.dieId ?? null,
      setupTimeMinutes: data.setupTimeMinutes ?? 0,
      cycleTimeSeconds: data.cycleTimeSeconds ?? null,
      waitTimeMinutes: data.waitTimeMinutes ?? 0,
      moveTimeMinutes: data.moveTimeMinutes ?? 0,
      dieRequired: data.dieRequired ?? false,
      operatorSkillLevel: data.operatorSkillLevel ?? null,
      inspectionRequired: data.inspectionRequired ?? false,
      inspectionType: data.inspectionType ?? null,
      instructions: data.instructions ?? null,
      safetyNotes: data.safetyNotes ?? null,
      isActive: data.isActive ?? true,
      processCategory: data.processCategory ?? null,
      stageNumber: data.stageNumber ?? 1,
      toolType: data.toolType ?? null,
      toolName: data.toolName ?? null,
      subcontracted: data.subcontracted ?? false,
      subcontractorId: data.subcontractorId ?? null,
      surfaceFinishType: data.surfaceFinishType ?? null,
      processParameters: data.processParameters ?? null,
      estimatedCostPerPiece: data.estimatedCostPerPiece ?? null,
    };
    this.routingOperationsList.set(id, newOp);
    return newOp;
  }

  async updateRoutingOperation(id: string, data: Partial<InsertRoutingOperation>): Promise<RoutingOperation | undefined> {
    const existing = this.routingOperationsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.routingOperationsList.set(id, updated);
    return updated;
  }

  async deleteRoutingOperation(id: string): Promise<void> {
    this.routingOperationsList.delete(id);
  }

  // ===== Product Setup Sheets =====
  async getProductSetupSheets(productId: string): Promise<ProductSetupSheet[]> {
    return db.select().from(productSetupSheets).where(eq(productSetupSheets.productId, productId));
  }

  async getSetupSheet(id: string): Promise<ProductSetupSheet | undefined> {
    const [sheet] = await db.select().from(productSetupSheets).where(eq(productSetupSheets.id, id));
    return sheet;
  }

  async createSetupSheet(data: InsertProductSetupSheet): Promise<ProductSetupSheet> {
    const [created] = await db.insert(productSetupSheets).values(data).returning();
    return created;
  }

  async updateSetupSheet(id: string, data: Partial<InsertProductSetupSheet>): Promise<ProductSetupSheet | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(productSetupSheets).set({ ...filtered, updatedAt: new Date() }).where(eq(productSetupSheets.id, id)).returning();
    return updated;
  }

  async deleteSetupSheet(id: string): Promise<void> {
    await db.delete(productSetupSheets).where(eq(productSetupSheets.id, id));
  }

  // ===== Setup Sheet Items =====
  async getSetupSheetItems(setupSheetId: string): Promise<SetupSheetItem[]> {
    return db.select().from(setupSheetItems).where(eq(setupSheetItems.setupSheetId, setupSheetId));
  }

  async createSetupSheetItem(data: InsertSetupSheetItem): Promise<SetupSheetItem> {
    const [created] = await db.insert(setupSheetItems).values(data).returning();
    return created;
  }

  async updateSetupSheetItem(id: string, data: Partial<InsertSetupSheetItem>): Promise<SetupSheetItem | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(setupSheetItems).set(filtered).where(eq(setupSheetItems.id, id)).returning();
    return updated;
  }

  async deleteSetupSheetItem(id: string): Promise<void> {
    await db.delete(setupSheetItems).where(eq(setupSheetItems.id, id));
  }

  // ===== Inspection Characteristics =====
  async getInspectionCharacteristics(): Promise<InspectionCharacteristic[]> {
    return Array.from(this.inspectionCharacteristicsList.values());
  }

  async getInspectionCharacteristicsByProduct(productId: string): Promise<InspectionCharacteristic[]> {
    return Array.from(this.inspectionCharacteristicsList.values()).filter(ic => ic.productId === productId);
  }

  async createInspectionCharacteristic(data: InsertInspectionCharacteristic): Promise<InspectionCharacteristic> {
    const id = `ic-${Date.now()}`;
    const newChar: InspectionCharacteristic = {
      id,
      productId: data.productId,
      characteristicNumber: data.characteristicNumber,
      characteristicName: data.characteristicName,
      characteristicType: data.characteristicType,
      nominalValue: data.nominalValue ?? null,
      upperLimit: data.upperLimit ?? null,
      lowerLimit: data.lowerLimit ?? null,
      uom: data.uom ?? null,
      inspectionMethod: data.inspectionMethod ?? null,
      sampleSize: data.sampleSize ?? null,
      aqlLevel: data.aqlLevel ?? null,
      isCritical: data.isCritical ?? false,
      isMajor: data.isMajor ?? false,
      requiresRecording: data.requiresRecording ?? true,
      measuringEquipment: data.measuringEquipment ?? null,
      gaugeName: data.gaugeName ?? null,
      remarks: data.remarks ?? null,
      isActive: data.isActive ?? true,
    };
    this.inspectionCharacteristicsList.set(id, newChar);
    return newChar;
  }

  async updateInspectionCharacteristic(id: string, data: Partial<InsertInspectionCharacteristic>): Promise<InspectionCharacteristic | undefined> {
    const existing = this.inspectionCharacteristicsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.inspectionCharacteristicsList.set(id, updated);
    return updated;
  }

  async deleteInspectionCharacteristic(id: string): Promise<void> {
    this.inspectionCharacteristicsList.delete(id);
  }

  // ===== Customer Product Settings =====
  async getCustomerProductSettings(): Promise<CustomerProductSetting[]> {
    return Array.from(this.customerProductSettingsList.values());
  }

  async getCustomerProductSettingsByCustomer(customerId: string): Promise<CustomerProductSetting[]> {
    return Array.from(this.customerProductSettingsList.values()).filter(cps => cps.customerId === customerId);
  }

  async getCustomerProductSettingsByProduct(productId: string): Promise<CustomerProductSetting[]> {
    return Array.from(this.customerProductSettingsList.values()).filter(cps => cps.productId === productId);
  }

  async getCustomerProductSetting(customerId: string, productId: string): Promise<CustomerProductSetting | undefined> {
    return Array.from(this.customerProductSettingsList.values()).find(
      cps => cps.customerId === customerId && cps.productId === productId
    );
  }

  async createCustomerProductSetting(data: InsertCustomerProductSetting): Promise<CustomerProductSetting> {
    const id = `cps-${Date.now()}`;
    const newSetting: CustomerProductSetting = {
      id,
      customerId: data.customerId,
      productId: data.productId,
      customerPartNumber: data.customerPartNumber ?? null,
      customerDrawingNumber: data.customerDrawingNumber ?? null,
      customerRevision: data.customerRevision ?? null,
      agreedPrice: data.agreedPrice ?? null,
      priceCurrency: data.priceCurrency ?? "INR",
      priceValidFrom: data.priceValidFrom ?? null,
      priceValidTo: data.priceValidTo ?? null,
      deliveryLeadTimeDays: data.deliveryLeadTimeDays ?? null,
      preferredPackaging: data.preferredPackaging ?? null,
      labelingRequirements: data.labelingRequirements ?? null,
      specialInspectionRequired: data.specialInspectionRequired ?? false,
      specialInspectionNotes: data.specialInspectionNotes ?? null,
      testCertificateFormat: data.testCertificateFormat ?? null,
      requiresPPAP: data.requiresPPAP ?? false,
      ppapLevel: data.ppapLevel ?? null,
      ppapStatus: data.ppapStatus ?? null,
      approvalStatus: data.approvalStatus ?? "PENDING",
      approvedDate: data.approvedDate ?? null,
      remarks: data.remarks ?? null,
      isActive: data.isActive ?? true,
    };
    this.customerProductSettingsList.set(id, newSetting);
    return newSetting;
  }

  async updateCustomerProductSetting(id: string, data: Partial<InsertCustomerProductSetting>): Promise<CustomerProductSetting | undefined> {
    const existing = this.customerProductSettingsList.get(id);
    if (!existing) return undefined;
    const filtered = filterUndefined(data);
    const updated = { ...existing, ...filtered };
    this.customerProductSettingsList.set(id, updated);
    return updated;
  }

  async deleteCustomerProductSetting(id: string): Promise<void> {
    this.customerProductSettingsList.delete(id);
  }

  // ===== Product 360 =====
  async getWorkOrdersByProduct(productId: string): Promise<WorkOrder[]> {
    const jobCardIds = Array.from(this.jobCardsList.values())
      .filter(jc => jc.productId === productId)
      .map(jc => jc.id);
    return Array.from(this.workOrders.values()).filter(wo => jobCardIds.includes(wo.jobCardId));
  }

  async getJobCardsByProduct(productId: string): Promise<JobCard[]> {
    return Array.from(this.jobCardsList.values()).filter(jc => jc.productId === productId);
  }

  async getSalesOrderLinesByProduct(productId: string): Promise<SalesOrderLine[]> {
    return Array.from(this.salesOrderLinesList.values()).filter(line => line.productId === productId);
  }

  async getDispatchLinesByProduct(productId: string): Promise<DispatchLine[]> {
    return Array.from(this.dispatchLinesList.values()).filter(line => line.productId === productId);
  }

  async getInvoiceLinesByProduct(productId: string): Promise<InvoiceLine[]> {
    return Array.from(this.invoiceLinesList.values()).filter(line => line.productId === productId);
  }

  async getStockTransactionsByProduct(productId: string): Promise<StockTransaction[]> {
    return Array.from(this.stockTransactionsList.values()).filter(st => st.productId === productId);
  }

  async getInspectionRequestsByProduct(productId: string): Promise<InspectionRequest[]> {
    return Array.from(this.inspectionRequestsList.values()).filter(ir => ir.productId === productId);
  }

  async getNonConformanceReportsByProduct(productId: string): Promise<NonConformanceReport[]> {
    return Array.from(this.nonConformanceReportsList.values()).filter(ncr => ncr.productId === productId);
  }

  async getTestCertificatesByProduct(productId: string): Promise<TestCertificate[]> {
    return Array.from(this.testCertificatesList.values()).filter(tc => tc.productId === productId);
  }

  async getInventoryStockByProduct(productId: string): Promise<InventoryStock[]> {
    return Array.from(this.inventoryStockList.values()).filter(stock => stock.productId === productId);
  }

  async getPurchaseOrderLinesByProduct(productId: string): Promise<PurchaseOrderLine[]> {
    return Array.from(this.purchaseOrderLinesList.values()).filter(line => line.productId === productId);
  }

  // ===== Audit Logs =====
  async createAuditLog(data: { tableName: string; recordId: string; action: string; userId?: string; ipAddress?: string; oldValues?: any; newValues?: any }): Promise<void> {
    console.log(`[AUDIT] ${new Date().toISOString()} - ${data.action} on ${data.tableName}/${data.recordId} by user ${data.userId || 'system'}`);
  }

  // ===== Product Costing (Master Templates) =====
  private productCostingsList: Map<string, ProductCosting> = new Map();
  private actualCostingsList: Map<string, ActualCosting> = new Map();

  async getAllProductCostings(): Promise<ProductCosting[]> {
    return Array.from(this.productCostingsList.values())
      .sort((a, b) => (b.version || 0) - (a.version || 0));
  }

  async getProductCostings(productId: string): Promise<ProductCosting[]> {
    return Array.from(this.productCostingsList.values())
      .filter(c => c.productId === productId)
      .sort((a, b) => (b.version || 0) - (a.version || 0));
  }

  async getProductCosting(id: string): Promise<ProductCosting | undefined> {
    return this.productCostingsList.get(id);
  }

  async getActiveProductCosting(productId: string): Promise<ProductCosting | undefined> {
    const costings = Array.from(this.productCostingsList.values())
      .filter(c => c.productId === productId && c.isActive)
      .sort((a, b) => (b.version || 0) - (a.version || 0));
    return costings[0];
  }

  async createProductCosting(data: InsertProductCosting): Promise<ProductCosting> {
    const id = crypto.randomUUID();
    const costing: ProductCosting = {
      ...data,
      id,
      version: data.version || 1,
      isActive: data.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as ProductCosting;
    this.productCostingsList.set(id, costing);
    return costing;
  }

  async updateProductCosting(id: string, data: Partial<InsertProductCosting>): Promise<ProductCosting | undefined> {
    const existing = this.productCostingsList.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...filterUndefined(data), updatedAt: new Date() } as ProductCosting;
    this.productCostingsList.set(id, updated);
    return updated;
  }

  async deleteProductCosting(id: string): Promise<boolean> {
    return this.productCostingsList.delete(id);
  }

  async deactivateOtherProductCostings(productId: string, activeId: string): Promise<void> {
    for (const [id, costing] of this.productCostingsList.entries()) {
      if (costing.productId === productId && id !== activeId && costing.isActive) {
        this.productCostingsList.set(id, { ...costing, isActive: false, updatedAt: new Date() });
      }
    }
  }

  async activateProductCosting(id: string): Promise<ProductCosting | undefined> {
    const costing = this.productCostingsList.get(id);
    if (!costing) return undefined;
    
    // Deactivate all other costings for the same product
    await this.deactivateOtherProductCostings(costing.productId, id);
    
    // Activate this costing
    const updated = { ...costing, isActive: true, updatedAt: new Date() } as ProductCosting;
    this.productCostingsList.set(id, updated);
    return updated;
  }

  // ===== Costing Negotiations (MemStorage) =====
  async getCostingNegotiations(productCostingId: string): Promise<CostingNegotiation[]> {
    if (!(this as any).costingNegotiationsList) (this as any).costingNegotiationsList = new Map();
    return Array.from((this as any).costingNegotiationsList.values())
      .filter((n: any) => n.productCostingId === productCostingId)
      .sort((a: any, b: any) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()) as CostingNegotiation[];
  }

  async createCostingNegotiation(data: InsertCostingNegotiation): Promise<CostingNegotiation> {
    if (!(this as any).costingNegotiationsList) (this as any).costingNegotiationsList = new Map();
    const id = crypto.randomUUID();
    const entry: CostingNegotiation = { ...data, id, createdAt: new Date() } as CostingNegotiation;
    (this as any).costingNegotiationsList.set(id, entry);
    return entry;
  }

  // ===== CRM: Leads (MemStorage stubs) =====
  async getLeads(): Promise<Lead[]> { return []; }
  async getLead(id: string): Promise<Lead | undefined> { return undefined; }
  async createLead(data: InsertLead): Promise<Lead> { return { ...data, id: crypto.randomUUID(), createdAt: new Date(), updatedAt: new Date() } as Lead; }
  async updateLead(id: string, data: Partial<InsertLead>): Promise<Lead | undefined> { return undefined; }
  async deleteLead(id: string): Promise<boolean> { return false; }
  async convertLead(id: string, partyId: string, enquiryId: string): Promise<Lead | undefined> { return undefined; }
  async getNextLeadNumber(): Promise<string> { return `LD-${new Date().getFullYear()}-001`; }

  // ===== CRM: Activities (MemStorage stubs) =====
  async getCrmActivities(entityType: string, entityId: string): Promise<CrmActivity[]> { return []; }
  async getAllCrmActivities(): Promise<CrmActivity[]> { return []; }
  async createCrmActivity(data: InsertCrmActivity): Promise<CrmActivity> { return { ...data, id: crypto.randomUUID(), createdAt: new Date() } as CrmActivity; }
  async updateCrmActivity(id: string, data: Partial<InsertCrmActivity>): Promise<CrmActivity | undefined> { return undefined; }

  // ===== CRM: Win/Loss Analysis (MemStorage stubs) =====
  async getWinLossAnalysis(): Promise<WinLossAnalysis[]> { return []; }
  async createWinLossAnalysis(data: InsertWinLossAnalysis): Promise<WinLossAnalysis> { return { ...data, id: crypto.randomUUID(), reviewedAt: new Date() } as WinLossAnalysis; }

  // ===== CRM: Customer Visit Reports (MemStorage stubs) =====
  async getCustomerVisitReports(): Promise<CustomerVisitReport[]> { return []; }
  async getCustomerVisitReport(id: string): Promise<CustomerVisitReport | undefined> { return undefined; }
  async createCustomerVisitReport(data: InsertCustomerVisitReport): Promise<CustomerVisitReport> { return { ...data, id: crypto.randomUUID(), createdAt: new Date() } as CustomerVisitReport; }
  async updateCustomerVisitReport(id: string, data: Partial<InsertCustomerVisitReport>): Promise<CustomerVisitReport | undefined> { return undefined; }
  async getNextVisitReportNumber(): Promise<string> { return `CVR-${new Date().getFullYear()}-001`; }

  // ===== CRM: Sales Targets (MemStorage stubs) =====
  async getSalesTargets(): Promise<SalesTarget[]> { return []; }
  async createSalesTarget(data: InsertSalesTarget): Promise<SalesTarget> { return { ...data, id: crypto.randomUUID(), createdAt: new Date() } as SalesTarget; }
  async updateSalesTarget(id: string, data: Partial<InsertSalesTarget>): Promise<SalesTarget | undefined> { return undefined; }

  // ===== Actual Costing (Production Costs) =====
  async getActualCostings(productId: string): Promise<ActualCosting[]> {
    return Array.from(this.actualCostingsList.values())
      .filter(c => c.productId === productId)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async getActualCostingByJobCard(jobCardId: string): Promise<ActualCosting | undefined> {
    return Array.from(this.actualCostingsList.values()).find(c => c.jobCardId === jobCardId);
  }

  async getActualCostingByWorkOrder(workOrderId: string): Promise<ActualCosting | undefined> {
    return Array.from(this.actualCostingsList.values()).find(c => c.workOrderId === workOrderId);
  }

  async getActualCosting(id: string): Promise<ActualCosting | undefined> {
    return this.actualCostingsList.get(id);
  }

  async createActualCosting(data: InsertActualCosting): Promise<ActualCosting> {
    const id = crypto.randomUUID();
    const costing: ActualCosting = {
      ...data,
      id,
      createdAt: new Date(),
    } as ActualCosting;
    this.actualCostingsList.set(id, costing);
    return costing;
  }

  async updateActualCosting(id: string, data: Partial<InsertActualCosting>): Promise<ActualCosting | undefined> {
    const existing = this.actualCostingsList.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...filterUndefined(data) } as ActualCosting;
    this.actualCostingsList.set(id, updated);
    return updated;
  }

  async getCostVarianceData(_filters?: { productId?: string; customerId?: string; fromDate?: string; toDate?: string }): Promise<{
    summary: {
      totalQuotedRmCost: number;
      totalActualRmCost: number;
      totalQuotedMfgCost: number;
      totalActualMfgCost: number;
      totalQuotedPostCost: number;
      totalActualPostCost: number;
      totalQuotedCost: number;
      totalActualCost: number;
      overallVariance: number;
      variancePercent: number;
      recordCount: number;
    };
    items: Array<{
      id: string;
      productId: string;
      productCode: string;
      productName: string;
      quotationNumber: string;
      quotationDate: string;
      jobCardNumber: string | null;
      quotedRmCost: number;
      actualRmCost: number;
      quotedMfgCost: number;
      actualMfgCost: number;
      quotedPostCost: number;
      actualPostCost: number;
      quotedTotal: number;
      actualTotal: number;
      variance: number;
      variancePercent: number;
    }>;
  }> {
    // MemStorage stub - returns empty data
    return {
      summary: {
        totalQuotedRmCost: 0,
        totalActualRmCost: 0,
        totalQuotedMfgCost: 0,
        totalActualMfgCost: 0,
        totalQuotedPostCost: 0,
        totalActualPostCost: 0,
        totalQuotedCost: 0,
        totalActualCost: 0,
        overallVariance: 0,
        variancePercent: 0,
        recordCount: 0,
      },
      items: [],
    };
  }

  async getDailyProgressEntries(date?: string, operatorId?: string): Promise<DailyProgressEntry[]> {
    return [];
  }

  async getDailyProgressEntry(id: string): Promise<DailyProgressEntry | undefined> {
    return undefined;
  }

  async createDailyProgressEntry(entry: InsertDailyProgressEntry): Promise<DailyProgressEntry> {
    throw new Error("Not implemented in MemStorage");
  }

  async updateDailyProgressEntry(id: string, updates: Partial<DailyProgressEntry>): Promise<DailyProgressEntry | undefined> {
    return undefined;
  }

  async deleteDailyProgressEntry(id: string): Promise<boolean> {
    return false;
  }

  async getOperatorKpiSnapshots(operatorId?: string, dateFrom?: string, dateTo?: string): Promise<OperatorKpiSnapshot[]> {
    return [];
  }

  async createOperatorKpiSnapshot(snapshot: InsertOperatorKpiSnapshot): Promise<OperatorKpiSnapshot> {
    throw new Error("Not implemented in MemStorage");
  }

  async getKpiDefinitions(department?: string): Promise<KpiDefinition[]> { return []; }
  async getKpiDefinition(id: string): Promise<KpiDefinition | undefined> { return undefined; }
  async createKpiDefinition(kpi: InsertKpiDefinition): Promise<KpiDefinition> { throw new Error("Not implemented in MemStorage"); }
  async updateKpiDefinition(id: string, updates: Partial<InsertKpiDefinition>): Promise<KpiDefinition | undefined> { return undefined; }
  async deleteKpiDefinition(id: string): Promise<boolean> { return false; }
  
  async getUserKpiAssignments(userId?: string, kpiId?: string): Promise<UserKpiAssignment[]> { return []; }
  async createUserKpiAssignment(assignment: InsertUserKpiAssignment): Promise<UserKpiAssignment> { throw new Error("Not implemented in MemStorage"); }
  async updateUserKpiAssignment(id: string, updates: Partial<InsertUserKpiAssignment>): Promise<UserKpiAssignment | undefined> { return undefined; }
  async deleteUserKpiAssignment(id: string): Promise<boolean> { return false; }
  
  async getActionItems(department?: string, status?: string, assignedToId?: string): Promise<ActionItem[]> { return []; }
  async getActionItem(id: string): Promise<ActionItem | undefined> { return undefined; }
  async createActionItem(item: InsertActionItem): Promise<ActionItem> { throw new Error("Not implemented in MemStorage"); }
  async updateActionItem(id: string, updates: Partial<InsertActionItem>): Promise<ActionItem | undefined> { return undefined; }
  async deleteActionItem(id: string): Promise<boolean> { return false; }

  // ===== Customer Purchase Orders =====
  async getCustomerPurchaseOrders(): Promise<CustomerPurchaseOrder[]> { throw new Error("Not implemented"); }
  async getCustomerPurchaseOrder(id: string): Promise<CustomerPurchaseOrder | undefined> { throw new Error("Not implemented"); }
  async getCustomerPurchaseOrderByNumber(poNumber: string): Promise<CustomerPurchaseOrder | undefined> { throw new Error("Not implemented"); }
  async getCustomerPurchaseOrdersByCustomer(customerId: string): Promise<CustomerPurchaseOrder[]> { throw new Error("Not implemented"); }
  async getCustomerPurchaseOrdersByEnquiry(enquiryId: string): Promise<CustomerPurchaseOrder[]> { throw new Error("Not implemented"); }
  async createCustomerPurchaseOrder(data: InsertCustomerPurchaseOrder): Promise<CustomerPurchaseOrder> { throw new Error("Not implemented"); }
  async updateCustomerPurchaseOrder(id: string, data: Partial<InsertCustomerPurchaseOrder>): Promise<CustomerPurchaseOrder | undefined> { throw new Error("Not implemented"); }

  // ===== Customer Purchase Order Lines =====
  async getCustomerPurchaseOrderLines(poId: string): Promise<CustomerPurchaseOrderLine[]> { throw new Error("Not implemented"); }
  async getCustomerPurchaseOrderLine(id: string): Promise<CustomerPurchaseOrderLine | undefined> { throw new Error("Not implemented"); }
  async createCustomerPurchaseOrderLine(data: InsertCustomerPurchaseOrderLine): Promise<CustomerPurchaseOrderLine> { throw new Error("Not implemented"); }
  async updateCustomerPurchaseOrderLine(id: string, data: Partial<InsertCustomerPurchaseOrderLine>): Promise<CustomerPurchaseOrderLine | undefined> { throw new Error("Not implemented"); }
  async deleteCustomerPurchaseOrderLine(id: string): Promise<boolean> { throw new Error("Not implemented"); }

  // ===== Integration Hub =====
  async getConnectedApps(): Promise<ConnectedApp[]> { return []; }
  async getConnectedApp(id: string): Promise<ConnectedApp | undefined> { return undefined; }
  async getConnectedAppByCode(appCode: string): Promise<ConnectedApp | undefined> { return undefined; }
  async createConnectedApp(data: InsertConnectedApp): Promise<ConnectedApp> { throw new Error("Not implemented in MemStorage"); }
  async updateConnectedApp(id: string, data: Partial<InsertConnectedApp>): Promise<ConnectedApp | undefined> { return undefined; }
  async updateConnectedAppHeartbeat(id: string): Promise<ConnectedApp | undefined> { return undefined; }
  async deleteConnectedApp(id: string): Promise<boolean> { return false; }
  async getIntegrationMessages(filters?: { sourceAppCode?: string; targetAppCode?: string; messageType?: string; category?: string; status?: string; limit?: number }): Promise<IntegrationMessage[]> { return []; }
  async getIntegrationMessage(id: string): Promise<IntegrationMessage | undefined> { return undefined; }
  async getIntegrationMessageByCode(messageCode: string): Promise<IntegrationMessage | undefined> { return undefined; }
  async getPendingMessagesForApp(appCode: string): Promise<IntegrationMessage[]> { return []; }
  async createIntegrationMessage(data: InsertIntegrationMessage): Promise<IntegrationMessage> { throw new Error("Not implemented in MemStorage"); }
  async updateIntegrationMessage(id: string, data: Partial<InsertIntegrationMessage>): Promise<IntegrationMessage | undefined> { return undefined; }
  async acknowledgeIntegrationMessage(id: string): Promise<IntegrationMessage | undefined> { return undefined; }
  async getIntegrationMessageStats(): Promise<{ total: number; pending: number; sent: number; delivered: number; acknowledged: number; failed: number }> { return { total: 0, pending: 0, sent: 0, delivered: 0, acknowledged: 0, failed: 0 }; }
  async getIntegrationMessageStatsForApp(appCode: string): Promise<{ toApp: number; fromApp: number; pending: number }> { return { toApp: 0, fromApp: 0, pending: 0 }; }
  async getIntegrationWebhooks(appId?: string): Promise<IntegrationWebhook[]> { return []; }
  async createIntegrationWebhook(data: InsertIntegrationWebhook): Promise<IntegrationWebhook> { throw new Error("Not implemented in MemStorage"); }
  async updateIntegrationWebhook(id: string, data: Partial<InsertIntegrationWebhook>): Promise<IntegrationWebhook | undefined> { return undefined; }
  async deleteIntegrationWebhook(id: string): Promise<boolean> { return false; }

  // ===== Product RM Options =====
  async getProductRmOptions(productId: string): Promise<ProductRmOption[]> {
    return Array.from(this.productRmOptionsMap.values()).filter(o => o.productId === productId).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  async getProductRmOption(id: string): Promise<ProductRmOption | undefined> {
    return this.productRmOptionsMap.get(id);
  }
  async createProductRmOption(data: InsertProductRmOption): Promise<ProductRmOption> {
    const id = crypto.randomUUID();
    const opt: ProductRmOption = { ...data, id, createdAt: new Date() } as ProductRmOption;
    this.productRmOptionsMap.set(id, opt);
    return opt;
  }
  async updateProductRmOption(id: string, data: Partial<InsertProductRmOption>): Promise<ProductRmOption | undefined> {
    const existing = this.productRmOptionsMap.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...filterUndefined(data) };
    this.productRmOptionsMap.set(id, updated);
    return updated;
  }
  async deleteProductRmOption(id: string): Promise<boolean> {
    return this.productRmOptionsMap.delete(id);
  }

  // ===== Product Process Stages =====
  async getProductProcessStages(productId: string): Promise<ProductProcessStage[]> {
    return Array.from(this.productProcessStagesMap.values()).filter(s => s.productId === productId).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  async getProductProcessStage(id: string): Promise<ProductProcessStage | undefined> {
    return this.productProcessStagesMap.get(id);
  }
  async createProductProcessStage(data: InsertProductProcessStage): Promise<ProductProcessStage> {
    const id = crypto.randomUUID();
    const stage: ProductProcessStage = { ...data, id, createdAt: new Date(), updatedAt: new Date() } as ProductProcessStage;
    this.productProcessStagesMap.set(id, stage);
    return stage;
  }
  async updateProductProcessStage(id: string, data: Partial<InsertProductProcessStage>): Promise<ProductProcessStage | undefined> {
    const existing = this.productProcessStagesMap.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...filterUndefined(data), updatedAt: new Date() };
    this.productProcessStagesMap.set(id, updated);
    return updated;
  }
  async deleteProductProcessStage(id: string): Promise<boolean> {
    return this.productProcessStagesMap.delete(id);
  }
  async initializeProductStages(productId: string): Promise<ProductProcessStage[]> {
    const STAGES = ['RM_PURCHASE', 'CUTTING', 'HEATING', 'FORGING', 'TRIMMING', 'HEAT_TREATMENT', 'SHOT_BLASTING', 'MACHINING', 'SURFACE_FINISHING', 'INSPECTION', 'PACKAGING_DISPATCH'];
    const existing = await this.getProductProcessStages(productId);
    if (existing.length > 0) return existing;
    const stages: ProductProcessStage[] = [];
    for (let i = 0; i < STAGES.length; i++) {
      const stage = await this.createProductProcessStage({
        productId,
        stageType: STAGES[i],
        stageStatus: 'NOT_STARTED',
        parameters: {},
        sortOrder: (i + 1) * 10,
      });
      stages.push(stage);
    }
    return stages;
  }

  // ===== Product Stage Operations =====
  async getProductStageOperations(productId: string, stageId?: string): Promise<ProductStageOperation[]> {
    let ops = Array.from(this.productStageOperationsMap.values()).filter(o => o.productId === productId);
    if (stageId) ops = ops.filter(o => o.stageId === stageId);
    return ops.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  async getProductStageOperation(id: string): Promise<ProductStageOperation | undefined> {
    return this.productStageOperationsMap.get(id);
  }
  async createProductStageOperation(data: InsertProductStageOperation): Promise<ProductStageOperation> {
    const id = crypto.randomUUID();
    const op: ProductStageOperation = { ...data, id, createdAt: new Date() } as ProductStageOperation;
    this.productStageOperationsMap.set(id, op);
    return op;
  }
  async updateProductStageOperation(id: string, data: Partial<InsertProductStageOperation>): Promise<ProductStageOperation | undefined> {
    const existing = this.productStageOperationsMap.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...filterUndefined(data) };
    this.productStageOperationsMap.set(id, updated);
    return updated;
  }
  async deleteProductStageOperation(id: string): Promise<boolean> {
    return this.productStageOperationsMap.delete(id);
  }

  // Backward compat aliases
  async getProductMachiningOperations(productId: string): Promise<ProductMachiningOperation[]> {
    return this.getProductStageOperations(productId);
  }
  async getProductMachiningOperation(id: string): Promise<ProductMachiningOperation | undefined> {
    return this.getProductStageOperation(id);
  }
  async createProductMachiningOperation(data: InsertProductMachiningOperation): Promise<ProductMachiningOperation> {
    return this.createProductStageOperation(data);
  }
  async updateProductMachiningOperation(id: string, data: Partial<InsertProductMachiningOperation>): Promise<ProductMachiningOperation | undefined> {
    return this.updateProductStageOperation(id, data);
  }
  async deleteProductMachiningOperation(id: string): Promise<boolean> {
    return this.deleteProductStageOperation(id);
  }

  // ===== Product Stage Tooling =====
  async getProductStageTooling(stageId: string): Promise<ProductStageTooling[]> {
    return Array.from(this.productStageToolingMap.values()).filter(t => t.stageId === stageId).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  async getProductStageToolingByProduct(productId: string): Promise<ProductStageTooling[]> {
    return Array.from(this.productStageToolingMap.values()).filter(t => t.productId === productId).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  async createProductStageTooling(data: InsertProductStageTooling): Promise<ProductStageTooling> {
    const id = crypto.randomUUID();
    const tooling: ProductStageTooling = { ...data, id, createdAt: new Date() } as ProductStageTooling;
    this.productStageToolingMap.set(id, tooling);
    return tooling;
  }
  async updateProductStageTooling(id: string, data: Partial<InsertProductStageTooling>): Promise<ProductStageTooling | undefined> {
    const existing = this.productStageToolingMap.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...filterUndefined(data) };
    this.productStageToolingMap.set(id, updated);
    return updated;
  }
  async deleteProductStageTooling(id: string): Promise<boolean> {
    return this.productStageToolingMap.delete(id);
  }
  async getByProductEntries(): Promise<ByProductEntry[]> {
    return Array.from(this.byProductEntriesList.values());
  }
  async createByProductEntry(entry: InsertByProductEntry): Promise<ByProductEntry> {
    const id = crypto.randomUUID();
    const newEntry = { ...entry, id, createdAt: new Date() } as ByProductEntry;
    this.byProductEntriesList.set(id, newEntry);
    return newEntry;
  }
  async getWeightReconciliations(): Promise<WeightReconciliation[]> {
    return Array.from(this.weightReconciliationsList.values());
  }
  async getWeightReconciliation(id: string): Promise<WeightReconciliation | undefined> {
    return this.weightReconciliationsList.get(id);
  }
  async createWeightReconciliation(data: InsertWeightReconciliation): Promise<WeightReconciliation> {
    const id = crypto.randomUUID();
    const newEntry = { ...data, id, createdAt: new Date() } as WeightReconciliation;
    this.weightReconciliationsList.set(id, newEntry);
    return newEntry;
  }
  async getScrapSales(): Promise<ScrapSale[]> {
    return Array.from(this.scrapSalesList.values());
  }
  async createScrapSale(data: InsertScrapSale): Promise<ScrapSale> {
    const id = crypto.randomUUID();
    const newEntry = { ...data, id, createdAt: new Date() } as ScrapSale;
    this.scrapSalesList.set(id, newEntry);
    return newEntry;
  }

  async getEquipmentDocuments(equipmentId: string): Promise<EquipmentDocument[]> { return []; }
  async getEquipmentDocument(id: string): Promise<EquipmentDocument | undefined> { return undefined; }
  async createEquipmentDocument(data: InsertEquipmentDocument): Promise<EquipmentDocument> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as EquipmentDocument; }
  async updateEquipmentDocument(id: string, data: Partial<InsertEquipmentDocument>): Promise<EquipmentDocument | undefined> { return undefined; }
  async deleteEquipmentDocument(id: string): Promise<boolean> { return false; }

  async getPmChecklistTemplates(): Promise<PmChecklistTemplate[]> { return []; }
  async getPmChecklistTemplate(id: string): Promise<PmChecklistTemplate | undefined> { return undefined; }
  async createPmChecklistTemplate(data: InsertPmChecklistTemplate): Promise<PmChecklistTemplate> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as PmChecklistTemplate; }
  async updatePmChecklistTemplate(id: string, data: Partial<InsertPmChecklistTemplate>): Promise<PmChecklistTemplate | undefined> { return undefined; }

  async getPmChecklistItems(templateId: string): Promise<PmChecklistItem[]> { return []; }
  async getPmChecklistItem(id: string): Promise<PmChecklistItem | undefined> { return undefined; }
  async createPmChecklistItem(data: InsertPmChecklistItem): Promise<PmChecklistItem> { return { id: crypto.randomUUID(), ...data } as PmChecklistItem; }
  async updatePmChecklistItem(id: string, data: Partial<InsertPmChecklistItem>): Promise<PmChecklistItem | undefined> { return undefined; }
  async deletePmChecklistItem(id: string): Promise<boolean> { return false; }

  async getPmChecklistRecords(): Promise<PmChecklistRecord[]> { return []; }
  async getPmChecklistRecord(id: string): Promise<PmChecklistRecord | undefined> { return undefined; }
  async getPmChecklistRecordsByEquipment(equipmentId: string): Promise<PmChecklistRecord[]> { return []; }
  async createPmChecklistRecord(data: InsertPmChecklistRecord): Promise<PmChecklistRecord> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as PmChecklistRecord; }

  async getPmChecklistItemResults(checklistRecordId: string): Promise<PmChecklistItemResult[]> { return []; }
  async createPmChecklistItemResult(data: InsertPmChecklistItemResult): Promise<PmChecklistItemResult> { return { id: crypto.randomUUID(), ...data } as PmChecklistItemResult; }

  async getSparePartsConsumption(): Promise<SparePartsConsumption[]> { return []; }
  async getSparePartsConsumptionByEquipment(equipmentId: string): Promise<SparePartsConsumption[]> { return []; }
  async getSparePartsConsumptionByWorkOrder(workOrderId: string): Promise<SparePartsConsumption[]> { return []; }
  async createSparePartsConsumption(data: InsertSparePartsConsumption): Promise<SparePartsConsumption> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as SparePartsConsumption; }
  async updateSparePartsConsumption(id: string, data: Partial<InsertSparePartsConsumption>): Promise<SparePartsConsumption | undefined> { return undefined; }

  async getMeterReadings(equipmentId?: string): Promise<MeterReading[]> { return []; }
  async getMeterReading(id: string): Promise<MeterReading | undefined> { return undefined; }
  async getNextMeterReading(equipmentId: string, readingType: string): Promise<MeterReading | undefined> { return undefined; }
  async createMeterReading(data: InsertMeterReading): Promise<MeterReading> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as MeterReading; }

  async getLubricationSchedules(equipmentId?: string): Promise<LubricationSchedule[]> { return []; }
  async getLubricationSchedule(id: string): Promise<LubricationSchedule | undefined> { return undefined; }
  async createLubricationSchedule(data: InsertLubricationSchedule): Promise<LubricationSchedule> { return { id: crypto.randomUUID(), ...data } as LubricationSchedule; }
  async updateLubricationSchedule(id: string, data: Partial<InsertLubricationSchedule>): Promise<LubricationSchedule | undefined> { return undefined; }

  async getLubricationLogs(equipmentId?: string): Promise<LubricationLog[]> { return []; }
  async createLubricationLog(data: InsertLubricationLog): Promise<LubricationLog> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as LubricationLog; }

  async getShiftHandoverRecords(equipmentId?: string): Promise<ShiftHandoverRecord[]> { return []; }
  async getShiftHandoverRecord(id: string): Promise<ShiftHandoverRecord | undefined> { return undefined; }
  async createShiftHandoverRecord(data: InsertShiftHandoverRecord): Promise<ShiftHandoverRecord> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as ShiftHandoverRecord; }
  async updateShiftHandoverRecord(id: string, data: Partial<InsertShiftHandoverRecord>): Promise<ShiftHandoverRecord | undefined> { return undefined; }

  async getDieMountingLogs(equipmentId?: string): Promise<DieMountingLog[]> { return []; }
  async getDieMountingLog(id: string): Promise<DieMountingLog | undefined> { return undefined; }
  async createDieMountingLog(data: InsertDieMountingLog): Promise<DieMountingLog> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as DieMountingLog; }
  async updateDieMountingLog(id: string, data: Partial<InsertDieMountingLog>): Promise<DieMountingLog | undefined> { return undefined; }

  async getBreakdownAnalyses(): Promise<BreakdownAnalysis[]> { return []; }
  async getBreakdownAnalysis(id: string): Promise<BreakdownAnalysis | undefined> { return undefined; }
  async getBreakdownAnalysesByWorkOrder(workOrderId: string): Promise<BreakdownAnalysis[]> { return []; }
  async createBreakdownAnalysis(data: InsertBreakdownAnalysis): Promise<BreakdownAnalysis> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as BreakdownAnalysis; }
  async updateBreakdownAnalysis(id: string, data: Partial<InsertBreakdownAnalysis>): Promise<BreakdownAnalysis | undefined> { return undefined; }

  async getCalibrationRecords(equipmentId?: string): Promise<CalibrationRecord[]> { return []; }
  async getCalibrationRecord(id: string): Promise<CalibrationRecord | undefined> { return undefined; }
  async getOverdueCalibrations(): Promise<CalibrationRecord[]> { return []; }
  async createCalibrationRecord(data: InsertCalibrationRecord): Promise<CalibrationRecord> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as CalibrationRecord; }
  async updateCalibrationRecord(id: string, data: Partial<InsertCalibrationRecord>): Promise<CalibrationRecord | undefined> { return undefined; }

  async getConditionMonitoringReadings(equipmentId?: string): Promise<ConditionMonitoringReading[]> { return []; }
  async createConditionMonitoringReading(data: InsertConditionMonitoringReading): Promise<ConditionMonitoringReading> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as ConditionMonitoringReading; }

  async getEquipmentSubAssemblies(equipmentId: string): Promise<EquipmentSubAssembly[]> { return []; }
  async getEquipmentSubAssembly(id: string): Promise<EquipmentSubAssembly | undefined> { return undefined; }
  async createEquipmentSubAssembly(data: InsertEquipmentSubAssembly): Promise<EquipmentSubAssembly> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as EquipmentSubAssembly; }
  async updateEquipmentSubAssembly(id: string, data: Partial<InsertEquipmentSubAssembly>): Promise<EquipmentSubAssembly | undefined> { return undefined; }

  async getEquipmentTransfers(equipmentId?: string): Promise<EquipmentTransfer[]> { return []; }
  async createEquipmentTransfer(data: InsertEquipmentTransfer): Promise<EquipmentTransfer> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as EquipmentTransfer; }

  async getVendorAmcContracts(equipmentId?: string): Promise<VendorAmcContract[]> { return []; }
  async getVendorAmcContract(id: string): Promise<VendorAmcContract | undefined> { return undefined; }
  async getExpiringContracts(daysAhead: number): Promise<VendorAmcContract[]> { return []; }
  async createVendorAmcContract(data: InsertVendorAmcContract): Promise<VendorAmcContract> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as VendorAmcContract; }
  async updateVendorAmcContract(id: string, data: Partial<InsertVendorAmcContract>): Promise<VendorAmcContract | undefined> { return undefined; }

  async getWarrantyClaims(equipmentId?: string): Promise<WarrantyClaim[]> { return []; }
  async getWarrantyClaim(id: string): Promise<WarrantyClaim | undefined> { return undefined; }
  async createWarrantyClaim(data: InsertWarrantyClaim): Promise<WarrantyClaim> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as WarrantyClaim; }
  async updateWarrantyClaim(id: string, data: Partial<InsertWarrantyClaim>): Promise<WarrantyClaim | undefined> { return undefined; }

  async getEquipmentInsuranceRecords(equipmentId?: string): Promise<EquipmentInsurance[]> { return []; }
  async getEquipmentInsuranceRecord(id: string): Promise<EquipmentInsurance | undefined> { return undefined; }
  async createEquipmentInsuranceRecord(data: InsertEquipmentInsurance): Promise<EquipmentInsurance> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as EquipmentInsurance; }
  async updateEquipmentInsuranceRecord(id: string, data: Partial<InsertEquipmentInsurance>): Promise<EquipmentInsurance | undefined> { return undefined; }

  async getStatutoryCertificates(equipmentId?: string): Promise<StatutoryCertificate[]> { return []; }
  async getStatutoryCertificate(id: string): Promise<StatutoryCertificate | undefined> { return undefined; }
  async getExpiringCertificates(daysAhead: number): Promise<StatutoryCertificate[]> { return []; }
  async createStatutoryCertificate(data: InsertStatutoryCertificate): Promise<StatutoryCertificate> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as StatutoryCertificate; }
  async updateStatutoryCertificate(id: string, data: Partial<InsertStatutoryCertificate>): Promise<StatutoryCertificate | undefined> { return undefined; }

  async getCmmsSafetyInspections(equipmentId?: string): Promise<SafetyInspection[]> { return []; }
  async getCmmsSafetyInspection(id: string): Promise<SafetyInspection | undefined> { return undefined; }
  async createCmmsSafetyInspection(data: InsertSafetyInspection): Promise<SafetyInspection> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as SafetyInspection; }
  async updateCmmsSafetyInspection(id: string, data: Partial<InsertSafetyInspection>): Promise<SafetyInspection | undefined> { return undefined; }

  async getPermitsToWork(): Promise<PermitToWork[]> { return []; }
  async getPermitToWork(id: string): Promise<PermitToWork | undefined> { return undefined; }
  async createPermitToWork(data: InsertPermitToWork): Promise<PermitToWork> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as PermitToWork; }
  async updatePermitToWork(id: string, data: Partial<InsertPermitToWork>): Promise<PermitToWork | undefined> { return undefined; }

  async getShutdownPlans(): Promise<ShutdownPlan[]> { return []; }
  async getShutdownPlan(id: string): Promise<ShutdownPlan | undefined> { return undefined; }
  async createShutdownPlan(data: InsertShutdownPlan): Promise<ShutdownPlan> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as ShutdownPlan; }
  async updateShutdownPlan(id: string, data: Partial<InsertShutdownPlan>): Promise<ShutdownPlan | undefined> { return undefined; }

  async getShutdownTasks(shutdownId: string): Promise<ShutdownTask[]> { return []; }
  async getShutdownTask(id: string): Promise<ShutdownTask | undefined> { return undefined; }
  async createShutdownTask(data: InsertShutdownTask): Promise<ShutdownTask> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as ShutdownTask; }
  async updateShutdownTask(id: string, data: Partial<InsertShutdownTask>): Promise<ShutdownTask | undefined> { return undefined; }
  async deleteShutdownTask(id: string): Promise<boolean> { return false; }

  async getPredictiveMaintenanceRules(): Promise<PredictiveMaintenanceRule[]> { return []; }
  async getPredictiveMaintenanceRule(id: string): Promise<PredictiveMaintenanceRule | undefined> { return undefined; }
  async createPredictiveMaintenanceRule(data: InsertPredictiveMaintenanceRule): Promise<PredictiveMaintenanceRule> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as PredictiveMaintenanceRule; }
  async updatePredictiveMaintenanceRule(id: string, data: Partial<InsertPredictiveMaintenanceRule>): Promise<PredictiveMaintenanceRule | undefined> { return undefined; }

  async getMaintenanceSlaConfigs(): Promise<MaintenanceSlaConfig[]> { return []; }
  async getMaintenanceSlaConfig(id: string): Promise<MaintenanceSlaConfig | undefined> { return undefined; }
  async createMaintenanceSlaConfig(data: InsertMaintenanceSlaConfig): Promise<MaintenanceSlaConfig> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as MaintenanceSlaConfig; }
  async updateMaintenanceSlaConfig(id: string, data: Partial<InsertMaintenanceSlaConfig>): Promise<MaintenanceSlaConfig | undefined> { return undefined; }

  async getEquipmentAuditTrail(equipmentId: string): Promise<EquipmentAuditTrail[]> { return []; }
  async logEquipmentAuditTrail(equipmentId: string, field: string, oldVal: string | null, newVal: string | null, userId: string | null, changeType: string): Promise<EquipmentAuditTrail> {
    return { id: crypto.randomUUID(), equipmentId, changedField: field, oldValue: oldVal, newValue: newVal, changedBy: userId, changedAt: new Date(), changeType } as EquipmentAuditTrail;
  }

  // ===== SCM: AVL =====
  async getAvlSuppliers(): Promise<AvlSupplier[]> { return []; }
  async getAvlSupplier(id: string): Promise<AvlSupplier | undefined> { return undefined; }
  async getAvlSupplierBySupplierId(supplierId: string): Promise<AvlSupplier | undefined> { return undefined; }
  async createAvlSupplier(data: InsertAvlSupplier): Promise<AvlSupplier> { return { id: crypto.randomUUID(), ...data } as AvlSupplier; }
  async updateAvlSupplier(id: string, updates: Partial<AvlSupplier>): Promise<AvlSupplier | undefined> { return undefined; }
  async getAvlAuditLogs(supplierId: string): Promise<AvlAuditLogEntry[]> { return []; }
  async createAvlAuditLog(data: InsertAvlAuditLog): Promise<AvlAuditLogEntry> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as AvlAuditLogEntry; }

  // ===== SCM: Payables =====
  async getPayableLines(payableId: string): Promise<PayableLine[]> { return []; }
  async createPayableLine(data: InsertPayableLine): Promise<PayableLine> { return { id: crypto.randomUUID(), ...data } as PayableLine; }
  async getMsmeAlerts(): Promise<Payable[]> { return []; }
  async getTds194qBalance(supplierId: string, startDate: Date, endDate: Date): Promise<number> { return 0; }
  async getOverduePayables(): Promise<Payable[]> { return []; }

  // ===== SCM: RFQ =====
  async getVendorRfqHeaders(): Promise<VendorRfqHeader[]> { return []; }
  async getVendorRfqHeader(id: string): Promise<VendorRfqHeader | undefined> { return undefined; }
  async createVendorRfqHeader(data: InsertVendorRfqHeader): Promise<VendorRfqHeader> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as VendorRfqHeader; }
  async updateVendorRfqHeader(id: string, updates: Partial<VendorRfqHeader>): Promise<VendorRfqHeader | undefined> { return undefined; }
  async getVendorRfqLines(rfqId: string): Promise<VendorRfqLine[]> { return []; }
  async createVendorRfqLine(data: InsertVendorRfqLine): Promise<VendorRfqLine> { return { id: crypto.randomUUID(), ...data } as VendorRfqLine; }
  async getVendorRfqSuppliers(rfqId: string): Promise<VendorRfqSupplier[]> { return []; }
  async createVendorRfqSupplier(data: InsertVendorRfqSupplier): Promise<VendorRfqSupplier> { return { id: crypto.randomUUID(), ...data } as VendorRfqSupplier; }
  async updateVendorRfqSupplier(id: string, updates: Partial<VendorRfqSupplier>): Promise<VendorRfqSupplier | undefined> { return undefined; }

  // ===== SCM: Vendor Quotations =====
  async getVendorQuotations(rfqId?: string): Promise<VendorQuotation[]> { return []; }
  async getVendorQuotation(id: string): Promise<VendorQuotation | undefined> { return undefined; }
  async createVendorQuotation(data: InsertVendorQuotation): Promise<VendorQuotation> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as VendorQuotation; }
  async updateVendorQuotation(id: string, updates: Partial<VendorQuotation>): Promise<VendorQuotation | undefined> { return undefined; }
  async getVendorQuotationLines(quotationId: string): Promise<VendorQuotationLine[]> { return []; }
  async createVendorQuotationLine(data: InsertVendorQuotationLine): Promise<VendorQuotationLine> { return { id: crypto.randomUUID(), ...data } as VendorQuotationLine; }

  // ===== SCM: Purchase Returns =====
  async getPurchaseReturns(): Promise<PurchaseReturn[]> { return []; }
  async getPurchaseReturn(id: string): Promise<PurchaseReturn | undefined> { return undefined; }
  async createPurchaseReturn(data: InsertPurchaseReturn): Promise<PurchaseReturn> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as PurchaseReturn; }
  async updatePurchaseReturn(id: string, updates: Partial<PurchaseReturn>): Promise<PurchaseReturn | undefined> { return undefined; }
  async getPurchaseReturnLines(returnId: string): Promise<PurchaseReturnLine[]> { return []; }
  async createPurchaseReturnLine(data: InsertPurchaseReturnLine): Promise<PurchaseReturnLine> { return { id: crypto.randomUUID(), ...data } as PurchaseReturnLine; }

  // ===== SCM: Job Work Orders =====
  async getJobWorkOrders(): Promise<JobWorkOrder[]> { return []; }
  async getJobWorkOrder(id: string): Promise<JobWorkOrder | undefined> { return undefined; }
  async createJobWorkOrder(data: InsertJobWorkOrder): Promise<JobWorkOrder> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as JobWorkOrder; }
  async updateJobWorkOrder(id: string, updates: Partial<JobWorkOrder>): Promise<JobWorkOrder | undefined> { return undefined; }
  async getJobWorkOrderLines(jwoId: string): Promise<JobWorkOrderLine[]> { return []; }
  async createJobWorkOrderLine(data: InsertJobWorkOrderLine): Promise<JobWorkOrderLine> { return { id: crypto.randomUUID(), ...data } as JobWorkOrderLine; }

  // ===== SCM: Rate Contracts =====
  async getRateContracts(): Promise<RateContract[]> { return []; }
  async getRateContract(id: string): Promise<RateContract | undefined> { return undefined; }
  async createRateContract(data: InsertRateContract): Promise<RateContract> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as RateContract; }
  async updateRateContract(id: string, updates: Partial<RateContract>): Promise<RateContract | undefined> { return undefined; }
  async getRateContractLines(contractId: string): Promise<RateContractLine[]> { return []; }
  async createRateContractLine(data: InsertRateContractLine): Promise<RateContractLine> { return { id: crypto.randomUUID(), ...data } as RateContractLine; }
  async lookupRateContract(supplierId: string, materialGradeId: string, date: Date): Promise<RateContractLine | undefined> { return undefined; }

  // ===== SCM: Compliance =====
  async getTdsChallans(): Promise<TdsChallan[]> { return []; }
  async createTdsChallan(data: InsertTdsChallan): Promise<TdsChallan> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as TdsChallan; }

  // ===== SCM: Dashboard & Analytics =====
  async getSupplierScorecard(supplierId: string): Promise<any> { return {}; }
  async getScmDashboardStats(): Promise<any> { return {}; }
  async getImportPipeline(): Promise<any> { return []; }
  async getLcRegister(): Promise<any> { return []; }

  // ===== WMS: Missing Update Methods =====
  async updateScrapSale(id: string, data: Partial<ScrapSale>): Promise<ScrapSale | undefined> { return undefined; }
  async updateWeightReconciliation(id: string, data: Partial<WeightReconciliation>): Promise<WeightReconciliation | undefined> { return undefined; }
  async updateByProductEntry(id: string, data: Partial<ByProductEntry>): Promise<ByProductEntry | undefined> { return undefined; }

  // ===== WMS: Stock Takes =====
  async getStockTakes(): Promise<StockTake[]> { return []; }
  async getStockTake(id: string): Promise<StockTake | undefined> { return undefined; }
  async createStockTake(data: InsertStockTake): Promise<StockTake> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as StockTake; }
  async updateStockTake(id: string, data: Partial<StockTake>): Promise<StockTake | undefined> { return undefined; }
  async createStockTakeLine(data: InsertStockTakeLine): Promise<StockTakeLine> { return { id: crypto.randomUUID(), ...data } as StockTakeLine; }
  async getStockTakeLines(stockTakeId: string): Promise<StockTakeLine[]> { return []; }
  async updateStockTakeLine(id: string, data: Partial<StockTakeLine>): Promise<StockTakeLine | undefined> { return undefined; }

  // ===== ORDER ACKNOWLEDGEMENTS (MemStorage stubs) =====
  async getOrderAcknowledgements(_filters?: any): Promise<OrderAcknowledgement[]> { return []; }
  async getOrderAcknowledgement(_id: string): Promise<OrderAcknowledgement | undefined> { return undefined; }
  async getOrderAcknowledgementLines(_oaId: string): Promise<OrderAcknowledgementLine[]> { return []; }
  async createOrderAcknowledgement(data: InsertOA): Promise<OrderAcknowledgement> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as any; }
  async createOrderAcknowledgementLine(data: InsertOALine): Promise<OrderAcknowledgementLine> { return { id: crypto.randomUUID(), ...data } as any; }
  async updateOrderAcknowledgement(_id: string, _data: Partial<InsertOA>): Promise<OrderAcknowledgement | undefined> { return undefined; }
  async getNextOANumber(_stage: string): Promise<string> { return `OA-${Date.now()}`; }

  // OAS stubs
  async getElementDefinitions(): Promise<ElementDefinition[]> { return []; }
  async getMaterialElements(_gradeId: string): Promise<MaterialElement[]> { return []; }
  async upsertMaterialElement(data: InsertMaterialElement): Promise<MaterialElement> { return { id: crypto.randomUUID(), ...data, createdAt: new Date() } as any; }
  async deleteMaterialElement(_gradeId: string, _symbol: string): Promise<boolean> { return false; }
  async syncMaterialElements(_gradeId: string): Promise<MaterialElement[]> { return []; }
  async getMaterialDocuments(_gradeId: string): Promise<MaterialDocument[]> { return []; }
  async createMaterialDocument(data: InsertMaterialDocument): Promise<MaterialDocument> { return { id: crypto.randomUUID(), ...data, uploadedAt: new Date() } as any; }
  async deleteMaterialDocument(_id: string): Promise<boolean> { return false; }
  async generateOasCode(_family: string, _route: string): Promise<string> { return `X${Math.random().toString(36).slice(2,6).toUpperCase()}`; }
  async generateInternalMaterialId(): Promise<string> { return `MAT-${Date.now()}`; }
}

// ===== DATABASE STORAGE =====
export class DatabaseStorage implements IStorage {
  // Users
  async getUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    // Case-insensitive lookup — active accounts are prioritised over inactive ones
    const results = await db.select().from(users)
      .where(sql`LOWER(${users.username}) = LOWER(${username})`)
      .orderBy(desc(users.isActive))
      .limit(1);
    return results[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(users).set(filtered).where(eq(users.id, id)).returning();
    return updated;
  }

  async getUserRoles(userId: string): Promise<UserRole[]> {
    return db.select().from(userRoles).where(eq(userRoles.userId, userId));
  }

  async setUserRoles(userId: string, roles: { role: string; department?: string | null }[]): Promise<UserRole[]> {
    await db.delete(userRoles).where(eq(userRoles.userId, userId));
    if (roles.length === 0) return [];
    const rows = roles.map((r) => ({ userId, role: r.role, department: r.department || null }));
    return db.insert(userRoles).values(rows).returning();
  }

  // Employees
  async getEmployees(): Promise<Employee[]> {
    const rows = await db.select().from(employees);
    return rows.map(decryptEmployee);
  }

  async getEmployee(id: string): Promise<Employee | undefined> {
    const [employee] = await db.select().from(employees).where(eq(employees.id, id));
    return employee ? decryptEmployee(employee) : undefined;
  }

  async createEmployee(employee: InsertEmployee): Promise<Employee> {
    const [created] = await db.insert(employees).values(encryptEmployee(employee)).returning();
    return decryptEmployee(created);
  }

  async updateEmployee(id: string, updates: Partial<InsertEmployee>): Promise<Employee | undefined> {
    const [updated] = await db.update(employees).set({ ...encryptEmployee(updates), updatedAt: new Date() }).where(eq(employees.id, id)).returning();
    return updated ? decryptEmployee(updated) : undefined;
  }

  async deleteEmployee(id: string): Promise<boolean> {
    const [deleted] = await db.delete(employees).where(eq(employees.id, id)).returning();
    return !!deleted;
  }

  async getEmployeesByDepartment(departmentId: string): Promise<Employee[]> {
    const rows = await db.select().from(employees).where(eq(employees.departmentId, departmentId));
    return rows.map(decryptEmployee);
  }

  async getEmployeesByReportingTo(managerId: string): Promise<Employee[]> {
    const rows = await db.select().from(employees).where(eq(employees.reportingTo, managerId));
    return rows.map(decryptEmployee);
  }

  async searchEmployees(query: string): Promise<Employee[]> {
    const q = `%${query.toLowerCase()}%`;
    const rows = await db.select().from(employees).where(
      or(
        ilike(employees.firstName, q),
        ilike(employees.lastName, q),
        ilike(employees.employeeCode, q),
        ilike(employees.email, q)
      )
    );
    return rows.map(decryptEmployee);
  }

  async getNextEmployeeCode(): Promise<string> {
    const result = await db.select({ code: employees.employeeCode }).from(employees).where(ilike(employees.employeeCode, 'EMP-%'));
    const maxNum = result.reduce((max, r) => {
      const match = r.code.match(/^EMP-(\d+)$/);
      return match ? Math.max(max, parseInt(match[1])) : max;
    }, 0);
    return `EMP-${String(maxNum + 1).padStart(4, '0')}`;
  }

  // Departments
  async getDepartments(): Promise<Department[]> {
    return db.select().from(departments);
  }

  async getDepartment(id: string): Promise<Department | undefined> {
    const [dept] = await db.select().from(departments).where(eq(departments.id, id));
    return dept;
  }

  async createDepartment(department: InsertDepartment): Promise<Department> {
    const [created] = await db.insert(departments).values(department).returning();
    return created;
  }

  async updateDepartment(id: string, updates: Partial<InsertDepartment>): Promise<Department | undefined> {
    const [updated] = await db.update(departments).set(updates).where(eq(departments.id, id)).returning();
    return updated;
  }

  // Designations
  async getDesignations(): Promise<Designation[]> {
    return db.select().from(designations);
  }

  async getDesignation(id: string): Promise<Designation | undefined> {
    const [desig] = await db.select().from(designations).where(eq(designations.id, id));
    return desig;
  }

  async createDesignation(designation: InsertDesignation): Promise<Designation> {
    const [created] = await db.insert(designations).values(designation).returning();
    return created;
  }

  async updateDesignation(id: string, updates: Partial<InsertDesignation>): Promise<Designation | undefined> {
    const [updated] = await db.update(designations).set(updates).where(eq(designations.id, id)).returning();
    return updated;
  }

  // Plants
  async getPlants(): Promise<Plant[]> {
    return db.select().from(plants);
  }

  async getPlant(id: string): Promise<Plant | undefined> {
    const [plant] = await db.select().from(plants).where(eq(plants.id, id));
    return plant;
  }

  async createPlant(plant: InsertPlant): Promise<Plant> {
    const [created] = await db.insert(plants).values(plant).returning();
    return created;
  }

  async updatePlant(id: string, updates: Partial<Plant>): Promise<Plant | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(plants).set(filtered).where(eq(plants.id, id)).returning();
    return updated;
  }

  // Parties
  async getParties(): Promise<Party[]> {
    return db.select().from(parties);
  }

  async getParty(id: string): Promise<Party | undefined> {
    const [party] = await db.select().from(parties).where(eq(parties.id, id));
    return party;
  }

  async getPartyByGstin(gstin: string, excludeId?: string): Promise<Party | undefined> {
    const normalizedGstin = gstin.toUpperCase().trim();
    const conditions = [sql`UPPER(TRIM(${parties.gstin})) = ${normalizedGstin}`];
    if (excludeId) {
      conditions.push(sql`${parties.id} != ${excludeId}`);
    }
    const [party] = await db.select().from(parties).where(and(...conditions));
    return party;
  }

  async getCustomers(): Promise<Party[]> {
    return db.select().from(parties).where(eq(parties.isCustomer, true));
  }

  async getSuppliers(): Promise<Party[]> {
    return db.select().from(parties).where(eq(parties.isSupplier, true));
  }

  async createParty(party: InsertParty): Promise<Party> {
    const [created] = await db.insert(parties).values(party).returning();
    return created;
  }

  async updateParty(id: string, updates: Partial<Party>): Promise<Party | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(parties).set(filtered).where(eq(parties.id, id)).returning();
    return updated;
  }

  async getNextPartyCode(prefix: string): Promise<string> {
    const allParties = await db.select({ partyCode: parties.partyCode }).from(parties);
    const matchingCodes = allParties
      .filter(p => p.partyCode.startsWith(prefix))
      .map(p => {
        const num = parseInt(p.partyCode.substring(2), 10);
        return isNaN(num) ? 0 : num;
      });
    const maxNum = matchingCodes.length > 0 ? Math.max(...matchingCodes) : 0;
    return `${prefix}${String(maxNum + 1).padStart(6, "0")}`;
  }

  // Party Contacts
  async getPartyContacts(partyId: string): Promise<PartyContact[]> {
    return db.select().from(partyContacts).where(eq(partyContacts.partyId, partyId));
  }

  async getPartyContact(id: string): Promise<PartyContact | undefined> {
    const [contact] = await db.select().from(partyContacts).where(eq(partyContacts.id, id));
    return contact;
  }

  async createPartyContact(contact: InsertPartyContact): Promise<PartyContact> {
    const [created] = await db.insert(partyContacts).values(contact).returning();
    return created;
  }

  async updatePartyContact(id: string, updates: Partial<PartyContact>): Promise<PartyContact | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(partyContacts).set(filtered).where(eq(partyContacts.id, id)).returning();
    return updated;
  }

  async deletePartyContact(id: string): Promise<boolean> {
    const result = await db.delete(partyContacts).where(eq(partyContacts.id, id));
    return true;
  }

  // Party Addresses
  async getPartyAddresses(partyId: string): Promise<PartyAddress[]> {
    return db.select().from(partyAddresses).where(eq(partyAddresses.partyId, partyId));
  }

  async getPartyAddress(id: string): Promise<PartyAddress | undefined> {
    const [address] = await db.select().from(partyAddresses).where(eq(partyAddresses.id, id));
    return address;
  }

  async createPartyAddress(address: InsertPartyAddress): Promise<PartyAddress> {
    const [created] = await db.insert(partyAddresses).values(address).returning();
    return created;
  }

  async updatePartyAddress(id: string, updates: Partial<PartyAddress>): Promise<PartyAddress | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(partyAddresses).set(filtered).where(eq(partyAddresses.id, id)).returning();
    return updated;
  }

  async deletePartyAddress(id: string): Promise<boolean> {
    await db.delete(partyAddresses).where(eq(partyAddresses.id, id));
    return true;
  }

  // Party Banks
  async getPartyBanks(partyId: string): Promise<PartyBank[]> {
    return db.select().from(partyBanks).where(eq(partyBanks.partyId, partyId));
  }

  async getPartyBank(id: string): Promise<PartyBank | undefined> {
    const [bank] = await db.select().from(partyBanks).where(eq(partyBanks.id, id));
    return bank;
  }

  async createPartyBank(bank: InsertPartyBank): Promise<PartyBank> {
    const [created] = await db.insert(partyBanks).values(bank).returning();
    return created;
  }

  async updatePartyBank(id: string, updates: Partial<PartyBank>): Promise<PartyBank | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(partyBanks).set(filtered).where(eq(partyBanks.id, id)).returning();
    return updated;
  }

  async deletePartyBank(id: string): Promise<boolean> {
    await db.delete(partyBanks).where(eq(partyBanks.id, id));
    return true;
  }

  // Party Documents
  async getPartyDocuments(partyId: string): Promise<PartyDocument[]> {
    return db.select().from(partyDocuments).where(eq(partyDocuments.partyId, partyId));
  }

  async getPartyDocument(id: string): Promise<PartyDocument | undefined> {
    const [doc] = await db.select().from(partyDocuments).where(eq(partyDocuments.id, id));
    return doc;
  }

  async createPartyDocument(doc: InsertPartyDocument): Promise<PartyDocument> {
    const [created] = await db.insert(partyDocuments).values(doc).returning();
    return created;
  }

  async updatePartyDocument(id: string, updates: Partial<PartyDocument>): Promise<PartyDocument | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(partyDocuments).set(filtered).where(eq(partyDocuments.id, id)).returning();
    return updated;
  }

  async deletePartyDocument(id: string): Promise<boolean> {
    await db.delete(partyDocuments).where(eq(partyDocuments.id, id));
    return true;
  }

  // Party 360 Views
  async getCustomer360Summary(partyId: string): Promise<Customer360Summary> {
    // Get sales order stats
    const orderStats = await db.select({
      totalOrders: sql<number>`count(*)::int`,
      totalOrderValue: sql<number>`coalesce(sum(${salesOrders.totalAmount}::numeric), 0)::numeric`,
      pendingOrders: sql<number>`count(*) filter (where ${salesOrders.status} in ('DRAFT', 'PENDING', 'CONFIRMED'))::int`,
      lastOrderDate: sql<string>`max(${salesOrders.orderDate})`
    }).from(salesOrders).where(eq(salesOrders.customerId, partyId));

    // Get invoice stats
    const invoiceStats = await db.select({
      totalInvoices: sql<number>`count(*)::int`,
      totalInvoiceValue: sql<number>`coalesce(sum(${invoices.totalAmount}::numeric), 0)::numeric`,
      lastInvoiceDate: sql<string>`max(${invoices.invoiceDate})`
    }).from(invoices).where(eq(invoices.customerId, partyId));

    // Get receivables stats
    const receivableStats = await db.select({
      outstandingAmount: sql<number>`coalesce(sum(${receivables.balanceAmount}::numeric), 0)::numeric`,
      overdueAmount: sql<number>`coalesce(sum(case when ${receivables.dueDate} < current_date then ${receivables.balanceAmount}::numeric else 0 end), 0)::numeric`
    }).from(receivables).where(and(eq(receivables.customerId, partyId), eq(receivables.status, 'OPEN')));

    // Get dispatch count
    const dispatchStats = await db.select({
      totalDispatches: sql<number>`count(*)::int`
    }).from(dispatchNotes).where(eq(dispatchNotes.customerId, partyId));

    // Get NCR count
    const ncrStats = await db.select({
      totalNCRs: sql<number>`count(*)::int`
    }).from(nonConformanceReports).where(eq(nonConformanceReports.customerId, partyId));

    return {
      totalOrders: orderStats[0]?.totalOrders || 0,
      totalOrderValue: Number(orderStats[0]?.totalOrderValue) || 0,
      pendingOrders: orderStats[0]?.pendingOrders || 0,
      totalInvoices: invoiceStats[0]?.totalInvoices || 0,
      totalInvoiceValue: Number(invoiceStats[0]?.totalInvoiceValue) || 0,
      outstandingAmount: Number(receivableStats[0]?.outstandingAmount) || 0,
      overdueAmount: Number(receivableStats[0]?.overdueAmount) || 0,
      totalDispatches: dispatchStats[0]?.totalDispatches || 0,
      totalNCRs: ncrStats[0]?.totalNCRs || 0,
      lastOrderDate: orderStats[0]?.lastOrderDate || null,
      lastInvoiceDate: invoiceStats[0]?.lastInvoiceDate || null
    };
  }

  async getCustomerSalesOrders(partyId: string): Promise<SalesOrder[]> {
    return db.select().from(salesOrders).where(eq(salesOrders.customerId, partyId)).orderBy(desc(salesOrders.orderDate));
  }

  async getCustomerInvoices(partyId: string): Promise<Invoice[]> {
    return db.select().from(invoices).where(eq(invoices.customerId, partyId)).orderBy(desc(invoices.invoiceDate));
  }

  async getCustomerDispatches(partyId: string): Promise<DispatchNote[]> {
    return db.select().from(dispatchNotes).where(eq(dispatchNotes.customerId, partyId)).orderBy(desc(dispatchNotes.dispatchDate));
  }

  async getCustomerReceivables(partyId: string): Promise<Receivable[]> {
    return db.select().from(receivables).where(eq(receivables.customerId, partyId)).orderBy(desc(receivables.invoiceDate));
  }

  async getCustomerNCRs(partyId: string): Promise<NonConformanceReport[]> {
    return db.select().from(nonConformanceReports).where(eq(nonConformanceReports.customerId, partyId)).orderBy(desc(nonConformanceReports.ncrDate));
  }

  async getSupplier360Summary(partyId: string): Promise<Supplier360Summary> {
    // Get party for ratings
    const [party] = await db.select().from(parties).where(eq(parties.id, partyId));

    // Get purchase order stats
    const poStats = await db.select({
      totalPOs: sql<number>`count(*)::int`,
      totalPOValue: sql<number>`coalesce(sum(${purchaseOrders.totalAmount}::numeric), 0)::numeric`,
      pendingPOs: sql<number>`count(*) filter (where ${purchaseOrders.status} in ('DRAFT', 'PENDING_APPROVAL', 'APPROVED'))::int`,
      lastPODate: sql<string>`max(${purchaseOrders.poDate})`
    }).from(purchaseOrders).where(eq(purchaseOrders.supplierId, partyId));

    // Get GRN stats
    const grnStats = await db.select({
      totalGRNs: sql<number>`count(*)::int`,
      totalGRNValue: sql<number>`coalesce(sum(${goodsReceiptNotes.totalAmount}::numeric), 0)::numeric`,
      lastGRNDate: sql<string>`max(${goodsReceiptNotes.grnDate})`
    }).from(goodsReceiptNotes).where(eq(goodsReceiptNotes.supplierId, partyId));

    // Get payables stats
    const payableStats = await db.select({
      payableAmount: sql<number>`coalesce(sum(${payables.balanceAmount}::numeric), 0)::numeric`,
      overduePayableAmount: sql<number>`coalesce(sum(case when ${payables.dueDate} < current_date then ${payables.balanceAmount}::numeric else 0 end), 0)::numeric`
    }).from(payables).where(and(eq(payables.supplierId, partyId), eq(payables.status, 'OPEN')));

    // Get NCR count
    const ncrStats = await db.select({
      totalNCRs: sql<number>`count(*)::int`
    }).from(nonConformanceReports).where(eq(nonConformanceReports.supplierId, partyId));

    return {
      totalPOs: poStats[0]?.totalPOs || 0,
      totalPOValue: Number(poStats[0]?.totalPOValue) || 0,
      pendingPOs: poStats[0]?.pendingPOs || 0,
      totalGRNs: grnStats[0]?.totalGRNs || 0,
      totalGRNValue: Number(grnStats[0]?.totalGRNValue) || 0,
      payableAmount: Number(payableStats[0]?.payableAmount) || 0,
      overduePayableAmount: Number(payableStats[0]?.overduePayableAmount) || 0,
      totalNCRs: ncrStats[0]?.totalNCRs || 0,
      qualityRating: party?.qualityRating ? Number(party.qualityRating) : null,
      deliveryRating: party?.deliveryRating ? Number(party.deliveryRating) : null,
      priceRating: party?.priceRating ? Number(party.priceRating) : null,
      lastPODate: poStats[0]?.lastPODate || null,
      lastGRNDate: grnStats[0]?.lastGRNDate || null
    };
  }

  async getSupplierPurchaseOrders(partyId: string): Promise<PurchaseOrder[]> {
    return db.select().from(purchaseOrders).where(eq(purchaseOrders.supplierId, partyId)).orderBy(desc(purchaseOrders.poDate));
  }

  async getSupplierGRNs(partyId: string): Promise<GoodsReceiptNote[]> {
    return db.select().from(goodsReceiptNotes).where(eq(goodsReceiptNotes.supplierId, partyId)).orderBy(desc(goodsReceiptNotes.grnDate));
  }

  async getSupplierPayables(partyId: string): Promise<Payable[]> {
    return db.select().from(payables).where(eq(payables.supplierId, partyId)).orderBy(desc(payables.invoiceDate));
  }

  async getSupplierNCRs(partyId: string): Promise<NonConformanceReport[]> {
    return db.select().from(nonConformanceReports).where(eq(nonConformanceReports.supplierId, partyId)).orderBy(desc(nonConformanceReports.ncrDate));
  }

  async getCustomerProducts(partyId: string): Promise<CustomerProduct[]> {
    const result = await db.select({
      productId: salesOrderLines.productId,
      partNumber: products.partNumber,
      partName: products.partName,
      totalQuantity: sql<number>`coalesce(sum(${salesOrderLines.quantity}::numeric), 0)::numeric`,
      totalValue: sql<number>`coalesce(sum(${salesOrderLines.lineTotal}::numeric), 0)::numeric`,
      orderCount: sql<number>`count(distinct ${salesOrders.id})::int`,
      lastOrderDate: sql<string>`max(${salesOrders.orderDate})`
    })
    .from(salesOrderLines)
    .innerJoin(salesOrders, eq(salesOrderLines.salesOrderId, salesOrders.id))
    .innerJoin(products, eq(salesOrderLines.productId, products.id))
    .where(eq(salesOrders.customerId, partyId))
    .groupBy(salesOrderLines.productId, products.partNumber, products.partName)
    .orderBy(desc(sql`sum(${salesOrderLines.lineTotal}::numeric)`))
    .limit(20);
    
    return result.map(r => ({
      productId: r.productId,
      partNumber: r.partNumber,
      partName: r.partName,
      totalQuantity: Number(r.totalQuantity) || 0,
      totalValue: Number(r.totalValue) || 0,
      orderCount: r.orderCount || 0,
      lastOrderDate: r.lastOrderDate
    }));
  }

  async getSupplierProducts(partyId: string): Promise<SupplierProduct[]> {
    const result = await db.select({
      productId: purchaseOrderLines.itemId,
      partNumber: products.partNumber,
      partName: products.partName,
      totalQuantity: sql<number>`coalesce(sum(${purchaseOrderLines.quantity}::numeric), 0)::numeric`,
      totalValue: sql<number>`coalesce(sum(${purchaseOrderLines.totalAmount}::numeric), 0)::numeric`,
      poCount: sql<number>`count(distinct ${purchaseOrders.id})::int`,
      lastPODate: sql<string>`max(${purchaseOrders.poDate})`
    })
    .from(purchaseOrderLines)
    .innerJoin(purchaseOrders, eq(purchaseOrderLines.purchaseOrderId, purchaseOrders.id))
    .innerJoin(products, eq(purchaseOrderLines.itemId, products.id))
    .where(eq(purchaseOrders.supplierId, partyId))
    .groupBy(purchaseOrderLines.itemId, products.partNumber, products.partName)
    .orderBy(desc(sql`sum(${purchaseOrderLines.totalAmount}::numeric)`))
    .limit(20);
    
    return result.map(r => ({
      productId: r.productId,
      partNumber: r.partNumber,
      partName: r.partName,
      totalQuantity: Number(r.totalQuantity) || 0,
      totalValue: Number(r.totalValue) || 0,
      poCount: r.poCount || 0,
      lastPODate: r.lastPODate
    }));
  }

  // Industry Segments
  async getIndustrySegments(): Promise<IndustrySegment[]> {
    return db.select().from(industrySegments);
  }

  async getIndustrySegment(id: string): Promise<IndustrySegment | undefined> {
    const [segment] = await db.select().from(industrySegments).where(eq(industrySegments.id, id));
    return segment;
  }

  async createIndustrySegment(segment: InsertIndustrySegment): Promise<IndustrySegment> {
    const [created] = await db.insert(industrySegments).values(segment).returning();
    return created;
  }

  // Supplier Categories
  async getSupplierCategories(): Promise<SupplierCategory[]> {
    return db.select().from(supplierCategories);
  }

  async getSupplierCategory(id: string): Promise<SupplierCategory | undefined> {
    const [category] = await db.select().from(supplierCategories).where(eq(supplierCategories.id, id));
    return category;
  }

  async createSupplierCategory(category: InsertSupplierCategory): Promise<SupplierCategory> {
    const [created] = await db.insert(supplierCategories).values(category).returning();
    return created;
  }

  // Material Grades
  async getMaterialGrades(): Promise<MaterialGrade[]> {
    return db.select().from(materialGrades);
  }

  async getMaterialGrade(id: string): Promise<MaterialGrade | undefined> {
    const [grade] = await db.select().from(materialGrades).where(eq(materialGrades.id, id));
    return grade;
  }

  async createMaterialGrade(grade: InsertMaterialGrade): Promise<MaterialGrade> {
    const [created] = await db.insert(materialGrades).values(grade).returning();
    return created;
  }

  async updateMaterialGrade(id: string, updates: Partial<MaterialGrade>): Promise<MaterialGrade | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(materialGrades).set(filtered).where(eq(materialGrades.id, id)).returning();
    return updated;
  }

  // Alternative Grades
  async getAlternativeGrades(gradeId: string): Promise<AlternativeGrade[]> {
    return db.select().from(alternativeGrades).where(eq(alternativeGrades.gradeId, gradeId));
  }

  async createAlternativeGrade(alt: InsertAlternativeGrade): Promise<AlternativeGrade> {
    const [created] = await db.insert(alternativeGrades).values(alt).returning();
    return created;
  }

  async deleteAlternativeGrade(id: string): Promise<boolean> {
    const result = await db.delete(alternativeGrades).where(eq(alternativeGrades.id, id)).returning();
    return result.length > 0;
  }

  // Heat Treatment Conditions
  async getHeatTreatmentConditions(gradeId: string): Promise<HeatTreatmentCondition[]> {
    return db.select().from(heatTreatmentConditions).where(eq(heatTreatmentConditions.gradeId, gradeId)).orderBy(heatTreatmentConditions.sortOrder);
  }
  
  async createHeatTreatmentCondition(condition: InsertHeatTreatmentCondition): Promise<HeatTreatmentCondition> {
    const [created] = await db.insert(heatTreatmentConditions).values(condition).returning();
    return created;
  }
  
  async deleteHeatTreatmentConditions(gradeId: string): Promise<void> {
    await db.delete(heatTreatmentConditions).where(eq(heatTreatmentConditions.gradeId, gradeId));
  }
  
  // Jominy Data
  async getJominyData(gradeId: string): Promise<JominyData[]> {
    return db.select().from(jominyData).where(eq(jominyData.gradeId, gradeId)).orderBy(jominyData.distanceMm);
  }
  
  async createJominyData(data: InsertJominyData): Promise<JominyData> {
    const [created] = await db.insert(jominyData).values(data).returning();
    return created;
  }
  
  async deleteJominyData(gradeId: string): Promise<void> {
    await db.delete(jominyData).where(eq(jominyData.gradeId, gradeId));
  }

  async deleteJominyPoint(pointId: string): Promise<void> {
    await db.delete(jominyData).where(eq(jominyData.id, pointId));
  }

  async deleteEquivalentGrades(primaryGradeId: string): Promise<void> {
    await db.delete(materialGrades).where(eq(materialGrades.primaryGradeId, primaryGradeId));
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return db.select().from(products);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [created] = await db.insert(products).values(product).returning();
    return created;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(products).set(filtered).where(eq(products.id, id)).returning();
    return updated;
  }

  // Effective Chemistry Limits (Product Override Pattern)
  async getEffectiveChemistryLimits(productId: string): Promise<EffectiveChemistryLimits | undefined> {
    const product = await this.getProduct(productId);
    if (!product) return undefined;

    let materialGrade: MaterialGrade | undefined;
    if (product.materialGradeId) {
      materialGrade = await this.getMaterialGrade(product.materialGradeId);
    }

    return buildEffectiveChemistryLimits(product, materialGrade);
  }

  async validateChemistry(productId: string, actualValues: Record<string, number>): Promise<{ valid: boolean; violations: string[] }> {
    return validateChemistryImpl(this, productId, actualValues);
  }

  // Custom Tool Categories
  async getCustomToolCategories(): Promise<CustomToolCategory[]> {
    return db.select().from(customToolCategories);
  }

  async getCustomToolCategory(id: string): Promise<CustomToolCategory | undefined> {
    const [cat] = await db.select().from(customToolCategories).where(eq(customToolCategories.id, id));
    return cat;
  }

  async createCustomToolCategory(data: InsertCustomToolCategory): Promise<CustomToolCategory> {
    const [created] = await db.insert(customToolCategories).values(data).returning();
    return created;
  }

  async updateCustomToolCategory(id: string, data: Partial<InsertCustomToolCategory>): Promise<CustomToolCategory | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(customToolCategories).set(filtered).where(eq(customToolCategories.id, id)).returning();
    return updated;
  }

  async deleteCustomToolCategory(id: string): Promise<boolean> {
    const result = await db.delete(customToolCategories).where(eq(customToolCategories.id, id));
    return true;
  }

  // Dies
  async getDies(): Promise<Die[]> {
    return db.select().from(dies);
  }

  async getDie(id: string): Promise<Die | undefined> {
    const [die] = await db.select().from(dies).where(eq(dies.id, id));
    return die;
  }

  async createDie(die: InsertDie): Promise<Die> {
    const [created] = await db.insert(dies).values(die).returning();
    return created;
  }

  async updateDie(id: string, updates: Partial<Die>): Promise<Die | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(dies).set(filtered).where(eq(dies.id, id)).returning();
    return updated;
  }

  // Die Sets
  async getDieSets(): Promise<DieSet[]> {
    return db.select().from(dieSets);
  }
  
  async getDieSet(id: string): Promise<DieSet | undefined> {
    const [dieSet] = await db.select().from(dieSets).where(eq(dieSets.id, id));
    return dieSet;
  }
  
  async createDieSet(data: InsertDieSet): Promise<DieSet> {
    const [created] = await db.insert(dieSets).values(data).returning();
    return created;
  }
  
  async updateDieSet(id: string, data: Partial<InsertDieSet>): Promise<DieSet | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(dieSets).set(filtered).where(eq(dieSets.id, id)).returning();
    return updated;
  }
  
  async getDiesInSet(setId: string): Promise<Die[]> {
    return db.select().from(dies).where(eq(dies.dieSetId, setId));
  }
  
  // Die Components
  async getDieComponents(dieId: string): Promise<DieComponent[]> {
    return db.select().from(dieComponents).where(eq(dieComponents.dieId, dieId));
  }
  
  async getDieComponent(id: string): Promise<DieComponent | undefined> {
    const [comp] = await db.select().from(dieComponents).where(eq(dieComponents.id, id));
    return comp;
  }
  
  async createDieComponent(data: InsertDieComponent): Promise<DieComponent> {
    const [created] = await db.insert(dieComponents).values(data).returning();
    return created;
  }
  
  async updateDieComponent(id: string, data: Partial<InsertDieComponent>): Promise<DieComponent | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(dieComponents).set(filtered).where(eq(dieComponents.id, id)).returning();
    return updated;
  }
  
  async deleteDieComponent(id: string): Promise<boolean> {
    const result = await db.delete(dieComponents).where(eq(dieComponents.id, id));
    return true;
  }
  
  // Die Shot Logs
  async getDieShotLogs(dieId: string): Promise<DieShotLog[]> {
    return db.select().from(dieShotLogs).where(eq(dieShotLogs.dieId, dieId)).orderBy(desc(dieShotLogs.logDate));
  }
  
  async createDieShotLog(data: InsertDieShotLog): Promise<DieShotLog> {
    const [created] = await db.insert(dieShotLogs).values(data).returning();
    return created;
  }
  
  async getDieShotLogsByDateRange(dieId: string, startDate: Date, endDate: Date): Promise<DieShotLog[]> {
    return db.select().from(dieShotLogs)
      .where(and(
        eq(dieShotLogs.dieId, dieId),
        sql`${dieShotLogs.logDate} >= ${startDate}`,
        sql`${dieShotLogs.logDate} <= ${endDate}`
      ))
      .orderBy(desc(dieShotLogs.logDate));
  }

  // Heat Numbers
  async getHeatNumbers(): Promise<HeatNumber[]> {
    return db.select().from(heatNumbers);
  }

  async getHeatNumber(id: string): Promise<HeatNumber | undefined> {
    const [heat] = await db.select().from(heatNumbers).where(eq(heatNumbers.id, id));
    return heat;
  }

  async createHeatNumber(heat: InsertHeatNumber): Promise<HeatNumber> {
    const [created] = await db.insert(heatNumbers).values(heat).returning();
    return created;
  }

  async getHeatNumberByCode(heatNumber: string): Promise<HeatNumber | undefined> {
    const [heat] = await db.select().from(heatNumbers).where(eq(heatNumbers.heatNumber, heatNumber));
    return heat;
  }

  async updateHeatNumber(id: string, updates: Partial<HeatNumber>): Promise<HeatNumber | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(heatNumbers).set(filtered).where(eq(heatNumbers.id, id)).returning();
    return updated;
  }

  async getHeatNumberChemistry(heatNumberId: string): Promise<HeatNumberChemistry[]> {
    return db.select().from(heatNumberChemistry).where(eq(heatNumberChemistry.heatNumberId, heatNumberId));
  }

  async upsertHeatNumberChemistry(heatNumberId: string, entries: { elementSymbol: string; elementName?: string; actualValue?: string | null; minValue?: string; maxValue?: string; isOutOfSpec?: boolean }[], replaceAll?: boolean): Promise<HeatNumberChemistry[]> {
    if (replaceAll) {
      await db.delete(heatNumberChemistry).where(eq(heatNumberChemistry.heatNumberId, heatNumberId));
      if (entries.length === 0) return [];
      const inserted = await db.insert(heatNumberChemistry).values(
        entries.map(entry => ({
          heatNumberId,
          elementSymbol: entry.elementSymbol,
          elementName: entry.elementName ?? null,
          actualValue: entry.actualValue ?? null,
          minValue: entry.minValue ?? null,
          maxValue: entry.maxValue ?? null,
          isOutOfSpec: entry.isOutOfSpec ?? null,
        }))
      ).returning();
      return inserted;
    }
    const result: HeatNumberChemistry[] = [];
    for (const entry of entries) {
      const [existing] = await db.select().from(heatNumberChemistry)
        .where(sql`${heatNumberChemistry.heatNumberId} = ${heatNumberId} AND ${heatNumberChemistry.elementSymbol} = ${entry.elementSymbol}`);
      if (existing) {
        const [updated] = await db.update(heatNumberChemistry)
          .set({ actualValue: entry.actualValue ?? null, minValue: entry.minValue ?? null, maxValue: entry.maxValue ?? null, isOutOfSpec: entry.isOutOfSpec ?? null, elementName: entry.elementName ?? existing.elementName })
          .where(eq(heatNumberChemistry.id, existing.id))
          .returning();
        result.push(updated);
      } else {
        const [created] = await db.insert(heatNumberChemistry).values({
          heatNumberId,
          elementSymbol: entry.elementSymbol,
          elementName: entry.elementName ?? null,
          actualValue: entry.actualValue ?? null,
          minValue: entry.minValue ?? null,
          maxValue: entry.maxValue ?? null,
          isOutOfSpec: entry.isOutOfSpec ?? null,
        }).returning();
        result.push(created);
      }
    }
    return result;
  }

  // Warehouses
  async getWarehouses(): Promise<Warehouse[]> {
    return db.select().from(warehouses);
  }

  async getWarehouse(id: string): Promise<Warehouse | undefined> {
    const [warehouse] = await db.select().from(warehouses).where(eq(warehouses.id, id));
    return warehouse;
  }

  async createWarehouse(warehouse: InsertWarehouse): Promise<Warehouse> {
    const [created] = await db.insert(warehouses).values(warehouse).returning();
    return created;
  }

  async updateWarehouse(id: string, updates: Partial<Warehouse>): Promise<Warehouse | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(warehouses).set(filtered).where(eq(warehouses.id, id)).returning();
    return updated;
  }

  // Storage Locations
  async getStorageLocations(): Promise<StorageLocation[]> {
    return db.select().from(storageLocations);
  }

  async getStorageLocation(id: string): Promise<StorageLocation | undefined> {
    const [location] = await db.select().from(storageLocations).where(eq(storageLocations.id, id));
    return location;
  }

  async getStorageLocationsByWarehouse(warehouseId: string): Promise<StorageLocation[]> {
    return db.select().from(storageLocations).where(eq(storageLocations.warehouseId, warehouseId));
  }

  async createStorageLocation(location: InsertStorageLocation): Promise<StorageLocation> {
    const [created] = await db.insert(storageLocations).values(location).returning();
    return created;
  }

  async updateStorageLocation(id: string, updates: Partial<StorageLocation>): Promise<StorageLocation | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(storageLocations).set(filtered).where(eq(storageLocations.id, id)).returning();
    return updated;
  }

  // Inventory Stock
  async getInventoryStock(): Promise<InventoryStock[]> {
    return db.select().from(inventoryStock);
  }

  async getInventoryStockByWarehouse(warehouseId: string): Promise<InventoryStock[]> {
    return db.select().from(inventoryStock).where(eq(inventoryStock.warehouseId, warehouseId));
  }

  async getInventoryStockByHeat(heatNumberId: string): Promise<InventoryStock[]> {
    return db.select().from(inventoryStock).where(eq(inventoryStock.heatNumberId, heatNumberId));
  }

  async createInventoryStock(stock: InsertInventoryStock): Promise<InventoryStock> {
    const [created] = await db.insert(inventoryStock).values(stock).returning();
    return created;
  }

  async updateInventoryStock(id: string, updates: Partial<InventoryStock>): Promise<InventoryStock | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(inventoryStock).set(filtered).where(eq(inventoryStock.id, id)).returning();
    return updated;
  }

  // Stock Transactions
  async getStockTransactions(): Promise<StockTransaction[]> {
    return db.select().from(stockTransactions);
  }

  async getStockTransaction(id: string): Promise<StockTransaction | undefined> {
    const [transaction] = await db.select().from(stockTransactions).where(eq(stockTransactions.id, id));
    return transaction;
  }

  async createStockTransaction(transaction: InsertStockTransaction): Promise<StockTransaction> {
    const [created] = await db.insert(stockTransactions).values(transaction).returning();
    return created;
  }

  // Purchase Orders
  async getPurchaseOrders(): Promise<PurchaseOrder[]> {
    return db.select().from(purchaseOrders);
  }

  async getPurchaseOrder(id: string): Promise<PurchaseOrder | undefined> {
    const [po] = await db.select().from(purchaseOrders).where(eq(purchaseOrders.id, id));
    return po;
  }

  async getPurchaseOrderByNumber(poNumber: string): Promise<PurchaseOrder | undefined> {
    const [po] = await db.select().from(purchaseOrders).where(eq(purchaseOrders.poNumber, poNumber));
    return po;
  }

  async createPurchaseOrder(po: InsertPurchaseOrder): Promise<PurchaseOrder> {
    const [created] = await db.insert(purchaseOrders).values(po).returning();
    return created;
  }

  async updatePurchaseOrder(id: string, data: Partial<InsertPurchaseOrder>): Promise<PurchaseOrder | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(purchaseOrders).set(filtered).where(eq(purchaseOrders.id, id)).returning();
    return updated;
  }

  // Purchase Order Lines
  async getPurchaseOrderLines(poId: string): Promise<PurchaseOrderLine[]> {
    return db.select().from(purchaseOrderLines).where(eq(purchaseOrderLines.purchaseOrderId, poId));
  }

  async createPurchaseOrderLine(data: InsertPurchaseOrderLine): Promise<PurchaseOrderLine> {
    const [created] = await db.insert(purchaseOrderLines).values(data).returning();
    return created;
  }

  async updatePurchaseOrderLine(id: string, data: Partial<InsertPurchaseOrderLine>): Promise<PurchaseOrderLine | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(purchaseOrderLines).set(filtered).where(eq(purchaseOrderLines.id, id)).returning();
    return updated;
  }

  async deletePurchaseOrderLine(id: string): Promise<boolean> {
    const result = await db.delete(purchaseOrderLines).where(eq(purchaseOrderLines.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  // Goods Receipt Notes
  async getGoodsReceiptNotes(): Promise<GoodsReceiptNote[]> {
    return db.select().from(goodsReceiptNotes);
  }

  async getGoodsReceiptNote(id: string): Promise<GoodsReceiptNote | undefined> {
    const [grn] = await db.select().from(goodsReceiptNotes).where(eq(goodsReceiptNotes.id, id));
    return grn;
  }

  async getGoodsReceiptNoteByNumber(grnNumber: string): Promise<GoodsReceiptNote | undefined> {
    const [grn] = await db.select().from(goodsReceiptNotes).where(eq(goodsReceiptNotes.grnNumber, grnNumber));
    return grn;
  }

  async getGoodsReceiptNotesByPO(poId: string): Promise<GoodsReceiptNote[]> {
    return db.select().from(goodsReceiptNotes).where(eq(goodsReceiptNotes.purchaseOrderId, poId));
  }

  async createGoodsReceiptNote(data: InsertGoodsReceiptNote): Promise<GoodsReceiptNote> {
    const [created] = await db.insert(goodsReceiptNotes).values(data).returning();
    return created;
  }

  async updateGoodsReceiptNote(id: string, data: Partial<InsertGoodsReceiptNote>): Promise<GoodsReceiptNote | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(goodsReceiptNotes).set(filtered).where(eq(goodsReceiptNotes.id, id)).returning();
    return updated;
  }

  // GRN Lines
  async getGrnLines(grnId: string): Promise<GrnLine[]> {
    return db.select().from(grnLines).where(eq(grnLines.grnId, grnId));
  }

  async createGrnLine(data: InsertGrnLine): Promise<GrnLine> {
    const [created] = await db.insert(grnLines).values(data).returning();
    return created;
  }

  async updateGrnLine(id: string, data: Partial<InsertGrnLine>): Promise<GrnLine | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(grnLines).set(filtered).where(eq(grnLines.id, id)).returning();
    return updated;
  }

  async deleteGrnLine(id: string): Promise<boolean> {
    const result = await db.delete(grnLines).where(eq(grnLines.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  // Purchase Requisitions
  async getPurchaseRequisitions(): Promise<PurchaseRequisition[]> {
    return db.select().from(purchaseRequisitions);
  }

  async getPurchaseRequisition(id: string): Promise<PurchaseRequisition | undefined> {
    const [pr] = await db.select().from(purchaseRequisitions).where(eq(purchaseRequisitions.id, id));
    return pr;
  }

  async getPurchaseRequisitionByNumber(prNumber: string): Promise<PurchaseRequisition | undefined> {
    const [pr] = await db.select().from(purchaseRequisitions).where(eq(purchaseRequisitions.prNumber, prNumber));
    return pr;
  }

  async createPurchaseRequisition(data: InsertPurchaseRequisition): Promise<PurchaseRequisition> {
    const [created] = await db.insert(purchaseRequisitions).values(data).returning();
    return created;
  }

  async updatePurchaseRequisition(id: string, data: Partial<InsertPurchaseRequisition>): Promise<PurchaseRequisition | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(purchaseRequisitions).set(filtered).where(eq(purchaseRequisitions.id, id)).returning();
    return updated;
  }

  // Purchase Requisition Lines
  async getPurchaseRequisitionLines(prId: string): Promise<PurchaseRequisitionLine[]> {
    return db.select().from(purchaseRequisitionLines).where(eq(purchaseRequisitionLines.purchaseRequisitionId, prId));
  }

  async createPurchaseRequisitionLine(data: InsertPurchaseRequisitionLine): Promise<PurchaseRequisitionLine> {
    const [created] = await db.insert(purchaseRequisitionLines).values(data).returning();
    return created;
  }

  async updatePurchaseRequisitionLine(id: string, data: Partial<InsertPurchaseRequisitionLine>): Promise<PurchaseRequisitionLine | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(purchaseRequisitionLines).set(filtered).where(eq(purchaseRequisitionLines.id, id)).returning();
    return updated;
  }

  async deletePurchaseRequisitionLine(id: string): Promise<boolean> {
    const result = await db.delete(purchaseRequisitionLines).where(eq(purchaseRequisitionLines.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  // Sales Orders
  async getSalesOrders(): Promise<SalesOrder[]> {
    return db.select().from(salesOrders);
  }

  async getSalesOrder(id: string): Promise<SalesOrder | undefined> {
    const [so] = await db.select().from(salesOrders).where(eq(salesOrders.id, id));
    return so;
  }

  async createSalesOrder(so: InsertSalesOrder): Promise<SalesOrder> {
    const [created] = await db.insert(salesOrders).values(so).returning();
    return created;
  }

  // Work Orders
  async getWorkOrders(): Promise<WorkOrder[]> {
    return db.select().from(workOrders);
  }

  async getWorkOrder(id: string): Promise<WorkOrder | undefined> {
    const [wo] = await db.select().from(workOrders).where(eq(workOrders.id, id));
    return wo;
  }

  async createWorkOrder(wo: InsertWorkOrder): Promise<WorkOrder> {
    const [created] = await db.insert(workOrders).values(wo).returning();
    return created;
  }

  // Invoices
  async getInvoices(): Promise<Invoice[]> {
    return db.select().from(invoices);
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice;
  }

  async createInvoice(invoice: InsertInvoice): Promise<Invoice> {
    const [created] = await db.insert(invoices).values(invoice).returning();
    return created;
  }

  // System Settings
  async getSystemSettings(): Promise<{ settingKey: string; settingValue: string | null; description: string | null }[]> {
    return db.select().from(systemSettings);
  }

  async getSystemSetting(key: string): Promise<{ settingKey: string; settingValue: string | null; description: string | null } | undefined> {
    const [setting] = await db.select().from(systemSettings).where(eq(systemSettings.settingKey, key));
    return setting;
  }

  async upsertSystemSetting(key: string, value: string, description?: string): Promise<{ settingKey: string; settingValue: string | null; description: string | null }> {
    const existing = await this.getSystemSetting(key);
    if (existing) {
      const [updated] = await db.update(systemSettings)
        .set({ settingValue: value, description: description ?? existing.description })
        .where(eq(systemSettings.settingKey, key))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(systemSettings)
        .values({ settingKey: key, settingValue: value, description: description ?? null })
        .returning();
      return created;
    }
  }

  // Dashboard Stats
  async getDashboardStats() {
    const allParties = await db.select().from(parties);
    const allProducts = await db.select().from(products);
    const allDies = await db.select().from(dies);
    const allSalesOrders = await db.select().from(salesOrders);
    const allPurchaseOrders = await db.select().from(purchaseOrders);
    const allWorkOrders = await db.select().from(workOrders);
    const allInvoices = await db.select().from(invoices);

    return {
      totalCustomers: allParties.filter(p => p.isCustomer || p.partyType === "CUSTOMER").length,
      totalSuppliers: allParties.filter(p => p.isSupplier || p.partyType === "SUPPLIER").length,
      totalProducts: allProducts.length,
      totalDies: allDies.length,
      totalSalesOrders: allSalesOrders.length,
      openSalesOrders: allSalesOrders.filter(so => so.status !== "CLOSED" && so.status !== "CANCELLED").length,
      totalPurchaseOrders: allPurchaseOrders.length,
      openPurchaseOrders: allPurchaseOrders.filter(po => po.status !== "COMPLETED" && po.status !== "CANCELLED").length,
      totalWorkOrders: allWorkOrders.length,
      activeWorkOrders: allWorkOrders.filter(wo => wo.status === "IN_PROGRESS" || wo.status === "RELEASED").length,
      totalInvoices: allInvoices.length,
      pendingInvoices: allInvoices.filter(inv => inv.paymentStatus !== "PAID").length,
      totalMaterialGrades: (await db.select().from(materialGrades)).length,
    };
  }

  // ===== QMS: Inspection Requests =====
  async getInspectionRequests(): Promise<InspectionRequest[]> {
    return db.select().from(inspectionRequests);
  }

  async getInspectionRequest(id: string): Promise<InspectionRequest | undefined> {
    const [request] = await db.select().from(inspectionRequests).where(eq(inspectionRequests.id, id));
    return request;
  }

  async getInspectionRequestByNumber(number: string): Promise<InspectionRequest | undefined> {
    const [request] = await db.select().from(inspectionRequests).where(eq(inspectionRequests.inspectionNumber, number));
    return request;
  }

  async createInspectionRequest(data: InsertInspectionRequest): Promise<InspectionRequest> {
    const [created] = await db.insert(inspectionRequests).values(data).returning();
    return created;
  }

  async updateInspectionRequest(id: string, data: Partial<InsertInspectionRequest>): Promise<InspectionRequest | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(inspectionRequests).set(filtered).where(eq(inspectionRequests.id, id)).returning();
    return updated;
  }

  // ===== QMS: Inspection Results =====
  async getInspectionResults(requestId: string): Promise<InspectionResult[]> {
    return db.select().from(inspectionResults).where(eq(inspectionResults.inspectionRequestId, requestId));
  }

  async createInspectionResult(data: InsertInspectionResult): Promise<InspectionResult> {
    const [created] = await db.insert(inspectionResults).values(data).returning();
    return created;
  }

  async updateInspectionResult(id: string, data: Partial<InsertInspectionResult>): Promise<InspectionResult | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(inspectionResults).set(filtered).where(eq(inspectionResults.id, id)).returning();
    return updated;
  }

  // ===== QMS: Non-Conformance Reports =====
  async getNonConformanceReports(): Promise<NonConformanceReport[]> {
    return db.select().from(nonConformanceReports);
  }

  async getNonConformanceReport(id: string): Promise<NonConformanceReport | undefined> {
    const [ncr] = await db.select().from(nonConformanceReports).where(eq(nonConformanceReports.id, id));
    return ncr;
  }

  async getNonConformanceReportByNumber(number: string): Promise<NonConformanceReport | undefined> {
    const [ncr] = await db.select().from(nonConformanceReports).where(eq(nonConformanceReports.ncrNumber, number));
    return ncr;
  }

  async createNonConformanceReport(data: InsertNonConformanceReport): Promise<NonConformanceReport> {
    const [created] = await db.insert(nonConformanceReports).values(data).returning();
    return created;
  }

  async updateNonConformanceReport(id: string, data: Partial<InsertNonConformanceReport>): Promise<NonConformanceReport | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(nonConformanceReports).set(filtered).where(eq(nonConformanceReports.id, id)).returning();
    return updated;
  }

  // ===== QMS: Test Certificates =====
  async getTestCertificates(): Promise<TestCertificate[]> {
    return db.select().from(testCertificates);
  }

  async getTestCertificate(id: string): Promise<TestCertificate | undefined> {
    const [tc] = await db.select().from(testCertificates).where(eq(testCertificates.id, id));
    return tc;
  }

  async getTestCertificateByNumber(number: string): Promise<TestCertificate | undefined> {
    const [tc] = await db.select().from(testCertificates).where(eq(testCertificates.tcNumber, number));
    return tc;
  }

  async createTestCertificate(data: InsertTestCertificate): Promise<TestCertificate> {
    const [created] = await db.insert(testCertificates).values(data).returning();
    return created;
  }

  async updateTestCertificate(id: string, data: Partial<InsertTestCertificate>): Promise<TestCertificate | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(testCertificates).set(filtered).where(eq(testCertificates.id, id)).returning();
    return updated;
  }

  // ===== MES: Work Orders (enhanced) =====
  async getWorkOrderByNumber(number: string): Promise<WorkOrder | undefined> {
    const [wo] = await db.select().from(workOrders).where(eq(workOrders.workOrderNumber, number));
    return wo;
  }

  async updateWorkOrder(id: string, data: Partial<InsertWorkOrder>): Promise<WorkOrder | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(workOrders).set(filtered).where(eq(workOrders.id, id)).returning();
    return updated;
  }

  // ===== MES: Job Cards =====
  async getJobCards(jobCardId?: string): Promise<JobCard[]> {
    if (jobCardId) {
      return db.select().from(jobCards).where(eq(jobCards.id, jobCardId));
    }
    return db.select().from(jobCards);
  }

  async getJobCard(id: string): Promise<JobCard | undefined> {
    const [jc] = await db.select().from(jobCards).where(eq(jobCards.id, id));
    return jc;
  }

  async getJobCardByNumber(number: string): Promise<JobCard | undefined> {
    const [jc] = await db.select().from(jobCards).where(eq(jobCards.jobCardNumber, number));
    return jc;
  }

  async createJobCard(data: InsertJobCard): Promise<JobCard> {
    const [created] = await db.insert(jobCards).values(data).returning();
    return created;
  }

  async updateJobCard(id: string, data: Partial<InsertJobCard>): Promise<JobCard | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(jobCards).set(filtered).where(eq(jobCards.id, id)).returning();
    return updated;
  }

  // ===== MES: Production Logs =====
  async getProductionLogs(workOrderId?: string): Promise<ProductionLog[]> {
    if (workOrderId) {
      return db.select().from(productionLogs).where(eq(productionLogs.workOrderId, workOrderId));
    }
    return db.select().from(productionLogs);
  }

  async getProductionLog(id: string): Promise<ProductionLog | undefined> {
    const [log] = await db.select().from(productionLogs).where(eq(productionLogs.id, id));
    return log;
  }

  async createProductionLog(data: InsertProductionLog): Promise<ProductionLog> {
    const [created] = await db.insert(productionLogs).values(data).returning();
    return created;
  }

  async updateProductionLog(id: string, data: Partial<InsertProductionLog>): Promise<ProductionLog | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(productionLogs).set(filtered).where(eq(productionLogs.id, id)).returning();
    return updated;
  }

  // ===== MES: Die Management Updates =====
  async updateDieShots(dieId: string, shotsUsed: number): Promise<Die | undefined> {
    const die = await this.getDie(dieId);
    if (!die) return undefined;
    const currentShots = (die.currentShots ?? 0) + shotsUsed;
    const designedLife = die.designedLife ?? 0;
    const remainingLifePercent = designedLife > 0 
      ? Math.max(0, ((designedLife - currentShots) / designedLife) * 100).toFixed(2)
      : "0";
    const [updated] = await db.update(dies)
      .set({ currentShots, remainingLifePercent })
      .where(eq(dies.id, dieId))
      .returning();
    return updated;
  }

  // ===== Work Centers =====
  async getWorkCenters(): Promise<any[]> {
    return db.select().from(workCenters);
  }

  async getWorkCenter(id: string): Promise<any | undefined> {
    const [wc] = await db.select().from(workCenters).where(eq(workCenters.id, id));
    return wc;
  }

  // ===== MES: Production Lines =====
  async getProductionLines(): Promise<ProductionLine[]> {
    return db.select().from(productionLines);
  }

  async getProductionLine(id: string): Promise<ProductionLine | undefined> {
    const [line] = await db.select().from(productionLines).where(eq(productionLines.id, id));
    return line;
  }

  async createProductionLine(data: InsertProductionLine): Promise<ProductionLine> {
    const [created] = await db.insert(productionLines).values(data).returning();
    return created;
  }

  async updateProductionLine(id: string, data: Partial<InsertProductionLine>): Promise<ProductionLine | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(productionLines).set(filtered).where(eq(productionLines.id, id)).returning();
    return updated;
  }

  // ===== MES: Material Allocations =====
  async getMaterialAllocations(): Promise<MaterialAllocation[]> {
    return db.select().from(materialAllocations);
  }

  async getMaterialAllocation(id: string): Promise<MaterialAllocation | undefined> {
    const [allocation] = await db.select().from(materialAllocations).where(eq(materialAllocations.id, id));
    return allocation;
  }

  async createMaterialAllocation(data: InsertMaterialAllocation): Promise<MaterialAllocation> {
    const [created] = await db.insert(materialAllocations).values(data).returning();
    return created;
  }

  async updateMaterialAllocation(id: string, data: Partial<InsertMaterialAllocation>): Promise<MaterialAllocation | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(materialAllocations).set(filtered).where(eq(materialAllocations.id, id)).returning();
    return updated;
  }

  async deleteMaterialAllocation(id: string): Promise<boolean> {
    const result = await db.delete(materialAllocations).where(eq(materialAllocations.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // ===== MES: Shifts =====
  async getShifts(): Promise<Shift[]> {
    return db.select().from(shifts);
  }

  async getShift(id: string): Promise<Shift | undefined> {
    const [shift] = await db.select().from(shifts).where(eq(shifts.id, id));
    return shift;
  }

  async createShift(data: InsertShift): Promise<Shift> {
    const [created] = await db.insert(shifts).values(data).returning();
    return created;
  }

  // ===== MES: Scrap Reasons =====
  async getScrapReasons(): Promise<ScrapReason[]> {
    return db.select().from(scrapReasons);
  }

  async getScrapReason(id: string): Promise<ScrapReason | undefined> {
    const [reason] = await db.select().from(scrapReasons).where(eq(scrapReasons.id, id));
    return reason;
  }

  async createScrapReason(data: InsertScrapReason): Promise<ScrapReason> {
    const [created] = await db.insert(scrapReasons).values(data).returning();
    return created;
  }

  // ===== MES: Downtime Reasons =====
  async getDowntimeReasons(): Promise<DowntimeReason[]> {
    return db.select().from(downtimeReasons);
  }

  async getDowntimeReason(id: string): Promise<DowntimeReason | undefined> {
    const [reason] = await db.select().from(downtimeReasons).where(eq(downtimeReasons.id, id));
    return reason;
  }

  async createDowntimeReason(data: InsertDowntimeReason): Promise<DowntimeReason> {
    const [created] = await db.insert(downtimeReasons).values(data).returning();
    return created;
  }

  // ===== MES: Downtime Logs =====
  async getDowntimeLogs(productionLineId?: string): Promise<DowntimeLog[]> {
    if (productionLineId) {
      return db.select().from(downtimeLogs).where(eq(downtimeLogs.productionLineId, productionLineId));
    }
    return db.select().from(downtimeLogs);
  }

  async getDowntimeLog(id: string): Promise<DowntimeLog | undefined> {
    const [log] = await db.select().from(downtimeLogs).where(eq(downtimeLogs.id, id));
    return log;
  }

  async createDowntimeLog(data: InsertDowntimeLog): Promise<DowntimeLog> {
    const [created] = await db.insert(downtimeLogs).values(data).returning();
    return created;
  }

  // ===== CRM/Sales: Enhanced Sales Orders =====
  async getSalesOrderByNumber(number: string): Promise<SalesOrder | undefined> {
    const [so] = await db.select().from(salesOrders).where(eq(salesOrders.orderNumber, number));
    return so;
  }

  async updateSalesOrder(id: string, data: Partial<InsertSalesOrder>): Promise<SalesOrder | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(salesOrders).set(filtered).where(eq(salesOrders.id, id)).returning();
    return updated;
  }

  // ===== CRM/Sales: Sales Order Lines =====
  async getSalesOrderLines(salesOrderId: string): Promise<SalesOrderLine[]> {
    return db.select().from(salesOrderLines).where(eq(salesOrderLines.salesOrderId, salesOrderId));
  }

  async createSalesOrderLine(data: InsertSalesOrderLine): Promise<SalesOrderLine> {
    const [created] = await db.insert(salesOrderLines).values(data).returning();
    return created;
  }

  async updateSalesOrderLine(id: string, data: Partial<InsertSalesOrderLine>): Promise<SalesOrderLine | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(salesOrderLines).set(filtered).where(eq(salesOrderLines.id, id)).returning();
    return updated;
  }

  // ===== CRM/Sales: Dispatch Notes =====
  async getDispatchNotes(): Promise<DispatchNote[]> {
    return db.select().from(dispatchNotes);
  }

  async getDispatchNote(id: string): Promise<DispatchNote | undefined> {
    const [dn] = await db.select().from(dispatchNotes).where(eq(dispatchNotes.id, id));
    return dn;
  }

  async getDispatchNoteByNumber(number: string): Promise<DispatchNote | undefined> {
    const [dn] = await db.select().from(dispatchNotes).where(eq(dispatchNotes.dispatchNumber, number));
    return dn;
  }

  async createDispatchNote(data: InsertDispatchNote): Promise<DispatchNote> {
    const [created] = await db.insert(dispatchNotes).values(data).returning();
    return created;
  }

  async updateDispatchNote(id: string, data: Partial<InsertDispatchNote>): Promise<DispatchNote | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(dispatchNotes).set(filtered).where(eq(dispatchNotes.id, id)).returning();
    return updated;
  }

  // ===== CRM/Sales: Dispatch Lines =====
  async getDispatchLines(dispatchNoteId: string): Promise<DispatchLine[]> {
    return db.select().from(dispatchLines).where(eq(dispatchLines.dispatchNoteId, dispatchNoteId));
  }

  async createDispatchLine(data: InsertDispatchLine): Promise<DispatchLine> {
    const [created] = await db.insert(dispatchLines).values(data).returning();
    return created;
  }

  // ===== CRM/Sales: Enhanced Invoices =====
  async getInvoiceByNumber(number: string): Promise<Invoice | undefined> {
    const [inv] = await db.select().from(invoices).where(eq(invoices.invoiceNumber, number));
    return inv;
  }

  async updateInvoice(id: string, data: Partial<InsertInvoice>): Promise<Invoice | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(invoices).set(filtered).where(eq(invoices.id, id)).returning();
    return updated;
  }

  // ===== CRM/Sales: Invoice Lines =====
  async getInvoiceLines(invoiceId: string): Promise<InvoiceLine[]> {
    return db.select().from(invoiceLines).where(eq(invoiceLines.invoiceId, invoiceId));
  }

  async createInvoiceLine(data: InsertInvoiceLine): Promise<InvoiceLine> {
    const [created] = await db.insert(invoiceLines).values(data).returning();
    return created;
  }

  // ===== FINANCE: Chart of Accounts =====
  async getChartOfAccounts(): Promise<ChartOfAccount[]> {
    return db.select().from(chartOfAccounts);
  }

  async getChartOfAccount(id: string): Promise<ChartOfAccount | undefined> {
    const [acc] = await db.select().from(chartOfAccounts).where(eq(chartOfAccounts.id, id));
    return acc;
  }

  async getChartOfAccountByCode(code: string): Promise<ChartOfAccount | undefined> {
    const [acc] = await db.select().from(chartOfAccounts).where(eq(chartOfAccounts.accountCode, code));
    return acc;
  }

  async createChartOfAccount(data: InsertChartOfAccount): Promise<ChartOfAccount> {
    const [created] = await db.insert(chartOfAccounts).values(data).returning();
    return created;
  }

  async updateChartOfAccount(id: string, data: Partial<InsertChartOfAccount>): Promise<ChartOfAccount | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(chartOfAccounts).set(filtered).where(eq(chartOfAccounts.id, id)).returning();
    return updated;
  }

  // ===== FINANCE: Journal Entries =====
  async getJournalEntries(): Promise<JournalEntry[]> {
    return db.select().from(journalEntries);
  }

  async getJournalEntry(id: string): Promise<JournalEntry | undefined> {
    const [je] = await db.select().from(journalEntries).where(eq(journalEntries.id, id));
    return je;
  }

  async getJournalEntryByNumber(number: string): Promise<JournalEntry | undefined> {
    const [je] = await db.select().from(journalEntries).where(eq(journalEntries.entryNumber, number));
    return je;
  }

  async createJournalEntry(data: InsertJournalEntry): Promise<JournalEntry> {
    const [created] = await db.insert(journalEntries).values(data).returning();
    return created;
  }

  async updateJournalEntry(id: string, data: Partial<InsertJournalEntry>): Promise<JournalEntry | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(journalEntries).set(filtered).where(eq(journalEntries.id, id)).returning();
    return updated;
  }

  // ===== FINANCE: Journal Entry Lines =====
  async getJournalEntryLines(journalEntryId: string): Promise<JournalEntryLine[]> {
    return db.select().from(journalEntryLines).where(eq(journalEntryLines.journalEntryId, journalEntryId));
  }

  async createJournalEntryLine(data: InsertJournalEntryLine): Promise<JournalEntryLine> {
    const [created] = await db.insert(journalEntryLines).values(data).returning();
    return created;
  }

  // ===== FINANCE: Payables (AP) =====
  async getPayables(): Promise<Payable[]> {
    return db.select().from(payables);
  }

  async getPayable(id: string): Promise<Payable | undefined> {
    const [pay] = await db.select().from(payables).where(eq(payables.id, id));
    return pay;
  }

  async getPayablesBySupplier(supplierId: string): Promise<Payable[]> {
    return db.select().from(payables).where(eq(payables.supplierId, supplierId));
  }

  async createPayable(data: InsertPayable): Promise<Payable> {
    const [created] = await db.insert(payables).values(data).returning();
    return created;
  }

  async updatePayable(id: string, data: Partial<InsertPayable>): Promise<Payable | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(payables).set(filtered).where(eq(payables.id, id)).returning();
    return updated;
  }

  // ===== FINANCE: Receivables (AR) =====
  async getReceivables(): Promise<Receivable[]> {
    return db.select().from(receivables);
  }

  async getReceivable(id: string): Promise<Receivable | undefined> {
    const [rec] = await db.select().from(receivables).where(eq(receivables.id, id));
    return rec;
  }

  async getReceivablesByCustomer(customerId: string): Promise<Receivable[]> {
    return db.select().from(receivables).where(eq(receivables.customerId, customerId));
  }

  async createReceivable(data: InsertReceivable): Promise<Receivable> {
    const [created] = await db.insert(receivables).values(data).returning();
    return created;
  }

  async updateReceivable(id: string, data: Partial<InsertReceivable>): Promise<Receivable | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(receivables).set(filtered).where(eq(receivables.id, id)).returning();
    return updated;
  }

  // ===== FINANCE: GST Returns =====
  async getGstReturns(): Promise<GstReturn[]> {
    return db.select().from(gstReturns);
  }

  async getGstReturn(id: string): Promise<GstReturn | undefined> {
    const [gstr] = await db.select().from(gstReturns).where(eq(gstReturns.id, id));
    return gstr;
  }

  async createGstReturn(data: InsertGstReturn): Promise<GstReturn> {
    const [created] = await db.insert(gstReturns).values(data).returning();
    return created;
  }

  async updateGstReturn(id: string, data: Partial<InsertGstReturn>): Promise<GstReturn | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(gstReturns).set(filtered).where(eq(gstReturns.id, id)).returning();
    return updated;
  }

  // ===== FINANCE: Payments =====
  async getPayments(): Promise<Payment[]> {
    return db.select().from(payments);
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    const [pmt] = await db.select().from(payments).where(eq(payments.id, id));
    return pmt;
  }

  async getPaymentByNumber(number: string): Promise<Payment | undefined> {
    const [pmt] = await db.select().from(payments).where(eq(payments.paymentNumber, number));
    return pmt;
  }

  async createPayment(data: InsertPayment): Promise<Payment> {
    const [created] = await db.insert(payments).values(data).returning();
    return created;
  }

  async updatePayment(id: string, data: Partial<InsertPayment>): Promise<Payment | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(payments).set(filtered).where(eq(payments.id, id)).returning();
    return updated;
  }

  // ===== FINANCE: Payment Allocations =====
  async getPaymentAllocations(paymentId: string): Promise<PaymentAllocation[]> {
    return db.select().from(paymentAllocations).where(eq(paymentAllocations.paymentId, paymentId));
  }

  async createPaymentAllocation(data: InsertPaymentAllocation): Promise<PaymentAllocation> {
    const [created] = await db.insert(paymentAllocations).values(data).returning();
    return created;
  }

  // ===== PHASE 8: CMMS - Equipment =====
  async getEquipment(): Promise<Equipment[]> {
    return db.select().from(equipment);
  }

  async getEquipmentById(id: string): Promise<Equipment | undefined> {
    const [eq_] = await db.select().from(equipment).where(eq(equipment.id, id));
    return eq_;
  }

  async getEquipmentByCode(code: string): Promise<Equipment | undefined> {
    const [eq_] = await db.select().from(equipment).where(eq(equipment.equipmentCode, code));
    return eq_;
  }

  async createEquipment(data: InsertEquipment): Promise<Equipment> {
    const [created] = await db.insert(equipment).values(data).returning();
    return created;
  }

  async updateEquipment(id: string, data: Partial<InsertEquipment>): Promise<Equipment | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(equipment).set(filtered).where(eq(equipment.id, id)).returning();
    return updated;
  }

  // ===== PHASE 8: CMMS - Maintenance Work Orders =====
  async getMaintenanceWorkOrders(): Promise<MaintenanceWorkOrder[]> {
    return db.select().from(maintenanceWorkOrders);
  }

  async getMaintenanceWorkOrder(id: string): Promise<MaintenanceWorkOrder | undefined> {
    const [mwo] = await db.select().from(maintenanceWorkOrders).where(eq(maintenanceWorkOrders.id, id));
    return mwo;
  }

  async getMaintenanceWorkOrderByNumber(number: string): Promise<MaintenanceWorkOrder | undefined> {
    const [mwo] = await db.select().from(maintenanceWorkOrders).where(eq(maintenanceWorkOrders.workOrderNumber, number));
    return mwo;
  }

  async getMaintenanceWorkOrdersByEquipment(equipmentId: string): Promise<MaintenanceWorkOrder[]> {
    return db.select().from(maintenanceWorkOrders).where(eq(maintenanceWorkOrders.equipmentId, equipmentId));
  }

  async createMaintenanceWorkOrder(data: InsertMaintenanceWorkOrder): Promise<MaintenanceWorkOrder> {
    const [created] = await db.insert(maintenanceWorkOrders).values(data).returning();
    return created;
  }

  async updateMaintenanceWorkOrder(id: string, data: Partial<InsertMaintenanceWorkOrder>): Promise<MaintenanceWorkOrder | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(maintenanceWorkOrders).set(filtered).where(eq(maintenanceWorkOrders.id, id)).returning();
    return updated;
  }

  // ===== PHASE 8: CMMS - Spare Parts =====
  async getSpareParts(): Promise<SparePart[]> {
    return db.select().from(spareParts);
  }

  async getSparePart(id: string): Promise<SparePart | undefined> {
    const [sp] = await db.select().from(spareParts).where(eq(spareParts.id, id));
    return sp;
  }

  async getSparePartByCode(code: string): Promise<SparePart | undefined> {
    const [sp] = await db.select().from(spareParts).where(eq(spareParts.partCode, code));
    return sp;
  }

  async createSparePart(data: InsertSparePart): Promise<SparePart> {
    const [created] = await db.insert(spareParts).values(data).returning();
    return created;
  }

  async updateSparePart(id: string, data: Partial<InsertSparePart>): Promise<SparePart | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(spareParts).set(filtered).where(eq(spareParts.id, id)).returning();
    return updated;
  }

  // ===== PHASE 8: APS - Scheduling Resources =====
  async getSchedulingResources(): Promise<SchedulingResource[]> {
    return db.select().from(schedulingResources);
  }

  async getSchedulingResource(id: string): Promise<SchedulingResource | undefined> {
    const [sr] = await db.select().from(schedulingResources).where(eq(schedulingResources.id, id));
    return sr;
  }

  async getSchedulingResourceByCode(code: string): Promise<SchedulingResource | undefined> {
    const [sr] = await db.select().from(schedulingResources).where(eq(schedulingResources.resourceCode, code));
    return sr;
  }

  async createSchedulingResource(data: InsertSchedulingResource): Promise<SchedulingResource> {
    const [created] = await db.insert(schedulingResources).values(data).returning();
    return created;
  }

  async updateSchedulingResource(id: string, data: Partial<InsertSchedulingResource>): Promise<SchedulingResource | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(schedulingResources).set(filtered).where(eq(schedulingResources.id, id)).returning();
    return updated;
  }

  async deleteSchedulingResource(id: string): Promise<void> {
    await db.delete(schedulingResources).where(eq(schedulingResources.id, id));
  }

  // ===== PHASE 8: APS - Production Schedule =====
  async getProductionSchedules(): Promise<ProductionSchedule[]> {
    return db.select().from(productionSchedule);
  }

  async getProductionSchedule(id: string): Promise<ProductionSchedule | undefined> {
    const [ps] = await db.select().from(productionSchedule).where(eq(productionSchedule.id, id));
    return ps;
  }

  async getProductionSchedulesByDate(date: string): Promise<ProductionSchedule[]> {
    return db.select().from(productionSchedule).where(eq(productionSchedule.scheduleDate, date));
  }

  async getProductionSchedulesByWorkOrder(workOrderId: string): Promise<ProductionSchedule[]> {
    return db.select().from(productionSchedule).where(eq(productionSchedule.workOrderId, workOrderId));
  }

  async createProductionSchedule(data: InsertProductionSchedule): Promise<ProductionSchedule> {
    const [created] = await db.insert(productionSchedule).values(data).returning();
    return created;
  }

  async updateProductionSchedule(id: string, data: Partial<InsertProductionSchedule>): Promise<ProductionSchedule | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(productionSchedule).set(filtered).where(eq(productionSchedule.id, id)).returning();
    return updated;
  }

  async deleteProductionSchedule(id: string): Promise<void> {
    await db.delete(productionSchedule).where(eq(productionSchedule.id, id));
  }

  // ===== PHASE 8: Tool Room - Die Repair Requests =====
  async getDieRepairRequests(): Promise<DieRepairRequest[]> {
    return db.select().from(dieRepairRequests);
  }

  async getDieRepairRequest(id: string): Promise<DieRepairRequest | undefined> {
    const [drr] = await db.select().from(dieRepairRequests).where(eq(dieRepairRequests.id, id));
    return drr;
  }

  async getDieRepairRequestByNumber(number: string): Promise<DieRepairRequest | undefined> {
    const [drr] = await db.select().from(dieRepairRequests).where(eq(dieRepairRequests.requestNumber, number));
    return drr;
  }

  async getDieRepairRequestsByDie(dieId: string): Promise<DieRepairRequest[]> {
    return db.select().from(dieRepairRequests).where(eq(dieRepairRequests.dieId, dieId));
  }

  async createDieRepairRequest(data: InsertDieRepairRequest): Promise<DieRepairRequest> {
    const [created] = await db.insert(dieRepairRequests).values(data).returning();
    return created;
  }

  async updateDieRepairRequest(id: string, data: Partial<InsertDieRepairRequest>): Promise<DieRepairRequest | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(dieRepairRequests).set(filtered).where(eq(dieRepairRequests.id, id)).returning();
    return updated;
  }

  // ===== PHASE 8: Tool Room - Die Movements =====
  async getDieMovements(): Promise<DieMovement[]> {
    return db.select().from(dieMovements);
  }

  async getDieMovementsByDie(dieId: string): Promise<DieMovement[]> {
    return db.select().from(dieMovements).where(eq(dieMovements.dieId, dieId));
  }

  async createDieMovement(data: InsertDieMovement): Promise<DieMovement> {
    const [created] = await db.insert(dieMovements).values(data).returning();
    return created;
  }

  // ===== PHASE 8: EHS - Safety Incidents =====
  async getSafetyIncidents(): Promise<SafetyIncident[]> {
    return db.select().from(safetyIncidents);
  }

  async getSafetyIncident(id: string): Promise<SafetyIncident | undefined> {
    const [si] = await db.select().from(safetyIncidents).where(eq(safetyIncidents.id, id));
    return si;
  }

  async getSafetyIncidentByNumber(number: string): Promise<SafetyIncident | undefined> {
    const [si] = await db.select().from(safetyIncidents).where(eq(safetyIncidents.incidentNumber, number));
    return si;
  }

  async createSafetyIncident(data: InsertSafetyIncident): Promise<SafetyIncident> {
    const [created] = await db.insert(safetyIncidents).values(data).returning();
    return created;
  }

  async updateSafetyIncident(id: string, data: Partial<InsertSafetyIncident>): Promise<SafetyIncident | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(safetyIncidents).set(filtered).where(eq(safetyIncidents.id, id)).returning();
    return updated;
  }

  // ===== PHASE 8: EHS - Safety Training =====
  async getSafetyTrainings(): Promise<SafetyTraining[]> {
    return db.select().from(safetyTraining);
  }

  async getSafetyTraining(id: string): Promise<SafetyTraining | undefined> {
    const [st] = await db.select().from(safetyTraining).where(eq(safetyTraining.id, id));
    return st;
  }

  async createSafetyTraining(data: InsertSafetyTraining): Promise<SafetyTraining> {
    const [created] = await db.insert(safetyTraining).values(data).returning();
    return created;
  }

  async updateSafetyTraining(id: string, data: Partial<InsertSafetyTraining>): Promise<SafetyTraining | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(safetyTraining).set(filtered).where(eq(safetyTraining.id, id)).returning();
    return updated;
  }

  // ===== PHASE 8: EHS - Employee Training Records =====
  async getEmployeeTrainingRecords(): Promise<EmployeeTrainingRecord[]> {
    return db.select().from(employeeTrainingRecords);
  }

  async getEmployeeTrainingRecordsByEmployee(employeeId: string): Promise<EmployeeTrainingRecord[]> {
    return db.select().from(employeeTrainingRecords).where(eq(employeeTrainingRecords.employeeId, employeeId));
  }

  async createEmployeeTrainingRecord(data: InsertEmployeeTrainingRecord): Promise<EmployeeTrainingRecord> {
    const [created] = await db.insert(employeeTrainingRecords).values(data).returning();
    return created;
  }

  async updateEmployeeTrainingRecord(id: string, data: Partial<InsertEmployeeTrainingRecord>): Promise<EmployeeTrainingRecord | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(employeeTrainingRecords).set(filtered).where(eq(employeeTrainingRecords.id, id)).returning();
    return updated;
  }

  // ===== PHASE 9: Customer Portal - Portal Users =====
  async getCustomerPortalUsers(): Promise<CustomerPortalUser[]> {
    return db.select().from(customerPortalUsers);
  }

  async getCustomerPortalUser(id: string): Promise<CustomerPortalUser | undefined> {
    const [user] = await db.select().from(customerPortalUsers).where(eq(customerPortalUsers.id, id));
    return user;
  }

  async getCustomerPortalUserByUsername(username: string): Promise<CustomerPortalUser | undefined> {
    const [user] = await db.select().from(customerPortalUsers).where(eq(customerPortalUsers.username, username));
    return user;
  }

  async getCustomerPortalUsersByCustomer(customerId: string): Promise<CustomerPortalUser[]> {
    return db.select().from(customerPortalUsers).where(eq(customerPortalUsers.customerId, customerId));
  }

  async createCustomerPortalUser(data: InsertCustomerPortalUser): Promise<CustomerPortalUser> {
    const [created] = await db.insert(customerPortalUsers).values(data).returning();
    return created;
  }

  async updateCustomerPortalUser(id: string, data: Partial<InsertCustomerPortalUser>): Promise<CustomerPortalUser | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(customerPortalUsers).set(filtered).where(eq(customerPortalUsers.id, id)).returning();
    return updated;
  }

  // ===== PHASE 9: Customer Portal - Complaints =====
  async getCustomerComplaints(): Promise<CustomerComplaint[]> {
    return db.select().from(customerComplaints);
  }

  async getCustomerComplaint(id: string): Promise<CustomerComplaint | undefined> {
    const [complaint] = await db.select().from(customerComplaints).where(eq(customerComplaints.id, id));
    return complaint;
  }

  async getCustomerComplaintByNumber(number: string): Promise<CustomerComplaint | undefined> {
    const [complaint] = await db.select().from(customerComplaints).where(eq(customerComplaints.complaintNumber, number));
    return complaint;
  }

  async getCustomerComplaintsByCustomer(customerId: string): Promise<CustomerComplaint[]> {
    return db.select().from(customerComplaints).where(eq(customerComplaints.customerId, customerId));
  }

  async createCustomerComplaint(data: InsertCustomerComplaint): Promise<CustomerComplaint> {
    const [created] = await db.insert(customerComplaints).values(data).returning();
    return created;
  }

  async updateCustomerComplaint(id: string, data: Partial<InsertCustomerComplaint>): Promise<CustomerComplaint | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(customerComplaints).set(filtered).where(eq(customerComplaints.id, id)).returning();
    return updated;
  }

  // ===== PHASE 9: Additional Portal Helpers =====
  async getSalesOrdersByCustomer(customerId: string): Promise<SalesOrder[]> {
    return db.select().from(salesOrders).where(eq(salesOrders.customerId, customerId));
  }

  async getDispatchNotesByCustomer(customerId: string): Promise<DispatchNote[]> {
    return db.select().from(dispatchNotes).where(eq(dispatchNotes.customerId, customerId));
  }

  async getInvoicesByCustomer(customerId: string): Promise<Invoice[]> {
    return db.select().from(invoices).where(eq(invoices.customerId, customerId));
  }

  async getDiesByCustomer(customerId: string): Promise<Die[]> {
    return db.select().from(dies).where(eq(dies.customerId, customerId));
  }

  async getTestCertificatesBySalesOrder(salesOrderId: string): Promise<TestCertificate[]> {
    return db.select().from(testCertificates).where(eq(testCertificates.salesOrderId, salesOrderId));
  }

  // ===== Bill of Materials =====
  async getBillOfMaterials(): Promise<BillOfMaterial[]> {
    return db.select().from(billOfMaterials);
  }

  async getBillOfMaterialsByProduct(productId: string): Promise<BillOfMaterial[]> {
    return db.select().from(billOfMaterials).where(eq(billOfMaterials.productId, productId));
  }

  async createBillOfMaterial(data: InsertBillOfMaterial): Promise<BillOfMaterial> {
    const [created] = await db.insert(billOfMaterials).values(data).returning();
    return created;
  }

  async updateBillOfMaterial(id: string, data: Partial<InsertBillOfMaterial>): Promise<BillOfMaterial | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(billOfMaterials).set(filtered).where(eq(billOfMaterials.id, id)).returning();
    return updated;
  }

  async deleteBillOfMaterial(id: string): Promise<void> {
    await db.delete(billOfMaterials).where(eq(billOfMaterials.id, id));
  }

  // ===== Routing Operations =====
  async getRoutingOperations(): Promise<RoutingOperation[]> {
    return db.select().from(routingOperations);
  }

  async getRoutingOperationsByProduct(productId: string): Promise<RoutingOperation[]> {
    return db.select().from(routingOperations).where(eq(routingOperations.productId, productId));
  }

  async createRoutingOperation(data: InsertRoutingOperation): Promise<RoutingOperation> {
    const [created] = await db.insert(routingOperations).values(data).returning();
    return created;
  }

  async updateRoutingOperation(id: string, data: Partial<InsertRoutingOperation>): Promise<RoutingOperation | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(routingOperations).set(filtered).where(eq(routingOperations.id, id)).returning();
    return updated;
  }

  async deleteRoutingOperation(id: string): Promise<void> {
    await db.delete(routingOperations).where(eq(routingOperations.id, id));
  }

  // ===== Product Setup Sheets =====
  async getProductSetupSheets(productId: string): Promise<ProductSetupSheet[]> {
    return db.select().from(productSetupSheets).where(eq(productSetupSheets.productId, productId));
  }

  async getSetupSheet(id: string): Promise<ProductSetupSheet | undefined> {
    const [sheet] = await db.select().from(productSetupSheets).where(eq(productSetupSheets.id, id));
    return sheet;
  }

  async createSetupSheet(data: InsertProductSetupSheet): Promise<ProductSetupSheet> {
    const [created] = await db.insert(productSetupSheets).values(data).returning();
    return created;
  }

  async updateSetupSheet(id: string, data: Partial<InsertProductSetupSheet>): Promise<ProductSetupSheet | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(productSetupSheets).set({ ...filtered, updatedAt: new Date() }).where(eq(productSetupSheets.id, id)).returning();
    return updated;
  }

  async deleteSetupSheet(id: string): Promise<void> {
    await db.delete(productSetupSheets).where(eq(productSetupSheets.id, id));
  }

  // ===== Setup Sheet Items =====
  async getSetupSheetItems(setupSheetId: string): Promise<SetupSheetItem[]> {
    return db.select().from(setupSheetItems).where(eq(setupSheetItems.setupSheetId, setupSheetId));
  }

  async createSetupSheetItem(data: InsertSetupSheetItem): Promise<SetupSheetItem> {
    const [created] = await db.insert(setupSheetItems).values(data).returning();
    return created;
  }

  async updateSetupSheetItem(id: string, data: Partial<InsertSetupSheetItem>): Promise<SetupSheetItem | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(setupSheetItems).set(filtered).where(eq(setupSheetItems.id, id)).returning();
    return updated;
  }

  async deleteSetupSheetItem(id: string): Promise<void> {
    await db.delete(setupSheetItems).where(eq(setupSheetItems.id, id));
  }

  // ===== Inspection Characteristics =====
  async getInspectionCharacteristics(): Promise<InspectionCharacteristic[]> {
    return db.select().from(inspectionCharacteristics);
  }

  async getInspectionCharacteristicsByProduct(productId: string): Promise<InspectionCharacteristic[]> {
    return db.select().from(inspectionCharacteristics).where(eq(inspectionCharacteristics.productId, productId));
  }

  async createInspectionCharacteristic(data: InsertInspectionCharacteristic): Promise<InspectionCharacteristic> {
    const [created] = await db.insert(inspectionCharacteristics).values(data).returning();
    return created;
  }

  async updateInspectionCharacteristic(id: string, data: Partial<InsertInspectionCharacteristic>): Promise<InspectionCharacteristic | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(inspectionCharacteristics).set(filtered).where(eq(inspectionCharacteristics.id, id)).returning();
    return updated;
  }

  async deleteInspectionCharacteristic(id: string): Promise<void> {
    await db.delete(inspectionCharacteristics).where(eq(inspectionCharacteristics.id, id));
  }

  // ===== Customer Product Settings =====
  async getCustomerProductSettings(): Promise<CustomerProductSetting[]> {
    return db.select().from(customerProductSettings);
  }

  async getCustomerProductSettingsByCustomer(customerId: string): Promise<CustomerProductSetting[]> {
    return db.select().from(customerProductSettings).where(eq(customerProductSettings.customerId, customerId));
  }

  async getCustomerProductSettingsByProduct(productId: string): Promise<CustomerProductSetting[]> {
    return db.select().from(customerProductSettings).where(eq(customerProductSettings.productId, productId));
  }

  async getCustomerProductSetting(customerId: string, productId: string): Promise<CustomerProductSetting | undefined> {
    const [setting] = await db.select().from(customerProductSettings).where(
      and(
        eq(customerProductSettings.customerId, customerId),
        eq(customerProductSettings.productId, productId)
      )
    );
    return setting;
  }

  async createCustomerProductSetting(data: InsertCustomerProductSetting): Promise<CustomerProductSetting> {
    const [created] = await db.insert(customerProductSettings).values(data).returning();
    return created;
  }

  async updateCustomerProductSetting(id: string, data: Partial<InsertCustomerProductSetting>): Promise<CustomerProductSetting | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(customerProductSettings).set(filtered).where(eq(customerProductSettings.id, id)).returning();
    return updated;
  }

  async deleteCustomerProductSetting(id: string): Promise<void> {
    await db.delete(customerProductSettings).where(eq(customerProductSettings.id, id));
  }

  // ===== Product 360 =====
  async getWorkOrdersByProduct(productId: string): Promise<WorkOrder[]> {
    const productJobCards = await db.select({ id: jobCards.id }).from(jobCards).where(eq(jobCards.productId, productId));
    const jobCardIds = productJobCards.map(jc => jc.id);
    if (jobCardIds.length === 0) return [];
    return db.select().from(workOrders).where(inArray(workOrders.jobCardId, jobCardIds)).orderBy(desc(workOrders.createdAt));
  }

  async getJobCardsByProduct(productId: string): Promise<JobCard[]> {
    return db.select().from(jobCards).where(eq(jobCards.productId, productId)).orderBy(desc(jobCards.createdAt));
  }

  async getSalesOrderLinesByProduct(productId: string): Promise<SalesOrderLine[]> {
    return db.select().from(salesOrderLines).where(eq(salesOrderLines.productId, productId));
  }

  async getDispatchLinesByProduct(productId: string): Promise<DispatchLine[]> {
    return db.select().from(dispatchLines).where(eq(dispatchLines.productId, productId));
  }

  async getInvoiceLinesByProduct(productId: string): Promise<InvoiceLine[]> {
    return db.select().from(invoiceLines).where(eq(invoiceLines.productId, productId));
  }

  async getStockTransactionsByProduct(productId: string): Promise<StockTransaction[]> {
    return db.select().from(stockTransactions).where(eq(stockTransactions.productId, productId)).orderBy(desc(stockTransactions.transactionDate));
  }

  async getInspectionRequestsByProduct(productId: string): Promise<InspectionRequest[]> {
    return db.select().from(inspectionRequests).where(eq(inspectionRequests.productId, productId)).orderBy(desc(inspectionRequests.createdAt));
  }

  async getNonConformanceReportsByProduct(productId: string): Promise<NonConformanceReport[]> {
    return db.select().from(nonConformanceReports).where(eq(nonConformanceReports.productId, productId)).orderBy(desc(nonConformanceReports.createdAt));
  }

  async getTestCertificatesByProduct(productId: string): Promise<TestCertificate[]> {
    return db.select().from(testCertificates).where(eq(testCertificates.productId, productId)).orderBy(desc(testCertificates.createdAt));
  }

  async getInventoryStockByProduct(productId: string): Promise<InventoryStock[]> {
    return db.select().from(inventoryStock).where(eq(inventoryStock.productId, productId));
  }

  async getPurchaseOrderLinesByProduct(productId: string): Promise<PurchaseOrderLine[]> {
    return db.select().from(purchaseOrderLines).where(eq(purchaseOrderLines.productId, productId));
  }

  // ===== Audit Logs =====
  async createAuditLog(data: { tableName: string; recordId: string; action: string; userId?: string; ipAddress?: string; oldValues?: any; newValues?: any }): Promise<void> {
    await db.insert(auditLogs).values({
      tableName: data.tableName,
      recordId: data.recordId,
      action: data.action,
      userId: data.userId || null,
      ipAddress: data.ipAddress || null,
      oldValues: data.oldValues || null,
      newValues: data.newValues || null,
    });
  }

  // ===== CRM: Costing Master Rates =====
  async getCostingMasterRates(): Promise<CostingMasterRate[]> {
    return db.select().from(costingMasterRates).orderBy(costingMasterRates.rateType, costingMasterRates.rateCode);
  }

  async getCostingMasterRate(id: string): Promise<CostingMasterRate | undefined> {
    const [rate] = await db.select().from(costingMasterRates).where(eq(costingMasterRates.id, id));
    return rate;
  }

  async getCostingMasterRatesByType(rateType: string): Promise<CostingMasterRate[]> {
    return db.select().from(costingMasterRates).where(eq(costingMasterRates.rateType, rateType));
  }

  async createCostingMasterRate(data: InsertCostingMasterRate): Promise<CostingMasterRate> {
    const [created] = await db.insert(costingMasterRates).values(data).returning();
    return created;
  }

  async updateCostingMasterRate(id: string, data: Partial<InsertCostingMasterRate>): Promise<CostingMasterRate | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(costingMasterRates).set(filtered).where(eq(costingMasterRates.id, id)).returning();
    return updated;
  }

  async deleteCostingMasterRate(id: string): Promise<boolean> {
    await db.delete(costingMasterRates).where(eq(costingMasterRates.id, id));
    return true;
  }

  // ===== CRM: Costing Terms =====
  async getCostingTerms(): Promise<CostingTerm[]> {
    return db.select().from(costingTerms).orderBy(costingTerms.termType, costingTerms.sortOrder);
  }

  async getCostingTerm(id: string): Promise<CostingTerm | undefined> {
    const [term] = await db.select().from(costingTerms).where(eq(costingTerms.id, id));
    return term;
  }

  async getCostingTermsByType(termType: string): Promise<CostingTerm[]> {
    return db.select().from(costingTerms).where(eq(costingTerms.termType, termType)).orderBy(costingTerms.sortOrder);
  }

  async createCostingTerm(data: InsertCostingTerm): Promise<CostingTerm> {
    const [created] = await db.insert(costingTerms).values(data).returning();
    return created;
  }

  async updateCostingTerm(id: string, data: Partial<InsertCostingTerm>): Promise<CostingTerm | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(costingTerms).set(filtered).where(eq(costingTerms.id, id)).returning();
    return updated;
  }

  async deleteCostingTerm(id: string): Promise<boolean> {
    await db.delete(costingTerms).where(eq(costingTerms.id, id));
    return true;
  }

  // ===== CRM: Enquiries =====
  async getEnquiries(): Promise<Enquiry[]> {
    return db.select().from(enquiries).orderBy(desc(enquiries.enquiryDate));
  }

  async getEnquiry(id: string): Promise<Enquiry | undefined> {
    const [enq] = await db.select().from(enquiries).where(eq(enquiries.id, id));
    return enq;
  }

  async getEnquiryByNumber(number: string): Promise<Enquiry | undefined> {
    const [enq] = await db.select().from(enquiries).where(eq(enquiries.enquiryNumber, number));
    return enq;
  }

  async getEnquiriesByCustomer(customerId: string): Promise<Enquiry[]> {
    return db.select().from(enquiries).where(eq(enquiries.customerId, customerId)).orderBy(desc(enquiries.enquiryDate));
  }

  async createEnquiry(data: InsertEnquiry): Promise<Enquiry> {
    const [created] = await db.insert(enquiries).values(data).returning();
    return created;
  }

  async updateEnquiry(id: string, data: Partial<InsertEnquiry>): Promise<Enquiry | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(enquiries).set(filtered).where(eq(enquiries.id, id)).returning();
    return updated;
  }

  // ===== CRM: Enquiry Lines =====
  async getEnquiryLines(enquiryId: string): Promise<EnquiryLine[]> {
    return db.select().from(enquiryLines).where(eq(enquiryLines.enquiryId, enquiryId)).orderBy(enquiryLines.lineNumber);
  }

  async getEnquiryLine(id: string): Promise<EnquiryLine | undefined> {
    const [line] = await db.select().from(enquiryLines).where(eq(enquiryLines.id, id));
    return line;
  }

  async createEnquiryLine(data: InsertEnquiryLine): Promise<EnquiryLine> {
    const [created] = await db.insert(enquiryLines).values(data).returning();
    return created;
  }

  async updateEnquiryLine(id: string, data: Partial<InsertEnquiryLine>): Promise<EnquiryLine | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(enquiryLines).set(filtered).where(eq(enquiryLines.id, id)).returning();
    return updated;
  }

  async deleteEnquiryLine(id: string): Promise<boolean> {
    await db.delete(enquiryLines).where(eq(enquiryLines.id, id));
    return true;
  }

  // ===== CRM: Enquiry Contacts =====
  async getEnquiryContacts(enquiryId: string): Promise<EnquiryContact[]> {
    return db.select().from(enquiryContacts).where(eq(enquiryContacts.enquiryId, enquiryId));
  }

  async getEnquiryContact(id: string): Promise<EnquiryContact | undefined> {
    const [contact] = await db.select().from(enquiryContacts).where(eq(enquiryContacts.id, id));
    return contact;
  }

  async createEnquiryContact(data: InsertEnquiryContact): Promise<EnquiryContact> {
    const [created] = await db.insert(enquiryContacts).values(data).returning();
    return created;
  }

  async updateEnquiryContact(id: string, data: Partial<InsertEnquiryContact>): Promise<EnquiryContact | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(enquiryContacts).set(filtered).where(eq(enquiryContacts.id, id)).returning();
    return updated;
  }

  async deleteEnquiryContact(id: string): Promise<boolean> {
    await db.delete(enquiryContacts).where(eq(enquiryContacts.id, id));
    return true;
  }

  // ===== CRM: Enquiry Documents =====
  async getEnquiryDocuments(enquiryId: string): Promise<EnquiryDocument[]> {
    return db.select().from(enquiryDocuments).where(eq(enquiryDocuments.enquiryId, enquiryId)).orderBy(desc(enquiryDocuments.uploadedAt));
  }

  async getEnquiryDocument(id: string): Promise<EnquiryDocument | undefined> {
    const [doc] = await db.select().from(enquiryDocuments).where(eq(enquiryDocuments.id, id));
    return doc;
  }

  async createEnquiryDocument(data: InsertEnquiryDocument): Promise<EnquiryDocument> {
    const [created] = await db.insert(enquiryDocuments).values(data).returning();
    return created;
  }

  async updateEnquiryDocument(id: string, data: Partial<InsertEnquiryDocument>): Promise<EnquiryDocument | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(enquiryDocuments).set(filtered).where(eq(enquiryDocuments.id, id)).returning();
    return updated;
  }

  async deleteEnquiryDocument(id: string): Promise<boolean> {
    await db.delete(enquiryDocuments).where(eq(enquiryDocuments.id, id));
    return true;
  }

  // ===== CRM: Enquiry Activities =====
  async getEnquiryActivities(enquiryId: string): Promise<EnquiryActivity[]> {
    return db.select().from(enquiryActivities).where(eq(enquiryActivities.enquiryId, enquiryId)).orderBy(desc(enquiryActivities.performedAt));
  }

  async createEnquiryActivity(data: InsertEnquiryActivity): Promise<EnquiryActivity> {
    const [created] = await db.insert(enquiryActivities).values(data).returning();
    return created;
  }

  // ===== CRM: Enquiry Line Costing =====
  async getEnquiryLineCosting(enquiryLineId: string): Promise<EnquiryLineCosting | undefined> {
    const [costing] = await db.select().from(enquiryLineCosting).where(eq(enquiryLineCosting.enquiryLineId, enquiryLineId));
    return costing;
  }

  async getEnquiryLineCostingsByLine(enquiryLineId: string): Promise<EnquiryLineCosting[]> {
    return db.select().from(enquiryLineCosting).where(eq(enquiryLineCosting.enquiryLineId, enquiryLineId));
  }

  async getEnquiryLineCostingsByEnquiry(enquiryId: string): Promise<EnquiryLineCosting[]> {
    const lines = await db.select().from(enquiryLines).where(eq(enquiryLines.enquiryId, enquiryId));
    const lineIds = lines.map(l => l.id);
    if (lineIds.length === 0) return [];
    return db.select().from(enquiryLineCosting).where(inArray(enquiryLineCosting.enquiryLineId, lineIds));
  }

  async createEnquiryLineCosting(data: InsertEnquiryLineCosting): Promise<EnquiryLineCosting> {
    const [created] = await db.insert(enquiryLineCosting).values(data).returning();
    return created;
  }

  async updateEnquiryLineCosting(id: string, data: Partial<InsertEnquiryLineCosting>): Promise<EnquiryLineCosting | undefined> {
    const [updated] = await db.update(enquiryLineCosting).set(data).where(eq(enquiryLineCosting.id, id)).returning();
    return updated;
  }

  async deleteEnquiryLineCosting(id: string): Promise<boolean> {
    const result = await db.delete(enquiryLineCosting).where(eq(enquiryLineCosting.id, id));
    return true;
  }

  // ===== CRM: Enquiry 360 View =====
  async getEnquiry360(id: string): Promise<{
    enquiry: Enquiry;
    customer: Party | undefined;
    lines: EnquiryLine[];
    contacts: EnquiryContact[];
    documents: EnquiryDocument[];
    activities: EnquiryActivity[];
    quotations: Quotation[];
    salesOrders: SalesOrder[];
    summary: {
      totalLines: number;
      feasibleLines: number;
      pendingReviewLines: number;
      quotedLines: number;
      totalEstimatedValue: number;
      totalQuotations: number;
      acceptedQuotations: number;
      totalSalesOrders: number;
    };
  } | undefined> {
    const enquiry = await this.getEnquiry(id);
    if (!enquiry) return undefined;

    const [customer, lines, contacts, documents, activities, quotationsList] = await Promise.all([
      enquiry.customerId ? this.getParty(enquiry.customerId) : Promise.resolve(undefined),
      this.getEnquiryLines(id),
      this.getEnquiryContacts(id),
      this.getEnquiryDocuments(id),
      this.getEnquiryActivities(id),
      this.getQuotationsByEnquiry(id),
    ]);

    // Get sales orders from accepted quotations
    const acceptedQuotationIds = quotationsList
      .filter(q => q.salesOrderId)
      .map(q => q.salesOrderId as string);
    
    const salesOrdersList: SalesOrder[] = [];
    for (const soId of acceptedQuotationIds) {
      const so = await this.getSalesOrder(soId);
      if (so) salesOrdersList.push(so);
    }

    // Also include SOs created from confirmed customer POs linked to this enquiry
    const enquiryPos = await this.getCustomerPurchaseOrdersByEnquiry(id);
    for (const po of enquiryPos) {
      const poLines = await this.getCustomerPurchaseOrderLines(po.id);
      for (const l of poLines) {
        if (l.salesOrderId && !salesOrdersList.find(s => s.id === l.salesOrderId)) {
          const so = await this.getSalesOrder(l.salesOrderId);
          if (so) salesOrdersList.push(so);
        }
      }
    }
    // Also include SOs that have enquiryId set directly
    const directSos = await db.select().from(salesOrders).where(eq(salesOrders.enquiryId, id));
    for (const so of directSos) {
      if (!salesOrdersList.find(s => s.id === so.id)) {
        salesOrdersList.push(so as SalesOrder);
      }
    }

    // Calculate summary statistics
    const feasibleLines = lines.filter(l => l.technicalFeasibility === 'FEASIBLE').length;
    const pendingReviewLines = lines.filter(l => l.technicalFeasibility === 'PENDING').length;
    const quotedLines = lines.filter(l => {
      return quotationsList.some(q => 
        q.status !== 'DRAFT' && q.enquiryId === id
      );
    }).length;
    const acceptedQuotations = quotationsList.filter(q => q.status === 'ACCEPTED').length;

    return {
      enquiry,
      customer,
      lines,
      contacts,
      documents,
      activities,
      quotations: quotationsList,
      salesOrders: salesOrdersList,
      summary: {
        totalLines: lines.length,
        feasibleLines,
        pendingReviewLines,
        quotedLines: quotedLines || lines.length,
        totalEstimatedValue: parseFloat(enquiry.estimatedValue || '0'),
        totalQuotations: quotationsList.length,
        acceptedQuotations,
        totalSalesOrders: salesOrdersList.length,
      },
    };
  }

  // ===== CRM: Quotations =====
  async getQuotations(): Promise<Quotation[]> {
    return db.select().from(quotations).orderBy(desc(quotations.quotationDate));
  }

  async getQuotation(id: string): Promise<Quotation | undefined> {
    const [quot] = await db.select().from(quotations).where(eq(quotations.id, id));
    return quot;
  }

  async getQuotationByNumber(number: string): Promise<Quotation | undefined> {
    const [quot] = await db.select().from(quotations).where(eq(quotations.quotationNumber, number));
    return quot;
  }

  async getQuotationsByCustomer(customerId: string): Promise<Quotation[]> {
    return db.select().from(quotations).where(eq(quotations.customerId, customerId)).orderBy(desc(quotations.quotationDate));
  }

  async getQuotationsByEnquiry(enquiryId: string): Promise<Quotation[]> {
    return db.select().from(quotations).where(eq(quotations.enquiryId, enquiryId)).orderBy(desc(quotations.quotationDate));
  }

  async createQuotation(data: InsertQuotation): Promise<Quotation> {
    const [created] = await db.insert(quotations).values(data).returning();
    return created;
  }

  async updateQuotation(id: string, data: Partial<InsertQuotation>): Promise<Quotation | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(quotations).set(filtered).where(eq(quotations.id, id)).returning();
    return updated;
  }

  // ===== CRM: Quotation Lines =====
  async getQuotationLines(quotationId: string): Promise<QuotationLine[]> {
    return db.select().from(quotationLines).where(eq(quotationLines.quotationId, quotationId)).orderBy(quotationLines.lineNumber);
  }

  async getQuotationLine(id: string): Promise<QuotationLine | undefined> {
    const [line] = await db.select().from(quotationLines).where(eq(quotationLines.id, id));
    return line;
  }

  async createQuotationLine(data: InsertQuotationLine): Promise<QuotationLine> {
    const [created] = await db.insert(quotationLines).values(data).returning();
    return created;
  }

  async updateQuotationLine(id: string, data: Partial<InsertQuotationLine>): Promise<QuotationLine | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(quotationLines).set(filtered).where(eq(quotationLines.id, id)).returning();
    return updated;
  }

  async deleteQuotationLine(id: string): Promise<boolean> {
    await db.delete(quotationLines).where(eq(quotationLines.id, id));
    return true;
  }

  // ===== CRM: Quotation Costing =====
  async getQuotationCosting(quotationLineId: string): Promise<QuotationCosting | undefined> {
    const [costing] = await db.select().from(quotationCosting).where(eq(quotationCosting.quotationLineId, quotationLineId));
    return costing;
  }

  async createQuotationCosting(data: InsertQuotationCosting): Promise<QuotationCosting> {
    const [created] = await db.insert(quotationCosting).values(data).returning();
    return created;
  }

  async updateQuotationCosting(id: string, data: Partial<InsertQuotationCosting>): Promise<QuotationCosting | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(quotationCosting).set(filtered).where(eq(quotationCosting.id, id)).returning();
    return updated;
  }

  // ===== CRM: Tooling Costing =====
  async getToolingCosting(quotationLineId: string): Promise<ToolingCosting | undefined> {
    const [costing] = await db.select().from(toolingCosting).where(eq(toolingCosting.quotationLineId, quotationLineId));
    return costing;
  }

  async createToolingCosting(data: InsertToolingCosting): Promise<ToolingCosting> {
    const [created] = await db.insert(toolingCosting).values(data).returning();
    return created;
  }

  async updateToolingCosting(id: string, data: Partial<InsertToolingCosting>): Promise<ToolingCosting | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(toolingCosting).set(filtered).where(eq(toolingCosting.id, id)).returning();
    return updated;
  }

  // ===== Missing Interface Implementations =====
  async getMaterialAllocationsByLine(salesOrderLineId: string): Promise<MaterialAllocation[]> {
    return db.select().from(materialAllocations).where(eq(materialAllocations.salesOrderLineId, salesOrderLineId));
  }

  async getWorkOrdersByJobCard(jobCardId: string): Promise<WorkOrder[]> {
    return db.select().from(workOrders).where(eq(workOrders.jobCardId, jobCardId));
  }

  // ===== Product Costing (Master Templates) =====
  async getAllProductCostings(): Promise<ProductCosting[]> {
    return db.select().from(productCostings).orderBy(desc(productCostings.version));
  }

  async getProductCostings(productId: string): Promise<ProductCosting[]> {
    return db.select().from(productCostings).where(eq(productCostings.productId, productId)).orderBy(desc(productCostings.version));
  }

  async getProductCosting(id: string): Promise<ProductCosting | undefined> {
    const [costing] = await db.select().from(productCostings).where(eq(productCostings.id, id));
    return costing;
  }

  async getActiveProductCosting(productId: string): Promise<ProductCosting | undefined> {
    const [costing] = await db.select().from(productCostings)
      .where(and(eq(productCostings.productId, productId), eq(productCostings.isActive, true)))
      .orderBy(desc(productCostings.version))
      .limit(1);
    return costing;
  }

  async createProductCosting(data: InsertProductCosting): Promise<ProductCosting> {
    const [created] = await db.insert(productCostings).values(data).returning();
    return created;
  }

  async updateProductCosting(id: string, data: Partial<InsertProductCosting>): Promise<ProductCosting | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(productCostings).set(filtered).where(eq(productCostings.id, id)).returning();
    return updated;
  }

  async deleteProductCosting(id: string): Promise<boolean> {
    await db.delete(productCostings).where(eq(productCostings.id, id));
    return true;
  }

  async deactivateOtherProductCostings(productId: string, activeId: string): Promise<void> {
    await db.update(productCostings)
      .set({ isActive: false })
      .where(and(
        eq(productCostings.productId, productId),
        sql`${productCostings.id} != ${activeId}`,
        eq(productCostings.isActive, true)
      ));
  }

  async activateProductCosting(id: string): Promise<ProductCosting | undefined> {
    const costing = await this.getProductCosting(id);
    if (!costing) return undefined;
    
    // Deactivate all other costings for the same product
    await this.deactivateOtherProductCostings(costing.productId, id);
    
    // Activate this costing
    const [updated] = await db.update(productCostings)
      .set({ isActive: true })
      .where(eq(productCostings.id, id))
      .returning();
    return updated;
  }

  // ===== Costing Negotiations (DatabaseStorage) =====
  async getCostingNegotiations(productCostingId: string): Promise<CostingNegotiation[]> {
    return db.select().from(costingNegotiations)
      .where(eq(costingNegotiations.productCostingId, productCostingId))
      .orderBy(costingNegotiations.createdAt);
  }

  async createCostingNegotiation(data: InsertCostingNegotiation): Promise<CostingNegotiation> {
    const [entry] = await db.insert(costingNegotiations).values(data).returning();
    return entry;
  }

  // ===== CRM: Leads (DatabaseStorage) =====
  async getLeads(filters?: { stage?: string; source?: string; assignedToUserId?: string }): Promise<Lead[]> {
    let query = db.select().from(leads);
    const conditions = [];
    if (filters?.stage) conditions.push(eq(leads.stage, filters.stage));
    if (filters?.source) conditions.push(eq(leads.source, filters.source));
    if (filters?.assignedToUserId) conditions.push(eq(leads.assignedToUserId, filters.assignedToUserId));
    if (conditions.length > 0) {
      return db.select().from(leads).where(and(...conditions)).orderBy(desc(leads.createdAt));
    }
    return db.select().from(leads).orderBy(desc(leads.createdAt));
  }

  async getLead(id: string): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead;
  }

  async createLead(data: InsertLead): Promise<Lead> {
    const [lead] = await db.insert(leads).values(data).returning();
    return lead;
  }

  async updateLead(id: string, data: Partial<InsertLead>): Promise<Lead | undefined> {
    const [lead] = await db.update(leads).set({ ...data, updatedAt: new Date() }).where(eq(leads.id, id)).returning();
    return lead;
  }

  async deleteLead(id: string): Promise<boolean> {
    const result = await db.delete(leads).where(eq(leads.id, id)).returning();
    return result.length > 0;
  }

  async convertLead(id: string, partyId: string, enquiryId: string): Promise<Lead | undefined> {
    const [lead] = await db.update(leads).set({
      stage: 'CONVERTED',
      convertedToPartyId: partyId,
      convertedToEnquiryId: enquiryId,
      convertedAt: new Date(),
      updatedAt: new Date(),
    }).where(eq(leads.id, id)).returning();
    return lead;
  }

  async getNextLeadNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const result = await db.select({ cnt: sql<number>`count(*)` }).from(leads)
      .where(sql`extract(year from created_at) = ${year}`);
    const n = (Number(result[0]?.cnt) || 0) + 1;
    return `LD-${year}-${String(n).padStart(3, '0')}`;
  }

  // ===== CRM: Activities (DatabaseStorage) =====
  async getCrmActivities(entityType: string, entityId: string): Promise<CrmActivity[]> {
    return db.select().from(crmActivities)
      .where(and(eq(crmActivities.entityType, entityType), eq(crmActivities.entityId, entityId)))
      .orderBy(desc(crmActivities.performedAt));
  }

  async getAllCrmActivities(filters?: { entityType?: string; overdue?: boolean; limit?: number }): Promise<CrmActivity[]> {
    const conditions = [];
    if (filters?.entityType) conditions.push(eq(crmActivities.entityType, filters.entityType));
    if (filters?.overdue) {
      conditions.push(eq(crmActivities.followUpDone, false));
      conditions.push(sql`follow_up_date < current_date`);
    }
    const baseQuery = conditions.length > 0
      ? db.select().from(crmActivities).where(and(...conditions))
      : db.select().from(crmActivities);
    return baseQuery.orderBy(desc(crmActivities.performedAt)).limit(filters?.limit || 500);
  }

  async createCrmActivity(data: InsertCrmActivity): Promise<CrmActivity> {
    const [activity] = await db.insert(crmActivities).values(data).returning();
    return activity;
  }

  async updateCrmActivity(id: string, data: Partial<InsertCrmActivity>): Promise<CrmActivity | undefined> {
    const [activity] = await db.update(crmActivities).set(data).where(eq(crmActivities.id, id)).returning();
    return activity;
  }

  // ===== CRM: Win/Loss Analysis (DatabaseStorage) =====
  async getWinLossAnalysis(filters?: { enquiryId?: string; customerId?: string }): Promise<WinLossAnalysis[]> {
    const conditions = [];
    if (filters?.enquiryId) conditions.push(eq(winLossAnalysis.enquiryId, filters.enquiryId));
    if (filters?.customerId) conditions.push(eq(winLossAnalysis.customerId, filters.customerId));
    if (conditions.length > 0) {
      return db.select().from(winLossAnalysis).where(and(...conditions)).orderBy(desc(winLossAnalysis.reviewedAt));
    }
    return db.select().from(winLossAnalysis).orderBy(desc(winLossAnalysis.reviewedAt));
  }

  async createWinLossAnalysis(data: InsertWinLossAnalysis): Promise<WinLossAnalysis> {
    const [entry] = await db.insert(winLossAnalysis).values(data).returning();
    return entry;
  }

  // ===== CRM: Customer Visit Reports (DatabaseStorage) =====
  async getCustomerVisitReports(customerId?: string): Promise<CustomerVisitReport[]> {
    if (customerId) {
      return db.select().from(customerVisitReports)
        .where(eq(customerVisitReports.customerId, customerId))
        .orderBy(desc(customerVisitReports.visitDate));
    }
    return db.select().from(customerVisitReports).orderBy(desc(customerVisitReports.visitDate));
  }

  async getCustomerVisitReport(id: string): Promise<CustomerVisitReport | undefined> {
    const [report] = await db.select().from(customerVisitReports).where(eq(customerVisitReports.id, id));
    return report;
  }

  async createCustomerVisitReport(data: InsertCustomerVisitReport): Promise<CustomerVisitReport> {
    const [report] = await db.insert(customerVisitReports).values(data).returning();
    return report;
  }

  async updateCustomerVisitReport(id: string, data: Partial<InsertCustomerVisitReport>): Promise<CustomerVisitReport | undefined> {
    const [report] = await db.update(customerVisitReports).set(data).where(eq(customerVisitReports.id, id)).returning();
    return report;
  }

  async getNextVisitReportNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const result = await db.select({ cnt: sql<number>`count(*)` }).from(customerVisitReports)
      .where(sql`extract(year from created_at) = ${year}`);
    const n = (Number(result[0]?.cnt) || 0) + 1;
    return `CVR-${year}-${String(n).padStart(3, '0')}`;
  }

  // ===== CRM: Sales Targets (DatabaseStorage) =====
  async getSalesTargets(period?: string): Promise<SalesTarget[]> {
    if (period) {
      return db.select().from(salesTargets).where(eq(salesTargets.period, period)).orderBy(salesTargets.userName);
    }
    return db.select().from(salesTargets).orderBy(desc(salesTargets.createdAt));
  }

  async createSalesTarget(data: InsertSalesTarget): Promise<SalesTarget> {
    const [target] = await db.insert(salesTargets).values(data).returning();
    return target;
  }

  async updateSalesTarget(id: string, data: Partial<InsertSalesTarget>): Promise<SalesTarget | undefined> {
    const [target] = await db.update(salesTargets).set(data).where(eq(salesTargets.id, id)).returning();
    return target;
  }

  // ===== Actual Costing (Production Costs) =====
  async getActualCostings(productId: string): Promise<ActualCosting[]> {
    return db.select().from(actualCostings).where(eq(actualCostings.productId, productId)).orderBy(desc(actualCostings.createdAt));
  }

  async getActualCostingByJobCard(jobCardId: string): Promise<ActualCosting | undefined> {
    const [costing] = await db.select().from(actualCostings).where(eq(actualCostings.jobCardId, jobCardId));
    return costing;
  }

  async getActualCostingByWorkOrder(workOrderId: string): Promise<ActualCosting | undefined> {
    const [costing] = await db.select().from(actualCostings).where(eq(actualCostings.workOrderId, workOrderId));
    return costing;
  }

  async getActualCosting(id: string): Promise<ActualCosting | undefined> {
    const [costing] = await db.select().from(actualCostings).where(eq(actualCostings.id, id));
    return costing;
  }

  async createActualCosting(data: InsertActualCosting): Promise<ActualCosting> {
    const [created] = await db.insert(actualCostings).values(data).returning();
    return created;
  }

  async updateActualCosting(id: string, data: Partial<InsertActualCosting>): Promise<ActualCosting | undefined> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(actualCostings).set(filtered).where(eq(actualCostings.id, id)).returning();
    return updated;
  }

  async getCostVarianceData(filters?: { productId?: string; customerId?: string; fromDate?: string; toDate?: string }): Promise<{
    summary: {
      totalQuotedRmCost: number;
      totalActualRmCost: number;
      totalQuotedMfgCost: number;
      totalActualMfgCost: number;
      totalQuotedPostCost: number;
      totalActualPostCost: number;
      totalQuotedCost: number;
      totalActualCost: number;
      overallVariance: number;
      variancePercent: number;
      recordCount: number;
    };
    items: Array<{
      id: string;
      productId: string;
      productCode: string;
      productName: string;
      quotationNumber: string;
      quotationDate: string;
      jobCardNumber: string | null;
      quotedRmCost: number;
      actualRmCost: number;
      quotedMfgCost: number;
      actualMfgCost: number;
      quotedPostCost: number;
      actualPostCost: number;
      quotedTotal: number;
      actualTotal: number;
      variance: number;
      variancePercent: number;
    }>;
  }> {
    // Join actual_costings with quotation_costing through quotation_line_id
    // Also join with products, quotations, and job_cards for display info
    const conditions = [];
    
    if (filters?.productId) {
      conditions.push(eq(actualCostings.productId, filters.productId));
    }
    
    if (filters?.fromDate) {
      conditions.push(sql`${quotations.quotationDate} >= ${filters.fromDate}`);
    }
    
    if (filters?.toDate) {
      conditions.push(sql`${quotations.quotationDate} <= ${filters.toDate}`);
    }
    
    // Build query to get records where we have both quoted and actual costs
    const query = db
      .select({
        actualId: actualCostings.id,
        productId: actualCostings.productId,
        productCode: products.partNumber,
        productName: products.partName,
        quotationNumber: quotations.quotationNumber,
        quotationDate: quotations.quotationDate,
        jobCardId: actualCostings.jobCardId,
        // Quoted costs
        quotedRmCost: quotationCosting.rmCostPerComponent,
        quotedMfgCost: quotationCosting.totalManufacturingCost,
        quotedPostCost: quotationCosting.totalPostProcessCost,
        quotedTotal: quotationCosting.totalCostPerPiece,
        // Actual costs
        actualRmCost: actualCostings.actualRmCostPerComponent,
        actualMfgCost: actualCostings.actualTotalManufacturingCost,
        actualPostCost: actualCostings.actualTotalPostProcessCost,
        actualTotal: actualCostings.actualTotalCostPerPiece,
      })
      .from(actualCostings)
      .innerJoin(quotationCosting, eq(actualCostings.quotationLineId, quotationCosting.quotationLineId))
      .innerJoin(quotationLines, eq(quotationCosting.quotationLineId, quotationLines.id))
      .innerJoin(quotations, eq(quotationLines.quotationId, quotations.id))
      .innerJoin(products, eq(actualCostings.productId, products.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    const results = await query;

    // Get job card numbers for display
    const jobCardIds = results.filter(r => r.jobCardId).map(r => r.jobCardId as string);
    const jobCardsMap = new Map<string, string>();
    if (jobCardIds.length > 0) {
      const jobCardsData = await db.select({ id: jobCards.id, jobCardNumber: jobCards.jobCardNumber })
        .from(jobCards)
        .where(sql`${jobCards.id} = ANY(${jobCardIds})`);
      for (const jc of jobCardsData) {
        jobCardsMap.set(jc.id, jc.jobCardNumber);
      }
    }

    // Process results
    let totalQuotedRmCost = 0;
    let totalActualRmCost = 0;
    let totalQuotedMfgCost = 0;
    let totalActualMfgCost = 0;
    let totalQuotedPostCost = 0;
    let totalActualPostCost = 0;
    let totalQuotedCost = 0;
    let totalActualCost = 0;

    const items = results.map(row => {
      const quotedRm = parseFloat(row.quotedRmCost || "0");
      const actualRm = parseFloat(row.actualRmCost || "0");
      const quotedMfg = parseFloat(row.quotedMfgCost || "0");
      const actualMfg = parseFloat(row.actualMfgCost || "0");
      const quotedPost = parseFloat(row.quotedPostCost || "0");
      const actualPost = parseFloat(row.actualPostCost || "0");
      const quotedTotal = parseFloat(row.quotedTotal || "0");
      const actualTotal = parseFloat(row.actualTotal || "0");
      const variance = actualTotal - quotedTotal;
      const variancePercent = quotedTotal > 0 ? (variance / quotedTotal) * 100 : 0;

      totalQuotedRmCost += quotedRm;
      totalActualRmCost += actualRm;
      totalQuotedMfgCost += quotedMfg;
      totalActualMfgCost += actualMfg;
      totalQuotedPostCost += quotedPost;
      totalActualPostCost += actualPost;
      totalQuotedCost += quotedTotal;
      totalActualCost += actualTotal;

      return {
        id: row.actualId,
        productId: row.productId,
        productCode: row.productCode || "",
        productName: row.productName || "",
        quotationNumber: row.quotationNumber,
        quotationDate: row.quotationDate || "",
        jobCardNumber: row.jobCardId ? jobCardsMap.get(row.jobCardId) || null : null,
        quotedRmCost: quotedRm,
        actualRmCost: actualRm,
        quotedMfgCost: quotedMfg,
        actualMfgCost: actualMfg,
        quotedPostCost: quotedPost,
        actualPostCost: actualPost,
        quotedTotal: quotedTotal,
        actualTotal: actualTotal,
        variance: variance,
        variancePercent: variancePercent,
      };
    });

    const overallVariance = totalActualCost - totalQuotedCost;
    const variancePercent = totalQuotedCost > 0 ? (overallVariance / totalQuotedCost) * 100 : 0;

    return {
      summary: {
        totalQuotedRmCost,
        totalActualRmCost,
        totalQuotedMfgCost,
        totalActualMfgCost,
        totalQuotedPostCost,
        totalActualPostCost,
        totalQuotedCost,
        totalActualCost,
        overallVariance,
        variancePercent,
        recordCount: items.length,
      },
      items,
    };
  }

  // ===== Product Tests =====
  async getProductTests(productId: string): Promise<ProductTest[]> {
    return db.select().from(productTests).where(eq(productTests.productId, productId));
  }

  async getProductTest(id: string): Promise<ProductTest | undefined> {
    const [test] = await db.select().from(productTests).where(eq(productTests.id, id));
    return test;
  }

  async createProductTest(data: InsertProductTest): Promise<ProductTest> {
    const [created] = await db.insert(productTests).values(data).returning();
    return created;
  }

  async updateProductTest(id: string, data: Partial<InsertProductTest>): Promise<ProductTest> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(productTests).set(filtered).where(eq(productTests.id, id)).returning();
    return updated;
  }

  async deleteProductTest(id: string): Promise<void> {
    await db.delete(productTests).where(eq(productTests.id, id));
  }

  // ===== Product Documents Required =====
  async getProductDocumentsRequired(productId: string): Promise<ProductDocumentRequired[]> {
    return db.select().from(productDocumentsRequired).where(eq(productDocumentsRequired.productId, productId));
  }

  async getProductDocumentRequired(id: string): Promise<ProductDocumentRequired | undefined> {
    const [doc] = await db.select().from(productDocumentsRequired).where(eq(productDocumentsRequired.id, id));
    return doc;
  }

  async createProductDocumentRequired(data: InsertProductDocumentRequired): Promise<ProductDocumentRequired> {
    const [created] = await db.insert(productDocumentsRequired).values(data).returning();
    return created;
  }

  async updateProductDocumentRequired(id: string, data: Partial<InsertProductDocumentRequired>): Promise<ProductDocumentRequired> {
    const filtered = filterUndefined(data);
    const [updated] = await db.update(productDocumentsRequired).set(filtered).where(eq(productDocumentsRequired.id, id)).returning();
    return updated;
  }

  async deleteProductDocumentRequired(id: string): Promise<void> {
    await db.delete(productDocumentsRequired).where(eq(productDocumentsRequired.id, id));
  }

  async getDailyProgressEntries(date?: string, operatorId?: string): Promise<DailyProgressEntry[]> {
    const conditions = [];
    if (date) conditions.push(eq(dailyProgressEntries.entryDate, date));
    if (operatorId) conditions.push(eq(dailyProgressEntries.operatorId, operatorId));

    if (conditions.length > 0) {
      return db.select().from(dailyProgressEntries)
        .where(and(...conditions))
        .orderBy(asc(dailyProgressEntries.fifoSequence));
    }
    return db.select().from(dailyProgressEntries)
      .orderBy(asc(dailyProgressEntries.fifoSequence));
  }

  async getDailyProgressEntry(id: string): Promise<DailyProgressEntry | undefined> {
    const [entry] = await db.select().from(dailyProgressEntries).where(eq(dailyProgressEntries.id, id));
    return entry;
  }

  async createDailyProgressEntry(entry: InsertDailyProgressEntry): Promise<DailyProgressEntry> {
    const [created] = await db.insert(dailyProgressEntries).values(entry).returning();
    return created;
  }

  async updateDailyProgressEntry(id: string, updates: Partial<DailyProgressEntry>): Promise<DailyProgressEntry | undefined> {
    const filtered = filterUndefined(updates);
    const [updated] = await db.update(dailyProgressEntries).set(filtered).where(eq(dailyProgressEntries.id, id)).returning();
    return updated;
  }

  async deleteDailyProgressEntry(id: string): Promise<boolean> {
    const result = await db.delete(dailyProgressEntries).where(eq(dailyProgressEntries.id, id)).returning();
    return result.length > 0;
  }

  async getOperatorKpiSnapshots(operatorId?: string, dateFrom?: string, dateTo?: string): Promise<OperatorKpiSnapshot[]> {
    const conditions = [];
    if (operatorId) conditions.push(eq(operatorKpiSnapshots.operatorId, operatorId));
    if (dateFrom) conditions.push(gte(operatorKpiSnapshots.snapshotDate, dateFrom));
    if (dateTo) conditions.push(lte(operatorKpiSnapshots.snapshotDate, dateTo));

    if (conditions.length > 0) {
      return db.select().from(operatorKpiSnapshots)
        .where(and(...conditions))
        .orderBy(desc(operatorKpiSnapshots.snapshotDate));
    }
    return db.select().from(operatorKpiSnapshots)
      .orderBy(desc(operatorKpiSnapshots.snapshotDate));
  }

  async createOperatorKpiSnapshot(snapshot: InsertOperatorKpiSnapshot): Promise<OperatorKpiSnapshot> {
    const [created] = await db.insert(operatorKpiSnapshots).values(snapshot).returning();
    return created;
  }

  // KPI Definitions
  async getKpiDefinitions(department?: string): Promise<KpiDefinition[]> {
    if (department) {
      return db.select().from(kpiDefinitions).where(eq(kpiDefinitions.department, department)).orderBy(kpiDefinitions.name);
    }
    return db.select().from(kpiDefinitions).orderBy(kpiDefinitions.name);
  }
  
  async getKpiDefinition(id: string): Promise<KpiDefinition | undefined> {
    const [result] = await db.select().from(kpiDefinitions).where(eq(kpiDefinitions.id, id));
    return result;
  }
  
  async createKpiDefinition(kpi: InsertKpiDefinition): Promise<KpiDefinition> {
    const [created] = await db.insert(kpiDefinitions).values(kpi).returning();
    return created;
  }
  
  async updateKpiDefinition(id: string, updates: Partial<InsertKpiDefinition>): Promise<KpiDefinition | undefined> {
    const [updated] = await db.update(kpiDefinitions).set({ ...updates, updatedAt: new Date() }).where(eq(kpiDefinitions.id, id)).returning();
    return updated;
  }
  
  async deleteKpiDefinition(id: string): Promise<boolean> {
    const result = await db.delete(kpiDefinitions).where(eq(kpiDefinitions.id, id)).returning();
    return result.length > 0;
  }
  
  // User KPI Assignments
  async getUserKpiAssignments(userId?: string, kpiId?: string): Promise<UserKpiAssignment[]> {
    const conditions = [];
    if (userId) conditions.push(eq(userKpiAssignments.userId, userId));
    if (kpiId) conditions.push(eq(userKpiAssignments.kpiDefinitionId, kpiId));
    if (conditions.length > 0) {
      return db.select().from(userKpiAssignments).where(and(...conditions));
    }
    return db.select().from(userKpiAssignments);
  }
  
  async createUserKpiAssignment(assignment: InsertUserKpiAssignment): Promise<UserKpiAssignment> {
    const [created] = await db.insert(userKpiAssignments).values(assignment).returning();
    return created;
  }
  
  async updateUserKpiAssignment(id: string, updates: Partial<InsertUserKpiAssignment>): Promise<UserKpiAssignment | undefined> {
    const [updated] = await db.update(userKpiAssignments).set(updates).where(eq(userKpiAssignments.id, id)).returning();
    return updated;
  }
  
  async deleteUserKpiAssignment(id: string): Promise<boolean> {
    const result = await db.delete(userKpiAssignments).where(eq(userKpiAssignments.id, id)).returning();
    return result.length > 0;
  }
  
  // Action Items
  async getActionItems(department?: string, status?: string, assignedToId?: string): Promise<ActionItem[]> {
    const conditions = [];
    if (department) conditions.push(eq(actionItems.department, department));
    if (status) conditions.push(eq(actionItems.status, status));
    if (assignedToId) conditions.push(eq(actionItems.assignedToId, assignedToId));
    if (conditions.length > 0) {
      return db.select().from(actionItems).where(and(...conditions)).orderBy(desc(actionItems.createdAt));
    }
    return db.select().from(actionItems).orderBy(desc(actionItems.createdAt));
  }
  
  async getActionItem(id: string): Promise<ActionItem | undefined> {
    const [result] = await db.select().from(actionItems).where(eq(actionItems.id, id));
    return result;
  }
  
  async createActionItem(item: InsertActionItem): Promise<ActionItem> {
    const [created] = await db.insert(actionItems).values(item).returning();
    return created;
  }
  
  async updateActionItem(id: string, updates: Partial<InsertActionItem>): Promise<ActionItem | undefined> {
    const [updated] = await db.update(actionItems).set({ ...updates, updatedAt: new Date() }).where(eq(actionItems.id, id)).returning();
    return updated;
  }
  
  async deleteActionItem(id: string): Promise<boolean> {
    const result = await db.delete(actionItems).where(eq(actionItems.id, id)).returning();
    return result.length > 0;
  }

  // ===== Customer Purchase Orders =====
  async getCustomerPurchaseOrders(): Promise<CustomerPurchaseOrder[]> {
    return db.select().from(customerPurchaseOrders).orderBy(desc(customerPurchaseOrders.createdAt));
  }
  async getCustomerPurchaseOrder(id: string): Promise<CustomerPurchaseOrder | undefined> {
    const [result] = await db.select().from(customerPurchaseOrders).where(eq(customerPurchaseOrders.id, id));
    return result;
  }
  async getCustomerPurchaseOrderByNumber(poNumber: string): Promise<CustomerPurchaseOrder | undefined> {
    const [result] = await db.select().from(customerPurchaseOrders).where(eq(customerPurchaseOrders.poNumber, poNumber));
    return result;
  }
  async getCustomerPurchaseOrdersByCustomer(customerId: string): Promise<CustomerPurchaseOrder[]> {
    return db.select().from(customerPurchaseOrders).where(eq(customerPurchaseOrders.customerId, customerId)).orderBy(desc(customerPurchaseOrders.createdAt));
  }
  async getCustomerPurchaseOrdersByEnquiry(enquiryId: string): Promise<CustomerPurchaseOrder[]> {
    return db.select().from(customerPurchaseOrders).where(eq(customerPurchaseOrders.enquiryId, enquiryId)).orderBy(desc(customerPurchaseOrders.createdAt));
  }
  async createCustomerPurchaseOrder(data: InsertCustomerPurchaseOrder): Promise<CustomerPurchaseOrder> {
    const [created] = await db.insert(customerPurchaseOrders).values(data).returning();
    return created;
  }
  async updateCustomerPurchaseOrder(id: string, data: Partial<InsertCustomerPurchaseOrder>): Promise<CustomerPurchaseOrder | undefined> {
    const [updated] = await db.update(customerPurchaseOrders).set(data).where(eq(customerPurchaseOrders.id, id)).returning();
    return updated;
  }

  // ===== Customer Purchase Order Lines =====
  async getCustomerPurchaseOrderLines(poId: string): Promise<CustomerPurchaseOrderLine[]> {
    return db.select().from(customerPurchaseOrderLines).where(eq(customerPurchaseOrderLines.customerPoId, poId)).orderBy(customerPurchaseOrderLines.lineNumber);
  }
  async getCustomerPurchaseOrderLine(id: string): Promise<CustomerPurchaseOrderLine | undefined> {
    const [result] = await db.select().from(customerPurchaseOrderLines).where(eq(customerPurchaseOrderLines.id, id));
    return result;
  }
  async createCustomerPurchaseOrderLine(data: InsertCustomerPurchaseOrderLine): Promise<CustomerPurchaseOrderLine> {
    const [created] = await db.insert(customerPurchaseOrderLines).values(data).returning();
    return created;
  }
  async updateCustomerPurchaseOrderLine(id: string, data: Partial<InsertCustomerPurchaseOrderLine>): Promise<CustomerPurchaseOrderLine | undefined> {
    const [updated] = await db.update(customerPurchaseOrderLines).set(data).where(eq(customerPurchaseOrderLines.id, id)).returning();
    return updated;
  }
  async deleteCustomerPurchaseOrderLine(id: string): Promise<boolean> {
    const result = await db.delete(customerPurchaseOrderLines).where(eq(customerPurchaseOrderLines.id, id)).returning();
    return result.length > 0;
  }

  // ===== INTEGRATION HUB - Connected Apps =====
  async getConnectedApps(): Promise<ConnectedApp[]> {
    return db.select().from(connectedApps).orderBy(desc(connectedApps.registeredAt));
  }
  async getConnectedApp(id: string): Promise<ConnectedApp | undefined> {
    const [result] = await db.select().from(connectedApps).where(eq(connectedApps.id, id));
    return result;
  }
  async getConnectedAppByCode(appCode: string): Promise<ConnectedApp | undefined> {
    const [result] = await db.select().from(connectedApps).where(eq(connectedApps.appCode, appCode));
    return result;
  }
  async createConnectedApp(data: InsertConnectedApp): Promise<ConnectedApp> {
    const [created] = await db.insert(connectedApps).values(data).returning();
    return created;
  }
  async updateConnectedApp(id: string, data: Partial<InsertConnectedApp>): Promise<ConnectedApp | undefined> {
    const [updated] = await db.update(connectedApps).set({ ...data, updatedAt: new Date() }).where(eq(connectedApps.id, id)).returning();
    return updated;
  }
  async updateConnectedAppHeartbeat(id: string): Promise<ConnectedApp | undefined> {
    const [updated] = await db.update(connectedApps).set({ lastHeartbeat: new Date(), healthStatus: "HEALTHY", status: "ACTIVE", updatedAt: new Date() }).where(eq(connectedApps.id, id)).returning();
    return updated;
  }
  async deleteConnectedApp(id: string): Promise<boolean> {
    const result = await db.delete(connectedApps).where(eq(connectedApps.id, id)).returning();
    return result.length > 0;
  }

  // ===== INTEGRATION HUB - Messages =====
  async getIntegrationMessages(filters?: { sourceAppCode?: string; targetAppCode?: string; messageType?: string; category?: string; status?: string; limit?: number }): Promise<IntegrationMessage[]> {
    let query = db.select().from(integrationMessages);
    const conditions = [];
    if (filters?.sourceAppCode) conditions.push(eq(integrationMessages.sourceAppCode, filters.sourceAppCode));
    if (filters?.targetAppCode) conditions.push(eq(integrationMessages.targetAppCode, filters.targetAppCode));
    if (filters?.messageType) conditions.push(eq(integrationMessages.messageType, filters.messageType));
    if (filters?.category) conditions.push(eq(integrationMessages.category, filters.category));
    if (filters?.status) conditions.push(eq(integrationMessages.status, filters.status));
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }
    return (query as any).orderBy(desc(integrationMessages.createdAt)).limit(filters?.limit || 100);
  }
  async getIntegrationMessage(id: string): Promise<IntegrationMessage | undefined> {
    const [result] = await db.select().from(integrationMessages).where(eq(integrationMessages.id, id));
    return result;
  }
  async getIntegrationMessageByCode(messageCode: string): Promise<IntegrationMessage | undefined> {
    const [result] = await db.select().from(integrationMessages).where(eq(integrationMessages.messageCode, messageCode));
    return result;
  }
  async getPendingMessagesForApp(appCode: string): Promise<IntegrationMessage[]> {
    return db.select().from(integrationMessages)
      .where(and(eq(integrationMessages.targetAppCode, appCode), eq(integrationMessages.status, "PENDING")))
      .orderBy(asc(integrationMessages.createdAt));
  }
  async createIntegrationMessage(data: InsertIntegrationMessage): Promise<IntegrationMessage> {
    const [created] = await db.insert(integrationMessages).values(data).returning();
    return created;
  }
  async updateIntegrationMessage(id: string, data: Partial<InsertIntegrationMessage>): Promise<IntegrationMessage | undefined> {
    const [updated] = await db.update(integrationMessages).set(data).where(eq(integrationMessages.id, id)).returning();
    return updated;
  }
  async acknowledgeIntegrationMessage(id: string): Promise<IntegrationMessage | undefined> {
    const [updated] = await db.update(integrationMessages).set({ status: "ACKNOWLEDGED", acknowledgedAt: new Date() }).where(eq(integrationMessages.id, id)).returning();
    return updated;
  }
  async getIntegrationMessageStats(): Promise<{ total: number; pending: number; sent: number; delivered: number; acknowledged: number; failed: number }> {
    const results = await db.select({ status: integrationMessages.status, count: count() }).from(integrationMessages).groupBy(integrationMessages.status);
    const stats = { total: 0, pending: 0, sent: 0, delivered: 0, acknowledged: 0, failed: 0 };
    for (const r of results) {
      const key = r.status?.toLowerCase() as keyof typeof stats;
      if (key && key in stats) (stats as any)[key] = Number(r.count);
      stats.total += Number(r.count);
    }
    return stats;
  }
  async getIntegrationMessageStatsForApp(appCode: string): Promise<{ toApp: number; fromApp: number; pending: number }> {
    const [toAppResult] = await db.select({ count: count() }).from(integrationMessages).where(eq(integrationMessages.targetAppCode, appCode));
    const [fromAppResult] = await db.select({ count: count() }).from(integrationMessages).where(eq(integrationMessages.sourceAppCode, appCode));
    const [pendingResult] = await db.select({ count: count() }).from(integrationMessages).where(and(eq(integrationMessages.targetAppCode, appCode), eq(integrationMessages.status, "PENDING")));
    return {
      toApp: Number(toAppResult?.count || 0),
      fromApp: Number(fromAppResult?.count || 0),
      pending: Number(pendingResult?.count || 0),
    };
  }

  // ===== INTEGRATION HUB - Webhooks =====
  async getIntegrationWebhooks(appId?: string): Promise<IntegrationWebhook[]> {
    if (appId) {
      return db.select().from(integrationWebhooks).where(eq(integrationWebhooks.appId, appId));
    }
    return db.select().from(integrationWebhooks);
  }
  async createIntegrationWebhook(data: InsertIntegrationWebhook): Promise<IntegrationWebhook> {
    const [created] = await db.insert(integrationWebhooks).values(data).returning();
    return created;
  }
  async updateIntegrationWebhook(id: string, data: Partial<InsertIntegrationWebhook>): Promise<IntegrationWebhook | undefined> {
    const [updated] = await db.update(integrationWebhooks).set(data).where(eq(integrationWebhooks.id, id)).returning();
    return updated;
  }
  async deleteIntegrationWebhook(id: string): Promise<boolean> {
    const result = await db.delete(integrationWebhooks).where(eq(integrationWebhooks.id, id)).returning();
    return result.length > 0;
  }

  // ===== Product RM Options =====
  async getProductRmOptions(productId: string): Promise<ProductRmOption[]> {
    return await db.select().from(productRmOptions).where(eq(productRmOptions.productId, productId)).orderBy(productRmOptions.sortOrder);
  }
  async getProductRmOption(id: string): Promise<ProductRmOption | undefined> {
    const [opt] = await db.select().from(productRmOptions).where(eq(productRmOptions.id, id));
    return opt;
  }
  async createProductRmOption(data: InsertProductRmOption): Promise<ProductRmOption> {
    const [opt] = await db.insert(productRmOptions).values(data).returning();
    return opt;
  }
  async updateProductRmOption(id: string, data: Partial<InsertProductRmOption>): Promise<ProductRmOption | undefined> {
    const [opt] = await db.update(productRmOptions).set(data).where(eq(productRmOptions.id, id)).returning();
    return opt;
  }
  async deleteProductRmOption(id: string): Promise<boolean> {
    const result = await db.delete(productRmOptions).where(eq(productRmOptions.id, id));
    return true;
  }

  // ===== Product Process Stages =====
  async getProductProcessStages(productId: string): Promise<ProductProcessStage[]> {
    return await db.select().from(productProcessStages).where(eq(productProcessStages.productId, productId)).orderBy(productProcessStages.sortOrder);
  }
  async getProductProcessStage(id: string): Promise<ProductProcessStage | undefined> {
    const [stage] = await db.select().from(productProcessStages).where(eq(productProcessStages.id, id));
    return stage;
  }
  async createProductProcessStage(data: InsertProductProcessStage): Promise<ProductProcessStage> {
    const [stage] = await db.insert(productProcessStages).values(data).returning();
    return stage;
  }
  async updateProductProcessStage(id: string, data: Partial<InsertProductProcessStage>): Promise<ProductProcessStage | undefined> {
    const [stage] = await db.update(productProcessStages).set(data).where(eq(productProcessStages.id, id)).returning();
    return stage;
  }
  async deleteProductProcessStage(id: string): Promise<boolean> {
    const result = await db.delete(productProcessStages).where(eq(productProcessStages.id, id));
    return true;
  }
  async initializeProductStages(productId: string): Promise<ProductProcessStage[]> {
    const STAGES = ['RM_PURCHASE', 'CUTTING', 'HEATING', 'FORGING', 'TRIMMING', 'HEAT_TREATMENT', 'SHOT_BLASTING', 'MACHINING', 'SURFACE_FINISHING', 'INSPECTION', 'PACKAGING_DISPATCH'];
    const existing = await this.getProductProcessStages(productId);
    const existingTypes = new Set(existing.map(s => s.stageType));
    const missingStages = STAGES.filter(s => !existingTypes.has(s));

    if (existing.length > 0 && missingStages.length === 0) return existing;

    const newStages: ProductProcessStage[] = [];
    for (const stageType of missingStages) {
      const sortOrder = (STAGES.indexOf(stageType) + 1) * 10;
      const stage = await this.createProductProcessStage({
        productId,
        stageType,
        stageStatus: 'NOT_STARTED',
        parameters: {},
        sortOrder,
      });
      newStages.push(stage);
    }

    if (existing.length === 0) return newStages;
    return [...existing, ...newStages].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  }

  // ===== Product Stage Operations =====
  async getProductStageOperations(productId: string, stageId?: string): Promise<ProductStageOperation[]> {
    if (stageId) {
      return await db.select().from(productStageOperations).where(and(eq(productStageOperations.productId, productId), eq(productStageOperations.stageId, stageId))).orderBy(productStageOperations.sortOrder);
    }
    return await db.select().from(productStageOperations).where(eq(productStageOperations.productId, productId)).orderBy(productStageOperations.sortOrder);
  }
  async getProductStageOperation(id: string): Promise<ProductStageOperation | undefined> {
    const [op] = await db.select().from(productStageOperations).where(eq(productStageOperations.id, id));
    return op;
  }
  async createProductStageOperation(data: InsertProductStageOperation): Promise<ProductStageOperation> {
    const [op] = await db.insert(productStageOperations).values(data).returning();
    return op;
  }
  async updateProductStageOperation(id: string, data: Partial<InsertProductStageOperation>): Promise<ProductStageOperation | undefined> {
    const [op] = await db.update(productStageOperations).set(data).where(eq(productStageOperations.id, id)).returning();
    return op;
  }
  async deleteProductStageOperation(id: string): Promise<boolean> {
    const result = await db.delete(productStageOperations).where(eq(productStageOperations.id, id));
    return true;
  }

  // Backward compat aliases
  async getProductMachiningOperations(productId: string): Promise<ProductMachiningOperation[]> {
    return this.getProductStageOperations(productId);
  }
  async getProductMachiningOperation(id: string): Promise<ProductMachiningOperation | undefined> {
    return this.getProductStageOperation(id);
  }
  async createProductMachiningOperation(data: InsertProductMachiningOperation): Promise<ProductMachiningOperation> {
    return this.createProductStageOperation(data);
  }
  async updateProductMachiningOperation(id: string, data: Partial<InsertProductMachiningOperation>): Promise<ProductMachiningOperation | undefined> {
    return this.updateProductStageOperation(id, data);
  }
  async deleteProductMachiningOperation(id: string): Promise<boolean> {
    return this.deleteProductStageOperation(id);
  }

  // ===== Product Stage Tooling =====
  async getProductStageTooling(stageId: string): Promise<ProductStageTooling[]> {
    return await db.select().from(productStageTooling).where(eq(productStageTooling.stageId, stageId)).orderBy(productStageTooling.sortOrder);
  }
  async getProductStageToolingByProduct(productId: string): Promise<ProductStageTooling[]> {
    return await db.select().from(productStageTooling).where(eq(productStageTooling.productId, productId)).orderBy(productStageTooling.sortOrder);
  }
  async createProductStageTooling(data: InsertProductStageTooling): Promise<ProductStageTooling> {
    const [tooling] = await db.insert(productStageTooling).values(data).returning();
    return tooling;
  }
  async updateProductStageTooling(id: string, data: Partial<InsertProductStageTooling>): Promise<ProductStageTooling | undefined> {
    const [tooling] = await db.update(productStageTooling).set(data).where(eq(productStageTooling.id, id)).returning();
    return tooling;
  }
  async deleteProductStageTooling(id: string): Promise<boolean> {
    const result = await db.delete(productStageTooling).where(eq(productStageTooling.id, id));
    return true;
  }
  async getByProductEntries(): Promise<ByProductEntry[]> {
    return await db.select().from(byProductEntries).orderBy(desc(byProductEntries.createdAt));
  }
  async createByProductEntry(entry: InsertByProductEntry): Promise<ByProductEntry> {
    const [result] = await db.insert(byProductEntries).values(entry).returning();
    return result;
  }
  async getWeightReconciliations(): Promise<WeightReconciliation[]> {
    return await db.select().from(weightReconciliations).orderBy(desc(weightReconciliations.createdAt));
  }
  async getWeightReconciliation(id: string): Promise<WeightReconciliation | undefined> {
    const [result] = await db.select().from(weightReconciliations).where(eq(weightReconciliations.id, id));
    return result;
  }
  async createWeightReconciliation(data: InsertWeightReconciliation): Promise<WeightReconciliation> {
    const [result] = await db.insert(weightReconciliations).values(data).returning();
    return result;
  }
  async getScrapSales(): Promise<ScrapSale[]> {
    return await db.select().from(scrapSales).orderBy(desc(scrapSales.createdAt));
  }
  async createScrapSale(data: InsertScrapSale): Promise<ScrapSale> {
    const [result] = await db.insert(scrapSales).values(data).returning();
    return result;
  }

  // ===== CMMS: Equipment Documents =====
  async getEquipmentDocuments(equipmentId: string): Promise<EquipmentDocument[]> {
    return db.select().from(equipmentDocuments).where(eq(equipmentDocuments.equipmentId, equipmentId)).orderBy(desc(equipmentDocuments.createdAt));
  }
  async getEquipmentDocument(id: string): Promise<EquipmentDocument | undefined> {
    const [doc] = await db.select().from(equipmentDocuments).where(eq(equipmentDocuments.id, id));
    return doc;
  }
  async createEquipmentDocument(data: InsertEquipmentDocument): Promise<EquipmentDocument> {
    const [doc] = await db.insert(equipmentDocuments).values(data).returning();
    return doc;
  }
  async updateEquipmentDocument(id: string, data: Partial<InsertEquipmentDocument>): Promise<EquipmentDocument | undefined> {
    const [doc] = await db.update(equipmentDocuments).set(data).where(eq(equipmentDocuments.id, id)).returning();
    return doc;
  }
  async deleteEquipmentDocument(id: string): Promise<boolean> {
    const result = await db.delete(equipmentDocuments).where(eq(equipmentDocuments.id, id)).returning();
    return result.length > 0;
  }

  // ===== CMMS: PM Checklist Templates =====
  async getPmChecklistTemplates(): Promise<PmChecklistTemplate[]> {
    return db.select().from(pmChecklistTemplates).orderBy(pmChecklistTemplates.templateName);
  }
  async getPmChecklistTemplate(id: string): Promise<PmChecklistTemplate | undefined> {
    const [t] = await db.select().from(pmChecklistTemplates).where(eq(pmChecklistTemplates.id, id));
    return t;
  }
  async createPmChecklistTemplate(data: InsertPmChecklistTemplate): Promise<PmChecklistTemplate> {
    const [t] = await db.insert(pmChecklistTemplates).values(data).returning();
    return t;
  }
  async updatePmChecklistTemplate(id: string, data: Partial<InsertPmChecklistTemplate>): Promise<PmChecklistTemplate | undefined> {
    const [t] = await db.update(pmChecklistTemplates).set(data).where(eq(pmChecklistTemplates.id, id)).returning();
    return t;
  }

  // ===== CMMS: PM Checklist Items =====
  async getPmChecklistItems(templateId: string): Promise<PmChecklistItem[]> {
    return db.select().from(pmChecklistItems).where(eq(pmChecklistItems.templateId, templateId)).orderBy(pmChecklistItems.sequenceNumber);
  }
  async getPmChecklistItem(id: string): Promise<PmChecklistItem | undefined> {
    const [item] = await db.select().from(pmChecklistItems).where(eq(pmChecklistItems.id, id));
    return item;
  }
  async createPmChecklistItem(data: InsertPmChecklistItem): Promise<PmChecklistItem> {
    const [item] = await db.insert(pmChecklistItems).values(data).returning();
    return item;
  }
  async updatePmChecklistItem(id: string, data: Partial<InsertPmChecklistItem>): Promise<PmChecklistItem | undefined> {
    const [item] = await db.update(pmChecklistItems).set(data).where(eq(pmChecklistItems.id, id)).returning();
    return item;
  }
  async deletePmChecklistItem(id: string): Promise<boolean> {
    const result = await db.delete(pmChecklistItems).where(eq(pmChecklistItems.id, id)).returning();
    return result.length > 0;
  }

  // ===== CMMS: PM Checklist Records =====
  async getPmChecklistRecords(): Promise<PmChecklistRecord[]> {
    return db.select().from(pmChecklistRecords).orderBy(desc(pmChecklistRecords.createdAt));
  }
  async getPmChecklistRecord(id: string): Promise<PmChecklistRecord | undefined> {
    const [r] = await db.select().from(pmChecklistRecords).where(eq(pmChecklistRecords.id, id));
    return r;
  }
  async getPmChecklistRecordsByEquipment(equipmentId: string): Promise<PmChecklistRecord[]> {
    return db.select().from(pmChecklistRecords).where(eq(pmChecklistRecords.equipmentId, equipmentId)).orderBy(desc(pmChecklistRecords.createdAt));
  }
  async createPmChecklistRecord(data: InsertPmChecklistRecord): Promise<PmChecklistRecord> {
    const [r] = await db.insert(pmChecklistRecords).values(data).returning();
    return r;
  }

  // ===== CMMS: PM Checklist Item Results =====
  async getPmChecklistItemResults(checklistRecordId: string): Promise<PmChecklistItemResult[]> {
    return db.select().from(pmChecklistItemResults).where(eq(pmChecklistItemResults.checklistRecordId, checklistRecordId));
  }
  async createPmChecklistItemResult(data: InsertPmChecklistItemResult): Promise<PmChecklistItemResult> {
    const [r] = await db.insert(pmChecklistItemResults).values(data).returning();
    return r;
  }

  // ===== CMMS: Spare Parts Consumption =====
  async getSparePartsConsumption(): Promise<SparePartsConsumption[]> {
    return db.select().from(sparePartsConsumption).orderBy(desc(sparePartsConsumption.createdAt));
  }
  async getSparePartsConsumptionByEquipment(equipmentId: string): Promise<SparePartsConsumption[]> {
    return db.select().from(sparePartsConsumption).where(eq(sparePartsConsumption.equipmentId, equipmentId)).orderBy(desc(sparePartsConsumption.createdAt));
  }
  async getSparePartsConsumptionByWorkOrder(workOrderId: string): Promise<SparePartsConsumption[]> {
    return db.select().from(sparePartsConsumption).where(eq(sparePartsConsumption.workOrderId, workOrderId)).orderBy(desc(sparePartsConsumption.createdAt));
  }
  async createSparePartsConsumption(data: InsertSparePartsConsumption): Promise<SparePartsConsumption> {
    const [r] = await db.insert(sparePartsConsumption).values(data).returning();
    return r;
  }
  async updateSparePartsConsumption(id: string, data: Partial<InsertSparePartsConsumption>): Promise<SparePartsConsumption | undefined> {
    const [r] = await db.update(sparePartsConsumption).set(data).where(eq(sparePartsConsumption.id, id)).returning();
    return r;
  }

  // ===== CMMS: Meter Readings =====
  async getMeterReadings(equipmentId?: string): Promise<MeterReading[]> {
    if (equipmentId) {
      return db.select().from(meterReadings).where(eq(meterReadings.equipmentId, equipmentId)).orderBy(desc(meterReadings.createdAt));
    }
    return db.select().from(meterReadings).orderBy(desc(meterReadings.createdAt));
  }
  async getMeterReading(id: string): Promise<MeterReading | undefined> {
    const [r] = await db.select().from(meterReadings).where(eq(meterReadings.id, id));
    return r;
  }
  async getNextMeterReading(equipmentId: string, readingType: string): Promise<MeterReading | undefined> {
    const [r] = await db.select().from(meterReadings)
      .where(and(eq(meterReadings.equipmentId, equipmentId), eq(meterReadings.readingType, readingType)))
      .orderBy(desc(meterReadings.readingDate), desc(meterReadings.createdAt))
      .limit(1);
    return r;
  }
  async createMeterReading(data: InsertMeterReading): Promise<MeterReading> {
    const [r] = await db.insert(meterReadings).values(data).returning();
    return r;
  }

  // ===== CMMS: Lubrication Schedules =====
  async getLubricationSchedules(equipmentId?: string): Promise<LubricationSchedule[]> {
    if (equipmentId) {
      return db.select().from(lubricationSchedules).where(eq(lubricationSchedules.equipmentId, equipmentId));
    }
    return db.select().from(lubricationSchedules);
  }
  async getLubricationSchedule(id: string): Promise<LubricationSchedule | undefined> {
    const [r] = await db.select().from(lubricationSchedules).where(eq(lubricationSchedules.id, id));
    return r;
  }
  async createLubricationSchedule(data: InsertLubricationSchedule): Promise<LubricationSchedule> {
    const [r] = await db.insert(lubricationSchedules).values(data).returning();
    return r;
  }
  async updateLubricationSchedule(id: string, data: Partial<InsertLubricationSchedule>): Promise<LubricationSchedule | undefined> {
    const [r] = await db.update(lubricationSchedules).set(data).where(eq(lubricationSchedules.id, id)).returning();
    return r;
  }

  // ===== CMMS: Lubrication Logs =====
  async getLubricationLogs(equipmentId?: string): Promise<LubricationLog[]> {
    if (equipmentId) {
      return db.select().from(lubricationLogs).where(eq(lubricationLogs.equipmentId, equipmentId)).orderBy(desc(lubricationLogs.createdAt));
    }
    return db.select().from(lubricationLogs).orderBy(desc(lubricationLogs.createdAt));
  }
  async createLubricationLog(data: InsertLubricationLog): Promise<LubricationLog> {
    const [r] = await db.insert(lubricationLogs).values(data).returning();
    return r;
  }

  // ===== CMMS: Shift Handover Records =====
  async getShiftHandoverRecords(equipmentId?: string): Promise<ShiftHandoverRecord[]> {
    if (equipmentId) {
      return db.select().from(shiftHandoverRecords).where(eq(shiftHandoverRecords.equipmentId, equipmentId)).orderBy(desc(shiftHandoverRecords.createdAt));
    }
    return db.select().from(shiftHandoverRecords).orderBy(desc(shiftHandoverRecords.createdAt));
  }
  async getShiftHandoverRecord(id: string): Promise<ShiftHandoverRecord | undefined> {
    const [r] = await db.select().from(shiftHandoverRecords).where(eq(shiftHandoverRecords.id, id));
    return r;
  }
  async createShiftHandoverRecord(data: InsertShiftHandoverRecord): Promise<ShiftHandoverRecord> {
    const [r] = await db.insert(shiftHandoverRecords).values(data).returning();
    return r;
  }
  async updateShiftHandoverRecord(id: string, data: Partial<InsertShiftHandoverRecord>): Promise<ShiftHandoverRecord | undefined> {
    const [r] = await db.update(shiftHandoverRecords).set(data).where(eq(shiftHandoverRecords.id, id)).returning();
    return r;
  }

  // ===== CMMS: Die Mounting Logs =====
  async getDieMountingLogs(equipmentId?: string): Promise<DieMountingLog[]> {
    if (equipmentId) {
      return db.select().from(dieMountingLogs).where(eq(dieMountingLogs.equipmentId, equipmentId)).orderBy(desc(dieMountingLogs.createdAt));
    }
    return db.select().from(dieMountingLogs).orderBy(desc(dieMountingLogs.createdAt));
  }
  async getDieMountingLog(id: string): Promise<DieMountingLog | undefined> {
    const [r] = await db.select().from(dieMountingLogs).where(eq(dieMountingLogs.id, id));
    return r;
  }
  async createDieMountingLog(data: InsertDieMountingLog): Promise<DieMountingLog> {
    const [r] = await db.insert(dieMountingLogs).values(data).returning();
    return r;
  }
  async updateDieMountingLog(id: string, data: Partial<InsertDieMountingLog>): Promise<DieMountingLog | undefined> {
    const [r] = await db.update(dieMountingLogs).set(data).where(eq(dieMountingLogs.id, id)).returning();
    return r;
  }

  // ===== CMMS: Breakdown Analyses =====
  async getBreakdownAnalyses(): Promise<BreakdownAnalysis[]> {
    return db.select().from(breakdownAnalyses).orderBy(desc(breakdownAnalyses.createdAt));
  }
  async getBreakdownAnalysis(id: string): Promise<BreakdownAnalysis | undefined> {
    const [r] = await db.select().from(breakdownAnalyses).where(eq(breakdownAnalyses.id, id));
    return r;
  }
  async getBreakdownAnalysesByWorkOrder(workOrderId: string): Promise<BreakdownAnalysis[]> {
    return db.select().from(breakdownAnalyses).where(eq(breakdownAnalyses.workOrderId, workOrderId)).orderBy(desc(breakdownAnalyses.createdAt));
  }
  async createBreakdownAnalysis(data: InsertBreakdownAnalysis): Promise<BreakdownAnalysis> {
    const [r] = await db.insert(breakdownAnalyses).values(data).returning();
    return r;
  }
  async updateBreakdownAnalysis(id: string, data: Partial<InsertBreakdownAnalysis>): Promise<BreakdownAnalysis | undefined> {
    const [r] = await db.update(breakdownAnalyses).set(data).where(eq(breakdownAnalyses.id, id)).returning();
    return r;
  }

  // ===== CMMS: Calibration Records =====
  async getCalibrationRecords(equipmentId?: string): Promise<CalibrationRecord[]> {
    if (equipmentId) {
      return db.select().from(calibrationRecords).where(eq(calibrationRecords.equipmentId, equipmentId)).orderBy(desc(calibrationRecords.createdAt));
    }
    return db.select().from(calibrationRecords).orderBy(desc(calibrationRecords.createdAt));
  }
  async getCalibrationRecord(id: string): Promise<CalibrationRecord | undefined> {
    const [r] = await db.select().from(calibrationRecords).where(eq(calibrationRecords.id, id));
    return r;
  }
  async getOverdueCalibrations(): Promise<CalibrationRecord[]> {
    const today = new Date().toISOString().split('T')[0];
    return db.select().from(calibrationRecords).where(lte(calibrationRecords.nextDueDate, today)).orderBy(asc(calibrationRecords.nextDueDate));
  }
  async createCalibrationRecord(data: InsertCalibrationRecord): Promise<CalibrationRecord> {
    const [r] = await db.insert(calibrationRecords).values(data).returning();
    return r;
  }
  async updateCalibrationRecord(id: string, data: Partial<InsertCalibrationRecord>): Promise<CalibrationRecord | undefined> {
    const [r] = await db.update(calibrationRecords).set(data).where(eq(calibrationRecords.id, id)).returning();
    return r;
  }

  // ===== CMMS: Condition Monitoring Readings =====
  async getConditionMonitoringReadings(equipmentId?: string): Promise<ConditionMonitoringReading[]> {
    if (equipmentId) {
      return db.select().from(conditionMonitoringReadings).where(eq(conditionMonitoringReadings.equipmentId, equipmentId)).orderBy(desc(conditionMonitoringReadings.createdAt));
    }
    return db.select().from(conditionMonitoringReadings).orderBy(desc(conditionMonitoringReadings.createdAt));
  }
  async createConditionMonitoringReading(data: InsertConditionMonitoringReading): Promise<ConditionMonitoringReading> {
    const [r] = await db.insert(conditionMonitoringReadings).values(data).returning();
    return r;
  }

  // ===== CMMS: Equipment Sub-Assemblies =====
  async getEquipmentSubAssemblies(equipmentId: string): Promise<EquipmentSubAssembly[]> {
    return db.select().from(equipmentSubAssemblies).where(eq(equipmentSubAssemblies.equipmentId, equipmentId)).orderBy(equipmentSubAssemblies.subAssemblyName);
  }
  async getEquipmentSubAssembly(id: string): Promise<EquipmentSubAssembly | undefined> {
    const [r] = await db.select().from(equipmentSubAssemblies).where(eq(equipmentSubAssemblies.id, id));
    return r;
  }
  async createEquipmentSubAssembly(data: InsertEquipmentSubAssembly): Promise<EquipmentSubAssembly> {
    const [r] = await db.insert(equipmentSubAssemblies).values(data).returning();
    return r;
  }
  async updateEquipmentSubAssembly(id: string, data: Partial<InsertEquipmentSubAssembly>): Promise<EquipmentSubAssembly | undefined> {
    const [r] = await db.update(equipmentSubAssemblies).set(data).where(eq(equipmentSubAssemblies.id, id)).returning();
    return r;
  }

  // ===== CMMS: Equipment Transfers =====
  async getEquipmentTransfers(equipmentId?: string): Promise<EquipmentTransfer[]> {
    if (equipmentId) {
      return db.select().from(equipmentTransfers).where(eq(equipmentTransfers.equipmentId, equipmentId)).orderBy(desc(equipmentTransfers.createdAt));
    }
    return db.select().from(equipmentTransfers).orderBy(desc(equipmentTransfers.createdAt));
  }
  async createEquipmentTransfer(data: InsertEquipmentTransfer): Promise<EquipmentTransfer> {
    const [r] = await db.insert(equipmentTransfers).values(data).returning();
    return r;
  }

  // ===== CMMS: Vendor AMC Contracts =====
  async getVendorAmcContracts(equipmentId?: string): Promise<VendorAmcContract[]> {
    if (equipmentId) {
      return db.select().from(vendorAmcContracts).where(eq(vendorAmcContracts.equipmentId, equipmentId)).orderBy(desc(vendorAmcContracts.createdAt));
    }
    return db.select().from(vendorAmcContracts).orderBy(desc(vendorAmcContracts.createdAt));
  }
  async getVendorAmcContract(id: string): Promise<VendorAmcContract | undefined> {
    const [r] = await db.select().from(vendorAmcContracts).where(eq(vendorAmcContracts.id, id));
    return r;
  }
  async getExpiringContracts(daysAhead: number): Promise<VendorAmcContract[]> {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);
    const futureDateStr = futureDate.toISOString().split('T')[0];
    const todayStr = new Date().toISOString().split('T')[0];
    return db.select().from(vendorAmcContracts)
      .where(and(gte(vendorAmcContracts.endDate, todayStr), lte(vendorAmcContracts.endDate, futureDateStr)))
      .orderBy(asc(vendorAmcContracts.endDate));
  }
  async createVendorAmcContract(data: InsertVendorAmcContract): Promise<VendorAmcContract> {
    const [r] = await db.insert(vendorAmcContracts).values(data).returning();
    return r;
  }
  async updateVendorAmcContract(id: string, data: Partial<InsertVendorAmcContract>): Promise<VendorAmcContract | undefined> {
    const [r] = await db.update(vendorAmcContracts).set(data).where(eq(vendorAmcContracts.id, id)).returning();
    return r;
  }

  // ===== CMMS: Warranty Claims =====
  async getWarrantyClaims(equipmentId?: string): Promise<WarrantyClaim[]> {
    if (equipmentId) {
      return db.select().from(warrantyClaims).where(eq(warrantyClaims.equipmentId, equipmentId)).orderBy(desc(warrantyClaims.createdAt));
    }
    return db.select().from(warrantyClaims).orderBy(desc(warrantyClaims.createdAt));
  }
  async getWarrantyClaim(id: string): Promise<WarrantyClaim | undefined> {
    const [r] = await db.select().from(warrantyClaims).where(eq(warrantyClaims.id, id));
    return r;
  }
  async createWarrantyClaim(data: InsertWarrantyClaim): Promise<WarrantyClaim> {
    const [r] = await db.insert(warrantyClaims).values(data).returning();
    return r;
  }
  async updateWarrantyClaim(id: string, data: Partial<InsertWarrantyClaim>): Promise<WarrantyClaim | undefined> {
    const [r] = await db.update(warrantyClaims).set(data).where(eq(warrantyClaims.id, id)).returning();
    return r;
  }

  // ===== CMMS: Equipment Insurance =====
  async getEquipmentInsuranceRecords(equipmentId?: string): Promise<EquipmentInsurance[]> {
    if (equipmentId) {
      return db.select().from(equipmentInsurance).where(eq(equipmentInsurance.equipmentId, equipmentId)).orderBy(desc(equipmentInsurance.createdAt));
    }
    return db.select().from(equipmentInsurance).orderBy(desc(equipmentInsurance.createdAt));
  }
  async getEquipmentInsuranceRecord(id: string): Promise<EquipmentInsurance | undefined> {
    const [r] = await db.select().from(equipmentInsurance).where(eq(equipmentInsurance.id, id));
    return r;
  }
  async createEquipmentInsuranceRecord(data: InsertEquipmentInsurance): Promise<EquipmentInsurance> {
    const [r] = await db.insert(equipmentInsurance).values(data).returning();
    return r;
  }
  async updateEquipmentInsuranceRecord(id: string, data: Partial<InsertEquipmentInsurance>): Promise<EquipmentInsurance | undefined> {
    const [r] = await db.update(equipmentInsurance).set(data).where(eq(equipmentInsurance.id, id)).returning();
    return r;
  }

  // ===== CMMS: Statutory Certificates =====
  async getStatutoryCertificates(equipmentId?: string): Promise<StatutoryCertificate[]> {
    if (equipmentId) {
      return db.select().from(statutoryCertificates).where(eq(statutoryCertificates.equipmentId, equipmentId)).orderBy(desc(statutoryCertificates.createdAt));
    }
    return db.select().from(statutoryCertificates).orderBy(desc(statutoryCertificates.createdAt));
  }
  async getStatutoryCertificate(id: string): Promise<StatutoryCertificate | undefined> {
    const [r] = await db.select().from(statutoryCertificates).where(eq(statutoryCertificates.id, id));
    return r;
  }
  async getExpiringCertificates(daysAhead: number): Promise<StatutoryCertificate[]> {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);
    const futureDateStr = futureDate.toISOString().split('T')[0];
    const todayStr = new Date().toISOString().split('T')[0];
    return db.select().from(statutoryCertificates)
      .where(and(gte(statutoryCertificates.validUntil, todayStr), lte(statutoryCertificates.validUntil, futureDateStr)))
      .orderBy(asc(statutoryCertificates.validUntil));
  }
  async createStatutoryCertificate(data: InsertStatutoryCertificate): Promise<StatutoryCertificate> {
    const [r] = await db.insert(statutoryCertificates).values(data).returning();
    return r;
  }
  async updateStatutoryCertificate(id: string, data: Partial<InsertStatutoryCertificate>): Promise<StatutoryCertificate | undefined> {
    const [r] = await db.update(statutoryCertificates).set(data).where(eq(statutoryCertificates.id, id)).returning();
    return r;
  }

  // ===== CMMS: Safety Inspections =====
  async getCmmsSafetyInspections(equipmentId?: string): Promise<SafetyInspection[]> {
    if (equipmentId) {
      return db.select().from(safetyInspections).where(eq(safetyInspections.equipmentId, equipmentId)).orderBy(desc(safetyInspections.createdAt));
    }
    return db.select().from(safetyInspections).orderBy(desc(safetyInspections.createdAt));
  }
  async getCmmsSafetyInspection(id: string): Promise<SafetyInspection | undefined> {
    const [r] = await db.select().from(safetyInspections).where(eq(safetyInspections.id, id));
    return r;
  }
  async createCmmsSafetyInspection(data: InsertSafetyInspection): Promise<SafetyInspection> {
    const [r] = await db.insert(safetyInspections).values(data).returning();
    return r;
  }
  async updateCmmsSafetyInspection(id: string, data: Partial<InsertSafetyInspection>): Promise<SafetyInspection | undefined> {
    const [r] = await db.update(safetyInspections).set(data).where(eq(safetyInspections.id, id)).returning();
    return r;
  }

  // ===== CMMS: Permit to Work =====
  async getPermitsToWork(): Promise<PermitToWork[]> {
    return db.select().from(permitToWork).orderBy(desc(permitToWork.createdAt));
  }
  async getPermitToWork(id: string): Promise<PermitToWork | undefined> {
    const [r] = await db.select().from(permitToWork).where(eq(permitToWork.id, id));
    return r;
  }
  async createPermitToWork(data: InsertPermitToWork): Promise<PermitToWork> {
    const [r] = await db.insert(permitToWork).values(data).returning();
    return r;
  }
  async updatePermitToWork(id: string, data: Partial<InsertPermitToWork>): Promise<PermitToWork | undefined> {
    const [r] = await db.update(permitToWork).set(data).where(eq(permitToWork.id, id)).returning();
    return r;
  }

  // ===== CMMS: Shutdown Plans =====
  async getShutdownPlans(): Promise<ShutdownPlan[]> {
    return db.select().from(shutdownPlans).orderBy(desc(shutdownPlans.createdAt));
  }
  async getShutdownPlan(id: string): Promise<ShutdownPlan | undefined> {
    const [r] = await db.select().from(shutdownPlans).where(eq(shutdownPlans.id, id));
    return r;
  }
  async createShutdownPlan(data: InsertShutdownPlan): Promise<ShutdownPlan> {
    const [r] = await db.insert(shutdownPlans).values(data).returning();
    return r;
  }
  async updateShutdownPlan(id: string, data: Partial<InsertShutdownPlan>): Promise<ShutdownPlan | undefined> {
    const [r] = await db.update(shutdownPlans).set(data).where(eq(shutdownPlans.id, id)).returning();
    return r;
  }

  // ===== CMMS: Shutdown Tasks =====
  async getShutdownTasks(shutdownId: string): Promise<ShutdownTask[]> {
    return db.select().from(shutdownTasks).where(eq(shutdownTasks.shutdownId, shutdownId)).orderBy(shutdownTasks.sequencePriority);
  }
  async getShutdownTask(id: string): Promise<ShutdownTask | undefined> {
    const [r] = await db.select().from(shutdownTasks).where(eq(shutdownTasks.id, id));
    return r;
  }
  async createShutdownTask(data: InsertShutdownTask): Promise<ShutdownTask> {
    const [r] = await db.insert(shutdownTasks).values(data).returning();
    return r;
  }
  async updateShutdownTask(id: string, data: Partial<InsertShutdownTask>): Promise<ShutdownTask | undefined> {
    const [r] = await db.update(shutdownTasks).set(data).where(eq(shutdownTasks.id, id)).returning();
    return r;
  }
  async deleteShutdownTask(id: string): Promise<boolean> {
    const result = await db.delete(shutdownTasks).where(eq(shutdownTasks.id, id)).returning();
    return result.length > 0;
  }

  // ===== CMMS: Predictive Maintenance Rules =====
  async getPredictiveMaintenanceRules(): Promise<PredictiveMaintenanceRule[]> {
    return db.select().from(predictiveMaintenanceRules).orderBy(predictiveMaintenanceRules.ruleName);
  }
  async getPredictiveMaintenanceRule(id: string): Promise<PredictiveMaintenanceRule | undefined> {
    const [r] = await db.select().from(predictiveMaintenanceRules).where(eq(predictiveMaintenanceRules.id, id));
    return r;
  }
  async createPredictiveMaintenanceRule(data: InsertPredictiveMaintenanceRule): Promise<PredictiveMaintenanceRule> {
    const [r] = await db.insert(predictiveMaintenanceRules).values(data).returning();
    return r;
  }
  async updatePredictiveMaintenanceRule(id: string, data: Partial<InsertPredictiveMaintenanceRule>): Promise<PredictiveMaintenanceRule | undefined> {
    const [r] = await db.update(predictiveMaintenanceRules).set(data).where(eq(predictiveMaintenanceRules.id, id)).returning();
    return r;
  }

  // ===== CMMS: Maintenance SLA Config =====
  async getMaintenanceSlaConfigs(): Promise<MaintenanceSlaConfig[]> {
    return db.select().from(maintenanceSlaConfig);
  }
  async getMaintenanceSlaConfig(id: string): Promise<MaintenanceSlaConfig | undefined> {
    const [r] = await db.select().from(maintenanceSlaConfig).where(eq(maintenanceSlaConfig.id, id));
    return r;
  }
  async createMaintenanceSlaConfig(data: InsertMaintenanceSlaConfig): Promise<MaintenanceSlaConfig> {
    const [r] = await db.insert(maintenanceSlaConfig).values(data).returning();
    return r;
  }
  async updateMaintenanceSlaConfig(id: string, data: Partial<InsertMaintenanceSlaConfig>): Promise<MaintenanceSlaConfig | undefined> {
    const [r] = await db.update(maintenanceSlaConfig).set(data).where(eq(maintenanceSlaConfig.id, id)).returning();
    return r;
  }

  // ===== CMMS: Equipment Audit Trail =====
  async getEquipmentAuditTrail(equipmentId: string): Promise<EquipmentAuditTrail[]> {
    return db.select().from(equipmentAuditTrail).where(eq(equipmentAuditTrail.equipmentId, equipmentId)).orderBy(desc(equipmentAuditTrail.changedAt));
  }
  async logEquipmentAuditTrail(equipmentId: string, field: string, oldVal: string | null, newVal: string | null, userId: string | null, changeType: string): Promise<EquipmentAuditTrail> {
    const [r] = await db.insert(equipmentAuditTrail).values({
      equipmentId,
      changedField: field,
      oldValue: oldVal,
      newValue: newVal,
      changedBy: userId,
      changeType,
    }).returning();
    return r;
  }

  // ===== SCM: AVL =====
  async getAvlSuppliers(): Promise<AvlSupplier[]> {
    return await db.select().from(avlSuppliers);
  }
  async getAvlSupplier(id: string): Promise<AvlSupplier | undefined> {
    const [s] = await db.select().from(avlSuppliers).where(eq(avlSuppliers.id, id));
    return s;
  }
  async getAvlSupplierBySupplierId(supplierId: string): Promise<AvlSupplier | undefined> {
    const [s] = await db.select().from(avlSuppliers).where(eq(avlSuppliers.supplierId, supplierId));
    return s;
  }
  async createAvlSupplier(data: InsertAvlSupplier): Promise<AvlSupplier> {
    const [s] = await db.insert(avlSuppliers).values(data).returning();
    return s;
  }
  async updateAvlSupplier(id: string, updates: Partial<AvlSupplier>): Promise<AvlSupplier | undefined> {
    const [s] = await db.update(avlSuppliers).set(updates).where(eq(avlSuppliers.id, id)).returning();
    return s;
  }
  async getAvlAuditLogs(supplierId: string): Promise<AvlAuditLogEntry[]> {
    return await db.select().from(avlAuditLog).where(eq(avlAuditLog.supplierId, supplierId)).orderBy(desc(avlAuditLog.actionDate));
  }
  async createAvlAuditLog(data: InsertAvlAuditLog): Promise<AvlAuditLogEntry> {
    const [l] = await db.insert(avlAuditLog).values(data).returning();
    return l;
  }

  // ===== SCM: Payables =====
  async getPayableLines(payableId: string): Promise<PayableLine[]> {
    return await db.select().from(payableLines).where(eq(payableLines.payableId, payableId));
  }
  async createPayableLine(data: InsertPayableLine): Promise<PayableLine> {
    const [l] = await db.insert(payableLines).values(data).returning();
    return l;
  }
  async getMsmeAlerts(): Promise<Payable[]> {
    // 45 days compliance
    const fortyFiveDaysAgo = new Date();
    fortyFiveDaysAgo.setDate(fortyFiveDaysAgo.getDate() - 45);
    return await db.select().from(payables).where(
      and(
        eq(payables.isMsmePayable, true),
        or(eq(payables.status, "OPEN"), eq(payables.status, "PARTIAL")),
        sql`${payables.invoiceDate} <= ${fortyFiveDaysAgo.toISOString()}`
      )
    );
  }
  async getTds194qBalance(supplierId: string, startDate: Date, endDate: Date): Promise<number> {
    const result = await db.select({
      total: sql<number>`sum(${payables.invoiceAmount})`
    }).from(payables).where(
      and(
        eq(payables.supplierId, supplierId),
        gte(payables.invoiceDate, startDate.toISOString()),
        lte(payables.invoiceDate, endDate.toISOString())
      )
    );
    return Number(result[0]?.total || 0);
  }
  async getOverduePayables(): Promise<Payable[]> {
    const today = new Date().toISOString();
    return await db.select().from(payables).where(
      and(
        or(eq(payables.status, "OPEN"), eq(payables.status, "PARTIAL")),
        sql`${payables.dueDate} < ${today}`
      )
    );
  }

  // ===== SCM: RFQ =====
  async getVendorRfqHeaders(): Promise<VendorRfqHeader[]> {
    return await db.select().from(vendorRfqHeaders).orderBy(desc(vendorRfqHeaders.rfqDate));
  }
  async getVendorRfqHeader(id: string): Promise<VendorRfqHeader | undefined> {
    const [r] = await db.select().from(vendorRfqHeaders).where(eq(vendorRfqHeaders.id, id));
    return r;
  }
  async createVendorRfqHeader(data: InsertVendorRfqHeader): Promise<VendorRfqHeader> {
    const [r] = await db.insert(vendorRfqHeaders).values(data).returning();
    return r;
  }
  async updateVendorRfqHeader(id: string, updates: Partial<VendorRfqHeader>): Promise<VendorRfqHeader | undefined> {
    const [r] = await db.update(vendorRfqHeaders).set(updates).where(eq(vendorRfqHeaders.id, id)).returning();
    return r;
  }
  async getVendorRfqLines(rfqId: string): Promise<VendorRfqLine[]> {
    return await db.select().from(vendorRfqLines).where(eq(vendorRfqLines.rfqId, rfqId)).orderBy(asc(vendorRfqLines.lineNumber));
  }
  async createVendorRfqLine(data: InsertVendorRfqLine): Promise<VendorRfqLine> {
    const [l] = await db.insert(vendorRfqLines).values(data).returning();
    return l;
  }
  async getVendorRfqSuppliers(rfqId: string): Promise<VendorRfqSupplier[]> {
    return await db.select().from(vendorRfqSuppliers).where(eq(vendorRfqSuppliers.rfqId, rfqId));
  }
  async createVendorRfqSupplier(data: InsertVendorRfqSupplier): Promise<VendorRfqSupplier> {
    const [s] = await db.insert(vendorRfqSuppliers).values(data).returning();
    return s;
  }
  async updateVendorRfqSupplier(id: string, updates: Partial<VendorRfqSupplier>): Promise<VendorRfqSupplier | undefined> {
    const [s] = await db.update(vendorRfqSuppliers).set(updates).where(eq(vendorRfqSuppliers.id, id)).returning();
    return s;
  }

  // ===== SCM: Vendor Quotations =====
  async getVendorQuotations(rfqId?: string): Promise<VendorQuotation[]> {
    if (rfqId) {
      return await db.select().from(vendorQuotations).where(eq(vendorQuotations.rfqId, rfqId));
    }
    return await db.select().from(vendorQuotations);
  }
  async getVendorQuotation(id: string): Promise<VendorQuotation | undefined> {
    const [q] = await db.select().from(vendorQuotations).where(eq(vendorQuotations.id, id));
    return q;
  }
  async createVendorQuotation(data: InsertVendorQuotation): Promise<VendorQuotation> {
    const [q] = await db.insert(vendorQuotations).values(data).returning();
    return q;
  }
  async updateVendorQuotation(id: string, updates: Partial<VendorQuotation>): Promise<VendorQuotation | undefined> {
    const [q] = await db.update(vendorQuotations).set(updates).where(eq(vendorQuotations.id, id)).returning();
    return q;
  }
  async getVendorQuotationLines(quotationId: string): Promise<VendorQuotationLine[]> {
    return await db.select().from(vendorQuotationLines).where(eq(vendorQuotationLines.vendorQuotationId, quotationId));
  }
  async createVendorQuotationLine(data: InsertVendorQuotationLine): Promise<VendorQuotationLine> {
    const [l] = await db.insert(vendorQuotationLines).values(data).returning();
    return l;
  }

  // ===== SCM: Purchase Returns =====
  async getPurchaseReturns(): Promise<PurchaseReturn[]> {
    return await db.select().from(purchaseReturns).orderBy(desc(purchaseReturns.returnDate));
  }
  async getPurchaseReturn(id: string): Promise<PurchaseReturn | undefined> {
    const [r] = await db.select().from(purchaseReturns).where(eq(purchaseReturns.id, id));
    return r;
  }
  async createPurchaseReturn(data: InsertPurchaseReturn): Promise<PurchaseReturn> {
    const [r] = await db.insert(purchaseReturns).values(data).returning();
    return r;
  }
  async updatePurchaseReturn(id: string, updates: Partial<PurchaseReturn>): Promise<PurchaseReturn | undefined> {
    const [r] = await db.update(purchaseReturns).set(updates).where(eq(purchaseReturns.id, id)).returning();
    return r;
  }
  async getPurchaseReturnLines(returnId: string): Promise<PurchaseReturnLine[]> {
    return await db.select().from(purchaseReturnLines).where(eq(purchaseReturnLines.returnId, returnId));
  }
  async createPurchaseReturnLine(data: InsertPurchaseReturnLine): Promise<PurchaseReturnLine> {
    const [l] = await db.insert(purchaseReturnLines).values(data).returning();
    return l;
  }

  // ===== SCM: Job Work Orders =====
  async getJobWorkOrders(): Promise<JobWorkOrder[]> {
    return await db.select().from(jobWorkOrders).orderBy(desc(jobWorkOrders.createdAt));
  }
  async getJobWorkOrder(id: string): Promise<JobWorkOrder | undefined> {
    const [j] = await db.select().from(jobWorkOrders).where(eq(jobWorkOrders.id, id));
    return j;
  }
  async createJobWorkOrder(data: InsertJobWorkOrder): Promise<JobWorkOrder> {
    const [j] = await db.insert(jobWorkOrders).values(data).returning();
    return j;
  }
  async updateJobWorkOrder(id: string, updates: Partial<JobWorkOrder>): Promise<JobWorkOrder | undefined> {
    const [j] = await db.update(jobWorkOrders).set(updates).where(eq(jobWorkOrders.id, id)).returning();
    return j;
  }
  async getJobWorkOrderLines(jwoId: string): Promise<JobWorkOrderLine[]> {
    return await db.select().from(jobWorkOrderLines).where(eq(jobWorkOrderLines.jwoId, jwoId));
  }
  async createJobWorkOrderLine(data: InsertJobWorkOrderLine): Promise<JobWorkOrderLine> {
    const [l] = await db.insert(jobWorkOrderLines).values(data).returning();
    return l;
  }

  // ===== SCM: Rate Contracts =====
  async getRateContracts(): Promise<RateContract[]> {
    return await db.select().from(rateContracts);
  }
  async getRateContract(id: string): Promise<RateContract | undefined> {
    const [c] = await db.select().from(rateContracts).where(eq(rateContracts.id, id));
    return c;
  }
  async createRateContract(data: InsertRateContract): Promise<RateContract> {
    const [c] = await db.insert(rateContracts).values(data).returning();
    return c;
  }
  async updateRateContract(id: string, updates: Partial<RateContract>): Promise<RateContract | undefined> {
    const [c] = await db.update(rateContracts).set(updates).where(eq(rateContracts.id, id)).returning();
    return c;
  }
  async getRateContractLines(contractId: string): Promise<RateContractLine[]> {
    return await db.select().from(rateContractLines).where(eq(rateContractLines.contractId, contractId));
  }
  async createRateContractLine(data: InsertRateContractLine): Promise<RateContractLine> {
    const [l] = await db.insert(rateContractLines).values(data).returning();
    return l;
  }
  async lookupRateContract(supplierId: string, materialGradeId: string, date: Date): Promise<RateContractLine | undefined> {
    const dateStr = date.toISOString();
    const [line] = await db.select({ line: rateContractLines })
      .from(rateContractLines)
      .innerJoin(rateContracts, eq(rateContractLines.contractId, rateContracts.id))
      .where(
        and(
          eq(rateContracts.supplierId, supplierId),
          eq(rateContractLines.materialGradeId, materialGradeId),
          eq(rateContracts.status, "ACTIVE"),
          sql`${rateContracts.validFrom} <= ${dateStr}`,
          sql`${rateContracts.validTo} >= ${dateStr}`
        )
      )
      .limit(1);
    return line?.line;
  }

  // ===== SCM: Compliance =====
  async getTdsChallans(): Promise<TdsChallan[]> {
    return await db.select().from(tdsChallans).orderBy(desc(tdsChallans.depositDate));
  }
  async createTdsChallan(data: InsertTdsChallan): Promise<TdsChallan> {
    const [c] = await db.insert(tdsChallans).values(data).returning();
    return c;
  }

  // ===== SCM: Dashboard & Analytics (Stubs) =====
  async getSupplierScorecard(supplierId: string): Promise<any> {
    return { supplierId, quality: 95, delivery: 92, price: 88, overall: 91.5 };
  }
  async getScmDashboardStats(): Promise<any> {
    return { pendingPRs: 5, openPOs: 12, overduePayables: 3, msmeBreached: 1 };
  }
  async getImportPipeline(): Promise<any> {
    return [];
  }
  async getLcRegister(): Promise<any> {
    return [];
  }

  // ===== WMS: Missing Update Methods =====
  async updateScrapSale(id: string, data: Partial<ScrapSale>): Promise<ScrapSale | undefined> {
    const [r] = await db.update(scrapSales).set(data).where(eq(scrapSales.id, id)).returning();
    return r;
  }
  async updateWeightReconciliation(id: string, data: Partial<WeightReconciliation>): Promise<WeightReconciliation | undefined> {
    const [r] = await db.update(weightReconciliations).set(data).where(eq(weightReconciliations.id, id)).returning();
    return r;
  }
  async updateByProductEntry(id: string, data: Partial<ByProductEntry>): Promise<ByProductEntry | undefined> {
    const [r] = await db.update(byProductEntries).set(data).where(eq(byProductEntries.id, id)).returning();
    return r;
  }

  // ===== WMS: Stock Takes =====
  async getStockTakes(): Promise<StockTake[]> {
    return db.select().from(stockTakes).orderBy(desc(stockTakes.createdAt));
  }
  async getStockTake(id: string): Promise<StockTake | undefined> {
    const [r] = await db.select().from(stockTakes).where(eq(stockTakes.id, id));
    return r;
  }
  async createStockTake(data: InsertStockTake): Promise<StockTake> {
    const [r] = await db.insert(stockTakes).values(data).returning();
    return r;
  }
  async updateStockTake(id: string, data: Partial<StockTake>): Promise<StockTake | undefined> {
    const [r] = await db.update(stockTakes).set(data).where(eq(stockTakes.id, id)).returning();
    return r;
  }
  async createStockTakeLine(data: InsertStockTakeLine): Promise<StockTakeLine> {
    const [r] = await db.insert(stockTakeLines).values(data).returning();
    return r;
  }
  async getStockTakeLines(stockTakeId: string): Promise<StockTakeLine[]> {
    return db.select().from(stockTakeLines).where(eq(stockTakeLines.stockTakeId, stockTakeId));
  }
  async updateStockTakeLine(id: string, data: Partial<StockTakeLine>): Promise<StockTakeLine | undefined> {
    const [r] = await db.update(stockTakeLines).set(data).where(eq(stockTakeLines.id, id)).returning();
    return r;
  }

  // ===== ORDER ACKNOWLEDGEMENTS =====
  async getOrderAcknowledgements(filters?: { salesOrderId?: string; enquiryId?: string; status?: string }): Promise<OrderAcknowledgement[]> {
    const conditions = [];
    if (filters?.salesOrderId) conditions.push(eq(orderAcknowledgements.salesOrderId, filters.salesOrderId));
    if (filters?.enquiryId) conditions.push(eq(orderAcknowledgements.enquiryId, filters.enquiryId));
    if (filters?.status) conditions.push(eq(orderAcknowledgements.status, filters.status));
    const q = db.select().from(orderAcknowledgements).orderBy(desc(orderAcknowledgements.createdAt));
    if (conditions.length > 0) return q.where(and(...conditions));
    return q;
  }

  async getOrderAcknowledgement(id: string): Promise<OrderAcknowledgement | undefined> {
    const [r] = await db.select().from(orderAcknowledgements).where(eq(orderAcknowledgements.id, id));
    return r;
  }

  async getOrderAcknowledgementLines(oaId: string): Promise<OrderAcknowledgementLine[]> {
    return db.select().from(orderAcknowledgementLines)
      .where(eq(orderAcknowledgementLines.oaId, oaId))
      .orderBy(asc(orderAcknowledgementLines.lineNumber));
  }

  async createOrderAcknowledgement(data: InsertOA): Promise<OrderAcknowledgement> {
    const [r] = await db.insert(orderAcknowledgements).values(data).returning();
    return r;
  }

  async createOrderAcknowledgementLine(data: InsertOALine): Promise<OrderAcknowledgementLine> {
    const [r] = await db.insert(orderAcknowledgementLines).values(data).returning();
    return r;
  }

  async updateOrderAcknowledgement(id: string, data: Partial<InsertOA>): Promise<OrderAcknowledgement | undefined> {
    const [r] = await db.update(orderAcknowledgements).set(data as any).where(eq(orderAcknowledgements.id, id)).returning();
    return r;
  }

  async getNextOANumber(stage: string): Promise<string> {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const prefix = `OA-${yy}${mm}-`;
    const rows = await db.select({ oaNumber: orderAcknowledgements.oaNumber })
      .from(orderAcknowledgements)
      .where(ilike(orderAcknowledgements.oaNumber, `${prefix}%`))
      .orderBy(desc(orderAcknowledgements.oaNumber));
    const provisionalNumbers = rows
      .map(r => r.oaNumber)
      .filter(n => !n.endsWith("-C"))
      .map(n => parseInt(n.replace(prefix, "").split("-")[0]) || 0);
    const maxNum = provisionalNumbers.length > 0 ? Math.max(...provisionalNumbers) : 0;
    const nextNum = String(maxNum + 1).padStart(5, "0");
    const base = `${prefix}${nextNum}`;
    return stage === "CONFIRMED" ? `${base}-C` : base;
  }

  // ===== OAS: ELEMENT DEFINITIONS =====
  async getElementDefinitions(): Promise<ElementDefinition[]> {
    return db.select().from(elementDefinitions).orderBy(asc(elementDefinitions.displayOrder));
  }

  // ===== OAS: MATERIAL ELEMENTS =====
  async getMaterialElements(gradeId: string): Promise<MaterialElement[]> {
    return db.select().from(materialElements)
      .where(eq(materialElements.materialGradeId, gradeId));
  }

  async upsertMaterialElement(data: InsertMaterialElement): Promise<MaterialElement> {
    const existing = await db.select().from(materialElements)
      .where(and(eq(materialElements.materialGradeId, data.materialGradeId), eq(materialElements.elementSymbol, data.elementSymbol)))
      .limit(1);
    if (existing.length > 0) {
      const [r] = await db.update(materialElements)
        .set(data as any)
        .where(eq(materialElements.id, existing[0].id))
        .returning();
      return r;
    }
    const [r] = await db.insert(materialElements).values(data).returning();
    return r;
  }

  async deleteMaterialElement(gradeId: string, symbol: string): Promise<boolean> {
    await db.delete(materialElements)
      .where(and(eq(materialElements.materialGradeId, gradeId), eq(materialElements.elementSymbol, symbol)));
    return true;
  }

  async syncMaterialElements(gradeId: string): Promise<MaterialElement[]> {
    const defs = await this.getElementDefinitions();
    const existing = await this.getMaterialElements(gradeId);
    const existingSymbols = new Set(existing.map(e => e.elementSymbol));
    for (const def of defs.filter(d => d.defaultActive && !existingSymbols.has(d.symbol))) {
      await db.insert(materialElements).values({
        materialGradeId: gradeId,
        elementSymbol: def.symbol,
        isActive: true,
      });
    }
    return this.getMaterialElements(gradeId);
  }

  // ===== OAS: MATERIAL DOCUMENTS =====
  async getMaterialDocuments(gradeId: string): Promise<MaterialDocument[]> {
    return db.select().from(materialDocuments)
      .where(eq(materialDocuments.materialGradeId, gradeId))
      .orderBy(desc(materialDocuments.uploadedAt));
  }

  async createMaterialDocument(data: InsertMaterialDocument): Promise<MaterialDocument> {
    const [r] = await db.insert(materialDocuments).values(data).returning();
    return r;
  }

  async deleteMaterialDocument(id: string): Promise<boolean> {
    await db.delete(materialDocuments).where(eq(materialDocuments.id, id));
    return true;
  }

  // ===== OAS: CODE GENERATION =====
  async generateOasCode(family: string, route: string): Promise<string> {
    const CHARSET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
    let attempts = 0;
    while (attempts < 20) {
      let rand = "";
      for (let i = 0; i < 4; i++) rand += CHARSET[Math.floor(Math.random() * CHARSET.length)];
      const code = `${family}${route}${rand}`;
      const existing = await db.select({ id: materialGrades.id })
        .from(materialGrades).where(eq(materialGrades.oasCode, code)).limit(1);
      if (existing.length === 0) return code;
      attempts++;
    }
    throw new Error("Could not generate unique OAS code");
  }

  async generateInternalMaterialId(): Promise<string> {
    const rows = await db.select({ mid: materialGrades.internalMaterialId })
      .from(materialGrades)
      .where(sql`internal_material_id IS NOT NULL`)
      .orderBy(desc(materialGrades.internalMaterialId))
      .limit(1);
    let next = 1;
    if (rows.length > 0 && rows[0].mid) {
      const num = parseInt(rows[0].mid.replace("MAT-", "")) || 0;
      next = num + 1;
    }
    return `MAT-${String(next).padStart(10, "0")}`;
  }
}

export const storage = new DatabaseStorage();
