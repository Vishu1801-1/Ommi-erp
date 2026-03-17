import { eq, and } from "drizzle-orm";
import { nanoid } from "nanoid";
import * as schema from "@shared/schema";
import type { IStorage } from "./storage";
import { db } from "./db";
import type {
  GeneralLedger, InsertGeneralLedger,
  Transaction, InsertTransaction,
  ProductionOrder, InsertProductionOrder,
  ProductionOrderOperation, InsertProductionOrderOperation,
  ProductionOrderMaterial, InsertProductionOrderMaterial,
  MaterialTransaction, InsertMaterialTransaction,
  ScrapRecord, InsertScrapRecord,
  LaborEntry, InsertLaborEntry,
  WorkCenter, InsertWorkCenter,
  Schedule, InsertSchedule,
  Resource, InsertResource,
  Contact, InsertContact,
  Opportunity, InsertOpportunity,
  Activity, InsertActivity,
  Asset, InsertAsset,
  WorkOrder, InsertWorkOrder,
  WorkOrderTask, InsertWorkOrderTask,
  WorkOrderLabor, InsertWorkOrderLabor,
  WorkOrderPart, InsertWorkOrderPart,
  Inventory, InsertInventory,
  Movement, InsertMovement,
  InspectionPlan, InsertInspectionPlan,
  QualityCheck, InsertQualityCheck,
  NonConformance, InsertNonConformance,
  Supplier, InsertSupplier,
  PurchaseOrder, InsertPurchaseOrder,
  DemandForecast, InsertDemandForecast,
  RfqHeader, InsertRfqHeader,
  RfqLine, InsertRfqLine,
  RfqSupplier, InsertRfqSupplier,
  Incident, InsertIncident,
  SafetyInspection, InsertSafetyInspection,
  ComplianceRecord, InsertComplianceRecord,
  Item, InsertItem,
  BomHeader, InsertBomHeader,
  BomLine, InsertBomLine,
  Routing, InsertRouting,
  RoutingOperation, InsertRoutingOperation,
  Warehouse, InsertWarehouse,
  Location, InsertLocation,
  User, InsertUser, UpsertUser,
  Permission, InsertPermission,
  Notification, InsertNotification,
  Attachment, InsertAttachment,
  ReceivingOrder, InsertReceivingOrder,
  ReceivingLine, InsertReceivingLine,
  PutawayTask, InsertPutawayTask,
  PickList, InsertPickList,
  PickListLine, InsertPickListLine,
  CycleCountProgram, InsertCycleCountProgram,
  CycleCount, InsertCycleCount,
  LotNumber, InsertLotNumber,
  SerialNumber, InsertSerialNumber,
  ProductionLine, InsertProductionLine,
  LinePosition, InsertLinePosition,
  Machine, InsertMachine,
  Die, InsertDie,
  Shift, InsertShift,
  OperatorAssignment, InsertOperatorAssignment,
  MesWorkOrder, InsertMesWorkOrder,
  ProductionLog, InsertProductionLog,
  MesScrapTransaction, InsertMesScrapTransaction,
  DowntimeLog, InsertDowntimeLog,
  DieTransaction, InsertDieTransaction,
  RepairOrder, InsertRepairOrder,
  RepairOrderTask, InsertRepairOrderTask,
  ToolRoomInventory, InsertToolRoomInventory,
  RepairPartsUsed, InsertRepairPartsUsed,
  LineKpi, InsertLineKpi,
  ProductSetupSheet, InsertProductSetupSheet,
  SetupSheetItem, InsertSetupSheetItem,
} from "@shared/schema";

export class DBStorage implements IStorage {
  private db;

  constructor() {
    this.db = db;
  }

  async initialize() {
    await this.seedData();
  }

  private async updateEntity<T extends { id: string }>(
    table: any,
    id: string,
    data: Partial<any>
  ): Promise<T | undefined> {
    if (Object.keys(data).length === 0) {
      const result = await this.db.select().from(table).where(eq(table.id, id));
      return result[0] ?? undefined;
    }
    const result = await this.db.update(table).set(data).where(eq(table.id, id)).returning();
    return result[0] ?? undefined;
  }

  private async deleteEntity(table: any, id: string): Promise<boolean> {
    const result = await this.db.delete(table).where(eq(table.id, id)).returning({ id: table.id });
    return result.length > 0;
  }

  // ERP Methods
  async getAllGeneralLedger(): Promise<GeneralLedger[]> {
    return await this.db.select().from(schema.generalLedger);
  }

  async getGeneralLedger(id: string): Promise<GeneralLedger | undefined> {
    const result = await this.db.select().from(schema.generalLedger).where(eq(schema.generalLedger.id, id));
    return result[0];
  }

  async createGeneralLedger(data: InsertGeneralLedger): Promise<GeneralLedger> {
    const result = await this.db.insert(schema.generalLedger).values(data).returning();
    return result[0];
  }

  async updateGeneralLedger(id: string, data: Partial<InsertGeneralLedger>): Promise<GeneralLedger | undefined> {
    return this.updateEntity<GeneralLedger>(schema.generalLedger, id, data);
  }

  async deleteGeneralLedger(id: string): Promise<boolean> {
    return this.deleteEntity(schema.generalLedger, id);
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return await this.db.select().from(schema.transactions);
  }

  async createTransaction(data: InsertTransaction): Promise<Transaction> {
    const result = await this.db.insert(schema.transactions).values(data).returning();
    return result[0];
  }

  async updateTransaction(id: string, data: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    return this.updateEntity<Transaction>(schema.transactions, id, data);
  }

  async deleteTransaction(id: string): Promise<boolean> {
    return this.deleteEntity(schema.transactions, id);
  }

  // MES Methods
  async getAllProductionOrders(): Promise<ProductionOrder[]> {
    return await this.db.select().from(schema.productionOrders);
  }

  async getProductionOrder(id: string): Promise<ProductionOrder | undefined> {
    const result = await this.db.select().from(schema.productionOrders).where(eq(schema.productionOrders.id, id));
    return result[0];
  }

  async createProductionOrder(data: InsertProductionOrder): Promise<ProductionOrder> {
    const result = await this.db.insert(schema.productionOrders).values(data).returning();
    return result[0];
  }

  async updateProductionOrder(id: string, data: Partial<InsertProductionOrder>): Promise<ProductionOrder | undefined> {
    return this.updateEntity<ProductionOrder>(schema.productionOrders, id, data);
  }

  async deleteProductionOrder(id: string): Promise<boolean> {
    return this.deleteEntity(schema.productionOrders, id);
  }

  async getAllWorkCenters(): Promise<WorkCenter[]> {
    return await this.db.select().from(schema.workCenters);
  }

  async createWorkCenter(data: InsertWorkCenter): Promise<WorkCenter> {
    const result = await this.db.insert(schema.workCenters).values(data).returning();
    return result[0];
  }

  async updateWorkCenter(id: string, data: Partial<InsertWorkCenter>): Promise<WorkCenter | undefined> {
    return this.updateEntity<WorkCenter>(schema.workCenters, id, data);
  }

  async deleteWorkCenter(id: string): Promise<boolean> {
    return this.deleteEntity(schema.workCenters, id);
  }

  // MES - Production Order Operations
  async getAllProductionOrderOperations(): Promise<ProductionOrderOperation[]> {
    return await this.db.select().from(schema.productionOrderOperations);
  }

  async getProductionOrderOperationsByOrder(productionOrderId: string): Promise<ProductionOrderOperation[]> {
    return await this.db.select().from(schema.productionOrderOperations)
      .where(eq(schema.productionOrderOperations.productionOrderId, productionOrderId));
  }

  async createProductionOrderOperation(data: InsertProductionOrderOperation): Promise<ProductionOrderOperation> {
    const result = await this.db.insert(schema.productionOrderOperations).values(data).returning();
    return result[0];
  }

  async updateProductionOrderOperation(id: string, data: Partial<InsertProductionOrderOperation>): Promise<ProductionOrderOperation | undefined> {
    return this.updateEntity<ProductionOrderOperation>(schema.productionOrderOperations, id, data);
  }

  async deleteProductionOrderOperation(id: string): Promise<boolean> {
    return this.deleteEntity(schema.productionOrderOperations, id);
  }

  // MES - Production Order Materials
  async getAllProductionOrderMaterials(): Promise<ProductionOrderMaterial[]> {
    return await this.db.select().from(schema.productionOrderMaterials);
  }

  async getProductionOrderMaterialsByOrder(productionOrderId: string): Promise<ProductionOrderMaterial[]> {
    return await this.db.select().from(schema.productionOrderMaterials)
      .where(eq(schema.productionOrderMaterials.productionOrderId, productionOrderId));
  }

  async createProductionOrderMaterial(data: InsertProductionOrderMaterial): Promise<ProductionOrderMaterial> {
    const result = await this.db.insert(schema.productionOrderMaterials).values(data).returning();
    return result[0];
  }

  async updateProductionOrderMaterial(id: string, data: Partial<InsertProductionOrderMaterial>): Promise<ProductionOrderMaterial | undefined> {
    return this.updateEntity<ProductionOrderMaterial>(schema.productionOrderMaterials, id, data);
  }

  async deleteProductionOrderMaterial(id: string): Promise<boolean> {
    return this.deleteEntity(schema.productionOrderMaterials, id);
  }

  // MES - Material Transactions
  async getAllMaterialTransactions(): Promise<MaterialTransaction[]> {
    return await this.db.select().from(schema.materialTransactions);
  }

  async getMaterialTransactionsByOrder(productionOrderId: string): Promise<MaterialTransaction[]> {
    return await this.db.select().from(schema.materialTransactions)
      .where(eq(schema.materialTransactions.productionOrderId, productionOrderId));
  }

  async createMaterialTransaction(data: InsertMaterialTransaction): Promise<MaterialTransaction> {
    const result = await this.db.insert(schema.materialTransactions).values(data).returning();
    return result[0];
  }

  // MES - Scrap Records
  async getAllScrapRecords(): Promise<ScrapRecord[]> {
    return await this.db.select().from(schema.scrapRecords);
  }

  async getScrapRecordsByOrder(productionOrderId: string): Promise<ScrapRecord[]> {
    return await this.db.select().from(schema.scrapRecords)
      .where(eq(schema.scrapRecords.productionOrderId, productionOrderId));
  }

  async createScrapRecord(data: InsertScrapRecord): Promise<ScrapRecord> {
    const result = await this.db.insert(schema.scrapRecords).values(data).returning();
    return result[0];
  }

  // MES - Labor Entries
  async getAllLaborEntries(): Promise<LaborEntry[]> {
    return await this.db.select().from(schema.laborEntries);
  }

  async getLaborEntriesByOrder(productionOrderId: string): Promise<LaborEntry[]> {
    return await this.db.select().from(schema.laborEntries)
      .where(eq(schema.laborEntries.productionOrderId, productionOrderId));
  }

  async getLaborEntriesByUser(userId: string): Promise<LaborEntry[]> {
    return await this.db.select().from(schema.laborEntries)
      .where(eq(schema.laborEntries.userId, userId));
  }

  async createLaborEntry(data: InsertLaborEntry): Promise<LaborEntry> {
    const result = await this.db.insert(schema.laborEntries).values(data).returning();
    return result[0];
  }

  async updateLaborEntry(id: string, data: Partial<InsertLaborEntry>): Promise<LaborEntry | undefined> {
    return this.updateEntity<LaborEntry>(schema.laborEntries, id, data);
  }

  // APS Methods
  async getAllSchedules(): Promise<Schedule[]> {
    return await this.db.select().from(schema.schedules);
  }

  async createSchedule(data: InsertSchedule): Promise<Schedule> {
    const result = await this.db.insert(schema.schedules).values(data).returning();
    return result[0];
  }

  async updateSchedule(id: string, data: Partial<InsertSchedule>): Promise<Schedule | undefined> {
    return this.updateEntity<Schedule>(schema.schedules, id, data);
  }

  async deleteSchedule(id: string): Promise<boolean> {
    return this.deleteEntity(schema.schedules, id);
  }

  async getAllResources(): Promise<Resource[]> {
    return await this.db.select().from(schema.resources);
  }

  async createResource(data: InsertResource): Promise<Resource> {
    const result = await this.db.insert(schema.resources).values(data).returning();
    return result[0];
  }

  async updateResource(id: string, data: Partial<InsertResource>): Promise<Resource | undefined> {
    return this.updateEntity<Resource>(schema.resources, id, data);
  }

  async deleteResource(id: string): Promise<boolean> {
    return this.deleteEntity(schema.resources, id);
  }

  // CRM Methods
  async getAllContacts(): Promise<Contact[]> {
    return await this.db.select().from(schema.contacts);
  }

  async createContact(data: InsertContact): Promise<Contact> {
    const result = await this.db.insert(schema.contacts).values(data).returning();
    return result[0];
  }

  async updateContact(id: string, data: Partial<InsertContact>): Promise<Contact | undefined> {
    return this.updateEntity<Contact>(schema.contacts, id, data);
  }

  async deleteContact(id: string): Promise<boolean> {
    return this.deleteEntity(schema.contacts, id);
  }

  async getAllOpportunities(): Promise<Opportunity[]> {
    return await this.db.select().from(schema.opportunities);
  }

  async createOpportunity(data: InsertOpportunity): Promise<Opportunity> {
    const result = await this.db.insert(schema.opportunities).values(data).returning();
    return result[0];
  }

  async updateOpportunity(id: string, data: Partial<InsertOpportunity>): Promise<Opportunity | undefined> {
    return this.updateEntity<Opportunity>(schema.opportunities, id, data);
  }

  async deleteOpportunity(id: string): Promise<boolean> {
    return this.deleteEntity(schema.opportunities, id);
  }

  async getAllActivities(): Promise<Activity[]> {
    return await this.db.select().from(schema.activities);
  }

  async createActivity(data: InsertActivity): Promise<Activity> {
    const result = await this.db.insert(schema.activities).values(data).returning();
    return result[0];
  }

  async updateActivity(id: string, data: Partial<InsertActivity>): Promise<Activity | undefined> {
    return this.updateEntity<Activity>(schema.activities, id, data);
  }

  async deleteActivity(id: string): Promise<boolean> {
    return this.deleteEntity(schema.activities, id);
  }

  // CMMS Methods
  async getAllAssets(): Promise<Asset[]> {
    return await this.db.select().from(schema.assets);
  }

  async createAsset(data: InsertAsset): Promise<Asset> {
    const result = await this.db.insert(schema.assets).values(data).returning();
    return result[0];
  }

  async updateAsset(id: string, data: Partial<InsertAsset>): Promise<Asset | undefined> {
    return this.updateEntity<Asset>(schema.assets, id, data);
  }

  async deleteAsset(id: string): Promise<boolean> {
    return this.deleteEntity(schema.assets, id);
  }

  async getAllWorkOrders(): Promise<WorkOrder[]> {
    return await this.db.select().from(schema.workOrders);
  }

  async createWorkOrder(data: InsertWorkOrder): Promise<WorkOrder> {
    const result = await this.db.insert(schema.workOrders).values(data).returning();
    return result[0];
  }

  async updateWorkOrder(id: string, data: Partial<InsertWorkOrder>): Promise<WorkOrder | undefined> {
    return this.updateEntity<WorkOrder>(schema.workOrders, id, data);
  }

  async deleteWorkOrder(id: string): Promise<boolean> {
    return this.deleteEntity(schema.workOrders, id);
  }

  async getWorkOrder(id: string): Promise<WorkOrder | undefined> {
    const result = await this.db.select().from(schema.workOrders).where(eq(schema.workOrders.id, id));
    return result[0];
  }

  async getWorkOrdersByAssignee(assignedTo: string): Promise<WorkOrder[]> {
    return await this.db.select().from(schema.workOrders).where(eq(schema.workOrders.assignedTo, assignedTo));
  }

  async getAsset(id: string): Promise<Asset | undefined> {
    const result = await this.db.select().from(schema.assets).where(eq(schema.assets.id, id));
    return result[0];
  }

  // CMMS - Work Order Tasks
  async getAllWorkOrderTasks(): Promise<WorkOrderTask[]> {
    return await this.db.select().from(schema.workOrderTasks);
  }

  async getWorkOrderTasksByWorkOrder(workOrderId: string): Promise<WorkOrderTask[]> {
    return await this.db.select().from(schema.workOrderTasks).where(eq(schema.workOrderTasks.workOrderId, workOrderId));
  }

  async createWorkOrderTask(data: InsertWorkOrderTask): Promise<WorkOrderTask> {
    const result = await this.db.insert(schema.workOrderTasks).values(data).returning();
    return result[0];
  }

  async updateWorkOrderTask(id: string, data: Partial<InsertWorkOrderTask>): Promise<WorkOrderTask | undefined> {
    return this.updateEntity<WorkOrderTask>(schema.workOrderTasks, id, data);
  }

  async deleteWorkOrderTask(id: string): Promise<boolean> {
    return this.deleteEntity(schema.workOrderTasks, id);
  }

  // CMMS - Work Order Labor
  async getAllWorkOrderLabor(): Promise<WorkOrderLabor[]> {
    return await this.db.select().from(schema.workOrderLabor);
  }

  async getWorkOrderLaborByWorkOrder(workOrderId: string): Promise<WorkOrderLabor[]> {
    return await this.db.select().from(schema.workOrderLabor).where(eq(schema.workOrderLabor.workOrderId, workOrderId));
  }

  async getWorkOrderLaborByTechnician(technicianId: string): Promise<WorkOrderLabor[]> {
    return await this.db.select().from(schema.workOrderLabor).where(eq(schema.workOrderLabor.technicianId, technicianId));
  }

  async createWorkOrderLabor(data: InsertWorkOrderLabor): Promise<WorkOrderLabor> {
    const result = await this.db.insert(schema.workOrderLabor).values(data).returning();
    return result[0];
  }

  async updateWorkOrderLabor(id: string, data: Partial<InsertWorkOrderLabor>): Promise<WorkOrderLabor | undefined> {
    return this.updateEntity<WorkOrderLabor>(schema.workOrderLabor, id, data);
  }

  async deleteWorkOrderLabor(id: string): Promise<boolean> {
    return this.deleteEntity(schema.workOrderLabor, id);
  }

  // CMMS - Work Order Parts
  async getAllWorkOrderParts(): Promise<WorkOrderPart[]> {
    return await this.db.select().from(schema.workOrderParts);
  }

  async getWorkOrderPartsByWorkOrder(workOrderId: string): Promise<WorkOrderPart[]> {
    return await this.db.select().from(schema.workOrderParts).where(eq(schema.workOrderParts.workOrderId, workOrderId));
  }

  async createWorkOrderPart(data: InsertWorkOrderPart): Promise<WorkOrderPart> {
    const result = await this.db.insert(schema.workOrderParts).values(data).returning();
    return result[0];
  }

  async updateWorkOrderPart(id: string, data: Partial<InsertWorkOrderPart>): Promise<WorkOrderPart | undefined> {
    return this.updateEntity<WorkOrderPart>(schema.workOrderParts, id, data);
  }

  async deleteWorkOrderPart(id: string): Promise<boolean> {
    return this.deleteEntity(schema.workOrderParts, id);
  }

  // WMS Methods
  async getAllInventory(): Promise<Inventory[]> {
    return await this.db.select().from(schema.inventory);
  }

  async createInventory(data: InsertInventory): Promise<Inventory> {
    const result = await this.db.insert(schema.inventory).values(data).returning();
    return result[0];
  }

  async updateInventory(id: string, data: Partial<InsertInventory>): Promise<Inventory | undefined> {
    return this.updateEntity<Inventory>(schema.inventory, id, data);
  }

  async deleteInventory(id: string): Promise<boolean> {
    return this.deleteEntity(schema.inventory, id);
  }

  async getAllMovements(): Promise<Movement[]> {
    return await this.db.select().from(schema.movements);
  }

  async createMovement(data: InsertMovement): Promise<Movement> {
    const result = await this.db.insert(schema.movements).values(data).returning();
    return result[0];
  }

  async updateMovement(id: string, data: Partial<InsertMovement>): Promise<Movement | undefined> {
    return this.updateEntity<Movement>(schema.movements, id, data);
  }

  async deleteMovement(id: string): Promise<boolean> {
    return this.deleteEntity(schema.movements, id);
  }

  // QMS Methods
  async getAllInspectionPlans(): Promise<InspectionPlan[]> {
    return await this.db.select().from(schema.inspectionPlans);
  }

  async createInspectionPlan(data: InsertInspectionPlan): Promise<InspectionPlan> {
    const result = await this.db.insert(schema.inspectionPlans).values(data).returning();
    return result[0];
  }

  async updateInspectionPlan(id: string, data: Partial<InsertInspectionPlan>): Promise<InspectionPlan | undefined> {
    return this.updateEntity<InspectionPlan>(schema.inspectionPlans, id, data);
  }

  async deleteInspectionPlan(id: string): Promise<boolean> {
    return this.deleteEntity(schema.inspectionPlans, id);
  }

  async getAllQualityChecks(): Promise<QualityCheck[]> {
    return await this.db.select().from(schema.qualityChecks);
  }

  async createQualityCheck(data: InsertQualityCheck): Promise<QualityCheck> {
    const result = await this.db.insert(schema.qualityChecks).values(data).returning();
    return result[0];
  }

  async updateQualityCheck(id: string, data: Partial<InsertQualityCheck>): Promise<QualityCheck | undefined> {
    return this.updateEntity<QualityCheck>(schema.qualityChecks, id, data);
  }

  async deleteQualityCheck(id: string): Promise<boolean> {
    return this.deleteEntity(schema.qualityChecks, id);
  }

  async getAllNonConformances(): Promise<NonConformance[]> {
    return await this.db.select().from(schema.nonConformances);
  }

  async createNonConformance(data: InsertNonConformance): Promise<NonConformance> {
    const result = await this.db.insert(schema.nonConformances).values(data).returning();
    return result[0];
  }

  async updateNonConformance(id: string, data: Partial<InsertNonConformance>): Promise<NonConformance | undefined> {
    return this.updateEntity<NonConformance>(schema.nonConformances, id, data);
  }

  async deleteNonConformance(id: string): Promise<boolean> {
    return this.deleteEntity(schema.nonConformances, id);
  }

  // SCM Methods
  async getAllSuppliers(): Promise<Supplier[]> {
    return await this.db.select().from(schema.suppliers);
  }

  async createSupplier(data: InsertSupplier): Promise<Supplier> {
    const result = await this.db.insert(schema.suppliers).values(data).returning();
    return result[0];
  }

  async updateSupplier(id: string, data: Partial<InsertSupplier>): Promise<Supplier | undefined> {
    return this.updateEntity<Supplier>(schema.suppliers, id, data);
  }

  async deleteSupplier(id: string): Promise<boolean> {
    return this.deleteEntity(schema.suppliers, id);
  }

  async getAllPurchaseOrders(): Promise<PurchaseOrder[]> {
    return await this.db.select().from(schema.purchaseOrders);
  }

  async createPurchaseOrder(data: InsertPurchaseOrder): Promise<PurchaseOrder> {
    const result = await this.db.insert(schema.purchaseOrders).values(data).returning();
    return result[0];
  }

  async updatePurchaseOrder(id: string, data: Partial<InsertPurchaseOrder>): Promise<PurchaseOrder | undefined> {
    return this.updateEntity<PurchaseOrder>(schema.purchaseOrders, id, data);
  }

  async deletePurchaseOrder(id: string): Promise<boolean> {
    return this.deleteEntity(schema.purchaseOrders, id);
  }

  async getAllDemandForecasts(): Promise<DemandForecast[]> {
    return await this.db.select().from(schema.demandForecasts);
  }

  async createDemandForecast(data: InsertDemandForecast): Promise<DemandForecast> {
    const result = await this.db.insert(schema.demandForecasts).values(data).returning();
    return result[0];
  }

  async updateDemandForecast(id: string, data: Partial<InsertDemandForecast>): Promise<DemandForecast | undefined> {
    return this.updateEntity<DemandForecast>(schema.demandForecasts, id, data);
  }

  async deleteDemandForecast(id: string): Promise<boolean> {
    return this.deleteEntity(schema.demandForecasts, id);
  }

  // RFQ Methods
  async getAllRfqHeaders(): Promise<RfqHeader[]> {
    return await this.db.select().from(schema.rfqHeaders);
  }

  async getRfqHeader(id: string): Promise<RfqHeader | undefined> {
    const result = await this.db.select().from(schema.rfqHeaders).where(eq(schema.rfqHeaders.id, id));
    return result[0];
  }

  async createRfqHeader(data: InsertRfqHeader): Promise<RfqHeader> {
    const result = await this.db.insert(schema.rfqHeaders).values(data).returning();
    return result[0];
  }

  async updateRfqHeader(id: string, data: Partial<InsertRfqHeader>): Promise<RfqHeader | undefined> {
    return this.updateEntity<RfqHeader>(schema.rfqHeaders, id, data);
  }

  async deleteRfqHeader(id: string): Promise<boolean> {
    return this.deleteEntity(schema.rfqHeaders, id);
  }

  // RFQ Lines Methods
  async getRfqLinesByRfqId(rfqHeaderId: string): Promise<RfqLine[]> {
    return await this.db.select().from(schema.rfqLines).where(eq(schema.rfqLines.rfqHeaderId, rfqHeaderId));
  }

  async createRfqLine(data: InsertRfqLine): Promise<RfqLine> {
    const result = await this.db.insert(schema.rfqLines).values(data).returning();
    return result[0];
  }

  async deleteRfqLinesByRfqId(rfqHeaderId: string): Promise<boolean> {
    await this.db.delete(schema.rfqLines).where(eq(schema.rfqLines.rfqHeaderId, rfqHeaderId));
    return true;
  }

  // RFQ Suppliers Methods
  async getRfqSuppliersByRfqId(rfqHeaderId: string): Promise<RfqSupplier[]> {
    return await this.db.select().from(schema.rfqSuppliers).where(eq(schema.rfqSuppliers.rfqHeaderId, rfqHeaderId));
  }

  async createRfqSupplier(data: InsertRfqSupplier): Promise<RfqSupplier> {
    const result = await this.db.insert(schema.rfqSuppliers).values(data).returning();
    return result[0];
  }

  async updateRfqSupplier(id: string, data: Partial<InsertRfqSupplier>): Promise<RfqSupplier | undefined> {
    return this.updateEntity<RfqSupplier>(schema.rfqSuppliers, id, data);
  }

  async deleteRfqSuppliersByRfqId(rfqHeaderId: string): Promise<boolean> {
    await this.db.delete(schema.rfqSuppliers).where(eq(schema.rfqSuppliers.rfqHeaderId, rfqHeaderId));
    return true;
  }

  // EHS Methods
  async getAllIncidents(): Promise<Incident[]> {
    return await this.db.select().from(schema.incidents);
  }

  async createIncident(data: InsertIncident): Promise<Incident> {
    const result = await this.db.insert(schema.incidents).values(data).returning();
    return result[0];
  }

  async updateIncident(id: string, data: Partial<InsertIncident>): Promise<Incident | undefined> {
    return this.updateEntity<Incident>(schema.incidents, id, data);
  }

  async deleteIncident(id: string): Promise<boolean> {
    return this.deleteEntity(schema.incidents, id);
  }

  async getAllSafetyInspections(): Promise<SafetyInspection[]> {
    return await this.db.select().from(schema.safetyInspections);
  }

  async createSafetyInspection(data: InsertSafetyInspection): Promise<SafetyInspection> {
    const result = await this.db.insert(schema.safetyInspections).values(data).returning();
    return result[0];
  }

  async updateSafetyInspection(id: string, data: Partial<InsertSafetyInspection>): Promise<SafetyInspection | undefined> {
    return this.updateEntity<SafetyInspection>(schema.safetyInspections, id, data);
  }

  async deleteSafetyInspection(id: string): Promise<boolean> {
    return this.deleteEntity(schema.safetyInspections, id);
  }

  async getAllComplianceRecords(): Promise<ComplianceRecord[]> {
    return await this.db.select().from(schema.complianceRecords);
  }

  async createComplianceRecord(data: InsertComplianceRecord): Promise<ComplianceRecord> {
    const result = await this.db.insert(schema.complianceRecords).values(data).returning();
    return result[0];
  }

  async updateComplianceRecord(id: string, data: Partial<InsertComplianceRecord>): Promise<ComplianceRecord | undefined> {
    return this.updateEntity<ComplianceRecord>(schema.complianceRecords, id, data);
  }

  async deleteComplianceRecord(id: string): Promise<boolean> {
    return this.deleteEntity(schema.complianceRecords, id);
  }

  // Foundation - Items
  async getAllItems(): Promise<Item[]> {
    return await this.db.select().from(schema.items);
  }

  async getItem(id: string): Promise<Item | undefined> {
    const result = await this.db.select().from(schema.items).where(eq(schema.items.id, id));
    return result[0];
  }

  async createItem(data: InsertItem): Promise<Item> {
    const result = await this.db.insert(schema.items).values(data).returning();
    return result[0];
  }

  async updateItem(id: string, data: Partial<InsertItem>): Promise<Item | undefined> {
    return this.updateEntity<Item>(schema.items, id, data);
  }

  async deleteItem(id: string): Promise<boolean> {
    return this.deleteEntity(schema.items, id);
  }

  // Foundation - BOM
  async getAllBomHeaders(): Promise<BomHeader[]> {
    return await this.db.select().from(schema.bomHeaders);
  }

  async getBomHeader(id: string): Promise<BomHeader | undefined> {
    const result = await this.db.select().from(schema.bomHeaders).where(eq(schema.bomHeaders.id, id));
    return result[0];
  }

  async createBomHeader(data: InsertBomHeader): Promise<BomHeader> {
    const result = await this.db.insert(schema.bomHeaders).values(data).returning();
    return result[0];
  }

  async updateBomHeader(id: string, data: Partial<InsertBomHeader>): Promise<BomHeader | undefined> {
    return this.updateEntity<BomHeader>(schema.bomHeaders, id, data);
  }

  async deleteBomHeader(id: string): Promise<boolean> {
    return this.deleteEntity(schema.bomHeaders, id);
  }

  async getAllBomLines(): Promise<BomLine[]> {
    return await this.db.select().from(schema.bomLines);
  }

  async getBomLinesByHeader(bomHeaderId: string): Promise<BomLine[]> {
    return await this.db.select().from(schema.bomLines).where(eq(schema.bomLines.bomHeaderId, bomHeaderId));
  }

  async createBomLine(data: InsertBomLine): Promise<BomLine> {
    const result = await this.db.insert(schema.bomLines).values(data).returning();
    return result[0];
  }

  async updateBomLine(id: string, data: Partial<InsertBomLine>): Promise<BomLine | undefined> {
    return this.updateEntity<BomLine>(schema.bomLines, id, data);
  }

  async deleteBomLine(id: string): Promise<boolean> {
    return this.deleteEntity(schema.bomLines, id);
  }

  // Foundation - Routings
  async getAllRoutings(): Promise<Routing[]> {
    return await this.db.select().from(schema.routings);
  }

  async getRouting(id: string): Promise<Routing | undefined> {
    const result = await this.db.select().from(schema.routings).where(eq(schema.routings.id, id));
    return result[0];
  }

  async createRouting(data: InsertRouting): Promise<Routing> {
    const result = await this.db.insert(schema.routings).values(data).returning();
    return result[0];
  }

  async updateRouting(id: string, data: Partial<InsertRouting>): Promise<Routing | undefined> {
    return this.updateEntity<Routing>(schema.routings, id, data);
  }

  async deleteRouting(id: string): Promise<boolean> {
    return this.deleteEntity(schema.routings, id);
  }

  async getAllRoutingOperations(): Promise<RoutingOperation[]> {
    return await this.db.select().from(schema.routingOperations);
  }

  async getRoutingOperationsByRouting(routingId: string): Promise<RoutingOperation[]> {
    return await this.db.select().from(schema.routingOperations).where(eq(schema.routingOperations.routingId, routingId));
  }

  async createRoutingOperation(data: InsertRoutingOperation): Promise<RoutingOperation> {
    const result = await this.db.insert(schema.routingOperations).values(data).returning();
    return result[0];
  }

  async updateRoutingOperation(id: string, data: Partial<InsertRoutingOperation>): Promise<RoutingOperation | undefined> {
    return this.updateEntity<RoutingOperation>(schema.routingOperations, id, data);
  }

  async deleteRoutingOperation(id: string): Promise<boolean> {
    return this.deleteEntity(schema.routingOperations, id);
  }

  // Foundation - Warehouses & Locations
  async getAllWarehouses(): Promise<Warehouse[]> {
    return await this.db.select().from(schema.warehouses);
  }

  async getWarehouse(id: string): Promise<Warehouse | undefined> {
    const result = await this.db.select().from(schema.warehouses).where(eq(schema.warehouses.id, id));
    return result[0];
  }

  async createWarehouse(data: InsertWarehouse): Promise<Warehouse> {
    const result = await this.db.insert(schema.warehouses).values(data).returning();
    return result[0];
  }

  async updateWarehouse(id: string, data: Partial<InsertWarehouse>): Promise<Warehouse | undefined> {
    return this.updateEntity<Warehouse>(schema.warehouses, id, data);
  }

  async deleteWarehouse(id: string): Promise<boolean> {
    return this.deleteEntity(schema.warehouses, id);
  }

  async getAllLocations(): Promise<Location[]> {
    return await this.db.select().from(schema.locations);
  }

  async getLocationsByWarehouse(warehouseId: string): Promise<Location[]> {
    return await this.db.select().from(schema.locations).where(eq(schema.locations.warehouseId, warehouseId));
  }

  async createLocation(data: InsertLocation): Promise<Location> {
    const result = await this.db.insert(schema.locations).values(data).returning();
    return result[0];
  }

  async updateLocation(id: string, data: Partial<InsertLocation>): Promise<Location | undefined> {
    return this.updateEntity<Location>(schema.locations, id, data);
  }

  async deleteLocation(id: string): Promise<boolean> {
    return this.deleteEntity(schema.locations, id);
  }

  // Foundation - Users & Permissions
  async getAllUsers(): Promise<User[]> {
    return await this.db.select().from(schema.users);
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(schema.users).where(eq(schema.users.id, id));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await this.db.select().from(schema.users).where(eq(schema.users.email, email));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db.select().from(schema.users).where(eq(schema.users.username, username));
    return result[0];
  }

  async createUser(data: InsertUser): Promise<User> {
    const result = await this.db.insert(schema.users).values(data).returning();
    return result[0];
  }

  async upsertUser(data: UpsertUser): Promise<User> {
    const result = await this.db
      .insert(schema.users)
      .values(data)
      .onConflictDoUpdate({
        target: schema.users.id,
        set: {
          ...data,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    return this.updateEntity<User>(schema.users, id, data);
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.deleteEntity(schema.users, id);
  }

  async updateUserLastLogin(id: string): Promise<void> {
    await this.db.update(schema.users)
      .set({ lastLogin: new Date() })
      .where(eq(schema.users.id, id));
  }

  async incrementFailedAttempts(id: string): Promise<void> {
    const user = await this.getUser(id);
    if (user) {
      await this.db.update(schema.users)
        .set({ failedAttempts: (user.failedAttempts || 0) + 1 })
        .where(eq(schema.users.id, id));
    }
  }

  async lockUser(id: string, until: Date): Promise<void> {
    await this.db.update(schema.users)
      .set({ 
        status: 'locked',
        lockedUntil: until 
      })
      .where(eq(schema.users.id, id));
  }

  async resetFailedAttempts(id: string): Promise<void> {
    await this.db.update(schema.users)
      .set({ 
        failedAttempts: 0,
        status: 'active',
        lockedUntil: null 
      })
      .where(eq(schema.users.id, id));
  }

  async getAllPermissions(): Promise<Permission[]> {
    return await this.db.select().from(schema.permissions);
  }

  async getPermissionsByRole(role: string): Promise<Permission[]> {
    return await this.db.select().from(schema.permissions).where(eq(schema.permissions.role, role));
  }

  async createPermission(data: InsertPermission): Promise<Permission> {
    const result = await this.db.insert(schema.permissions).values(data).returning();
    return result[0];
  }

  async updatePermission(id: string, data: Partial<InsertPermission>): Promise<Permission | undefined> {
    return this.updateEntity<Permission>(schema.permissions, id, data);
  }

  async deletePermission(id: string): Promise<boolean> {
    return this.deleteEntity(schema.permissions, id);
  }

  // Foundation - Notifications
  async getAllNotifications(): Promise<Notification[]> {
    return await this.db.select().from(schema.notifications);
  }

  async getNotificationsByUser(userId: string): Promise<Notification[]> {
    return await this.db.select().from(schema.notifications).where(eq(schema.notifications.userId, userId));
  }

  async createNotification(data: InsertNotification): Promise<Notification> {
    const result = await this.db.insert(schema.notifications).values(data).returning();
    return result[0];
  }

  async updateNotification(id: string, data: Partial<InsertNotification>): Promise<Notification | undefined> {
    return this.updateEntity<Notification>(schema.notifications, id, data);
  }

  async deleteNotification(id: string): Promise<boolean> {
    return this.deleteEntity(schema.notifications, id);
  }

  // Foundation - Attachments
  async getAllAttachments(): Promise<Attachment[]> {
    return await this.db.select().from(schema.attachments);
  }

  async getAttachmentsByRecord(module: string, recordId: string): Promise<Attachment[]> {
    return await this.db.select().from(schema.attachments).where(
      and(eq(schema.attachments.module, module), eq(schema.attachments.recordId, recordId))
    );
  }

  async createAttachment(data: InsertAttachment): Promise<Attachment> {
    const result = await this.db.insert(schema.attachments).values(data).returning();
    return result[0];
  }

  async deleteAttachment(id: string): Promise<boolean> {
    return this.deleteEntity(schema.attachments, id);
  }

  // WMS - Receiving Orders & Lines
  async getAllReceivingOrders(): Promise<ReceivingOrder[]> {
    return await this.db.select().from(schema.receivingOrders);
  }

  async getReceivingOrder(id: string): Promise<ReceivingOrder | undefined> {
    const result = await this.db.select().from(schema.receivingOrders).where(eq(schema.receivingOrders.id, id));
    return result[0];
  }

  async createReceivingOrder(data: InsertReceivingOrder): Promise<ReceivingOrder> {
    const result = await this.db.insert(schema.receivingOrders).values(data).returning();
    return result[0];
  }

  async updateReceivingOrder(id: string, data: Partial<InsertReceivingOrder>): Promise<ReceivingOrder | undefined> {
    return this.updateEntity<ReceivingOrder>(schema.receivingOrders, id, data);
  }

  async deleteReceivingOrder(id: string): Promise<boolean> {
    return this.deleteEntity(schema.receivingOrders, id);
  }

  async getAllReceivingLines(): Promise<ReceivingLine[]> {
    return await this.db.select().from(schema.receivingLines);
  }

  async getReceivingLinesByOrder(receivingOrderId: string): Promise<ReceivingLine[]> {
    return await this.db.select().from(schema.receivingLines).where(eq(schema.receivingLines.receivingOrderId, receivingOrderId));
  }

  async createReceivingLine(data: InsertReceivingLine): Promise<ReceivingLine> {
    const result = await this.db.insert(schema.receivingLines).values(data).returning();
    return result[0];
  }

  async updateReceivingLine(id: string, data: Partial<InsertReceivingLine>): Promise<ReceivingLine | undefined> {
    return this.updateEntity<ReceivingLine>(schema.receivingLines, id, data);
  }

  async deleteReceivingLine(id: string): Promise<boolean> {
    return this.deleteEntity(schema.receivingLines, id);
  }

  // WMS - Putaway Tasks
  async getAllPutawayTasks(): Promise<PutawayTask[]> {
    return await this.db.select().from(schema.putawayTasks);
  }

  async getPutawayTask(id: string): Promise<PutawayTask | undefined> {
    const result = await this.db.select().from(schema.putawayTasks).where(eq(schema.putawayTasks.id, id));
    return result[0];
  }

  async getPutawayTasksByAssignee(userId: string): Promise<PutawayTask[]> {
    return await this.db.select().from(schema.putawayTasks).where(eq(schema.putawayTasks.assignedTo, userId));
  }

  async createPutawayTask(data: InsertPutawayTask): Promise<PutawayTask> {
    const result = await this.db.insert(schema.putawayTasks).values(data).returning();
    return result[0];
  }

  async updatePutawayTask(id: string, data: Partial<InsertPutawayTask>): Promise<PutawayTask | undefined> {
    return this.updateEntity<PutawayTask>(schema.putawayTasks, id, data);
  }

  async deletePutawayTask(id: string): Promise<boolean> {
    return this.deleteEntity(schema.putawayTasks, id);
  }

  // WMS - Pick Lists & Lines
  async getAllPickLists(): Promise<PickList[]> {
    return await this.db.select().from(schema.pickLists);
  }

  async getPickList(id: string): Promise<PickList | undefined> {
    const result = await this.db.select().from(schema.pickLists).where(eq(schema.pickLists.id, id));
    return result[0];
  }

  async getPickListsByAssignee(userId: string): Promise<PickList[]> {
    return await this.db.select().from(schema.pickLists).where(eq(schema.pickLists.assignedTo, userId));
  }

  async createPickList(data: InsertPickList): Promise<PickList> {
    const result = await this.db.insert(schema.pickLists).values(data).returning();
    return result[0];
  }

  async updatePickList(id: string, data: Partial<InsertPickList>): Promise<PickList | undefined> {
    return this.updateEntity<PickList>(schema.pickLists, id, data);
  }

  async deletePickList(id: string): Promise<boolean> {
    return this.deleteEntity(schema.pickLists, id);
  }

  async getAllPickListLines(): Promise<PickListLine[]> {
    return await this.db.select().from(schema.pickListLines);
  }

  async getPickListLinesByPickList(pickListId: string): Promise<PickListLine[]> {
    return await this.db.select().from(schema.pickListLines).where(eq(schema.pickListLines.pickListId, pickListId));
  }

  async createPickListLine(data: InsertPickListLine): Promise<PickListLine> {
    const result = await this.db.insert(schema.pickListLines).values(data).returning();
    return result[0];
  }

  async updatePickListLine(id: string, data: Partial<InsertPickListLine>): Promise<PickListLine | undefined> {
    return this.updateEntity<PickListLine>(schema.pickListLines, id, data);
  }

  async deletePickListLine(id: string): Promise<boolean> {
    return this.deleteEntity(schema.pickListLines, id);
  }

  // WMS - Cycle Counting
  async getAllCycleCountPrograms(): Promise<CycleCountProgram[]> {
    return await this.db.select().from(schema.cycleCountPrograms);
  }

  async createCycleCountProgram(data: InsertCycleCountProgram): Promise<CycleCountProgram> {
    const result = await this.db.insert(schema.cycleCountPrograms).values(data).returning();
    return result[0];
  }

  async updateCycleCountProgram(id: string, data: Partial<InsertCycleCountProgram>): Promise<CycleCountProgram | undefined> {
    return this.updateEntity<CycleCountProgram>(schema.cycleCountPrograms, id, data);
  }

  async deleteCycleCountProgram(id: string): Promise<boolean> {
    return this.deleteEntity(schema.cycleCountPrograms, id);
  }

  async getAllCycleCounts(): Promise<CycleCount[]> {
    return await this.db.select().from(schema.cycleCounts);
  }

  async getCycleCount(id: string): Promise<CycleCount | undefined> {
    const result = await this.db.select().from(schema.cycleCounts).where(eq(schema.cycleCounts.id, id));
    return result[0];
  }

  async getCycleCountsByProgram(programId: string): Promise<CycleCount[]> {
    return await this.db.select().from(schema.cycleCounts).where(eq(schema.cycleCounts.programId, programId));
  }

  async createCycleCount(data: InsertCycleCount): Promise<CycleCount> {
    const result = await this.db.insert(schema.cycleCounts).values(data).returning();
    return result[0];
  }

  async updateCycleCount(id: string, data: Partial<InsertCycleCount>): Promise<CycleCount | undefined> {
    return this.updateEntity<CycleCount>(schema.cycleCounts, id, data);
  }

  async deleteCycleCount(id: string): Promise<boolean> {
    return this.deleteEntity(schema.cycleCounts, id);
  }

  // WMS - Lot & Serial Numbers
  async getAllLotNumbers(): Promise<LotNumber[]> {
    return await this.db.select().from(schema.lotNumbers);
  }

  async getLotNumber(id: string): Promise<LotNumber | undefined> {
    const result = await this.db.select().from(schema.lotNumbers).where(eq(schema.lotNumbers.id, id));
    return result[0];
  }

  async getLotNumbersByItem(itemId: string): Promise<LotNumber[]> {
    return await this.db.select().from(schema.lotNumbers).where(eq(schema.lotNumbers.itemId, itemId));
  }

  async createLotNumber(data: InsertLotNumber): Promise<LotNumber> {
    const result = await this.db.insert(schema.lotNumbers).values(data).returning();
    return result[0];
  }

  async updateLotNumber(id: string, data: Partial<InsertLotNumber>): Promise<LotNumber | undefined> {
    return this.updateEntity<LotNumber>(schema.lotNumbers, id, data);
  }

  async deleteLotNumber(id: string): Promise<boolean> {
    return this.deleteEntity(schema.lotNumbers, id);
  }

  async getAllSerialNumbers(): Promise<SerialNumber[]> {
    return await this.db.select().from(schema.serialNumbers);
  }

  async getSerialNumber(id: string): Promise<SerialNumber | undefined> {
    const result = await this.db.select().from(schema.serialNumbers).where(eq(schema.serialNumbers.id, id));
    return result[0];
  }

  async getSerialNumbersByItem(itemId: string): Promise<SerialNumber[]> {
    return await this.db.select().from(schema.serialNumbers).where(eq(schema.serialNumbers.itemId, itemId));
  }

  async getSerialNumbersByLot(lotId: string): Promise<SerialNumber[]> {
    return await this.db.select().from(schema.serialNumbers).where(eq(schema.serialNumbers.lotId, lotId));
  }

  async createSerialNumber(data: InsertSerialNumber): Promise<SerialNumber> {
    const result = await this.db.insert(schema.serialNumbers).values(data).returning();
    return result[0];
  }

  async updateSerialNumber(id: string, data: Partial<InsertSerialNumber>): Promise<SerialNumber | undefined> {
    return this.updateEntity<SerialNumber>(schema.serialNumbers, id, data);
  }

  async deleteSerialNumber(id: string): Promise<boolean> {
    return this.deleteEntity(schema.serialNumbers, id);
  }

  // MES Production Module - Lines
  async getAllProductionLines(): Promise<ProductionLine[]> {
    return await this.db.select().from(schema.productionLines);
  }

  async getProductionLine(id: string): Promise<ProductionLine | undefined> {
    const result = await this.db.select().from(schema.productionLines).where(eq(schema.productionLines.id, id));
    return result[0];
  }

  async getProductionLinesByWorkCenter(workCenterId: string): Promise<ProductionLine[]> {
    return await this.db.select().from(schema.productionLines).where(eq(schema.productionLines.workCenterId, workCenterId));
  }

  async createProductionLine(data: InsertProductionLine): Promise<ProductionLine> {
    const result = await this.db.insert(schema.productionLines).values(data).returning();
    return result[0];
  }

  async updateProductionLine(id: string, data: Partial<InsertProductionLine>): Promise<ProductionLine | undefined> {
    return this.updateEntity<ProductionLine>(schema.productionLines, id, data);
  }

  async deleteProductionLine(id: string): Promise<boolean> {
    return this.deleteEntity(schema.productionLines, id);
  }

  // MES Production Module - Line Positions
  async getAllLinePositions(): Promise<LinePosition[]> {
    return await this.db.select().from(schema.linePositions);
  }

  async getLinePositionsByLine(lineId: string): Promise<LinePosition[]> {
    return await this.db.select().from(schema.linePositions).where(eq(schema.linePositions.lineId, lineId));
  }

  async createLinePosition(data: InsertLinePosition): Promise<LinePosition> {
    const result = await this.db.insert(schema.linePositions).values(data).returning();
    return result[0];
  }

  async updateLinePosition(id: string, data: Partial<InsertLinePosition>): Promise<LinePosition | undefined> {
    return this.updateEntity<LinePosition>(schema.linePositions, id, data);
  }

  async deleteLinePosition(id: string): Promise<boolean> {
    return this.deleteEntity(schema.linePositions, id);
  }

  // MES Production Module - Machines
  async getAllMachines(): Promise<Machine[]> {
    return await this.db.select().from(schema.machines);
  }

  async getMachine(id: string): Promise<Machine | undefined> {
    const result = await this.db.select().from(schema.machines).where(eq(schema.machines.id, id));
    return result[0];
  }

  async getMachinesByPosition(positionId: string): Promise<Machine[]> {
    return await this.db.select().from(schema.machines).where(eq(schema.machines.positionId, positionId));
  }

  async createMachine(data: InsertMachine): Promise<Machine> {
    const result = await this.db.insert(schema.machines).values(data).returning();
    return result[0];
  }

  async updateMachine(id: string, data: Partial<InsertMachine>): Promise<Machine | undefined> {
    return this.updateEntity<Machine>(schema.machines, id, data);
  }

  async deleteMachine(id: string): Promise<boolean> {
    return this.deleteEntity(schema.machines, id);
  }

  // MES Production Module - Dies (Tool Room)
  async getAllDies(): Promise<Die[]> {
    return await this.db.select().from(schema.dies);
  }

  async getDie(id: string): Promise<Die | undefined> {
    const result = await this.db.select().from(schema.dies).where(eq(schema.dies.id, id));
    return result[0];
  }

  async getDiesByItem(itemId: string): Promise<Die[]> {
    return await this.db.select().from(schema.dies).where(eq(schema.dies.productId, itemId));
  }

  async getDiesByStatus(status: string): Promise<Die[]> {
    return await this.db.select().from(schema.dies).where(eq(schema.dies.status, status));
  }

  async createDie(data: InsertDie): Promise<Die> {
    const result = await this.db.insert(schema.dies).values(data).returning();
    return result[0];
  }

  async updateDie(id: string, data: Partial<InsertDie>): Promise<Die | undefined> {
    return this.updateEntity<Die>(schema.dies, id, data);
  }

  async deleteDie(id: string): Promise<boolean> {
    return this.deleteEntity(schema.dies, id);
  }

  // MES Production Module - Shifts
  async getAllShifts(): Promise<Shift[]> {
    return await this.db.select().from(schema.shifts);
  }

  async getShift(id: string): Promise<Shift | undefined> {
    const result = await this.db.select().from(schema.shifts).where(eq(schema.shifts.id, id));
    return result[0];
  }

  async getActiveShift(): Promise<Shift | undefined> {
    const result = await this.db.select().from(schema.shifts).where(eq(schema.shifts.isActive, true));
    return result[0];
  }

  async createShift(data: InsertShift): Promise<Shift> {
    const result = await this.db.insert(schema.shifts).values(data).returning();
    return result[0];
  }

  async updateShift(id: string, data: Partial<InsertShift>): Promise<Shift | undefined> {
    return this.updateEntity<Shift>(schema.shifts, id, data);
  }

  async deleteShift(id: string): Promise<boolean> {
    return this.deleteEntity(schema.shifts, id);
  }

  // MES Production Module - Operator Assignments
  async getAllOperatorAssignments(): Promise<OperatorAssignment[]> {
    return await this.db.select().from(schema.operatorAssignments);
  }

  async getOperatorAssignmentsByLine(lineId: string): Promise<OperatorAssignment[]> {
    return await this.db.select().from(schema.operatorAssignments).where(eq(schema.operatorAssignments.lineId, lineId));
  }

  async getOperatorAssignmentsByShift(shiftId: string): Promise<OperatorAssignment[]> {
    return await this.db.select().from(schema.operatorAssignments).where(eq(schema.operatorAssignments.shiftId, shiftId));
  }

  async createOperatorAssignment(data: InsertOperatorAssignment): Promise<OperatorAssignment> {
    const result = await this.db.insert(schema.operatorAssignments).values(data).returning();
    return result[0];
  }

  async updateOperatorAssignment(id: string, data: Partial<InsertOperatorAssignment>): Promise<OperatorAssignment | undefined> {
    return this.updateEntity<OperatorAssignment>(schema.operatorAssignments, id, data);
  }

  async deleteOperatorAssignment(id: string): Promise<boolean> {
    return this.deleteEntity(schema.operatorAssignments, id);
  }

  // MES Production Module - MES Work Orders
  async getAllMesWorkOrders(): Promise<MesWorkOrder[]> {
    return await this.db.select().from(schema.mesWorkOrders);
  }

  async getMesWorkOrder(id: string): Promise<MesWorkOrder | undefined> {
    const result = await this.db.select().from(schema.mesWorkOrders).where(eq(schema.mesWorkOrders.id, id));
    return result[0];
  }

  async getMesWorkOrdersByLine(lineId: string): Promise<MesWorkOrder[]> {
    return await this.db.select().from(schema.mesWorkOrders).where(eq(schema.mesWorkOrders.lineId, lineId));
  }

  async getMesWorkOrdersByStatus(status: string): Promise<MesWorkOrder[]> {
    return await this.db.select().from(schema.mesWorkOrders).where(eq(schema.mesWorkOrders.status, status));
  }

  async createMesWorkOrder(data: InsertMesWorkOrder): Promise<MesWorkOrder> {
    const result = await this.db.insert(schema.mesWorkOrders).values(data).returning();
    return result[0];
  }

  async updateMesWorkOrder(id: string, data: Partial<InsertMesWorkOrder>): Promise<MesWorkOrder | undefined> {
    return this.updateEntity<MesWorkOrder>(schema.mesWorkOrders, id, data);
  }

  async deleteMesWorkOrder(id: string): Promise<boolean> {
    return this.deleteEntity(schema.mesWorkOrders, id);
  }

  // MES Production Module - Production Logs
  async getAllProductionLogs(): Promise<ProductionLog[]> {
    return await this.db.select().from(schema.productionLogs);
  }

  async getProductionLogsByLine(lineId: string): Promise<ProductionLog[]> {
    return await this.db.select().from(schema.productionLogs).where(eq(schema.productionLogs.lineId, lineId));
  }

  async getProductionLogsByWorkOrder(workOrderId: string): Promise<ProductionLog[]> {
    return await this.db.select().from(schema.productionLogs).where(eq(schema.productionLogs.workOrderId, workOrderId));
  }

  async getProductionLogsByShift(shiftId: string): Promise<ProductionLog[]> {
    return await this.db.select().from(schema.productionLogs).where(eq(schema.productionLogs.shiftId, shiftId));
  }

  async createProductionLog(data: InsertProductionLog): Promise<ProductionLog> {
    const result = await this.db.insert(schema.productionLogs).values(data).returning();
    return result[0];
  }

  async updateProductionLog(id: string, data: Partial<InsertProductionLog>): Promise<ProductionLog | undefined> {
    return this.updateEntity<ProductionLog>(schema.productionLogs, id, data);
  }

  // MES Production Module - Scrap Transactions
  async getAllMesScrapTransactions(): Promise<MesScrapTransaction[]> {
    return await this.db.select().from(schema.mesScrapTransactions);
  }

  async getMesScrapTransactionsByLine(lineId: string): Promise<MesScrapTransaction[]> {
    return await this.db.select().from(schema.mesScrapTransactions).where(eq(schema.mesScrapTransactions.lineId, lineId));
  }

  async getMesScrapTransactionsByPosition(positionId: string): Promise<MesScrapTransaction[]> {
    return await this.db.select().from(schema.mesScrapTransactions).where(eq(schema.mesScrapTransactions.positionId, positionId));
  }

  async getMesScrapTransactionsByWorkOrder(workOrderId: string): Promise<MesScrapTransaction[]> {
    return await this.db.select().from(schema.mesScrapTransactions).where(eq(schema.mesScrapTransactions.workOrderId, workOrderId));
  }

  async createMesScrapTransaction(data: InsertMesScrapTransaction): Promise<MesScrapTransaction> {
    const result = await this.db.insert(schema.mesScrapTransactions).values(data).returning();
    return result[0];
  }

  // MES Production Module - Downtime Logs
  async getAllDowntimeLogs(): Promise<DowntimeLog[]> {
    return await this.db.select().from(schema.downtimeLogs);
  }

  async getDowntimeLogsByLine(lineId: string): Promise<DowntimeLog[]> {
    return await this.db.select().from(schema.downtimeLogs).where(eq(schema.downtimeLogs.lineId, lineId));
  }

  async getDowntimeLogsByMachine(machineId: string): Promise<DowntimeLog[]> {
    return await this.db.select().from(schema.downtimeLogs).where(eq(schema.downtimeLogs.machineId, machineId));
  }

  async getActiveDowntimeLogs(): Promise<DowntimeLog[]> {
    const result = await this.db.select().from(schema.downtimeLogs);
    return result.filter(log => log.endTime === null);
  }

  async createDowntimeLog(data: InsertDowntimeLog): Promise<DowntimeLog> {
    const result = await this.db.insert(schema.downtimeLogs).values(data).returning();
    return result[0];
  }

  async updateDowntimeLog(id: string, data: Partial<InsertDowntimeLog>): Promise<DowntimeLog | undefined> {
    return this.updateEntity<DowntimeLog>(schema.downtimeLogs, id, data);
  }

  // MES Production Module - Die Transactions
  async getAllDieTransactions(): Promise<DieTransaction[]> {
    return await this.db.select().from(schema.dieTransactions);
  }

  async getDieTransactionsByDie(dieId: string): Promise<DieTransaction[]> {
    return await this.db.select().from(schema.dieTransactions).where(eq(schema.dieTransactions.dieId, dieId));
  }

  async getDieTransactionsByLine(lineId: string): Promise<DieTransaction[]> {
    return await this.db.select().from(schema.dieTransactions).where(eq(schema.dieTransactions.toLineId, lineId));
  }

  async createDieTransaction(data: InsertDieTransaction): Promise<DieTransaction> {
    const result = await this.db.insert(schema.dieTransactions).values(data).returning();
    return result[0];
  }

  // MES Production Module - Repair Orders (Tool Room)
  async getAllRepairOrders(): Promise<RepairOrder[]> {
    return await this.db.select().from(schema.repairOrders);
  }

  async getRepairOrder(id: string): Promise<RepairOrder | undefined> {
    const result = await this.db.select().from(schema.repairOrders).where(eq(schema.repairOrders.id, id));
    return result[0];
  }

  async getRepairOrdersByDie(dieId: string): Promise<RepairOrder[]> {
    return await this.db.select().from(schema.repairOrders).where(eq(schema.repairOrders.dieId, dieId));
  }

  async getRepairOrdersByStatus(status: string): Promise<RepairOrder[]> {
    return await this.db.select().from(schema.repairOrders).where(eq(schema.repairOrders.status, status));
  }

  async getRepairOrdersByPriority(priority: string): Promise<RepairOrder[]> {
    return await this.db.select().from(schema.repairOrders).where(eq(schema.repairOrders.priority, priority));
  }

  async createRepairOrder(data: InsertRepairOrder): Promise<RepairOrder> {
    const result = await this.db.insert(schema.repairOrders).values(data).returning();
    return result[0];
  }

  async updateRepairOrder(id: string, data: Partial<InsertRepairOrder>): Promise<RepairOrder | undefined> {
    return this.updateEntity<RepairOrder>(schema.repairOrders, id, data);
  }

  async deleteRepairOrder(id: string): Promise<boolean> {
    return this.deleteEntity(schema.repairOrders, id);
  }

  // MES Production Module - Repair Order Tasks
  async getAllRepairOrderTasks(): Promise<RepairOrderTask[]> {
    return await this.db.select().from(schema.repairOrderTasks);
  }

  async getRepairOrderTasksByOrder(repairOrderId: string): Promise<RepairOrderTask[]> {
    return await this.db.select().from(schema.repairOrderTasks).where(eq(schema.repairOrderTasks.repairOrderId, repairOrderId));
  }

  async createRepairOrderTask(data: InsertRepairOrderTask): Promise<RepairOrderTask> {
    const result = await this.db.insert(schema.repairOrderTasks).values(data).returning();
    return result[0];
  }

  async updateRepairOrderTask(id: string, data: Partial<InsertRepairOrderTask>): Promise<RepairOrderTask | undefined> {
    return this.updateEntity<RepairOrderTask>(schema.repairOrderTasks, id, data);
  }

  async deleteRepairOrderTask(id: string): Promise<boolean> {
    return this.deleteEntity(schema.repairOrderTasks, id);
  }

  // MES Production Module - Tool Room Inventory
  async getAllToolRoomInventory(): Promise<ToolRoomInventory[]> {
    return await this.db.select().from(schema.toolRoomInventory);
  }

  async getToolRoomInventoryItem(id: string): Promise<ToolRoomInventory | undefined> {
    const result = await this.db.select().from(schema.toolRoomInventory).where(eq(schema.toolRoomInventory.id, id));
    return result[0];
  }

  async createToolRoomInventory(data: InsertToolRoomInventory): Promise<ToolRoomInventory> {
    const result = await this.db.insert(schema.toolRoomInventory).values(data).returning();
    return result[0];
  }

  async updateToolRoomInventory(id: string, data: Partial<InsertToolRoomInventory>): Promise<ToolRoomInventory | undefined> {
    return this.updateEntity<ToolRoomInventory>(schema.toolRoomInventory, id, data);
  }

  async deleteToolRoomInventory(id: string): Promise<boolean> {
    return this.deleteEntity(schema.toolRoomInventory, id);
  }

  // MES Production Module - Repair Parts Used
  async getAllRepairPartsUsed(): Promise<RepairPartsUsed[]> {
    return await this.db.select().from(schema.repairPartsUsed);
  }

  async getRepairPartsUsedByOrder(repairOrderId: string): Promise<RepairPartsUsed[]> {
    return await this.db.select().from(schema.repairPartsUsed).where(eq(schema.repairPartsUsed.repairOrderId, repairOrderId));
  }

  async createRepairPartsUsed(data: InsertRepairPartsUsed): Promise<RepairPartsUsed> {
    const result = await this.db.insert(schema.repairPartsUsed).values(data).returning();
    return result[0];
  }

  // MES Production Module - Line KPIs
  async getAllLineKpis(): Promise<LineKpi[]> {
    return await this.db.select().from(schema.lineKpis);
  }

  async getLineKpisByLine(lineId: string): Promise<LineKpi[]> {
    return await this.db.select().from(schema.lineKpis).where(eq(schema.lineKpis.lineId, lineId));
  }

  async getLineKpisByShift(shiftId: string): Promise<LineKpi[]> {
    return await this.db.select().from(schema.lineKpis).where(eq(schema.lineKpis.shiftId, shiftId));
  }

  async createLineKpi(data: InsertLineKpi): Promise<LineKpi> {
    const result = await this.db.insert(schema.lineKpis).values(data).returning();
    return result[0];
  }

  async updateLineKpi(id: string, data: Partial<InsertLineKpi>): Promise<LineKpi | undefined> {
    return this.updateEntity<LineKpi>(schema.lineKpis, id, data);
  }

  // Product Setup Sheets
  async getProductSetupSheets(productId: string): Promise<ProductSetupSheet[]> {
    return await this.db.select().from(schema.productSetupSheets).where(eq(schema.productSetupSheets.productId, productId));
  }

  async getSetupSheet(id: string): Promise<ProductSetupSheet | undefined> {
    const result = await this.db.select().from(schema.productSetupSheets).where(eq(schema.productSetupSheets.id, id));
    return result[0];
  }

  async createSetupSheet(data: InsertProductSetupSheet): Promise<ProductSetupSheet> {
    const result = await this.db.insert(schema.productSetupSheets).values({ ...data, id: nanoid(), isActive: true }).returning();
    return result[0];
  }

  async updateSetupSheet(id: string, data: Partial<InsertProductSetupSheet>): Promise<ProductSetupSheet | undefined> {
    return this.updateEntity<ProductSetupSheet>(schema.productSetupSheets, id, data);
  }

  async deleteSetupSheet(id: string): Promise<void> {
    await this.db.delete(schema.productSetupSheets).where(eq(schema.productSetupSheets.id, id));
  }

  // Setup Sheet Items
  async getSetupSheetItems(setupSheetId: string): Promise<SetupSheetItem[]> {
    return await this.db.select().from(schema.setupSheetItems).where(eq(schema.setupSheetItems.setupSheetId, setupSheetId));
  }

  async createSetupSheetItem(data: InsertSetupSheetItem): Promise<SetupSheetItem> {
    const result = await this.db.insert(schema.setupSheetItems).values({ ...data, id: nanoid(), isActive: true }).returning();
    return result[0];
  }

  async updateSetupSheetItem(id: string, data: Partial<InsertSetupSheetItem>): Promise<SetupSheetItem | undefined> {
    return this.updateEntity<SetupSheetItem>(schema.setupSheetItems, id, data);
  }

  async deleteSetupSheetItem(id: string): Promise<void> {
    await this.db.delete(schema.setupSheetItems).where(eq(schema.setupSheetItems.id, id));
  }

  private async seedData() {
    const existingGLAccounts = await this.getAllGeneralLedger();
    if (existingGLAccounts.length > 0) return;

    const cashAccount = await this.createGeneralLedger({ accountCode: "1000", accountName: "Cash", accountType: "Asset", currency: "USD" });
    const revenueAccount = await this.createGeneralLedger({ accountCode: "4000", accountName: "Sales Revenue", accountType: "Revenue", currency: "USD" });
    await this.createGeneralLedger({ accountCode: "5000", accountName: "Operating Expenses", accountType: "Expense", currency: "USD" });

    await this.createTransaction({
      date: new Date("2024-01-15"),
      description: "Product sales - January",
      accountId: revenueAccount.id,
      debit: "0",
      credit: "285000",
      reference: "INV-2024-001",
      status: "posted"
    });

    const assemblyWC = await this.createWorkCenter({ name: "Assembly Line A", status: "running", currentOrder: "PO-001" });
    const cncWC = await this.createWorkCenter({ name: "CNC Machine B", status: "idle", currentOrder: null });
    await this.createWorkCenter({ name: "Paint Booth C", status: "running", currentOrder: "PO-003" });
    await this.createWorkCenter({ name: "Packaging Line D", status: "idle", currentOrder: null });

    const productionOrder = await this.createProductionOrder({
      orderNumber: "PO-001",
      productName: "Widget Assembly X200",
      quantity: 500,
      workCenter: "Assembly Line A",
      status: "in_progress",
      startDate: new Date("2024-11-20"),
      endDate: null,
      targetDate: new Date("2024-11-30")
    });

    await this.createProductionOrder({
      orderNumber: "PO-TEST-001",
      productName: "Test Widget",
      quantity: 250,
      workCenter: "Assembly Line A",
      status: "pending",
      startDate: new Date("2024-11-25"),
      endDate: null,
      targetDate: new Date("2024-12-05")
    });

    const sarahContact = await this.createContact({
      firstName: "Sarah",
      lastName: "Johnson",
      email: "sarah.johnson@techcorp.com",
      phone: "+1-555-0123",
      company: "TechCorp Industries",
      position: "Procurement Manager",
      status: "active",
      lastContact: new Date("2024-11-20")
    });

    await this.createOpportunity({
      title: "Q1 2025 Supply Contract",
      contactId: sarahContact.id,
      value: "250000",
      stage: "negotiation",
      probability: 75,
      expectedCloseDate: new Date("2025-01-15")
    });

    await this.createActivity({
      contactId: sarahContact.id,
      type: "call",
      subject: "Follow-up on proposal",
      notes: "Discussed pricing and delivery timeline",
      date: new Date("2024-11-22")
    });

    const compressorAsset = await this.createAsset({
      assetTag: "A-001",
      name: "Industrial Compressor",
      type: "HVAC Equipment",
      location: "Building A - Floor 2",
      status: "operational",
      criticality: "high",
      purchaseDate: new Date("2020-03-15"),
      lastMaintenance: new Date("2024-10-01")
    });

    await this.createWorkOrder({
      workOrderNumber: "WO-2024-145",
      assetId: compressorAsset.id,
      type: "preventive",
      priority: "high",
      status: "in_progress",
      description: "Monthly preventive maintenance - hydraulic system check",
      assignedTo: "John Martinez",
      scheduledDate: new Date("2024-11-25"),
      completedDate: null
    });

    await this.createInventory({
      sku: "WDG-X200",
      productName: "Widget X200 Component",
      category: "Raw Materials",
      quantity: 1250,
      location: "Warehouse A",
      binLocation: "A-15-B",
      unitCost: "12.50",
      reorderPoint: 500,
      status: "available"
    });

    const inspectionPlan = await this.createInspectionPlan({
      planName: "Widget Assembly QC",
      productType: "Widget X200",
      frequency: "per_batch",
      checkpoints: "Visual inspection, dimensional check, function test",
      status: "active"
    });

    await this.createQualityCheck({
      inspectionPlanId: inspectionPlan.id,
      productionOrderId: productionOrder.id,
      inspector: "Lisa Anderson",
      date: new Date("2024-11-23"),
      result: "pass",
      defectsFound: 0,
      notes: "All checkpoints met specifications"
    });

    const steelSupplier = await this.createSupplier({
      name: "Premium Steel Supply Inc",
      code: "SUP-001",
      category: "Raw Materials",
      contactPerson: "Robert Davis",
      email: "orders@premiumsteel.com",
      phone: "+1-555-7890",
      rating: "4.5",
      status: "active",
      paymentTerms: "Net 30"
    });

    const electronicSupplier = await this.createSupplier({
      name: "ElectroParts Global",
      code: "SUP-002",
      category: "Components",
      contactPerson: "Amy Chen",
      email: "sales@electroparts.com",
      phone: "+1-555-2345",
      rating: "4.8",
      status: "active",
      paymentTerms: "Net 45"
    });

    await this.createPurchaseOrder({
      poNumber: "PO-2024-1156",
      supplierId: steelSupplier.id,
      orderDate: new Date("2024-11-15"),
      expectedDelivery: new Date("2024-12-01"),
      status: "in_transit",
      totalAmount: "45800.00",
      items: JSON.stringify([{ sku: "STL-304-SHEET", quantity: 100, unitPrice: 458 }])
    });

    await this.createIncident({
      incidentNumber: "INC-2024-007",
      type: "near_miss",
      severity: "low",
      location: "Production Floor - Zone C",
      date: new Date("2024-11-20"),
      description: "Forklift nearly collided with pedestrian at intersection",
      personInvolved: "None",
      witness: "Tom Bradley",
      immediateAction: "Installed additional signage and floor markings",
      status: "closed"
    });

    await this.createSafetyInspection({
      inspectionType: "Monthly Safety Walkthrough",
      location: "Entire Facility",
      inspector: "Safety Officer - James Peterson",
      date: new Date("2024-11-15"),
      score: 94,
      hazardsFound: 2,
      status: "completed",
      findings: "Minor issues: loose handrail (repaired), emergency exit sign bulb out (replaced)"
    });

    await this.createComplianceRecord({
      regulation: "ISO 9001:2015",
      category: "quality",
      status: "compliant",
      lastAuditDate: new Date("2024-06-15"),
      nextAuditDate: new Date("2025-06-15"),
      auditor: "QMS Certification Body",
      findings: "No major non-conformances identified"
    });

    const mainWarehouse = await this.createWarehouse({
      warehouseCode: "WH-MAIN",
      warehouseName: "Main Warehouse",
      address: "123 Industrial Park Dr"
    });

    const rawWarehouse = await this.createWarehouse({
      warehouseCode: "WH-RAW",
      warehouseName: "Raw Materials Warehouse",
      address: "125 Industrial Park Dr"
    });

    const finishedWarehouse = await this.createWarehouse({
      warehouseCode: "WH-FG",
      warehouseName: "Finished Goods Warehouse",
      address: "127 Industrial Park Dr"
    });

    const locationA1 = await this.createLocation({
      warehouseId: mainWarehouse.id,
      locationCode: "A-01-01",
      zone: "A",
      aisle: "01",
      rack: "01",
      bin: "01",
      locationType: "storage",
      maxWeight: "5000",
      maxVolume: "100"
    });

    const locationA2 = await this.createLocation({
      warehouseId: mainWarehouse.id,
      locationCode: "A-01-02",
      zone: "A",
      aisle: "01",
      rack: "01",
      bin: "02",
      locationType: "storage"
    });

    const locationB1 = await this.createLocation({
      warehouseId: rawWarehouse.id,
      locationCode: "B-01-01",
      zone: "B",
      aisle: "01",
      rack: "01",
      bin: "01",
      locationType: "storage"
    });

    const stagingLoc = await this.createLocation({
      warehouseId: mainWarehouse.id,
      locationCode: "STAGING-01",
      zone: "STAGING",
      aisle: "00",
      rack: "00",
      bin: "00",
      locationType: "staging"
    });

    const finishedGoodItem = await this.createItem({
      itemCode: "WDG-X200",
      itemName: "Widget X200 Assembly",
      description: "High-performance industrial widget",
      category: "Finished Goods",
      itemType: "finished_good",
      unitOfMeasure: "each",
      standardCost: "125.00",
      sellingPrice: "199.99",
      isSellable: true,
      isStocked: true,
      defaultWarehouseId: finishedWarehouse.id
    });

    const housingItem = await this.createItem({
      itemCode: "WDG-HOUSING",
      itemName: "Widget Housing",
      description: "Aluminum housing for Widget X200",
      category: "Components",
      itemType: "manufactured",
      unitOfMeasure: "each",
      standardCost: "45.00",
      isStocked: true,
      defaultWarehouseId: mainWarehouse.id
    });

    const motorItem = await this.createItem({
      itemCode: "MTR-SERVO-01",
      itemName: "Servo Motor 24V",
      description: "24V DC servo motor for precision control",
      category: "Components",
      itemType: "purchased",
      unitOfMeasure: "each",
      standardCost: "35.00",
      isBuyable: true,
      isStocked: true,
      leadTimeDays: 14,
      defaultSupplierId: electronicSupplier.id,
      defaultWarehouseId: rawWarehouse.id
    });

    const pcbItem = await this.createItem({
      itemCode: "PCB-CTRL-200",
      itemName: "Controller PCB",
      description: "Main control board for Widget X200",
      category: "Electronics",
      itemType: "purchased",
      unitOfMeasure: "each",
      standardCost: "28.00",
      isBuyable: true,
      isStocked: true,
      leadTimeDays: 21,
      defaultSupplierId: electronicSupplier.id,
      defaultWarehouseId: rawWarehouse.id
    });

    const steelItem = await this.createItem({
      itemCode: "STL-304-SHEET",
      itemName: "Stainless Steel 304 Sheet",
      description: "2mm thick stainless steel sheet",
      category: "Raw Materials",
      itemType: "purchased",
      unitOfMeasure: "sheet",
      standardCost: "85.00",
      isBuyable: true,
      isStocked: true,
      leadTimeDays: 7,
      defaultSupplierId: steelSupplier.id,
      defaultWarehouseId: rawWarehouse.id
    });

    const screwItem = await this.createItem({
      itemCode: "HDW-SCR-M4X10",
      itemName: "M4x10 Socket Head Cap Screw",
      description: "Stainless steel socket head cap screw",
      category: "Hardware",
      itemType: "purchased",
      unitOfMeasure: "each",
      standardCost: "0.15",
      isBuyable: true,
      isStocked: true,
      leadTimeDays: 3,
      defaultWarehouseId: rawWarehouse.id
    });

    const bomHeader = await this.createBomHeader({
      itemId: finishedGoodItem.id,
      bomCode: "BOM-WDG-X200-A",
      description: "Widget X200 Assembly BOM Rev A",
      revision: "A",
      status: "active",
      effectiveDate: new Date("2024-01-01")
    });

    await this.createBomLine({
      bomHeaderId: bomHeader.id,
      lineNumber: 10,
      componentItemId: housingItem.id,
      quantityPer: "1.0000",
      scrapPercentage: "2.00"
    });

    await this.createBomLine({
      bomHeaderId: bomHeader.id,
      lineNumber: 20,
      componentItemId: motorItem.id,
      quantityPer: "1.0000",
      scrapPercentage: "0.00"
    });

    await this.createBomLine({
      bomHeaderId: bomHeader.id,
      lineNumber: 30,
      componentItemId: pcbItem.id,
      quantityPer: "1.0000",
      scrapPercentage: "1.00"
    });

    await this.createBomLine({
      bomHeaderId: bomHeader.id,
      lineNumber: 40,
      componentItemId: screwItem.id,
      quantityPer: "8.0000",
      scrapPercentage: "5.00"
    });

    const housingBom = await this.createBomHeader({
      itemId: housingItem.id,
      bomCode: "BOM-HOUSING-A",
      description: "Widget Housing BOM Rev A",
      revision: "A",
      status: "active",
      effectiveDate: new Date("2024-01-01")
    });

    await this.createBomLine({
      bomHeaderId: housingBom.id,
      lineNumber: 10,
      componentItemId: steelItem.id,
      quantityPer: "0.25",
      scrapPercentage: "10.00"
    });

    const widgetRouting = await this.createRouting({
      itemId: finishedGoodItem.id,
      routingCode: "RTG-WDG-X200-A",
      description: "Widget X200 Assembly Routing",
      revision: "A",
      status: "active",
      effectiveDate: new Date("2024-01-01")
    });

    await this.createRoutingOperation({
      routingId: widgetRouting.id,
      operationNumber: 10,
      operationName: "Prepare Components",
      description: "Kit and stage all components for assembly",
      workCenterId: assemblyWC.id,
      setupTime: 15,
      runTimePerUnit: 2,
      laborRate: "25.00",
      overheadRate: "15.00"
    });

    await this.createRoutingOperation({
      routingId: widgetRouting.id,
      operationNumber: 20,
      operationName: "Assemble Housing",
      description: "Install motor and PCB into housing",
      workCenterId: assemblyWC.id,
      setupTime: 10,
      runTimePerUnit: 8,
      laborRate: "28.00",
      overheadRate: "18.00"
    });

    await this.createRoutingOperation({
      routingId: widgetRouting.id,
      operationNumber: 30,
      operationName: "Final Assembly",
      description: "Complete assembly and fastening",
      workCenterId: assemblyWC.id,
      setupTime: 5,
      runTimePerUnit: 5,
      laborRate: "28.00",
      overheadRate: "18.00"
    });

    await this.createRoutingOperation({
      routingId: widgetRouting.id,
      operationNumber: 40,
      operationName: "Quality Inspection",
      description: "Perform quality checks and testing",
      workCenterId: assemblyWC.id,
      setupTime: 0,
      runTimePerUnit: 3,
      laborRate: "30.00",
      overheadRate: "10.00"
    });

    const housingRouting = await this.createRouting({
      itemId: housingItem.id,
      routingCode: "RTG-HOUSING-A",
      description: "Widget Housing Manufacturing Routing",
      revision: "A",
      status: "active",
      effectiveDate: new Date("2024-01-01")
    });

    await this.createRoutingOperation({
      routingId: housingRouting.id,
      operationNumber: 10,
      operationName: "CNC Machining",
      description: "CNC mill housing from steel sheet",
      workCenterId: cncWC.id,
      setupTime: 30,
      runTimePerUnit: 12,
      laborRate: "35.00",
      overheadRate: "45.00"
    });

    await this.createRoutingOperation({
      routingId: housingRouting.id,
      operationNumber: 20,
      operationName: "Deburring",
      description: "Remove burrs and smooth edges",
      workCenterId: cncWC.id,
      setupTime: 5,
      runTimePerUnit: 3,
      laborRate: "22.00",
      overheadRate: "10.00"
    });

    const adminUser = await this.createUser({
      email: "admin@manufacturing.com",
      firstName: "System",
      lastName: "Administrator",
      role: "admin",
      department: "IT",
      isActive: true
    });

    const managerUser = await this.createUser({
      email: "jsmith@manufacturing.com",
      firstName: "John",
      lastName: "Smith",
      role: "manager",
      department: "Production",
      isActive: true
    });

    const supervisorUser = await this.createUser({
      email: "mwilson@manufacturing.com",
      firstName: "Mary",
      lastName: "Wilson",
      role: "supervisor",
      department: "Assembly",
      isActive: true
    });

    const operatorUser = await this.createUser({
      email: "tjones@manufacturing.com",
      firstName: "Tom",
      lastName: "Jones",
      role: "operator",
      department: "Assembly",
      isActive: true
    });

    const technicianUser = await this.createUser({
      email: "jmartinez@manufacturing.com",
      firstName: "John",
      lastName: "Martinez",
      role: "technician",
      department: "Maintenance",
      isActive: true
    });

    const inspectorUser = await this.createUser({
      email: "landerson@manufacturing.com",
      firstName: "Lisa",
      lastName: "Anderson",
      role: "inspector",
      department: "Quality",
      isActive: true
    });

    const buyerUser = await this.createUser({
      email: "rdavis@manufacturing.com",
      firstName: "Rachel",
      lastName: "Davis",
      role: "buyer",
      department: "Procurement",
      isActive: true
    });

    const warehouseUser = await this.createUser({
      email: "cbrown@manufacturing.com",
      firstName: "Chris",
      lastName: "Brown",
      role: "warehouse",
      department: "Warehouse",
      isActive: true
    });

    await this.createPermission({ role: "admin", module: "all", canCreate: true, canRead: true, canUpdate: true, canDelete: true });
    await this.createPermission({ role: "manager", module: "all", canCreate: true, canRead: true, canUpdate: true, canDelete: false });
    await this.createPermission({ role: "supervisor", module: "mes", canCreate: true, canRead: true, canUpdate: true, canDelete: false });
    await this.createPermission({ role: "supervisor", module: "wms", canCreate: false, canRead: true, canUpdate: false, canDelete: false });
    await this.createPermission({ role: "operator", module: "mes", canCreate: false, canRead: true, canUpdate: true, canDelete: false });
    await this.createPermission({ role: "technician", module: "cmms", canCreate: true, canRead: true, canUpdate: true, canDelete: false });
    await this.createPermission({ role: "inspector", module: "qms", canCreate: true, canRead: true, canUpdate: true, canDelete: false });
    await this.createPermission({ role: "buyer", module: "scm", canCreate: true, canRead: true, canUpdate: true, canDelete: false });
    await this.createPermission({ role: "warehouse", module: "wms", canCreate: true, canRead: true, canUpdate: true, canDelete: false });

    await this.createNotification({
      userId: supervisorUser.id,
      type: "alert",
      title: "Production Order PO-001 Started",
      message: "Widget X200 production has started on Assembly Line A",
      module: "mes",
      recordId: productionOrder.id,
      isRead: false
    });

    await this.createNotification({
      userId: technicianUser.id,
      type: "task",
      title: "Work Order Assigned",
      message: "Preventive maintenance work order WO-2024-145 has been assigned to you",
      module: "cmms",
      recordId: compressorAsset.id,
      isRead: true
    });

    await this.createNotification({
      userId: buyerUser.id,
      type: "warning",
      title: "Low Stock Alert",
      message: "Servo Motor 24V inventory below reorder point",
      module: "scm",
      recordId: motorItem.id,
      isRead: false
    });

    // WMS - Receiving Orders
    const receivingOrder1 = await this.createReceivingOrder({
      receivingNumber: "RCV-2024-001",
      purchaseOrderId: null,
      supplierId: steelSupplier.id,
      expectedDate: new Date("2024-11-28"),
      receivedDate: null,
      status: "pending",
      notes: "Steel sheets for Q4 production"
    });

    const receivingOrder2 = await this.createReceivingOrder({
      receivingNumber: "RCV-2024-002",
      purchaseOrderId: null,
      supplierId: electronicSupplier.id,
      expectedDate: new Date("2024-11-25"),
      receivedDate: new Date("2024-11-25"),
      status: "partial",
      receivedBy: warehouseUser.id,
      notes: "Electronics components - partial receipt"
    });

    const receivingOrder3 = await this.createReceivingOrder({
      receivingNumber: "RCV-2024-003",
      purchaseOrderId: null,
      supplierId: steelSupplier.id,
      expectedDate: new Date("2024-11-20"),
      receivedDate: new Date("2024-11-20"),
      status: "complete",
      receivedBy: warehouseUser.id,
      notes: "Hardware order - fully received"
    });

    // WMS - Receiving Lines
    await this.createReceivingLine({
      receivingOrderId: receivingOrder1.id,
      itemId: steelItem.id,
      expectedQuantity: "100.0000",
      receivedQuantity: "0.0000",
      acceptedQuantity: "0.0000",
      rejectedQuantity: "0.0000",
      inspectionRequired: false,
      notes: "Pending arrival"
    });

    await this.createReceivingLine({
      receivingOrderId: receivingOrder2.id,
      itemId: motorItem.id,
      expectedQuantity: "50.0000",
      receivedQuantity: "30.0000",
      acceptedQuantity: "28.0000",
      rejectedQuantity: "2.0000",
      lotNumber: "LOT-MTR-2024-001",
      inspectionRequired: true,
      inspectionStatus: "passed",
      putawayLocationId: locationB1.id,
      notes: "Partial receipt - 20 remaining"
    });

    await this.createReceivingLine({
      receivingOrderId: receivingOrder2.id,
      itemId: pcbItem.id,
      expectedQuantity: "100.0000",
      receivedQuantity: "100.0000",
      acceptedQuantity: "100.0000",
      rejectedQuantity: "0.0000",
      lotNumber: "LOT-PCB-2024-001",
      inspectionRequired: true,
      inspectionStatus: "passed",
      putawayLocationId: locationB1.id
    });

    await this.createReceivingLine({
      receivingOrderId: receivingOrder3.id,
      itemId: screwItem.id,
      expectedQuantity: "5000.0000",
      receivedQuantity: "5000.0000",
      acceptedQuantity: "5000.0000",
      rejectedQuantity: "0.0000",
      inspectionRequired: false,
      putawayLocationId: locationA1.id
    });

    // WMS - Putaway Tasks
    await this.createPutawayTask({
      receivingLineId: null,
      itemId: pcbItem.id,
      quantity: "100.0000",
      fromLocationId: stagingLoc.id,
      suggestedLocationId: locationB1.id,
      actualLocationId: null,
      assignedTo: warehouseUser.id,
      status: "in_progress"
    });

    await this.createPutawayTask({
      receivingLineId: null,
      itemId: motorItem.id,
      quantity: "30.0000",
      fromLocationId: stagingLoc.id,
      suggestedLocationId: locationB1.id,
      actualLocationId: null,
      assignedTo: warehouseUser.id,
      status: "pending"
    });

    await this.createPutawayTask({
      receivingLineId: null,
      itemId: screwItem.id,
      quantity: "5000.0000",
      fromLocationId: stagingLoc.id,
      suggestedLocationId: locationA1.id,
      actualLocationId: locationA1.id,
      assignedTo: warehouseUser.id,
      status: "complete",
      completedAt: new Date("2024-11-20")
    });

    // WMS - Pick Lists
    const pickList1 = await this.createPickList({
      pickListNumber: "PICK-2024-001",
      sourceType: "production_order",
      sourceId: productionOrder.id,
      assignedTo: warehouseUser.id,
      status: "in_progress",
      priority: "high"
    });

    const pickList2 = await this.createPickList({
      pickListNumber: "PICK-2024-002",
      sourceType: "transfer",
      sourceId: null,
      assignedTo: null,
      status: "pending",
      priority: "medium"
    });

    const pickList3 = await this.createPickList({
      pickListNumber: "PICK-2024-003",
      sourceType: "sales_order",
      sourceId: null,
      assignedTo: warehouseUser.id,
      status: "shipped",
      priority: "low"
    });

    // WMS - Pick List Lines
    await this.createPickListLine({
      pickListId: pickList1.id,
      itemId: housingItem.id,
      requestedQuantity: "50.0000",
      pickedQuantity: "25.0000",
      fromLocationId: locationA1.id,
      status: "picked"
    });

    await this.createPickListLine({
      pickListId: pickList1.id,
      itemId: motorItem.id,
      requestedQuantity: "50.0000",
      pickedQuantity: "0.0000",
      fromLocationId: locationB1.id,
      status: "pending"
    });

    await this.createPickListLine({
      pickListId: pickList2.id,
      itemId: screwItem.id,
      requestedQuantity: "1000.0000",
      pickedQuantity: "0.0000",
      fromLocationId: locationA1.id,
      status: "pending"
    });

    await this.createPickListLine({
      pickListId: pickList3.id,
      itemId: finishedGoodItem.id,
      requestedQuantity: "10.0000",
      pickedQuantity: "10.0000",
      fromLocationId: locationA2.id,
      status: "picked"
    });

    // WMS - Cycle Count Programs
    const cycleCountProgram1 = await this.createCycleCountProgram({
      programName: "Weekly Raw Materials Count",
      countFrequency: "weekly",
      countMethod: "ABC",
      isActive: true
    });

    const cycleCountProgram2 = await this.createCycleCountProgram({
      programName: "Monthly Full Inventory",
      countFrequency: "monthly",
      countMethod: "location",
      isActive: true
    });

    // WMS - Cycle Counts
    await this.createCycleCount({
      countNumber: "CC-2024-001",
      programId: cycleCountProgram1.id,
      locationId: locationB1.id,
      itemId: motorItem.id,
      expectedQuantity: "45.0000",
      countedQuantity: "43.0000",
      variance: "-2.0000",
      countedBy: warehouseUser.id,
      countedAt: new Date("2024-11-22"),
      status: "adjusted"
    });

    await this.createCycleCount({
      countNumber: "CC-2024-002",
      programId: cycleCountProgram1.id,
      locationId: locationB1.id,
      itemId: pcbItem.id,
      expectedQuantity: "100.0000",
      countedQuantity: "100.0000",
      variance: "0.0000",
      countedBy: warehouseUser.id,
      countedAt: new Date("2024-11-22"),
      status: "approved"
    });

    await this.createCycleCount({
      countNumber: "CC-2024-003",
      programId: cycleCountProgram2.id,
      locationId: locationA1.id,
      itemId: screwItem.id,
      expectedQuantity: "5000.0000",
      countedQuantity: null,
      variance: null,
      countedBy: null,
      countedAt: null,
      status: "pending"
    });

    // WMS - Lot Numbers (for traceability)
    const lotMotor1 = await this.createLotNumber({
      lotNumber: "LOT-MTR-2024-001",
      itemId: motorItem.id,
      quantityOnHand: "30.0000",
      manufactureDate: new Date("2024-10-15"),
      expirationDate: null,
      vendorLotNumber: "VND-MTR-001",
      status: "available"
    });

    const lotPcb1 = await this.createLotNumber({
      lotNumber: "LOT-PCB-2024-001",
      itemId: pcbItem.id,
      quantityOnHand: "100.0000",
      manufactureDate: new Date("2024-10-20"),
      expirationDate: null,
      vendorLotNumber: "VND-PCB-001",
      status: "available"
    });

    const lotSteel1 = await this.createLotNumber({
      lotNumber: "LOT-STL-2024-001",
      itemId: steelItem.id,
      quantityOnHand: "50.0000",
      manufactureDate: new Date("2024-09-01"),
      expirationDate: null,
      vendorLotNumber: "VND-STL-001",
      status: "available"
    });

    const lotSteel2 = await this.createLotNumber({
      lotNumber: "LOT-STL-2024-002",
      itemId: steelItem.id,
      quantityOnHand: "25.0000",
      manufactureDate: new Date("2024-10-01"),
      expirationDate: null,
      vendorLotNumber: "VND-STL-002",
      status: "quarantine",
      notes: "Pending quality inspection"
    });

    // WMS - Serial Numbers (for serialized items)
    await this.createSerialNumber({
      serialNumber: "SN-MTR-2024-00001",
      itemId: motorItem.id,
      lotId: lotMotor1.id,
      currentLocationId: locationB1.id,
      status: "available"
    });

    await this.createSerialNumber({
      serialNumber: "SN-MTR-2024-00002",
      itemId: motorItem.id,
      lotId: lotMotor1.id,
      currentLocationId: locationB1.id,
      status: "available"
    });

    await this.createSerialNumber({
      serialNumber: "SN-MTR-2024-00003",
      itemId: motorItem.id,
      lotId: lotMotor1.id,
      currentLocationId: null,
      status: "in_production"
    });

    await this.createSerialNumber({
      serialNumber: "SN-PCB-2024-00001",
      itemId: pcbItem.id,
      lotId: lotPcb1.id,
      currentLocationId: locationB1.id,
      status: "available"
    });

    await this.createSerialNumber({
      serialNumber: "SN-PCB-2024-00002",
      itemId: pcbItem.id,
      lotId: lotPcb1.id,
      currentLocationId: locationB1.id,
      status: "available"
    });

    await this.createSerialNumber({
      serialNumber: "SN-PCB-2024-00003",
      itemId: pcbItem.id,
      lotId: lotPcb1.id,
      currentLocationId: null,
      status: "scrapped"
    });

    // APS - Resources
    const cncMachine = await this.createResource({
      name: "CNC Machine 1",
      type: "machine",
      capacity: 8,
      available: true
    });

    const cncMachine2 = await this.createResource({
      name: "CNC Machine 2",
      type: "machine",
      capacity: 8,
      available: false
    });

    const assemblyLine = await this.createResource({
      name: "Assembly Line A",
      type: "machine",
      capacity: 16,
      available: true
    });

    const paintBooth = await this.createResource({
      name: "Paint Booth",
      type: "machine",
      capacity: 8,
      available: true
    });

    const laborTeamA = await this.createResource({
      name: "Team Alpha",
      type: "labor",
      capacity: 40,
      available: true
    });

    const laborTeamB = await this.createResource({
      name: "Team Beta",
      type: "labor",
      capacity: 32,
      available: false
    });

    const toolSet1 = await this.createResource({
      name: "Precision Tool Set",
      type: "tool",
      capacity: 4,
      available: true
    });

    const toolSet2 = await this.createResource({
      name: "Assembly Tool Kit",
      type: "tool",
      capacity: 6,
      available: true
    });

    // APS - Schedules
    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(8, 0, 0, 0);

    await this.createSchedule({
      productionOrderId: productionOrder.id,
      resourceId: assemblyLine.id,
      startTime: new Date(startOfDay.getTime()),
      endTime: new Date(startOfDay.getTime() + 4 * 60 * 60 * 1000), // 4 hours
      priority: 3,
      constraints: "Requires Team Alpha"
    });

    await this.createSchedule({
      productionOrderId: productionOrder.id,
      resourceId: cncMachine.id,
      startTime: new Date(startOfDay.getTime() + 1 * 60 * 60 * 1000),
      endTime: new Date(startOfDay.getTime() + 5 * 60 * 60 * 1000),
      priority: 2,
      constraints: null
    });

    await this.createSchedule({
      productionOrderId: productionOrder.id,
      resourceId: paintBooth.id,
      startTime: new Date(startOfDay.getTime() + 5 * 60 * 60 * 1000),
      endTime: new Date(startOfDay.getTime() + 7 * 60 * 60 * 1000),
      priority: 1,
      constraints: "Must follow CNC operation"
    });

    await this.createSchedule({
      productionOrderId: productionOrder.id,
      resourceId: laborTeamA.id,
      startTime: new Date(startOfDay.getTime()),
      endTime: new Date(startOfDay.getTime() + 8 * 60 * 60 * 1000),
      priority: 2,
      constraints: "Full shift"
    });

    await this.createSchedule({
      productionOrderId: productionOrder.id,
      resourceId: toolSet1.id,
      startTime: new Date(startOfDay.getTime() + 2 * 60 * 60 * 1000),
      endTime: new Date(startOfDay.getTime() + 6 * 60 * 60 * 1000),
      priority: 1,
      constraints: null
    });

    // ========== EXPANDED MASTER DATA ==========

    // Additional GL Accounts for comprehensive financial tracking
    const arAccount = await this.createGeneralLedger({ accountCode: "1100", accountName: "Accounts Receivable", accountType: "Asset", currency: "USD" });
    const invAccount = await this.createGeneralLedger({ accountCode: "1200", accountName: "Inventory", accountType: "Asset", currency: "USD" });
    const fixedAssets = await this.createGeneralLedger({ accountCode: "1500", accountName: "Fixed Assets", accountType: "Asset", currency: "USD" });
    const accDepr = await this.createGeneralLedger({ accountCode: "1510", accountName: "Accumulated Depreciation", accountType: "Asset", currency: "USD" });
    const apAccount = await this.createGeneralLedger({ accountCode: "2000", accountName: "Accounts Payable", accountType: "Liability", currency: "USD" });
    const accLiab = await this.createGeneralLedger({ accountCode: "2100", accountName: "Accrued Liabilities", accountType: "Liability", currency: "USD" });
    await this.createGeneralLedger({ accountCode: "3000", accountName: "Retained Earnings", accountType: "Equity", currency: "USD" });
    await this.createGeneralLedger({ accountCode: "4100", accountName: "Service Revenue", accountType: "Revenue", currency: "USD" });
    await this.createGeneralLedger({ accountCode: "5100", accountName: "Cost of Goods Sold", accountType: "Expense", currency: "USD" });
    await this.createGeneralLedger({ accountCode: "5200", accountName: "Labor Expense", accountType: "Expense", currency: "USD" });
    await this.createGeneralLedger({ accountCode: "5300", accountName: "Manufacturing Overhead", accountType: "Expense", currency: "USD" });
    await this.createGeneralLedger({ accountCode: "6000", accountName: "Administrative Expense", accountType: "Expense", currency: "USD" });

    // Additional Financial Transactions
    await this.createTransaction({ date: new Date("2024-02-28"), description: "Inventory purchase - Q1", accountId: invAccount.id, debit: "125000", credit: "0", reference: "PO-2024-015", status: "posted" });
    await this.createTransaction({ date: new Date("2024-03-15"), description: "Customer payment received", accountId: arAccount.id, debit: "0", credit: "175000", reference: "PAY-2024-089", status: "posted" });
    await this.createTransaction({ date: new Date("2024-04-01"), description: "Equipment purchase", accountId: fixedAssets.id, debit: "85000", credit: "0", reference: "CAP-2024-002", status: "posted" });

    // Additional Suppliers
    const plasticSupplier = await this.createSupplier({ name: "Pacific Plastics Co", code: "SUP-003", category: "Raw Materials", contactPerson: "Mike Thompson", email: "sales@pacificplastics.com", phone: "+1-555-3456", rating: "4.2", status: "active", paymentTerms: "Net 30" });
    const bearingSupplier = await this.createSupplier({ name: "Precision Bearings Ltd", code: "SUP-004", category: "Components", contactPerson: "Susan Lee", email: "orders@precisionbearings.com", phone: "+1-555-4567", rating: "4.7", status: "active", paymentTerms: "Net 45" });
    const lubricantSupplier = await this.createSupplier({ name: "Industrial Lubricants Inc", code: "SUP-005", category: "Consumables", contactPerson: "David Brown", email: "supply@indlube.com", phone: "+1-555-5678", rating: "4.0", status: "active", paymentTerms: "Net 15" });
    const packagingSupplier = await this.createSupplier({ name: "BoxCraft Packaging", code: "SUP-006", category: "Packaging", contactPerson: "Jennifer White", email: "orders@boxcraft.com", phone: "+1-555-6789", rating: "4.4", status: "active", paymentTerms: "Net 30" });
    const toolSupplier = await this.createSupplier({ name: "Industrial Tools Direct", code: "SUP-007", category: "Tooling", contactPerson: "Mark Johnson", email: "sales@toolsdirect.com", phone: "+1-555-7891", rating: "4.6", status: "active", paymentTerms: "Net 30" });
    await this.createSupplier({ name: "Safety Equipment Pro", code: "SUP-008", category: "Safety", contactPerson: "Linda Garcia", email: "orders@safetyequip.com", phone: "+1-555-8912", rating: "4.8", status: "active", paymentTerms: "Net 30" });
    await this.createSupplier({ name: "FastenerWorld", code: "SUP-009", category: "Hardware", contactPerson: "Tom Wilson", email: "bulk@fastenerworld.com", phone: "+1-555-9123", rating: "4.3", status: "active", paymentTerms: "2% 10 Net 30" });
    await this.createSupplier({ name: "CleanTech Supplies", code: "SUP-010", category: "Consumables", contactPerson: "Nancy Clark", email: "orders@cleantech.com", phone: "+1-555-0234", rating: "3.9", status: "inactive", paymentTerms: "Net 30" });

    // Additional Contacts/Customers
    const contact2 = await this.createContact({ firstName: "Michael", lastName: "Chen", email: "mchen@globaltech.com", phone: "+1-555-1234", company: "GlobalTech Solutions", position: "VP Operations", status: "active", lastContact: new Date("2024-11-18") });
    const contact3 = await this.createContact({ firstName: "Emily", lastName: "Rodriguez", email: "emily.r@manufacturingplus.com", phone: "+1-555-2345", company: "Manufacturing Plus Inc", position: "Supply Chain Director", status: "active", lastContact: new Date("2024-11-15") });
    const contact4 = await this.createContact({ firstName: "James", lastName: "Wilson", email: "jwilson@automatedworks.com", phone: "+1-555-3456", company: "Automated Works LLC", position: "Purchasing Manager", status: "active", lastContact: new Date("2024-11-22") });
    const contact5 = await this.createContact({ firstName: "Amanda", lastName: "Foster", email: "afoster@precisioneng.com", phone: "+1-555-4567", company: "Precision Engineering Corp", position: "Chief Engineer", status: "active", lastContact: new Date("2024-11-10") });
    await this.createContact({ firstName: "Robert", lastName: "Kim", email: "rkim@techsystems.com", phone: "+1-555-5678", company: "Tech Systems International", position: "Project Manager", status: "active", lastContact: new Date("2024-11-05") });
    await this.createContact({ firstName: "Lisa", lastName: "Martinez", email: "lmartinez@industrialco.com", phone: "+1-555-6789", company: "Industrial Solutions Co", position: "Operations Director", status: "inactive", lastContact: new Date("2024-08-20") });
    await this.createContact({ firstName: "David", lastName: "Thompson", email: "dthompson@smartmfg.com", phone: "+1-555-7890", company: "Smart Manufacturing LLC", position: "CEO", status: "active", lastContact: new Date("2024-11-19") });
    await this.createContact({ firstName: "Karen", lastName: "Lee", email: "klee@qualityfirst.com", phone: "+1-555-8901", company: "Quality First Industries", position: "Quality Director", status: "active", lastContact: new Date("2024-11-21") });

    // Additional Opportunities
    await this.createOpportunity({ title: "Annual Maintenance Contract", contactId: contact2.id, value: "180000", stage: "proposal", probability: 60, expectedCloseDate: new Date("2025-02-28") });
    await this.createOpportunity({ title: "Custom Widget Development", contactId: contact3.id, value: "450000", stage: "discovery", probability: 35, expectedCloseDate: new Date("2025-04-15") });
    await this.createOpportunity({ title: "Equipment Upgrade Package", contactId: contact4.id, value: "320000", stage: "negotiation", probability: 80, expectedCloseDate: new Date("2024-12-20") });
    await this.createOpportunity({ title: "Multi-Year Supply Agreement", contactId: contact5.id, value: "750000", stage: "closed_won", probability: 100, expectedCloseDate: new Date("2024-11-01") });
    await this.createOpportunity({ title: "Automation Retrofit Project", contactId: sarahContact.id, value: "280000", stage: "proposal", probability: 55, expectedCloseDate: new Date("2025-03-01") });

    // Additional Activities
    await this.createActivity({ contactId: contact2.id, type: "meeting", subject: "Contract review meeting", notes: "Reviewed annual maintenance terms and pricing", date: new Date("2024-11-18") });
    await this.createActivity({ contactId: contact3.id, type: "email", subject: "Product specifications sent", notes: "Sent detailed specs for custom widget design", date: new Date("2024-11-16") });
    await this.createActivity({ contactId: contact4.id, type: "call", subject: "Pricing discussion", notes: "Discussed volume discounts for equipment package", date: new Date("2024-11-20") });
    await this.createActivity({ contactId: contact5.id, type: "meeting", subject: "Contract signing", notes: "Signed multi-year supply agreement", date: new Date("2024-11-01") });

    // Additional Items - Raw Materials
    const aluminumItem = await this.createItem({ itemCode: "ALU-6061-BAR", itemName: "Aluminum 6061 Bar Stock", description: "25mm diameter aluminum bar", category: "Raw Materials", itemType: "purchased", unitOfMeasure: "meter", standardCost: "15.50", isBuyable: true, isStocked: true, leadTimeDays: 5, defaultSupplierId: steelSupplier.id, defaultWarehouseId: rawWarehouse.id });
    const plasticItem = await this.createItem({ itemCode: "PLA-ABS-BLK", itemName: "ABS Plastic Pellets - Black", description: "Injection molding grade ABS", category: "Raw Materials", itemType: "purchased", unitOfMeasure: "kg", standardCost: "3.25", isBuyable: true, isStocked: true, leadTimeDays: 7, defaultSupplierId: plasticSupplier.id, defaultWarehouseId: rawWarehouse.id });
    const copperItem = await this.createItem({ itemCode: "COP-WIRE-18", itemName: "Copper Wire 18 AWG", description: "Tinned copper wire", category: "Raw Materials", itemType: "purchased", unitOfMeasure: "meter", standardCost: "0.45", isBuyable: true, isStocked: true, leadTimeDays: 3, defaultSupplierId: electronicSupplier.id, defaultWarehouseId: rawWarehouse.id });
    const rubberItem = await this.createItem({ itemCode: "RUB-GASKET-01", itemName: "Rubber Gasket Material", description: "Neoprene gasket sheet 3mm", category: "Raw Materials", itemType: "purchased", unitOfMeasure: "sheet", standardCost: "12.00", isBuyable: true, isStocked: true, leadTimeDays: 4, defaultSupplierId: plasticSupplier.id, defaultWarehouseId: rawWarehouse.id });

    // Additional Items - Components
    const bearingItem = await this.createItem({ itemCode: "BRG-6205-2RS", itemName: "Ball Bearing 6205-2RS", description: "Sealed ball bearing 25x52x15mm", category: "Components", itemType: "purchased", unitOfMeasure: "each", standardCost: "8.50", isBuyable: true, isStocked: true, leadTimeDays: 10, defaultSupplierId: bearingSupplier.id, defaultWarehouseId: rawWarehouse.id });
    const sensorItem = await this.createItem({ itemCode: "SNS-PROX-01", itemName: "Proximity Sensor", description: "Inductive proximity sensor 12V", category: "Components", itemType: "purchased", unitOfMeasure: "each", standardCost: "22.00", isBuyable: true, isStocked: true, leadTimeDays: 14, defaultSupplierId: electronicSupplier.id, defaultWarehouseId: rawWarehouse.id });
    const switchItem = await this.createItem({ itemCode: "SWT-MICRO-01", itemName: "Micro Switch", description: "SPDT micro switch 5A", category: "Components", itemType: "purchased", unitOfMeasure: "each", standardCost: "1.80", isBuyable: true, isStocked: true, leadTimeDays: 5, defaultSupplierId: electronicSupplier.id, defaultWarehouseId: rawWarehouse.id });
    const capacitorItem = await this.createItem({ itemCode: "CAP-100UF-25V", itemName: "Capacitor 100uF 25V", description: "Electrolytic capacitor", category: "Electronics", itemType: "purchased", unitOfMeasure: "each", standardCost: "0.35", isBuyable: true, isStocked: true, leadTimeDays: 7, defaultSupplierId: electronicSupplier.id, defaultWarehouseId: rawWarehouse.id });
    const resistorItem = await this.createItem({ itemCode: "RES-10K-1/4W", itemName: "Resistor 10K 1/4W", description: "Carbon film resistor", category: "Electronics", itemType: "purchased", unitOfMeasure: "each", standardCost: "0.02", isBuyable: true, isStocked: true, leadTimeDays: 5, defaultSupplierId: electronicSupplier.id, defaultWarehouseId: rawWarehouse.id });

    // Additional Items - Subassemblies
    const gearboxItem = await this.createItem({ itemCode: "ASM-GEARBOX-01", itemName: "Gearbox Assembly", description: "Precision gearbox 10:1 ratio", category: "Subassemblies", itemType: "manufactured", unitOfMeasure: "each", standardCost: "145.00", isStocked: true, defaultWarehouseId: mainWarehouse.id });
    const controlPanelItem = await this.createItem({ itemCode: "ASM-CTRL-PNL", itemName: "Control Panel Assembly", description: "Main control panel with display", category: "Subassemblies", itemType: "manufactured", unitOfMeasure: "each", standardCost: "210.00", isStocked: true, defaultWarehouseId: mainWarehouse.id });
    const powerSupplyItem = await this.createItem({ itemCode: "ASM-PWR-24V", itemName: "24V Power Supply Module", description: "Regulated 24V 10A power supply", category: "Subassemblies", itemType: "manufactured", unitOfMeasure: "each", standardCost: "65.00", isStocked: true, defaultWarehouseId: mainWarehouse.id });

    // Additional Items - Finished Goods
    const widget300 = await this.createItem({ itemCode: "WDG-X300", itemName: "Widget X300 Pro", description: "Advanced industrial widget with automation", category: "Finished Goods", itemType: "finished_good", unitOfMeasure: "each", standardCost: "285.00", sellingPrice: "449.99", isSellable: true, isStocked: true, defaultWarehouseId: finishedWarehouse.id });
    const widget100 = await this.createItem({ itemCode: "WDG-X100", itemName: "Widget X100 Basic", description: "Entry-level industrial widget", category: "Finished Goods", itemType: "finished_good", unitOfMeasure: "each", standardCost: "75.00", sellingPrice: "119.99", isSellable: true, isStocked: true, defaultWarehouseId: finishedWarehouse.id });
    const accessoryKit = await this.createItem({ itemCode: "KIT-ACC-01", itemName: "Widget Accessory Kit", description: "Mounting and installation accessories", category: "Finished Goods", itemType: "finished_good", unitOfMeasure: "kit", standardCost: "25.00", sellingPrice: "49.99", isSellable: true, isStocked: true, defaultWarehouseId: finishedWarehouse.id });
    const spareParts = await this.createItem({ itemCode: "KIT-SPARE-01", itemName: "Spare Parts Kit", description: "Common replacement parts kit", category: "Finished Goods", itemType: "finished_good", unitOfMeasure: "kit", standardCost: "55.00", sellingPrice: "89.99", isSellable: true, isStocked: true, defaultWarehouseId: finishedWarehouse.id });

    // Additional Items - Consumables and Packaging
    const lubricantItem = await this.createItem({ itemCode: "LUB-GREASE-01", itemName: "Industrial Grease", description: "High-temp bearing grease", category: "Consumables", itemType: "purchased", unitOfMeasure: "tube", standardCost: "8.50", isBuyable: true, isStocked: true, leadTimeDays: 3, defaultSupplierId: lubricantSupplier.id, defaultWarehouseId: rawWarehouse.id });
    const cleanerItem = await this.createItem({ itemCode: "CLN-SOLVENT-01", itemName: "Parts Cleaner Solvent", description: "Non-flammable parts cleaner", category: "Consumables", itemType: "purchased", unitOfMeasure: "liter", standardCost: "12.00", isBuyable: true, isStocked: true, leadTimeDays: 5, defaultSupplierId: lubricantSupplier.id, defaultWarehouseId: rawWarehouse.id });
    const boxItem = await this.createItem({ itemCode: "PKG-BOX-LRG", itemName: "Shipping Box Large", description: "Heavy-duty corrugated box", category: "Packaging", itemType: "purchased", unitOfMeasure: "each", standardCost: "4.50", isBuyable: true, isStocked: true, leadTimeDays: 2, defaultSupplierId: packagingSupplier.id, defaultWarehouseId: mainWarehouse.id });
    const foamItem = await this.createItem({ itemCode: "PKG-FOAM-01", itemName: "Protective Foam Insert", description: "Custom foam packaging insert", category: "Packaging", itemType: "purchased", unitOfMeasure: "each", standardCost: "2.25", isBuyable: true, isStocked: true, leadTimeDays: 5, defaultSupplierId: packagingSupplier.id, defaultWarehouseId: mainWarehouse.id });

    // Additional Inventory Records (avoiding duplicates from initial seed)
    await this.createInventory({ sku: "ALU-6061-BAR", productName: "Aluminum 6061 Bar Stock", category: "Raw Materials", quantity: 250, location: "Raw Materials Warehouse", binLocation: "B-02-01", unitCost: "15.50", reorderPoint: 100, status: "available" });
    await this.createInventory({ sku: "PLA-ABS-BLK", productName: "ABS Plastic Pellets - Black", category: "Raw Materials", quantity: 500, location: "Raw Materials Warehouse", binLocation: "B-03-01", unitCost: "3.25", reorderPoint: 200, status: "available" });
    await this.createInventory({ sku: "BRG-6205-2RS", productName: "Ball Bearing 6205-2RS", category: "Components", quantity: 180, location: "Main Warehouse", binLocation: "A-05-02", unitCost: "8.50", reorderPoint: 50, status: "available" });
    await this.createInventory({ sku: "SNS-PROX-01", productName: "Proximity Sensor", category: "Components", quantity: 45, location: "Main Warehouse", binLocation: "A-06-01", unitCost: "22.00", reorderPoint: 20, status: "low_stock" });
    await this.createInventory({ sku: "MTR-SERVO-01", productName: "Servo Motor 24V", category: "Components", quantity: 38, location: "Raw Materials Warehouse", binLocation: "B-01-03", unitCost: "35.00", reorderPoint: 25, status: "low_stock" });
    await this.createInventory({ sku: "PCB-CTRL-200", productName: "Controller PCB", category: "Electronics", quantity: 92, location: "Raw Materials Warehouse", binLocation: "B-04-01", unitCost: "28.00", reorderPoint: 40, status: "available" });
    await this.createInventory({ sku: "WDG-X300", productName: "Widget X300 Pro", category: "Finished Goods", quantity: 45, location: "Finished Goods Warehouse", binLocation: "C-02-01", unitCost: "285.00", reorderPoint: 20, status: "available" });
    await this.createInventory({ sku: "WDG-X100", productName: "Widget X100 Basic", category: "Finished Goods", quantity: 210, location: "Finished Goods Warehouse", binLocation: "C-03-01", unitCost: "75.00", reorderPoint: 75, status: "available" });
    await this.createInventory({ sku: "LUB-GREASE-01", productName: "Industrial Grease", category: "Consumables", quantity: 24, location: "Main Warehouse", binLocation: "A-10-01", unitCost: "8.50", reorderPoint: 12, status: "available" });
    await this.createInventory({ sku: "PKG-BOX-LRG", productName: "Shipping Box Large", category: "Packaging", quantity: 350, location: "Main Warehouse", binLocation: "A-12-01", unitCost: "4.50", reorderPoint: 100, status: "available" });
    await this.createInventory({ sku: "COP-WIRE-18", productName: "Copper Wire 18 AWG", category: "Raw Materials", quantity: 1500, location: "Raw Materials Warehouse", binLocation: "B-05-01", unitCost: "0.45", reorderPoint: 500, status: "available" });
    await this.createInventory({ sku: "RUB-GASKET-01", productName: "Rubber Gasket Material", category: "Raw Materials", quantity: 75, location: "Raw Materials Warehouse", binLocation: "B-06-01", unitCost: "12.00", reorderPoint: 25, status: "available" });
    await this.createInventory({ sku: "SWT-MICRO-01", productName: "Micro Switch", category: "Components", quantity: 320, location: "Main Warehouse", binLocation: "A-07-01", unitCost: "1.80", reorderPoint: 100, status: "available" });
    await this.createInventory({ sku: "CAP-100UF-25V", productName: "Capacitor 100uF 25V", category: "Electronics", quantity: 2500, location: "Raw Materials Warehouse", binLocation: "B-08-01", unitCost: "0.35", reorderPoint: 500, status: "available" });
    await this.createInventory({ sku: "RES-10K-1/4W", productName: "Resistor 10K 1/4W", category: "Electronics", quantity: 10000, location: "Raw Materials Warehouse", binLocation: "B-08-02", unitCost: "0.02", reorderPoint: 2000, status: "available" });
    await this.createInventory({ sku: "ASM-GEARBOX-01", productName: "Gearbox Assembly", category: "Subassemblies", quantity: 28, location: "Main Warehouse", binLocation: "A-08-01", unitCost: "145.00", reorderPoint: 10, status: "available" });
    await this.createInventory({ sku: "ASM-CTRL-PNL", productName: "Control Panel Assembly", category: "Subassemblies", quantity: 15, location: "Main Warehouse", binLocation: "A-08-02", unitCost: "210.00", reorderPoint: 8, status: "low_stock" });
    await this.createInventory({ sku: "KIT-ACC-01", productName: "Widget Accessory Kit", category: "Finished Goods", quantity: 85, location: "Finished Goods Warehouse", binLocation: "C-04-01", unitCost: "25.00", reorderPoint: 30, status: "available" });
    await this.createInventory({ sku: "KIT-SPARE-01", productName: "Spare Parts Kit", category: "Finished Goods", quantity: 42, location: "Finished Goods Warehouse", binLocation: "C-04-02", unitCost: "55.00", reorderPoint: 20, status: "available" });
    await this.createInventory({ sku: "CLN-SOLVENT-01", productName: "Parts Cleaner Solvent", category: "Consumables", quantity: 48, location: "Main Warehouse", binLocation: "A-10-02", unitCost: "12.00", reorderPoint: 24, status: "available" });
    await this.createInventory({ sku: "PKG-FOAM-01", productName: "Protective Foam Insert", category: "Packaging", quantity: 580, location: "Main Warehouse", binLocation: "A-12-02", unitCost: "2.25", reorderPoint: 200, status: "available" });

    // Additional Production Orders
    const po2 = await this.createProductionOrder({ orderNumber: "PO-002", productName: "Widget X300 Pro", quantity: 200, workCenter: "Assembly Line A", status: "pending", startDate: new Date("2024-12-01"), endDate: null, targetDate: new Date("2024-12-15") });
    const po3 = await this.createProductionOrder({ orderNumber: "PO-003", productName: "Widget X100 Basic", quantity: 750, workCenter: "Assembly Line A", status: "in_progress", startDate: new Date("2024-11-18"), endDate: null, targetDate: new Date("2024-11-28") });
    const po4 = await this.createProductionOrder({ orderNumber: "PO-004", productName: "Gearbox Assembly", quantity: 100, workCenter: "CNC Machine B", status: "in_progress", startDate: new Date("2024-11-22"), endDate: null, targetDate: new Date("2024-11-29") });
    const po5 = await this.createProductionOrder({ orderNumber: "PO-005", productName: "Control Panel Assembly", quantity: 150, workCenter: "Assembly Line A", status: "pending", startDate: new Date("2024-12-05"), endDate: null, targetDate: new Date("2024-12-12") });
    const po6 = await this.createProductionOrder({ orderNumber: "PO-006", productName: "Widget X200 Assembly", quantity: 300, workCenter: "Assembly Line A", status: "complete", startDate: new Date("2024-11-01"), endDate: new Date("2024-11-10"), targetDate: new Date("2024-11-12") });
    const po7 = await this.createProductionOrder({ orderNumber: "PO-007", productName: "Widget X100 Basic", quantity: 500, workCenter: "Paint Booth C", status: "complete", startDate: new Date("2024-11-05"), endDate: new Date("2024-11-15"), targetDate: new Date("2024-11-15") });

    // Additional Work Centers
    await this.createWorkCenter({ name: "Welding Station 1", status: "running", currentOrder: "PO-004" });
    await this.createWorkCenter({ name: "Testing Bay 1", status: "idle", currentOrder: null });
    await this.createWorkCenter({ name: "Laser Cutter A", status: "maintenance", currentOrder: null });
    await this.createWorkCenter({ name: "Quality Lab", status: "running", currentOrder: null });
    await this.createWorkCenter({ name: "Final Assembly B", status: "running", currentOrder: "PO-003" });
    await this.createWorkCenter({ name: "SMT Line 1", status: "idle", currentOrder: null });

    // Additional Assets
    const conveyorAsset = await this.createAsset({ assetTag: "A-002", name: "Conveyor System Main", type: "Material Handling", location: "Production Floor - Zone A", status: "operational", criticality: "critical", purchaseDate: new Date("2019-06-10"), lastMaintenance: new Date("2024-10-15") });
    const robotAsset = await this.createAsset({ assetTag: "A-003", name: "Welding Robot Cell", type: "Robotics", location: "Welding Station 1", status: "operational", criticality: "high", purchaseDate: new Date("2021-03-20"), lastMaintenance: new Date("2024-09-01") });
    const cncAsset = await this.createAsset({ assetTag: "A-004", name: "CNC Vertical Mill", type: "Machine Tool", location: "CNC Machine B", status: "operational", criticality: "high", purchaseDate: new Date("2018-11-15"), lastMaintenance: new Date("2024-11-01") });
    const laserAsset = await this.createAsset({ assetTag: "A-005", name: "Fiber Laser Cutter", type: "Cutting Equipment", location: "Laser Cutter A", status: "under_maintenance", criticality: "medium", purchaseDate: new Date("2022-01-10"), lastMaintenance: new Date("2024-11-20") });
    const forkliftAsset = await this.createAsset({ assetTag: "A-006", name: "Electric Forklift #1", type: "Material Handling", location: "Warehouse A", status: "operational", criticality: "medium", purchaseDate: new Date("2020-08-05"), lastMaintenance: new Date("2024-10-25") });
    await this.createAsset({ assetTag: "A-007", name: "Electric Forklift #2", type: "Material Handling", location: "Warehouse A", status: "operational", criticality: "medium", purchaseDate: new Date("2020-08-05"), lastMaintenance: new Date("2024-10-25") });
    await this.createAsset({ assetTag: "A-008", name: "Paint Spray Booth", type: "Finishing Equipment", location: "Paint Booth C", status: "operational", criticality: "medium", purchaseDate: new Date("2019-04-12"), lastMaintenance: new Date("2024-09-15") });
    await this.createAsset({ assetTag: "A-009", name: "Air Compressor Unit", type: "Utility Equipment", location: "Utility Room", status: "operational", criticality: "high", purchaseDate: new Date("2017-02-28"), lastMaintenance: new Date("2024-08-20") });
    await this.createAsset({ assetTag: "A-010", name: "Packaging Machine", type: "Packaging", location: "Packaging Line D", status: "operational", criticality: "medium", purchaseDate: new Date("2021-07-15"), lastMaintenance: new Date("2024-10-10") });
    await this.createAsset({ assetTag: "A-011", name: "CMM Inspection Machine", type: "Quality Equipment", location: "Quality Lab", status: "operational", criticality: "high", purchaseDate: new Date("2020-05-20"), lastMaintenance: new Date("2024-11-05") });

    // Additional Work Orders
    await this.createWorkOrder({ workOrderNumber: "WO-2024-146", assetId: conveyorAsset.id, type: "corrective", priority: "critical", status: "in_progress", description: "Conveyor belt alignment issue", assignedTo: "John Martinez", scheduledDate: new Date("2024-11-25"), completedDate: null });
    await this.createWorkOrder({ workOrderNumber: "WO-2024-147", assetId: robotAsset.id, type: "preventive", priority: "medium", status: "scheduled", description: "Quarterly robot calibration", assignedTo: "John Martinez", scheduledDate: new Date("2024-12-01"), completedDate: null });
    await this.createWorkOrder({ workOrderNumber: "WO-2024-148", assetId: cncAsset.id, type: "preventive", priority: "high", status: "complete", description: "Spindle bearing inspection", assignedTo: "John Martinez", scheduledDate: new Date("2024-11-20"), completedDate: new Date("2024-11-20") });
    await this.createWorkOrder({ workOrderNumber: "WO-2024-149", assetId: laserAsset.id, type: "corrective", priority: "high", status: "in_progress", description: "Laser head replacement required", assignedTo: "Mike Rodriguez", scheduledDate: new Date("2024-11-24"), completedDate: null });
    await this.createWorkOrder({ workOrderNumber: "WO-2024-150", assetId: forkliftAsset.id, type: "preventive", priority: "low", status: "scheduled", description: "Battery maintenance check", assignedTo: "Chris Brown", scheduledDate: new Date("2024-12-05"), completedDate: null });

    // Additional Users
    await this.createUser({ email: "mrodriguez@manufacturing.com", firstName: "Mike", lastName: "Rodriguez", role: "technician", department: "Maintenance", isActive: true });
    await this.createUser({ email: "kwhite@manufacturing.com", firstName: "Karen", lastName: "White", role: "planner", department: "Production Planning", isActive: true });
    await this.createUser({ email: "speterson@manufacturing.com", firstName: "Steve", lastName: "Peterson", role: "safety_officer", department: "EHS", isActive: true });
    await this.createUser({ email: "jthompson@manufacturing.com", firstName: "Jennifer", lastName: "Thompson", role: "supervisor", department: "Warehouse", isActive: true });
    await this.createUser({ email: "dlee@manufacturing.com", firstName: "Daniel", lastName: "Lee", role: "operator", department: "CNC", isActive: true });
    await this.createUser({ email: "amiller@manufacturing.com", firstName: "Angela", lastName: "Miller", role: "inspector", department: "Quality", isActive: true });

    // Additional Purchase Orders
    await this.createPurchaseOrder({ poNumber: "PO-2024-1157", supplierId: bearingSupplier.id, orderDate: new Date("2024-11-20"), expectedDelivery: new Date("2024-12-05"), status: "pending", totalAmount: "12750.00", items: JSON.stringify([{ sku: "BRG-6205-2RS", quantity: 1500, unitPrice: 8.50 }]) });
    await this.createPurchaseOrder({ poNumber: "PO-2024-1158", supplierId: electronicSupplier.id, orderDate: new Date("2024-11-18"), expectedDelivery: new Date("2024-12-10"), status: "confirmed", totalAmount: "8800.00", items: JSON.stringify([{ sku: "SNS-PROX-01", quantity: 400, unitPrice: 22.00 }]) });
    await this.createPurchaseOrder({ poNumber: "PO-2024-1159", supplierId: plasticSupplier.id, orderDate: new Date("2024-11-15"), expectedDelivery: new Date("2024-11-28"), status: "in_transit", totalAmount: "6500.00", items: JSON.stringify([{ sku: "PLA-ABS-BLK", quantity: 2000, unitPrice: 3.25 }]) });
    await this.createPurchaseOrder({ poNumber: "PO-2024-1160", supplierId: packagingSupplier.id, orderDate: new Date("2024-11-22"), expectedDelivery: new Date("2024-11-27"), status: "confirmed", totalAmount: "3375.00", items: JSON.stringify([{ sku: "PKG-BOX-LRG", quantity: 500, unitPrice: 4.50 }, { sku: "PKG-FOAM-01", quantity: 500, unitPrice: 2.25 }]) });
    await this.createPurchaseOrder({ poNumber: "PO-2024-1161", supplierId: steelSupplier.id, orderDate: new Date("2024-11-10"), expectedDelivery: new Date("2024-11-22"), status: "received", totalAmount: "21250.00", items: JSON.stringify([{ sku: "STL-304-SHEET", quantity: 250, unitPrice: 85.00 }]) });

    // Additional Inspection Plans
    await this.createInspectionPlan({ planName: "Incoming Material Inspection", productType: "Raw Materials", frequency: "per_lot", checkpoints: "Visual inspection, dimensional verification, material certification review", status: "active" });
    await this.createInspectionPlan({ planName: "First Article Inspection", productType: "All Products", frequency: "first_piece", checkpoints: "Full dimensional inspection, functionality test, cosmetic review", status: "active" });
    await this.createInspectionPlan({ planName: "Final Assembly QC", productType: "Widget X300", frequency: "per_batch", checkpoints: "Function test, safety check, packaging verification, label accuracy", status: "active" });
    await this.createInspectionPlan({ planName: "Electronics Testing", productType: "PCB Assemblies", frequency: "100_percent", checkpoints: "Visual solder inspection, functional test, burn-in test", status: "active" });

    // Additional Quality Checks
    await this.createQualityCheck({ inspectionPlanId: inspectionPlan.id, productionOrderId: po3.id, inspector: "Lisa Anderson", date: new Date("2024-11-20"), result: "pass", defectsFound: 2, notes: "Minor cosmetic defects on 2 units - reworked" });
    await this.createQualityCheck({ inspectionPlanId: inspectionPlan.id, productionOrderId: po6.id, inspector: "Angela Miller", date: new Date("2024-11-09"), result: "pass", defectsFound: 0, notes: "All units passed inspection" });
    await this.createQualityCheck({ inspectionPlanId: inspectionPlan.id, productionOrderId: po7.id, inspector: "Lisa Anderson", date: new Date("2024-11-14"), result: "pass", defectsFound: 3, notes: "Paint coverage issues on 3 units - corrected" });

    // Additional Non-Conformances
    await this.createNonConformance({ ncNumber: "NCR-2024-001", productionOrderId: po3.id, type: "defect", severity: "minor", description: "Surface scratch on housing", quantity: 5, disposition: "rework", status: "closed", rootCause: "Material handling issue", correctiveAction: "Updated handling procedures" });
    await this.createNonConformance({ ncNumber: "NCR-2024-002", productionOrderId: po4.id, type: "dimension", severity: "major", description: "Shaft diameter out of tolerance", quantity: 2, disposition: "scrap", status: "closed", rootCause: "Tool wear", correctiveAction: "Implemented tool life monitoring" });
    await this.createNonConformance({ ncNumber: "NCR-2024-003", productionOrderId: po6.id, type: "process", severity: "minor", description: "Missing torque verification", quantity: 10, disposition: "use_as_is", status: "under_review", rootCause: "Operator oversight", correctiveAction: "Added torque verification to work instruction" });

    // Additional Incidents
    await this.createIncident({ incidentNumber: "INC-2024-008", type: "first_aid", severity: "low", location: "Assembly Line A", date: new Date("2024-11-15"), description: "Minor cut from sharp edge on component", personInvolved: "Tom Jones", witness: "Mary Wilson", immediateAction: "First aid administered, edge guards added", status: "closed" });
    await this.createIncident({ incidentNumber: "INC-2024-009", type: "property_damage", severity: "medium", location: "Warehouse B", date: new Date("2024-11-18"), description: "Forklift damaged pallet rack", personInvolved: "None", witness: "Chris Brown", immediateAction: "Area cordoned off, rack inspected", status: "investigation" });
    await this.createIncident({ incidentNumber: "INC-2024-010", type: "near_miss", severity: "medium", location: "Paint Booth C", date: new Date("2024-11-22"), description: "Spray gun pressure spike nearly caused injury", personInvolved: "None", witness: "Paint Operator", immediateAction: "Equipment taken out of service for inspection", status: "pending" });

    // Additional Safety Inspections
    await this.createSafetyInspection({ inspectionType: "Fire Safety Inspection", location: "All Buildings", inspector: "Fire Marshal - City FD", date: new Date("2024-10-01"), score: 98, hazardsFound: 1, status: "completed", findings: "One blocked fire exit (corrected immediately)" });
    await this.createSafetyInspection({ inspectionType: "Ergonomic Assessment", location: "Assembly Area", inspector: "Steve Peterson", date: new Date("2024-11-10"), score: 85, hazardsFound: 4, status: "completed", findings: "Recommendations for workstation adjustments and anti-fatigue mats" });
    await this.createSafetyInspection({ inspectionType: "Machine Guarding Audit", location: "CNC Department", inspector: "Steve Peterson", date: new Date("2024-11-18"), score: 92, hazardsFound: 2, status: "completed", findings: "Two machine guards need adjustment" });

    // Additional Compliance Records
    await this.createComplianceRecord({ regulation: "OSHA 1910.147 (LOTO)", category: "safety", status: "compliant", lastAuditDate: new Date("2024-09-01"), nextAuditDate: new Date("2025-09-01"), auditor: "Internal EHS Team", findings: "All LOTO procedures verified" });
    await this.createComplianceRecord({ regulation: "ISO 14001:2015", category: "environmental", status: "compliant", lastAuditDate: new Date("2024-05-20"), nextAuditDate: new Date("2025-05-20"), auditor: "Environmental Cert Body", findings: "Minor observation on waste documentation" });
    await this.createComplianceRecord({ regulation: "EPA Air Permit", category: "environmental", status: "compliant", lastAuditDate: new Date("2024-08-15"), nextAuditDate: new Date("2025-08-15"), auditor: "State DEQ", findings: "All emissions within permitted limits" });
    await this.createComplianceRecord({ regulation: "IATF 16949:2016", category: "quality", status: "compliant", lastAuditDate: new Date("2024-04-10"), nextAuditDate: new Date("2025-04-10"), auditor: "Automotive Cert Body", findings: "Successful recertification audit" });

    // Additional Demand Forecasts
    await this.createDemandForecast({ productSku: "WDG-X200", period: "2024-12", forecastedDemand: 800, method: "historical" });
    await this.createDemandForecast({ productSku: "WDG-X200", period: "2025-01", forecastedDemand: 650, method: "historical" });
    await this.createDemandForecast({ productSku: "WDG-X200", period: "2025-02", forecastedDemand: 720, method: "historical" });
    await this.createDemandForecast({ productSku: "WDG-X300", period: "2024-12", forecastedDemand: 350, method: "algorithm" });
    await this.createDemandForecast({ productSku: "WDG-X300", period: "2025-01", forecastedDemand: 400, method: "algorithm" });
    await this.createDemandForecast({ productSku: "WDG-X100", period: "2024-12", forecastedDemand: 1200, method: "manual" });
    await this.createDemandForecast({ productSku: "WDG-X100", period: "2025-01", forecastedDemand: 900, method: "manual" });
    await this.createDemandForecast({ productSku: "KIT-ACC-01", period: "2024-12", forecastedDemand: 150, method: "historical" });
    await this.createDemandForecast({ productSku: "KIT-SPARE-01", period: "2024-12", forecastedDemand: 80, method: "manual" });

    // Additional Warehouse Locations
    await this.createLocation({ warehouseId: mainWarehouse.id, locationCode: "A-02-01", zone: "A", aisle: "02", rack: "01", bin: "01", locationType: "storage" });
    await this.createLocation({ warehouseId: mainWarehouse.id, locationCode: "A-02-02", zone: "A", aisle: "02", rack: "01", bin: "02", locationType: "storage" });
    await this.createLocation({ warehouseId: mainWarehouse.id, locationCode: "A-03-01", zone: "A", aisle: "03", rack: "01", bin: "01", locationType: "storage" });
    await this.createLocation({ warehouseId: rawWarehouse.id, locationCode: "B-02-01", zone: "B", aisle: "02", rack: "01", bin: "01", locationType: "storage" });
    await this.createLocation({ warehouseId: rawWarehouse.id, locationCode: "B-02-02", zone: "B", aisle: "02", rack: "01", bin: "02", locationType: "storage" });
    await this.createLocation({ warehouseId: rawWarehouse.id, locationCode: "B-03-01", zone: "B", aisle: "03", rack: "01", bin: "01", locationType: "storage" });
    await this.createLocation({ warehouseId: finishedWarehouse.id, locationCode: "C-01-01", zone: "C", aisle: "01", rack: "01", bin: "01", locationType: "storage" });
    await this.createLocation({ warehouseId: finishedWarehouse.id, locationCode: "C-01-02", zone: "C", aisle: "01", rack: "01", bin: "02", locationType: "storage" });
    await this.createLocation({ warehouseId: finishedWarehouse.id, locationCode: "C-02-01", zone: "C", aisle: "02", rack: "01", bin: "01", locationType: "storage" });
    await this.createLocation({ warehouseId: finishedWarehouse.id, locationCode: "SHIP-DOCK", zone: "SHIPPING", aisle: "00", rack: "00", bin: "00", locationType: "shipping" });
    await this.createLocation({ warehouseId: rawWarehouse.id, locationCode: "RECV-DOCK", zone: "RECEIVING", aisle: "00", rack: "00", bin: "00", locationType: "receiving" });

    // Note: Movements require inventoryId references - these will be created by actual warehouse operations

    // RFQ Data - using correct schema fields
    const rfq1 = await this.createRfqHeader({ rfqNumber: "RFQ-2024-001", status: "sent", requestedBy: buyerUser.id, responseDeadline: new Date("2024-12-15"), notes: "Q1 2025 Bearing Requirements - Annual procurement" });
    const rfq2 = await this.createRfqHeader({ rfqNumber: "RFQ-2024-002", status: "sent", requestedBy: buyerUser.id, responseDeadline: new Date("2024-12-01"), notes: "Electronics Components - Sensors and PCBs for new product line" });
    await this.createRfqHeader({ rfqNumber: "RFQ-2024-003", status: "closed", requestedBy: buyerUser.id, responseDeadline: new Date("2024-11-15"), notes: "Packaging Materials 2025 - Annual supply contract" });

    await this.createRfqLine({ rfqHeaderId: rfq1.id, itemId: bearingItem.id, quantity: "5000.0000", requiredDate: new Date("2025-01-15") });
    await this.createRfqLine({ rfqHeaderId: rfq2.id, itemId: sensorItem.id, quantity: "1000.0000", requiredDate: new Date("2025-01-01") });
    await this.createRfqLine({ rfqHeaderId: rfq2.id, itemId: pcbItem.id, quantity: "2000.0000", requiredDate: new Date("2025-01-01") });
  }
}
