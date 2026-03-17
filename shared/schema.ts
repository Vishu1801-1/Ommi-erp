import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, jsonb, index, date, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// =====================================================
// OMMI FORGE ERP - DATABASE SCHEMA
// A comprehensive ERP for discrete manufacturing
// =====================================================

// ===== SESSION STORAGE =====
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// =====================================================
// PHASE 1: FOUNDATION
// =====================================================

// ===== PLANTS (Multi-Plant Structure) =====
export const plants = pgTable("plants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  plantCode: text("plant_code").notNull().unique(),
  plantName: text("plant_name").notNull(),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  pincode: text("pincode"),
  country: text("country").default("India"),
  phone: text("phone"),
  email: text("email"),
  gstin: text("gstin"),
  pan: text("pan"),
  cinNumber: text("cin_number"),
  factoryLicense: text("factory_license"),
  isHeadOffice: boolean("is_head_office").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertPlantSchema = createInsertSchema(plants).omit({ id: true, createdAt: true });
export type InsertPlant = z.infer<typeof insertPlantSchema>;
export type Plant = typeof plants.$inferSelect;

// ===== WORK CENTERS =====
export const workCenters = pgTable("work_centers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  plantId: varchar("plant_id").notNull(),
  wcCode: text("wc_code").notNull(),
  wcName: text("wc_name").notNull(),
  wcType: text("wc_type").notNull(), // CUTTING, FORGING_HAMMER, FORGING_PRESS, HEAT_TREATMENT, MACHINING, INSPECTION, PACKING
  departmentId: varchar("department_id"),
  capacityPerHour: decimal("capacity_per_hour", { precision: 10, scale: 2 }),
  capacityUom: text("capacity_uom").default("pcs"),
  costPerHour: decimal("cost_per_hour", { precision: 10, scale: 2 }),
  setupTimeMinutes: integer("setup_time_minutes").default(0),
  status: text("status").default("IDLE"), // IDLE, RUNNING, DOWN, MAINTENANCE
  isActive: boolean("is_active").default(true),
});

// ===== EMPLOYEES =====
export const employees = pgTable("employees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeCode: text("employee_code").notNull().unique(),
  firstName: text("first_name").notNull(),
  middleName: text("middle_name"),
  lastName: text("last_name").notNull(),
  gender: text("gender"), // MALE, FEMALE, OTHER
  dateOfBirth: date("date_of_birth"),
  bloodGroup: text("blood_group"),
  email: text("email"),
  personalEmail: text("personal_email"),
  phone: text("phone"),
  emergencyContactName: text("emergency_contact_name"),
  emergencyContactPhone: text("emergency_contact_phone"),
  aadharNumber: text("aadhar_number"),
  panNumber: text("pan_number"),
  uanNumber: text("uan_number"),
  bankName: text("bank_name"),
  bankAccountNumber: text("bank_account_number"),
  bankIfscCode: text("bank_ifsc_code"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  pincode: text("pincode"),
  plantId: varchar("plant_id"),
  departmentId: varchar("department_id"),
  designation: text("designation"),
  category: text("category").default("PERMANENT"), // PERMANENT, CONTRACT, TRAINEE, CONSULTANT
  shiftPattern: text("shift_pattern"), // GENERAL, SHIFT_A, SHIFT_B, SHIFT_C
  skills: text("skills").array(),
  profilePhoto: text("profile_photo"),
  dateOfJoining: date("date_of_joining"),
  dateOfLeaving: date("date_of_leaving"),
  leavingReason: text("leaving_reason"),
  reportingTo: varchar("reporting_to"),
  status: text("status").default("ACTIVE"), // ACTIVE, INACTIVE, TERMINATED
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const insertEmployeeSchema = createInsertSchema(employees).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type Employee = typeof employees.$inferSelect;

// ===== DEPARTMENTS =====
export const departments = pgTable("departments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  headEmployeeId: varchar("head_employee_id"),
  parentDepartmentId: varchar("parent_department_id"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertDepartmentSchema = createInsertSchema(departments).omit({ id: true, createdAt: true });
export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;
export type Department = typeof departments.$inferSelect;

// ===== DESIGNATIONS =====
export const designations = pgTable("designations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  level: integer("level").notNull(),
  departmentId: varchar("department_id"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertDesignationSchema = createInsertSchema(designations).omit({ id: true, createdAt: true });
export type InsertDesignation = z.infer<typeof insertDesignationSchema>;
export type Designation = typeof designations.$inferSelect;

// ===== USERS & AUTHENTICATION =====
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  employeeId: varchar("employee_id"),
  role: text("role").notNull().default("OPERATOR"), // ADMIN, DIRECTOR, MARKETING, DESIGN, TOOL_ROOM, PRODUCTION_MANAGER, SUPERVISOR, OPERATOR, WAREHOUSE_MANAGER, PURCHASE_MANAGER, QUALITY_MANAGER, METALLURGY, METROLOGY, MECHANICAL_LAB, INSPECTOR, FINANCE_MANAGER, MAINTENANCE_MANAGER, VIEWER
  department: text("department"), // CUTTING, FORGING, HEAT_TREATMENT, SHOT_BLASTING, MACHINING, SURFACE_FINISHING, PRODUCT_MARKING, PACKING — only for PRODUCTION_MANAGER, SUPERVISOR, OPERATOR
  defaultPlantId: varchar("default_plant_id"),
  isActive: boolean("is_active").default(true),
  mustChangePassword: boolean("must_change_password").default(true),
  failedAttempts: integer("failed_attempts").default(0),
  lockedUntil: timestamp("locked_until"),
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, failedAttempts: true, lockedUntil: true, lastLogin: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const userRoles = pgTable("user_roles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  role: text("role").notNull(),
  department: text("department"),
});

export const insertUserRoleSchema = createInsertSchema(userRoles).omit({ id: true });
export type InsertUserRole = z.infer<typeof insertUserRoleSchema>;
export type UserRole = typeof userRoles.$inferSelect;

// ===== INDUSTRY SEGMENTS =====
export const industrySegments = pgTable("industry_segments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
});

export const insertIndustrySegmentSchema = createInsertSchema(industrySegments).omit({ id: true });
export type InsertIndustrySegment = z.infer<typeof insertIndustrySegmentSchema>;
export type IndustrySegment = typeof industrySegments.$inferSelect;

// ===== SUPPLIER CATEGORIES =====
export const supplierCategories = pgTable("supplier_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  parentId: varchar("parent_id"),
  isActive: boolean("is_active").default(true),
});

export const insertSupplierCategorySchema = createInsertSchema(supplierCategories).omit({ id: true });
export type InsertSupplierCategory = z.infer<typeof insertSupplierCategorySchema>;
export type SupplierCategory = typeof supplierCategories.$inferSelect;

// ===== PARTIES (Unified Customers/Suppliers/Subcontractors) =====
export const parties = pgTable("parties", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partyCode: text("party_code").notNull().unique(),
  partyName: text("party_name").notNull(),
  
  // Party Type Flags
  partyType: text("party_type").notNull(), // DOMESTIC, EXPORT, SEZ
  isCustomer: boolean("is_customer").default(false),
  isSupplier: boolean("is_supplier").default(false),
  isSubcontractor: boolean("is_subcontractor").default(false),
  isJobWorker: boolean("is_job_worker").default(false),
  isTransporter: boolean("is_transporter").default(false),
  
  // Customer-Specific Fields
  customerType: text("customer_type"), // OEM, TIER1, TIER2, DISTRIBUTOR, EXPORT, OTHER
  industryId: varchar("industry_id"),
  parentCustomerId: varchar("parent_customer_id"),
  customerStatus: text("customer_status"), // PROSPECT, ACTIVE, DORMANT, BLOCKED
  lifecycleStage: text("lifecycle_stage"), // PROSPECT, NEW, REGULAR, KEY_ACCOUNT, DORMANT, WIN_BACK
  grade: text("grade"), // A, B, C, D
  iecCode: text("iec_code"),
  outstandingBalance: decimal("outstanding_balance", { precision: 15, scale: 2 }).default("0"),
  overdueBalance: decimal("overdue_balance", { precision: 15, scale: 2 }).default("0"),
  priceListId: varchar("price_list_id"),
  salesPersonId: varchar("sales_person_id"),
  isExportCustomer: boolean("is_export_customer").default(false),
  defaultIncoterms: text("default_incoterms"), // FOB, CIF, DDP, EXW
  preferredShippingMode: text("preferred_shipping_mode"), // ROAD, RAIL, AIR, SEA
  taxExempt: boolean("tax_exempt").default(false),
  taxExemptReason: text("tax_exempt_reason"),
  
  // Supplier-Specific Fields
  supplierType: text("supplier_type"), // MATERIAL, SERVICE, BOTH
  supplierCategoryId: varchar("supplier_category_id"),
  supplierStatus: text("supplier_status"), // ACTIVE, INACTIVE, BLOCKED, PENDING_APPROVAL
  deliveryTermsId: varchar("delivery_terms_id"),
  taxDeductionType: text("tax_deduction_type"), // TDS_194C, TDS_194Q, NONE
  isPreferred: boolean("is_preferred").default(false),
  isBlacklisted: boolean("is_blacklisted").default(false),
  blacklistReason: text("blacklist_reason"),
  supplierRating: decimal("supplier_rating", { precision: 5, scale: 2 }),
  qualityRating: decimal("quality_rating", { precision: 5, scale: 2 }),
  deliveryRating: decimal("delivery_rating", { precision: 5, scale: 2 }),
  priceRating: decimal("price_rating", { precision: 5, scale: 2 }),
  
  // Financial Year Configuration
  financialYearType: text("financial_year_type").default("INDIA_APR_MAR"), // INDIA_APR_MAR, CALENDAR_JAN_DEC, OCT_SEP, CUSTOM
  fyStartMonth: integer("fy_start_month").default(4),
  
  // GST Details
  gstin: text("gstin"),
  gstRegistrationType: text("gst_registration_type"), // REGULAR, COMPOSITION, UNREGISTERED, SEZ, EXPORT
  pan: text("pan"),
  tan: text("tan"),
  
  // Address (Primary)
  addressLine1: text("address_line1"),
  addressLine2: text("address_line2"),
  city: text("city"),
  state: text("state"),
  stateCode: text("state_code"),
  pincode: text("pincode"),
  country: text("country").default("India"),
  
  // Contact
  phone: text("phone"),
  mobile: text("mobile"),
  email: text("email"),
  website: text("website"),
  contactPerson: text("contact_person"),
  
  // Terms
  paymentTermsDays: integer("payment_terms_days").default(30),
  creditLimit: decimal("credit_limit", { precision: 15, scale: 2 }).default("0"),
  creditDays: integer("credit_days").default(30),
  currency: text("currency").default("INR"),
  
  // Classification
  category: text("category"), // A, B, C rating (legacy, use grade for customers)
  industryType: text("industry_type"),
  
  isMsme: boolean("is_msme").default(false),
  msmeNumber: text("msme_number"),
  msmeCategory: text("msme_category"), // MICRO, SMALL, MEDIUM, NA
  msmeRegistrationDate: date("msme_registration_date"),
  
  // Status
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
  
  // Legacy VB6 Integration
  legacyCode: text("legacy_code"), // Maps to VB6 customer.cf_custcode (e.g., "TC029")
  
  // Audit
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
  createdBy: varchar("created_by"),
  updatedBy: varchar("updated_by"),
});

export const insertPartySchema = createInsertSchema(parties).omit({ id: true, createdAt: true });
export type InsertParty = z.infer<typeof insertPartySchema>;
export type Party = typeof parties.$inferSelect;

// ===== PARTY CONTACTS =====
export const partyContacts = pgTable("party_contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partyId: varchar("party_id").notNull(),
  contactName: text("contact_name").notNull(),
  designation: text("designation"),
  department: text("department"), // PURCHASE, QUALITY, ACCOUNTS, ENGINEERING, MANAGEMENT
  phone: text("phone"),
  mobile: text("mobile"),
  email: text("email"),
  isPrimary: boolean("is_primary").default(false),
  receiveOrderConfirmation: boolean("receive_order_confirmation").default(false),
  receiveDispatchAlerts: boolean("receive_dispatch_alerts").default(false),
  receiveInvoices: boolean("receive_invoices").default(false),
  isActive: boolean("is_active").default(true),
});

export const insertPartyContactSchema = createInsertSchema(partyContacts).omit({ id: true });
export type InsertPartyContact = z.infer<typeof insertPartyContactSchema>;
export type PartyContact = typeof partyContacts.$inferSelect;

// ===== PARTY ADDRESSES =====
export const partyAddresses = pgTable("party_addresses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partyId: varchar("party_id").notNull(),
  addressCode: text("address_code"),
  addressName: text("address_name"),
  addressType: text("address_type").notNull(), // REGISTERED, BILLING, SHIPPING, FACTORY
  addressLine1: text("address_line1").notNull(),
  addressLine2: text("address_line2"),
  city: text("city"),
  state: text("state"),
  stateCode: text("state_code"),
  pincode: text("pincode"),
  country: text("country").default("India"),
  gstin: text("gstin"),
  contactPerson: text("contact_person"),
  phone: text("phone"),
  email: text("email"),
  deliveryInstructions: text("delivery_instructions"),
  leadTimeDays: integer("lead_time_days"),
  isDefault: boolean("is_default").default(false),
  isActive: boolean("is_active").default(true),
});

export const insertPartyAddressSchema = createInsertSchema(partyAddresses).omit({ id: true });
export type InsertPartyAddress = z.infer<typeof insertPartyAddressSchema>;
export type PartyAddress = typeof partyAddresses.$inferSelect;

// ===== PARTY BANK DETAILS =====
export const partyBanks = pgTable("party_banks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partyId: varchar("party_id").notNull(),
  bankName: text("bank_name").notNull(),
  branchName: text("branch_name"),
  accountNumber: text("account_number").notNull(),
  ifscCode: text("ifsc_code").notNull(),
  accountType: text("account_type").default("CURRENT"), // CURRENT, SAVINGS
  swiftCode: text("swift_code"),
  isDefault: boolean("is_default").default(false),
  isActive: boolean("is_active").default(true),
});

export const insertPartyBankSchema = createInsertSchema(partyBanks).omit({ id: true });
export type InsertPartyBank = z.infer<typeof insertPartyBankSchema>;
export type PartyBank = typeof partyBanks.$inferSelect;

// ===== PARTY DOCUMENTS =====
export const partyDocuments = pgTable("party_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partyId: varchar("party_id").notNull(),
  documentType: text("document_type").notNull(), // GST_CERTIFICATE, PAN_CARD, MSME_CERTIFICATE, ISO_CERTIFICATE, IATF_CERTIFICATE, BANK_DETAILS, CANCELLED_CHEQUE, TRADE_LICENSE, NDA, CONTRACT
  documentNumber: text("document_number"),
  title: text("title"),
  issueDate: date("issue_date"),
  expiryDate: date("expiry_date"),
  filePath: text("file_path"),
  status: text("status").default("VALID"), // VALID, EXPIRED, PENDING
  verifiedBy: varchar("verified_by"),
  verifiedAt: timestamp("verified_at"),
  notes: text("notes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertPartyDocumentSchema = createInsertSchema(partyDocuments).omit({ id: true, createdAt: true });
export type InsertPartyDocument = z.infer<typeof insertPartyDocumentSchema>;
export type PartyDocument = typeof partyDocuments.$inferSelect;

// ===== MATERIAL GRADES (with Chemistry Specs) =====
export const materialGrades = pgTable("material_grades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gradeCode: text("grade_code").notNull().unique(),
  gradeName: text("grade_name").notNull(),
  specification: text("specification"), // IS, ASTM, DIN, EN, SAE
  referenceDocument: text("reference_document"),
  materialType: text("material_type").notNull(), // CARBON_STEEL, ALLOY_STEEL, STAINLESS_STEEL, TOOL_STEEL
  // Chemistry Limits (Min/Max for each element in %)
  carbonMin: decimal("carbon_min", { precision: 6, scale: 4 }),
  carbonMax: decimal("carbon_max", { precision: 6, scale: 4 }),
  manganeseMin: decimal("manganese_min", { precision: 6, scale: 4 }),
  manganeseMax: decimal("manganese_max", { precision: 6, scale: 4 }),
  siliconMin: decimal("silicon_min", { precision: 6, scale: 4 }),
  siliconMax: decimal("silicon_max", { precision: 6, scale: 4 }),
  sulphurMin: decimal("sulphur_min", { precision: 6, scale: 4 }),
  sulphurMax: decimal("sulphur_max", { precision: 6, scale: 4 }),
  phosphorusMin: decimal("phosphorus_min", { precision: 6, scale: 4 }),
  phosphorusMax: decimal("phosphorus_max", { precision: 6, scale: 4 }),
  chromiumMin: decimal("chromium_min", { precision: 6, scale: 4 }),
  chromiumMax: decimal("chromium_max", { precision: 6, scale: 4 }),
  nickelMin: decimal("nickel_min", { precision: 6, scale: 4 }),
  nickelMax: decimal("nickel_max", { precision: 6, scale: 4 }),
  molybdenumMin: decimal("molybdenum_min", { precision: 6, scale: 4 }),
  molybdenumMax: decimal("molybdenum_max", { precision: 6, scale: 4 }),
  vanadiumMin: decimal("vanadium_min", { precision: 6, scale: 4 }),
  vanadiumMax: decimal("vanadium_max", { precision: 6, scale: 4 }),
  copperMin: decimal("copper_min", { precision: 6, scale: 4 }),
  copperMax: decimal("copper_max", { precision: 6, scale: 4 }),
  aluminumMin: decimal("aluminum_min", { precision: 6, scale: 4 }),
  aluminumMax: decimal("aluminum_max", { precision: 6, scale: 4 }),
  titaniumMin: decimal("titanium_min", { precision: 6, scale: 4 }),
  titaniumMax: decimal("titanium_max", { precision: 6, scale: 4 }),
  niobiumMin: decimal("niobium_min", { precision: 6, scale: 4 }),
  niobiumMax: decimal("niobium_max", { precision: 6, scale: 4 }),
  boronMin: decimal("boron_min", { precision: 6, scale: 4 }),
  boronMax: decimal("boron_max", { precision: 6, scale: 4 }),
  nitrogenMin: decimal("nitrogen_min", { precision: 6, scale: 4 }),
  nitrogenMax: decimal("nitrogen_max", { precision: 6, scale: 4 }),
  tungstenMin: decimal("tungsten_min", { precision: 6, scale: 4 }),
  tungstenMax: decimal("tungsten_max", { precision: 6, scale: 4 }),
  tinMin: decimal("tin_min", { precision: 6, scale: 4 }),
  tinMax: decimal("tin_max", { precision: 6, scale: 4 }),
  // Mechanical Properties
  tensileStrengthMin: decimal("tensile_strength_min", { precision: 8, scale: 2 }),
  tensileStrengthMax: decimal("tensile_strength_max", { precision: 8, scale: 2 }),
  yieldStrengthMin: decimal("yield_strength_min", { precision: 8, scale: 2 }),
  yieldStrengthMax: decimal("yield_strength_max", { precision: 8, scale: 2 }),
  elongationMin: decimal("elongation_min", { precision: 5, scale: 2 }),
  elongationMax: decimal("elongation_max", { precision: 5, scale: 2 }),
  reductionOfAreaMin: decimal("reduction_of_area_min", { precision: 5, scale: 2 }),
  reductionOfAreaMax: decimal("reduction_of_area_max", { precision: 5, scale: 2 }),
  hardnessMin: decimal("hardness_min", { precision: 5, scale: 1 }),
  hardnessMax: decimal("hardness_max", { precision: 5, scale: 1 }),
  hardnessScale: text("hardness_scale"), // HRC, HRB, BHN
  impactValueMin: decimal("impact_value_min", { precision: 6, scale: 2 }),
  impactTestTemp: integer("impact_test_temp"), // Temperature in Celsius
  // Metallurgical Properties
  grainSize: text("grain_size"), // ASTM number e.g., "5-8"
  microstructureType: text("microstructure_type"), // FERRITE_PEARLITE, BAINITE, MARTENSITE, TEMPERED_MARTENSITE
  decarburizationLimit: decimal("decarburization_limit", { precision: 5, scale: 3 }), // Max depth in mm
  inclusionRating: text("inclusion_rating"), // ISO cleanliness e.g., "K3 max"
  // Heat Treatment Details
  normalizingTemp: integer("normalizing_temp"), // °C
  hardeningTempMin: integer("hardening_temp_min"), // °C
  hardeningTempMax: integer("hardening_temp_max"), // °C
  quenchingMedium: text("quenching_medium"), // OIL, WATER, AIR, POLYMER
  temperingTempMin: integer("tempering_temp_min"), // °C
  temperingTempMax: integer("tempering_temp_max"), // °C
  annealingTemp: integer("annealing_temp"), // °C
  achievableHardnessMin: decimal("achievable_hardness_min", { precision: 5, scale: 1 }),
  achievableHardnessMax: decimal("achievable_hardness_max", { precision: 5, scale: 1 }),
  achievableHardnessScale: text("achievable_hardness_scale"), // HRC, HRB, BHN
  // Normalising
  normalizingTempMin: integer("normalizing_temp_min"), // °C
  normalizingTempMax: integer("normalizing_temp_max"), // °C
  normalizingHoldTime: integer("normalizing_hold_time"), // minutes
  normalizingCooling: text("normalizing_cooling"), // AIR, FURNACE_COOL, FORCED_AIR
  // Annealing
  annealingTempMin: integer("annealing_temp_min"), // °C
  annealingTempMax: integer("annealing_temp_max"), // °C
  annealingHoldTime: integer("annealing_hold_time"), // minutes
  annealingCooling: text("annealing_cooling"), // FURNACE_COOL, AIR, CONTROLLED_RATE
  annealingCoolingRate: integer("annealing_cooling_rate"), // °C per hour
  // Tempering hold
  temperingHoldTime: integer("tempering_hold_time"), // minutes
  // Stress Relieving (temp already in stressRelievingTemp)
  stressRelievingHoldTime: integer("stress_relieving_hold_time"), // minutes
  // Forging Process Properties
  forgingTempMin: integer("forging_temp_min"), // °C
  forgingTempMax: integer("forging_temp_max"), // °C
  upsetRatio: decimal("upset_ratio", { precision: 4, scale: 2 }), // Max upset ratio
  dieWearFactor: text("die_wear_factor"), // LOW, MEDIUM, HIGH
  coolingRequirements: text("cooling_requirements"), // AIR_COOL, CONTROLLED_COOL, FURNACE_COOL
  // Ratings
  forgeabilityRating: text("forgeability_rating"), // EXCELLENT, GOOD, FAIR, POOR
  machinabilityRating: text("machinability_rating"), // EXCELLENT, GOOD, FAIR, POOR
  weldabilityRating: text("weldability_rating"), // EXCELLENT, GOOD, FAIR, POOR
  // Equivalent Standards Cross-Reference
  equivalentIS: text("equivalent_is"), // Indian Standard
  equivalentASTM: text("equivalent_astm"), // ASTM Standard
  equivalentDIN: text("equivalent_din"), // German Standard
  equivalentJIS: text("equivalent_jis"), // Japanese Standard
  equivalentEN: text("equivalent_en"), // European Standard
  equivalentSAE: text("equivalent_sae"), // SAE/AISI Standard
  // Physical Properties
  density: decimal("density", { precision: 6, scale: 3 }), // kg/m³ (usually 7.85 for steel)
  yieldFactor: decimal("yield_factor", { precision: 4, scale: 2 }), // Typical input/output ratio
  // Additional Physical Properties
  modulusOfElasticity: decimal("modulus_of_elasticity", { precision: 8, scale: 1 }), // GPa
  thermalConductivity: decimal("thermal_conductivity", { precision: 6, scale: 2 }), // W/(m·K)
  specificHeat: decimal("specific_heat", { precision: 6, scale: 1 }), // J/(kg·K)
  thermalExpansionCoeff: decimal("thermal_expansion_coeff", { precision: 6, scale: 2 }), // µm/(m·K)
  electricalResistivity: decimal("electrical_resistivity", { precision: 8, scale: 4 }), // µΩ·m
  poissonsRatio: decimal("poissons_ratio", { precision: 4, scale: 3 }),
  fatigueLimit: decimal("fatigue_limit", { precision: 8, scale: 2 }), // MPa
  carbonEquivalent: decimal("carbon_equivalent", { precision: 5, scale: 4 }), // CE
  unsNumber: text("uns_number"), // Unified Numbering System e.g. G41400
  preheatTemp: integer("preheat_temp"), // °C for welding
  stressRelievingTemp: integer("stress_relieving_temp"), // °C
  maxSectionThickness: decimal("max_section_thickness", { precision: 6, scale: 1 }), // mm
  // Notes
  notes: text("notes"),
  // Primary/Equivalent linking
  isPrimary: boolean("is_primary").default(true),
  primaryGradeId: varchar("primary_grade_id"), // Links equivalent grades to the primary grade
  // Status
  isActive: boolean("is_active").default(true),
  // Legacy VB6 Integration
  legacyGradeCode: text("legacy_grade_code"), // Maps to VB6 raw_material_master.cf_grade
  // QC Requirements — incoming inspection checklist stored as JSONB
  requiredTests: jsonb("required_tests"),

  // ===== OAS IDENTITY (system-generated, immutable) =====
  oasCode: text("oas_code").unique(),               // SF0J7K engineering code
  internalMaterialId: text("internal_material_id").unique(), // MAT-0000004821
  oasStatus: text("oas_status").default("DRAFT"),   // DRAFT|UNDER_REVIEW|APPROVED|ACTIVE|OBSOLETE|SUPERSEDED|ARCHIVED
  oasRevision: text("oas_revision").default("A"),   // A, B, C... wording-only changes
  materialFamily: text("material_family"),          // STEEL|STAINLESS_STEEL|ALUMINIUM|BRONZE|COPPER_ALLOY|NICKEL_ALLOY|TITANIUM
  processRoute: text("process_route"),              // F|R|C|E|D|P|A
  specFingerprint: text("spec_fingerprint"),        // SHA-256 duplicate detection

  // ===== OAS IDENTITY INPUTS =====
  specOrigin: text("spec_origin"),                  // INTERNAL|CUSTOMER_PROVIDED|STANDARD_BASED|JOINT_DEVELOPMENT
  restrictedToCustomer: boolean("restricted_to_customer").default(false),
  marketReferenceGrade: text("market_reference_grade"), // e.g. "42CrMo4", "4140"
  customerReferenceGrade: text("customer_reference_grade"),
  proprietarySpecRef: text("proprietary_spec_ref"),

  // ===== STEELMAKING ROUTE =====
  primaryMeltingRoute: text("primary_melting_route"),   // EAF|BOF|VIM
  secondaryRefining: text("secondary_refining"),         // LF|VD|VOD|AOD|LF_VD|RH|CAS_OB
  vacuumDegassed: boolean("vacuum_degassed"),
  esrRequired: boolean("esr_required"),
  varRequired: boolean("var_required"),
  continuousCastingAllowed: boolean("continuous_casting_allowed"),
  ingotRouteRequired: boolean("ingot_route_required"),

  // ===== CLEANLINESS =====
  cleanlinessStandard: text("cleanliness_standard"),    // ISO_4967|ASTM_E45|SEP_1927
  cleanlinessMethod: text("cleanliness_method"),        // WORST_FIELD|AVERAGE_FIELD
  inclusionTypeALimit: decimal("inclusion_type_a_limit", { precision: 4, scale: 2 }),
  inclusionTypeBLimit: decimal("inclusion_type_b_limit", { precision: 4, scale: 2 }),
  inclusionTypeCLimit: decimal("inclusion_type_c_limit", { precision: 4, scale: 2 }),
  inclusionTypeDLimit: decimal("inclusion_type_d_limit", { precision: 4, scale: 2 }),
  segregationLimit: text("segregation_limit"),
  bandingLimit: text("banding_limit"),

  // ===== STRUCTURED INSPECTION =====
  utRequired: boolean("ut_required"),
  utStandard: text("ut_standard"),                   // EN10228|ASTM_A388
  utClass: text("ut_class"),
  mpiRequired: boolean("mpi_required"),
  ptRequired: boolean("pt_required"),
  tensileTestRequired: boolean("tensile_test_required"),
  impactTestRequired: boolean("impact_test_required"),
  hardnessTestRequired: boolean("hardness_test_required"),
  testUnitDefinition: text("test_unit_definition"),
  samplingFrequency: text("sampling_frequency"),

  // ===== COMPLIANCE — TEST CERTIFICATE =====
  en10204Type: text("en10204_type"),                 // 2.1|2.2|3.1|3.2

  // ===== COMPLIANCE — PRESSURE / STATUTORY =====
  pedRequired: boolean("ped_required"),              // EU Pressure Equipment Directive
  ibrRequired: boolean("ibr_required"),              // Indian Boilers Regulation
  ukcaRequired: boolean("ukca_required"),            // UK Conformity Assessed
  asmeRequired: boolean("asme_required"),            // ASME Section VIII/III
  ad2000Required: boolean("ad2000_required"),        // German pressure vessel
  norsokRequired: boolean("norsok_required"),        // North Sea oil & gas
  apiRequired: boolean("api_required"),              // API 6A/11B
  rccmRequired: boolean("rccm_required"),            // French nuclear
  pesoRequired: boolean("peso_required"),            // Indian PESO

  // ===== COMPLIANCE — ENVIRONMENTAL =====
  rohsRequired: boolean("rohs_required"),            // EU RoHS
  reachRequired: boolean("reach_required"),          // EU REACH
  svhcDeclaration: boolean("svhc_declaration"),      // SVHC declaration
  elvRequired: boolean("elv_required"),              // End of Life Vehicles
  conflictMinerals3TG: boolean("conflict_minerals_3tg"), // Dodd-Frank / EU conflict minerals

  // ===== COMPLIANCE — SECTOR SPECIFIC =====
  sourServiceRequired: boolean("sour_service_required"),  // NACE MR0175 / ISO 15156
  nadcapRequired: boolean("nadcap_required"),             // Aerospace process accreditation
  naceRequired: boolean("nace_required"),                 // Corrosion / AMPP

  // ===== COMPLIANCE — EXPORT CONTROL =====
  exportControlClassification: text("export_control_classification"), // NONE|SCOMET|DUAL_USE|RESTRICTED
  exportLicenseRequired: boolean("export_license_required"),
  itarControlled: boolean("itar_controlled"),
  earControlled: boolean("ear_controlled"),

  // ===== COMPLIANCE — THIRD-PARTY WITNESS =====
  thirdPartyWitness: boolean("third_party_witness"),
  witnessAgency: text("witness_agency"),
  witnessBody: text("witness_body"),
  archiveYears: integer("archive_years"),

  // ===== AI EXTRACTION =====
  aiExtractedData: jsonb("ai_extracted_data"),       // Raw AI extraction for audit

  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertMaterialGradeSchema = createInsertSchema(materialGrades).omit({ id: true, createdAt: true });
export type InsertMaterialGrade = z.infer<typeof insertMaterialGradeSchema>;
export type MaterialGrade = typeof materialGrades.$inferSelect;

// ===== OAS: ELEMENT DEFINITIONS (master reference, seeded once) =====
export const elementDefinitions = pgTable("element_definitions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  symbol: text("symbol").notNull().unique(),          // C, Mn, Si, Cr, Mo, Ni, P, S, H, N, O, etc.
  name: text("name").notNull(),                       // "Carbon", "Manganese", etc.
  category: text("category").notNull(),               // MAJOR_ALLOYING | MINOR_ALLOYING | IMPURITY | GAS
  unit: text("unit").default("%"),                    // "%" or "ppm"
  displayOrder: integer("display_order").default(0),  // controls sort order in UI
  defaultActive: boolean("default_active").default(false), // true for C, Mn, Si, P, S
  typicalMin: decimal("typical_min", { precision: 8, scale: 4 }),
  typicalMax: decimal("typical_max", { precision: 8, scale: 4 }),
});

export const insertElementDefinitionSchema = createInsertSchema(elementDefinitions).omit({ id: true });
export type InsertElementDefinition = z.infer<typeof insertElementDefinitionSchema>;
export type ElementDefinition = typeof elementDefinitions.$inferSelect;

// ===== OAS: MATERIAL ELEMENTS (per-grade active element values) =====
export const materialElements = pgTable("material_elements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  materialGradeId: varchar("material_grade_id").notNull(),
  elementSymbol: text("element_symbol").notNull(),    // matches element_definitions.symbol
  minValue: decimal("min_value", { precision: 8, scale: 4 }),
  maxValue: decimal("max_value", { precision: 8, scale: 4 }),
  targetValue: decimal("target_value", { precision: 8, scale: 4 }),
  isActive: boolean("is_active").default(true),
  isAiSuggested: boolean("is_ai_suggested").default(false), // flagged if set by AI extraction
  aiSuggestedMin: decimal("ai_suggested_min", { precision: 8, scale: 4 }), // original AI value before user edit
  aiSuggestedMax: decimal("ai_suggested_max", { precision: 8, scale: 4 }),
});

export const insertMaterialElementSchema = createInsertSchema(materialElements).omit({ id: true });
export type InsertMaterialElement = z.infer<typeof insertMaterialElementSchema>;
export type MaterialElement = typeof materialElements.$inferSelect;

// ===== OAS: MATERIAL DOCUMENTS (PDF specs, certs, reports) =====
export const materialDocuments = pgTable("material_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  materialGradeId: varchar("material_grade_id").notNull(),
  documentType: text("document_type").notNull(),      // CUSTOMER_SPEC|CMTR|NDT_REPORT|HT_CHART|INSPECTION_REPORT|CERTIFICATE_OF_CONFORMITY|IBR_CERT|PED_CERT|OTHER
  filename: text("filename").notNull(),
  fileUrl: text("file_url").notNull(),                // App Storage URL
  fileHash: text("file_hash"),                        // SHA-256 for integrity
  uploadedBy: varchar("uploaded_by"),
  retentionPolicy: text("retention_policy"),          // e.g. "10_YEARS_PED", "CUSTOMER_CONTRACT"
  notes: text("notes"),
  uploadedAt: timestamp("uploaded_at").default(sql`now()`),
});

export const insertMaterialDocumentSchema = createInsertSchema(materialDocuments).omit({ id: true, uploadedAt: true });
export type InsertMaterialDocument = z.infer<typeof insertMaterialDocumentSchema>;
export type MaterialDocument = typeof materialDocuments.$inferSelect;

// ===== HEAT TREATMENT CONDITIONS =====
export const heatTreatmentConditions = pgTable("heat_treatment_conditions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gradeId: varchar("grade_id").notNull(),
  conditionName: text("condition_name").notNull(), // e.g., "Quenched & Tempered at 540°C", "Normalized", "Annealed"
  processDescription: text("process_description"), // Full description of the HT process
  // Process Parameters
  austenitizingTemp: integer("austenitizing_temp"), // °C
  quenchingMedium: text("quenching_medium"), // OIL, WATER, AIR, POLYMER
  temperingTemp: integer("tempering_temp"), // °C
  temperingTime: decimal("tempering_time", { precision: 5, scale: 1 }), // hours
  normalizingTemp: integer("normalizing_temp"), // °C
  annealingTemp: integer("annealing_temp"), // °C
  coolingMethod: text("cooling_method"), // AIR_COOL, FURNACE_COOL, OIL_QUENCH etc.
  // Resulting Mechanical Properties
  tensileStrengthMin: decimal("tensile_strength_min", { precision: 8, scale: 2 }),
  tensileStrengthMax: decimal("tensile_strength_max", { precision: 8, scale: 2 }),
  yieldStrengthMin: decimal("yield_strength_min", { precision: 8, scale: 2 }),
  yieldStrengthMax: decimal("yield_strength_max", { precision: 8, scale: 2 }),
  elongationMin: decimal("elongation_min", { precision: 5, scale: 2 }),
  elongationMax: decimal("elongation_max", { precision: 5, scale: 2 }),
  reductionOfAreaMin: decimal("reduction_of_area_min", { precision: 5, scale: 2 }),
  reductionOfAreaMax: decimal("reduction_of_area_max", { precision: 5, scale: 2 }),
  hardnessMin: decimal("hardness_min", { precision: 5, scale: 1 }),
  hardnessMax: decimal("hardness_max", { precision: 5, scale: 1 }),
  hardnessScale: text("hardness_scale"), // HRC, HRB, BHN
  impactValueMin: decimal("impact_value_min", { precision: 6, scale: 2 }),
  impactTestTemp: integer("impact_test_temp"),
  // Section size this applies to
  sectionSizeMin: decimal("section_size_min", { precision: 6, scale: 1 }), // mm
  sectionSizeMax: decimal("section_size_max", { precision: 6, scale: 1 }), // mm
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertHeatTreatmentConditionSchema = createInsertSchema(heatTreatmentConditions).omit({ id: true, createdAt: true });
export type InsertHeatTreatmentCondition = z.infer<typeof insertHeatTreatmentConditionSchema>;
export type HeatTreatmentCondition = typeof heatTreatmentConditions.$inferSelect;

// ===== JOMINY HARDENABILITY DATA =====
export const jominyData = pgTable("jominy_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gradeId: varchar("grade_id").notNull(),
  distanceMm: decimal("distance_mm", { precision: 5, scale: 1 }).notNull(), // Distance from quenched end in mm (1.5, 3, 5, 7, 9, 11, 13, 15, 20, 25, 30, 35, 40, 45, 50)
  hardnessHRC: decimal("hardness_hrc", { precision: 5, scale: 1 }).notNull(), // Hardness at that distance
  hardnessMin: decimal("hardness_min", { precision: 5, scale: 1 }), // Min of band if available
  hardnessMax: decimal("hardness_max", { precision: 5, scale: 1 }), // Max of band if available
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertJominyDataSchema = createInsertSchema(jominyData).omit({ id: true, createdAt: true });
export type InsertJominyData = z.infer<typeof insertJominyDataSchema>;
export type JominyData = typeof jominyData.$inferSelect;

// ===== ALTERNATIVE GRADES (Grade Equivalents) =====
export const alternativeGrades = pgTable("alternative_grades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gradeId: varchar("grade_id").notNull(), // Primary grade
  alternativeGradeId: varchar("alternative_grade_id").notNull(), // Equivalent grade
  equivalenceType: text("equivalence_type").default("EQUIVALENT"), // EQUIVALENT, SUBSTITUTE, SIMILAR
  notes: text("notes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertAlternativeGradeSchema = createInsertSchema(alternativeGrades).omit({ id: true, createdAt: true });
export type InsertAlternativeGrade = z.infer<typeof insertAlternativeGradeSchema>;
export type AlternativeGrade = typeof alternativeGrades.$inferSelect;

// ===== PRODUCTS (Forging-specific) =====
export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partNumber: text("part_number").notNull().unique(),
  mid: text("mid").unique(),
  partName: text("part_name"),
  customerId: varchar("customer_id"),
  customerPartNumber: text("customer_part_number"),
  revision: text("revision").default("0"),
  drawingNumber: text("drawing_number"),
  // Material
  materialGradeId: varchar("material_grade_id"),
  drawingMaterialGrade: text("drawing_material_grade"),
  inputWeight: decimal("input_weight", { precision: 10, scale: 3 }),
  // Weights (in kg)
  cutWeight: decimal("cut_weight", { precision: 10, scale: 4 }),
  forgedWeight: decimal("forged_weight", { precision: 10, scale: 4 }),
  finishedWeight: decimal("finished_weight", { precision: 10, scale: 4 }),
  flashWeight: decimal("flash_weight", { precision: 10, scale: 4 }),
  // Chemistry Requirements (limits for raw material verification)
  carbonMin: decimal("carbon_min", { precision: 5, scale: 3 }),
  carbonMax: decimal("carbon_max", { precision: 5, scale: 3 }),
  manganeseMin: decimal("manganese_min", { precision: 5, scale: 3 }),
  manganeseMax: decimal("manganese_max", { precision: 5, scale: 3 }),
  siliconMin: decimal("silicon_min", { precision: 5, scale: 3 }),
  siliconMax: decimal("silicon_max", { precision: 5, scale: 3 }),
  phosphorusMin: decimal("phosphorus_min", { precision: 5, scale: 3 }),
  phosphorusMax: decimal("phosphorus_max", { precision: 5, scale: 3 }),
  sulphurMin: decimal("sulphur_min", { precision: 5, scale: 3 }),
  sulphurMax: decimal("sulphur_max", { precision: 5, scale: 3 }),
  chromiumMin: decimal("chromium_min", { precision: 5, scale: 3 }),
  chromiumMax: decimal("chromium_max", { precision: 5, scale: 3 }),
  nickelMin: decimal("nickel_min", { precision: 5, scale: 3 }),
  nickelMax: decimal("nickel_max", { precision: 5, scale: 3 }),
  molybdenumMin: decimal("molybdenum_min", { precision: 5, scale: 3 }),
  molybdenumMax: decimal("molybdenum_max", { precision: 5, scale: 3 }),
  vanadiumMin: decimal("vanadium_min", { precision: 5, scale: 3 }),
  vanadiumMax: decimal("vanadium_max", { precision: 5, scale: 3 }),
  copperMin: decimal("copper_min", { precision: 5, scale: 3 }),
  copperMax: decimal("copper_max", { precision: 5, scale: 3 }),
  aluminumMin: decimal("aluminum_min", { precision: 5, scale: 3 }),
  aluminumMax: decimal("aluminum_max", { precision: 5, scale: 3 }),
  titaniumMin: decimal("titanium_min", { precision: 5, scale: 3 }),
  titaniumMax: decimal("titanium_max", { precision: 5, scale: 3 }),
  niobiumMin: decimal("niobium_min", { precision: 5, scale: 3 }),
  niobiumMax: decimal("niobium_max", { precision: 5, scale: 3 }),
  boronMin: decimal("boron_min", { precision: 5, scale: 3 }),
  boronMax: decimal("boron_max", { precision: 5, scale: 3 }),
  drawingRevision: text("drawing_revision"),
  partType: text("part_type"),
  partSubType: text("part_sub_type"),
  length: decimal("length", { precision: 10, scale: 2 }),
  width: decimal("width", { precision: 10, scale: 2 }),
  height: decimal("height", { precision: 10, scale: 2 }),
  diameter: decimal("diameter", { precision: 10, scale: 2 }),
  dimensionUnit: text("dimension_unit").default("mm"),
  cutSectionDia: decimal("cut_section_dia", { precision: 10, scale: 2 }),
  cutLength: decimal("cut_length", { precision: 10, scale: 2 }),
  forgedSectionDia: decimal("forged_section_dia", { precision: 10, scale: 2 }),
  forgedLength: decimal("forged_length", { precision: 10, scale: 2 }),
  finishedSectionDia: decimal("finished_section_dia", { precision: 10, scale: 2 }),
  finishedLength: decimal("finished_length", { precision: 10, scale: 2 }),
  cutOd: decimal("cut_od", { precision: 10, scale: 2 }),
  cutId: decimal("cut_id", { precision: 10, scale: 2 }),
  cutHeight: decimal("cut_height", { precision: 10, scale: 2 }),
  cutSide: decimal("cut_side", { precision: 10, scale: 2 }),
  cutWidth: decimal("cut_width", { precision: 10, scale: 2 }),
  forgedOd: decimal("forged_od", { precision: 10, scale: 2 }),
  forgedId: decimal("forged_id", { precision: 10, scale: 2 }),
  forgedHeight: decimal("forged_height", { precision: 10, scale: 2 }),
  forgedSide: decimal("forged_side", { precision: 10, scale: 2 }),
  forgedWidth: decimal("forged_width", { precision: 10, scale: 2 }),
  finishedOd: decimal("finished_od", { precision: 10, scale: 2 }),
  finishedId: decimal("finished_id", { precision: 10, scale: 2 }),
  finishedHeight: decimal("finished_height", { precision: 10, scale: 2 }),
  finishedSide: decimal("finished_side", { precision: 10, scale: 2 }),
  finishedWidth: decimal("finished_width", { precision: 10, scale: 2 }),
  cutSize: text("cut_size"),
  forgedSize: text("forged_size"),
  finishedSize: text("finished_size"),
  // Forging Parameters
  hammerType: text("hammer_type"), // 0.5T, 1T, 2T, 3T, 5T, etc.
  pressType: text("press_type"),
  forgingTemp: integer("forging_temp"), // Temperature in Celsius
  strokesPerPiece: integer("strokes_per_piece"),
  forgingTemperatureMin: integer("forging_temperature_min"),
  forgingTemperatureMax: integer("forging_temperature_max"),
  cycleTimeSeconds: integer("cycle_time_seconds"),
  piecesPerHour: integer("pieces_per_hour"),
  // Heat Treatment
  heatTreatmentRequired: boolean("heat_treatment_required").default(false),
  heatTreatmentType: text("heat_treatment_type"),
  hardenessMin: decimal("hardness_min", { precision: 5, scale: 1 }),
  hardenessMax: decimal("hardness_max", { precision: 5, scale: 1 }),
  hardenessUnit: text("hardness_unit").default("HRC"),
  // Pricing
  unitPrice: decimal("unit_price", { precision: 15, scale: 4 }),
  machiningPrice: decimal("machining_price", { precision: 15, scale: 4 }),
  currency: text("currency").default("INR"),
  // Costing Integration
  costingSourceVersion: integer("costing_source_version"), // Which costing version the price came from
  latestCostingPrice: decimal("latest_costing_price", { precision: 15, scale: 4 }), // Calculated price from costing
  priceOverridden: boolean("price_overridden").default(false), // True if manually overridden
  costingLastUpdated: timestamp("costing_last_updated"), // When costing was last pushed to product
  moq: integer("moq"),
  leadTimeDays: integer("lead_time_days"),
  packagingType: text("packaging_type"),
  // Die Reference
  dieId: varchar("die_id"),
  defaultDieId: varchar("default_die_id"),
  dieLifePerBatch: integer("die_life_per_batch"),
  // Quality
  criticalToQuality: boolean("critical_to_quality").default(false),
  requiresTestCertificate: boolean("requires_test_certificate").default(true),
  inspectionLevel: text("inspection_level").default("NORMAL"),
  // Documentation
  technicalSpecUrl: text("technical_spec_url"),
  drawingUrl: text("drawing_url"),
  processSheetUrl: text("process_sheet_url"),
  // Process Notes
  processNote1: text("process_note1"),
  processNote2: text("process_note2"),
  processNote3: text("process_note3"),
  manufacturingNotes: text("manufacturing_notes"),
  qualityNotes: text("quality_notes"),
  // HSN for GST
  hsnCode: text("hsn_code"),
  // Revision Tracking
  predecessorProductId: varchar("predecessor_product_id"), // Link to previous revision for traceability
  // TDC (Technical Data Card)
  tdcAttached: boolean("tdc_attached").default(false),
  tdcReference: text("tdc_reference"),
  // PPAP & Quality
  ppapLevel: integer("ppap_level"), // 1, 2, 3, 4, 5
  supplyCondition: text("supply_condition"), // e.g., "Heat Treated and Shot Blasted only"
  // Delivery Defaults
  defaultPackingType: text("default_packing_type"), // BOX, BAGS, LOOSE
  defaultDeliveryTerms: text("default_delivery_terms"), // EX_WORKS, PAID_DOOR_DELIVERY
  // Status
  status: text("status").default("ACTIVE"), // ACTIVE, INACTIVE, OBSOLETE, SUPERSEDED
  isActive: boolean("is_active").default(true),
  // Product Lifecycle Stage
  productStage: text("product_stage").default("ENQUIRY"), // ENQUIRY, SAMPLE, PPAP, PILOT, LIVE, INACTIVE, OBSOLETE
  productStageUpdatedAt: timestamp("product_stage_updated_at"),
  // Bar Shape & Weight Calculations
  barShape: text("bar_shape"), // ROUND, RCS, RECTANGLE, PIPE
  machinedWeight: decimal("machined_weight", { precision: 10, scale: 4 }),
  flashLossPercent: decimal("flash_loss_percent", { precision: 5, scale: 2 }),
  heatLossPercent: decimal("heat_loss_percent", { precision: 5, scale: 2 }),
  cuttingLoss: decimal("cutting_loss", { precision: 10, scale: 4 }),
  endBitLossPercent: decimal("end_bit_loss_percent", { precision: 5, scale: 2 }).default("5"),
  processRejectionsPercent: decimal("process_rejections_percent", { precision: 5, scale: 2 }).default("2.5"),
  grossWeight: decimal("gross_weight", { precision: 10, scale: 4 }),
  testParameters: jsonb("test_parameters"), // Per-test detailed parameters stored as JSON object keyed by test key
  // Required Documents & Alternative Sizes
  requiredDocuments: text("required_documents").array(),
  alternativeSizes: text("alternative_sizes"),
  // Testing Requirements (boolean flags)
  tensileTestRequired: boolean("tensile_test_required").default(false),
  impactTestRequired: boolean("impact_test_required").default(false),
  hardnessTestRequired: boolean("hardness_test_required").default(false),
  ultrasoundTestRequired: boolean("ultrasound_test_required").default(false),
  mpiTestRequired: boolean("mpi_test_required").default(false),
  dptTestRequired: boolean("dpt_test_required").default(false),
  cocRequired: boolean("coc_required").default(false),
  en10204Type: text("en10204_type"),
  // Testing Specifications
  hardnessTestMin: text("hardness_test_min"),
  hardnessTestMax: text("hardness_test_max"),
  hardnessTestUnit: text("hardness_test_unit").default("HRC"),
  tensileUtsMin: text("tensile_uts_min"),
  tensileUtsMax: text("tensile_uts_max"),
  tensileYieldMin: text("tensile_yield_min"),
  tensileElongationMin: text("tensile_elongation_min"),
  impactValueMin: text("impact_value_min"),
  impactUnit: text("impact_unit").default("JOULES"),
  impactTestTemp: text("impact_test_temp"),
  ultrasoundStandard: text("ultrasound_standard"),
  ultrasoundMinDefect: text("ultrasound_min_defect"),
  mpiStandard: text("mpi_standard"),
  dptStandard: text("dpt_standard"),
  // Legacy VB6 Integration
  legacyPartNo: text("legacy_part_no"), // Maps to VB6 product_master.cf_partno
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertProductSchema = createInsertSchema(products).omit({ id: true, createdAt: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

// ===== EFFECTIVE CHEMISTRY LIMITS (Override Pattern) =====
// Returns product-level overrides or falls back to material grade defaults
export type ChemistryElement = {
  element: string;
  min: string | null;
  max: string | null;
  minSource: 'product' | 'grade' | 'none'; // Where the min value comes from
  maxSource: 'product' | 'grade' | 'none'; // Where the max value comes from
};

export type EffectiveChemistryLimits = {
  productId: string;
  productPartNumber: string;
  materialGradeId: string | null;
  materialGradeCode: string | null;
  elements: ChemistryElement[];
};

// ===== PRODUCT RAW MATERIAL OPTIONS =====
export const productRmOptions = pgTable("product_rm_options", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  optionLabel: text("option_label").notNull(), // A, B, C
  isPreferred: boolean("is_preferred").default(false),
  // Bar Specification
  barShape: text("bar_shape"), // ROUND, SQUARE, HEX, FLAT, TUBE
  barDiameter: decimal("bar_diameter", { precision: 10, scale: 2 }), // mm (for round/hex)
  barWidth: decimal("bar_width", { precision: 10, scale: 2 }), // mm (for flat/square)
  barThickness: decimal("bar_thickness", { precision: 10, scale: 2 }), // mm (for flat)
  barLength: decimal("bar_length", { precision: 10, scale: 2 }), // mm (standard bar length from supplier)
  // Cut Piece
  cutLength: decimal("cut_length", { precision: 10, scale: 2 }), // mm
  cutWeight: decimal("cut_weight", { precision: 10, scale: 4 }), // kg
  cutWeightTolerance: decimal("cut_weight_tolerance", { precision: 10, scale: 4 }), // kg (+/-)
  piecesPerBar: integer("pieces_per_bar"),
  // Yield & Cost
  yieldPercent: decimal("yield_percent", { precision: 5, scale: 2 }), // %
  cuttingLossPercent: decimal("cutting_loss_percent", { precision: 5, scale: 2 }), // %
  costPerKg: decimal("cost_per_kg", { precision: 12, scale: 2 }), // INR
  estimatedCostPerPiece: decimal("estimated_cost_per_piece", { precision: 12, scale: 2 }), // INR
  // Supplier
  approvedSupplierIds: text("approved_supplier_ids"), // comma-separated party IDs
  supplierNotes: text("supplier_notes"),
  // Incoming Inspection
  incomingInspectionRequired: boolean("incoming_inspection_required").default(true),
  chemistryCheckRequired: boolean("chemistry_check_required").default(true),
  surfaceCheckRequired: boolean("surface_check_required").default(true),
  dimensionalCheckRequired: boolean("dimensional_check_required").default(true),
  heatNumberTraceability: boolean("heat_number_traceability").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertProductRmOptionSchema = createInsertSchema(productRmOptions).omit({ id: true, createdAt: true });
export type InsertProductRmOption = z.infer<typeof insertProductRmOptionSchema>;
export type ProductRmOption = typeof productRmOptions.$inferSelect;

// ===== PRODUCT PROCESS STAGES =====
export const productProcessStages = pgTable("product_process_stages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  stageType: text("stage_type").notNull(), // CUTTING, HEATING, FORGING, TRIMMING, HEAT_TREATMENT, SHOT_BLASTING, MACHINING, SURFACE_FINISHING, INSPECTION, PACKAGING_DISPATCH (or any custom type)
  stageStatus: text("stage_status").default("NOT_STARTED"), // NOT_STARTED, CONFIGURED, COMPLETE
  cycleTimeSeconds: integer("cycle_time_seconds"),
  setupTimeMinutes: integer("setup_time_minutes"),
  batchSize: integer("batch_size"),
  specialInstructions: text("special_instructions"),
  parameters: jsonb("parameters").$type<Record<string, any>>().default({}),
  sortOrder: integer("sort_order").default(0),
  deptConfirmedAt: timestamp("dept_confirmed_at"),
  deptConfirmedBy: varchar("dept_confirmed_by"),
  // APQP fields
  processNumber: integer("process_number"), // formal step ID: 10, 20, 30... auto-assigned
  flowSymbol: text("flow_symbol").default("OPERATION"), // OPERATION, INSPECTION, MOVE, STORAGE, DELAY
  specialCharacteristic: text("special_characteristic").default("NONE"), // CC, SC, NONE
  ppeRequired: jsonb("ppe_required").$type<string[]>().default([]),
  safetyNotes: text("safety_notes"),
  subcontracted: boolean("subcontracted").default(false),
  subcontractorId: varchar("subcontractor_id"),
  equipmentId: varchar("equipment_id"),
  estimatedCostPerPiece: decimal("estimated_cost_per_piece", { precision: 10, scale: 4 }),
  docStatus: text("doc_status").default("DRAFT"), // DRAFT, UNDER_REVIEW, APPROVED, OBSOLETE
  docRevision: varchar("doc_revision"),
  docApprovedBy: varchar("doc_approved_by"),
  docApprovedAt: timestamp("doc_approved_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const insertProductProcessStageSchema = createInsertSchema(productProcessStages).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProductProcessStage = z.infer<typeof insertProductProcessStageSchema>;
export type ProductProcessStage = typeof productProcessStages.$inferSelect;

// ===== PRODUCT STAGE OPERATIONS (generic sub-steps for ANY process stage) =====
export const productStageOperations = pgTable("product_stage_operations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  stageId: varchar("stage_id").notNull(), // links to product_process_stages.id - REQUIRED
  operationNumber: integer("operation_number").notNull(), // 10, 20, 30...
  operationName: text("operation_name").notNull(), // e.g. "OP10 - Rough Cut", "Pass 1 - Normalize"
  description: text("description"), // what happens in this sub-step
  machineType: text("machine_type"), // equipment type used
  machineId: text("machine_id"), // specific machine/equipment
  cycleTimeSeconds: integer("cycle_time_seconds"),
  setupTimeMinutes: integer("setup_time_minutes"),
  toolingRequired: text("tooling_required"), // tooling/die/fixture needed
  toolingId: text("tooling_id"), // link to tool inventory
  inProcessInspection: boolean("in_process_inspection").default(false),
  inspectionNotes: text("inspection_notes"),
  parameters: jsonb("parameters").$type<Record<string, any>>().default({}),
  sortOrder: integer("sort_order").default(0),
  // APQP fields — Engineering layer
  productCharacteristics: jsonb("product_characteristics").$type<Array<{id: string; featureName: string; nominal: string; tolerancePlus: string; toleranceMinus: string; unit: string; drawingCallout: string; specialChar: 'CC'|'SC'|'NONE'}>>().default([]),
  processCharacteristics: jsonb("process_characteristics").$type<Array<{id: string; parameterName: string; target: string; min: string; max: string; unit: string}>>().default([]),
  controlMethod: text("control_method"), // SPC, 100_INSPECTION, SAMPLING, VISUAL, AUTOMATED, POKAYOKE
  sampleSize: integer("sample_size"),
  sampleFrequency: text("sample_frequency"), // FIRST_OFF, EVERY_5TH, EVERY_10TH, HOURLY, PER_BATCH, 100_PERCENT, CONTINUOUS
  measurementDevice: text("measurement_device"),
  reactionPlan: text("reaction_plan"),
  responsibleRole: text("responsible_role"),
  workInstructionSteps: jsonb("work_instruction_steps").$type<Array<{stepNumber: number; instruction: string; criticalNote: string; warningLevel: 'INFO'|'CAUTION'|'WARNING'}>>().default([]),
  ppeRequired: jsonb("ppe_required").$type<string[]>().default([]),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertProductStageOperationSchema = createInsertSchema(productStageOperations).omit({ id: true, createdAt: true });
export type InsertProductStageOperation = z.infer<typeof insertProductStageOperationSchema>;
export type ProductStageOperation = typeof productStageOperations.$inferSelect;

// ===== PRODUCT PFMEA (AIAG-VDA 2019 harmonised) =====
export const productPfmea = pgTable("product_pfmea", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  stageId: varchar("stage_id"), // links to productProcessStages.id
  stageOpId: varchar("stage_op_id"), // links to productStageOperations.id (nullable for stage-level entries)
  processFunction: text("process_function"),
  potentialFailureMode: text("potential_failure_mode").notNull(),
  potentialEffect: text("potential_effect"),
  severity: integer("severity"), // 1-10
  specialCharacteristic: text("special_characteristic").default("NONE"), // CC, SC, NONE
  potentialCause: text("potential_cause"),
  occurrence: integer("occurrence"), // 1-10
  preventionControls: text("prevention_controls"),
  detectionControls: text("detection_controls"),
  detection: integer("detection"), // 1-10
  actionPriority: text("action_priority"), // H, M, L — computed from S/O/D
  recommendedAction: text("recommended_action"),
  responsiblePerson: text("responsible_person"),
  targetDate: date("target_date"),
  actionsCompleted: text("actions_completed"),
  newSeverity: integer("new_severity"),
  newOccurrence: integer("new_occurrence"),
  newDetection: integer("new_detection"),
  newActionPriority: text("new_action_priority"),
  isFromLibrary: boolean("is_from_library").default(false),
  sortOrder: integer("sort_order").default(0),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertProductPfmeaSchema = createInsertSchema(productPfmea).omit({ id: true, createdAt: true });
export type InsertProductPfmea = z.infer<typeof insertProductPfmeaSchema>;
export type ProductPfmea = typeof productPfmea.$inferSelect;

// ===== APQP DOC REVISIONS (Revision History & Audit Trail) =====
export const apqpDocRevisions = pgTable("apqp_doc_revisions", {
  id: serial("id").primaryKey(),
  productId: varchar("product_id").notNull(),
  stageId: integer("stage_id").notNull(),
  changedBy: varchar("changed_by").notNull(),
  changedAt: timestamp("changed_at").defaultNow().notNull(),
  fromStatus: varchar("from_status"),
  toStatus: varchar("to_status"),
  revisionNote: text("revision_note"),
  revisionNumber: varchar("revision_number"),
});
export const insertApqpDocRevisionSchema = createInsertSchema(apqpDocRevisions).omit({ id: true, changedAt: true });
export type InsertApqpDocRevision = z.infer<typeof insertApqpDocRevisionSchema>;
export type ApqpDocRevision = typeof apqpDocRevisions.$inferSelect;

// Backward compatibility aliases
export const productMachiningOperations = productStageOperations;
export const insertProductMachiningOperationSchema = insertProductStageOperationSchema;
export type InsertProductMachiningOperation = InsertProductStageOperation;
export type ProductMachiningOperation = ProductStageOperation;

// ===== PRODUCT STAGE TOOLING =====
export const productStageTooling = pgTable("product_stage_tooling", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  stageId: varchar("stage_id"), // links to product_process_stages.id
  machiningOperationId: varchar("machining_operation_id"), // links to product_stage_operations.id (stageOperationId - column name kept for DB compat)
  toolType: text("tool_type"), // DIE, INSERT, HOLDER, DRILL, TAP, FIXTURE, GAUGE, BLADE, MEDIA, CONSUMABLE
  toolId: text("tool_id"), // reference to tool inventory
  toolName: text("tool_name").notNull(),
  toolSpecification: text("tool_specification"), // detailed spec (e.g. CNMG120408-PM4)
  quantity: integer("quantity").default(1),
  notes: text("notes"),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertProductStageToolingSchema = createInsertSchema(productStageTooling).omit({ id: true, createdAt: true });
export type InsertProductStageTooling = z.infer<typeof insertProductStageToolingSchema>;
export type ProductStageTooling = typeof productStageTooling.$inferSelect;

// ===== PROCESS STAGE PARAMETER TYPES =====
export interface CuttingParams {
  cuttingMethod?: string; // BANDSAW, SHEARING, GAS_CUT, PLASMA, ABRASIVE, CIRCULAR_SAW
  bladeType?: string;
  cutLengthTarget?: number; // mm
  cutLengthTolerancePlus?: number; // mm
  cutLengthToleranceMinus?: number; // mm
  cutWeightTarget?: number; // kg
  cutWeightTolerancePlus?: number; // kg
  cutWeightToleranceMinus?: number; // kg
  chamferRequired?: boolean;
  chamferAngle?: number; // degrees
  chamferLength?: number; // mm
  deburringRequired?: boolean;
  piecesPerBar?: number;
  cuttingSpeed?: number; // m/min
  feedRate?: number; // mm/rev
}

export interface HeatingParams {
  furnaceType?: string; // INDUCTION, GAS_FIRED, ROTARY_HEARTH, PUSHER, BOX, WALKING_BEAM
  heatingTempMin?: number; // deg C
  heatingTempMax?: number; // deg C
  soakTimeMinutes?: number;
  atmosphere?: string; // OPEN, PROTECTIVE, INERT, NITROGEN
  maxBatchSize?: number;
  loadingPattern?: string; // description of how pieces are loaded
  scaleLossPercent?: number;
  descalingMethod?: string; // WATER_JET, MECHANICAL, AIR_BLAST, NONE
  preheatingRequired?: boolean;
  preheatTemp?: number; // deg C
  preheatTime?: number; // minutes
  thermocouplePosn?: string; // where thermocouple is placed
  temperatureUniformity?: number; // +/- deg C tolerance
}

export interface ForgingParams {
  equipmentType?: string; // HAMMER, PRESS, UPSET, RING_ROLLING, SCREW_PRESS
  equipmentCapacity?: string; // e.g., "1600T", "3T hammer"
  numberOfBlows?: number;
  numberOfStages?: number; // e.g., buster + blocker + finisher
  preFormRequired?: boolean;
  preFormDieId?: string;
  finishDieId?: string;
  forgingTempMin?: number; // deg C
  forgingTempMax?: number; // deg C
  flashExpected?: boolean;
  estimatedFlashWeightKg?: number;
  lubricantType?: string; // GRAPHITE, GLASS, SAWDUST, MoS2, NONE
  lubricantApplication?: string; // SPRAY, DIP, MANUAL
  grainFlowDirection?: string; // along axis, perpendicular, etc.
  draftAngleDegrees?: number;
  ejectionMethod?: string; // KNOCKOUT, MANUAL, AIR
  billetOrientation?: string; // VERTICAL, HORIZONTAL
  forgedWeightKg?: number;
  partsPerStroke?: number;
  drawingReference?: string;
  simulationVideoRef?: string;
  actualForgingVideoRef?: string;
  simulationStudyNotes?: string;
}

export interface TrimmingParams {
  trimmingType?: string; // HOT, COLD
  trimPressType?: string; // MECHANICAL, HYDRAULIC
  trimPressTonnage?: number;
  trimDieId?: string;
  trimWeightToleranceKg?: number;
  coiningRequired?: boolean;
  coiningDieId?: string;
  coiningForce?: number; // tons
  sizingRequired?: boolean;
  pierceRequired?: boolean;
  piercePunchId?: string;
  flashRemovalMethod?: string; // TRIM_DIE, GRINDING, BOTH
}

export interface HtCycle {
  cycleType: string; // NORMALISE, HARDEN, QUENCH, TEMPER, ANNEAL, STRESS_RELIEVE, CARBURISE, NITRIDE, INDUCTION_HARDEN
  temperature?: number; // deg C
  holdTimeMinutes?: number;
  coolingMethod?: string; // AIR, FORCED_AIR, OIL, WATER, POLYMER, BRINE, FURNACE_COOL, SALT_BATH, FAN
  totalTimeMinutes?: number;
  notes?: string;
}

export interface HeatTreatmentParams {
  cycles?: HtCycle[];
  htType?: string; // NORMALIZE, QUENCH_TEMPER, ANNEAL, STRESS_RELIEVE, CARBURIZE, NITRIDE, INDUCTION_HARDEN, THROUGH_HARDEN
  // Cycle 1: Normalise
  normaliseEnabled?: boolean;
  normalizeTemp?: number; // deg C
  normalizeHoldTimeMinutes?: number;
  normalizeCooling?: string; // AIR, FORCED_AIR, FAN, FURNACE_COOL
  normaliseTime?: number; // total time in minutes
  // Cycle 2: Harden (Austenitize)
  hardenEnabled?: boolean;
  austenitizeTemp?: number; // deg C
  austenitizeHoldTimeMinutes?: number;
  hardenCooling?: string; // OIL, WATER, AIR, POLYMER, BRINE
  hardenTime?: number; // total time in minutes
  // Cycle 3: Quench
  quenchEnabled?: boolean;
  quenchMedium?: string; // OIL, WATER, POLYMER, AIR, BRINE, SALT_BATH
  quenchTankTemp?: number; // deg C
  quenchAgitation?: number;
  quenchTime?: number; // total time in minutes
  // Cycle 4: Temper
  temperEnabled?: boolean;
  temperTemp?: number; // deg C
  temperHoldTimeMinutes?: number;
  temperCooling?: string; // AIR, WATER, OIL, FURNACE_COOL
  temperTime?: number; // total time in minutes
  doubleTemperingRequired?: boolean;
  // Annealing (legacy)
  annealTemp?: number; // deg C
  annealHoldTimeMinutes?: number;
  annealCooling?: string; // FURNACE_COOL, AIR
  annealCoolingRate?: number; // deg C per hour
  // Targets
  hardnessTargetMin?: number;
  hardnessTargetMax?: number;
  hardnessScale?: string; // HRC, HRB, BHN, HV
  yieldStrengthMin?: number; // MPa
  tensileStrengthMin?: number; // MPa
  elongationMin?: number; // %
  caseDepthMin?: number; // mm (for case hardening)
  caseDepthMax?: number; // mm
  // Furnace
  furnaceType?: string; // PIT, BOX, CONTINUOUS, BELL, VACUUM, SALT_BATH
  maxLoadKg?: number;
  loadingInstructions?: string;
  // Post-HT
  postHtStraightening?: boolean;
  postHtStressRelief?: boolean;
  postHtCleaning?: string;
}

export interface ShotBlastingParams {
  mediaType?: string; // STEEL_SHOT, STEEL_GRIT, GLASS_BEAD, ALUMINA, GARNET
  mediaSize?: string; // S230, S330, etc.
  intensity?: string; // e.g., "0.15-0.20A"
  almenStripType?: string; // A, N, C
  coveragePercent?: number;
  surfaceFinishTarget?: string; // Ra value target
  durationMinutes?: number;
  machineType?: string; // TUMBLE, TABLE, HANGER, CONTINUOUS
  maskingRequired?: boolean;
  maskingDetails?: string;
  postBlastCleaning?: string; // AIR_BLOW, WASH, NONE
}

export interface MachiningParams {
  totalCycleTimeSeconds?: number;
  numberOfOperations?: number;
  coolantType?: string; // FLOOD, MIST, DRY, MQL
  fixtureNotes?: string;
  qualityCheckpoints?: string;
  subcontracted?: boolean;
  preferredVendor?: string;
  machiningAllowanceMm?: number; // extra material left for machining
}

export interface SurfaceFinishingParams {
  finishType?: string; // ZINC_PLATING, PHOSPHATING, PAINTING, BLACK_OXIDE, CHROME, NICKEL, POWDER_COATING, ANODIZING, PASSIVATION, OILING
  specReference?: string; // e.g., IS 1573, ASTM B633
  thicknessMinMicrons?: number;
  thicknessMaxMicrons?: number;
  colorCode?: string;
  appearance?: string; // BRIGHT, MATTE, SATIN
  pretreatmentRequired?: string; // DEGREASING, PICKLING, SAND_BLAST
  subcontracted?: boolean;
  preferredVendor?: string;
  cureTemp?: number; // deg C (for powder coating/painting)
  cureTimeMinutes?: number;
  saltSprayHours?: number; // corrosion test requirement
}

export interface InspectionParams {
  // Dimensional
  dimensionalInspectionRequired?: boolean;
  dimensionalMethod?: string; // CMM, MANUAL, OPTICAL, PROFILE_PROJECTOR
  dimensionalFrequency?: string; // EVERY_PIECE, FIRST_OFF, SAMPLE, AQL
  // Hardness
  hardnessTestRequired?: boolean;
  hardnessMethod?: string; // ROCKWELL, BRINELL, VICKERS
  hardnessLocation?: string; // where on the part to test
  hardnessFrequency?: string;
  // NDT
  ndtRequired?: boolean;
  ndtMethod?: string; // MPI, UT, RT, DPT, EDDY_CURRENT
  ndtAcceptanceCriteria?: string;
  ndtFrequency?: string; // EVERY_PIECE, SAMPLE, PER_HEAT
  // Destructive
  destructiveTestRequired?: boolean;
  destructiveTestTypes?: string; // TENSILE, IMPACT, BEND, METALLOGRAPHY
  destructiveFrequency?: string; // PER_HEAT, PER_LOT, PER_ORDER
  // Certificates
  testCertificateRequired?: boolean;
  certType?: string; // EN10204_3.1, EN10204_3.2, MILL_CERT
  certContents?: string; // what must be on the cert
  // Sampling
  sampleSize?: string;
  inspectionLevel?: string; // NORMAL, TIGHTENED, REDUCED
  aqlLevel?: string; // 0.65, 1.0, 1.5, 2.5, 4.0
  customerSpecificRequirements?: string;
}

export type ProductMarkingParams = {
  markingMethod?: string;
  markingContent?: string;
  markingLocation?: string;
  markingStandard?: string;
  customerSpecificMarking?: string;
  logoRequired?: boolean;
  heatNumberMarking?: boolean;
  partNumberMarking?: boolean;
  dateCodeRequired?: boolean;
  traceabilityCodeRequired?: boolean;
  markingVerification?: string;
};

export interface PackagingDispatchParams {
  packagingType?: string; // BOX, WOODEN_CRATE, PALLET, BULK, CUSTOM
  innerPackaging?: string; // VCI_PAPER, POLY_BAG, FOAM, OIL_COATING, RUST_PREVENTIVE, NONE
  quantityPerPackage?: number;
  netWeightPerPackageKg?: number;
  grossWeightPerPackageKg?: number;
  boxDimensionsLxWxH?: string; // mm
  palletPattern?: string; // e.g., "4x5 boxes per layer, 3 layers"
  labelingRequirements?: string; // barcode, part info, heat number
  markingOnPart?: string; // e.g., "Stamp heat no. on OD face"
  specialHandling?: string;
  preservationMethod?: string; // OIL, VCI, DRY, NITROGEN
  shelfLifeDays?: number;
  dispatchDocuments?: string; // Invoice, Packing List, TC, CoC, etc.
  maxStackHeight?: number; // for storage
  hazmatClassification?: string;
}

// All stage parameter types mapped by stage type
export interface RmPurchaseParams {
  barShape?: string;
  barDiameter?: number;
  barWidth?: number;
  barThickness?: number;
  standardBarLength?: number;
  materialSpecification?: string;
  surfaceCondition?: string;
  incomingInspection?: string;
  heatNumberRequired?: boolean;
  testCertificateRequired?: boolean;
  certType?: string;
  approvedSources?: string;
  alternativeMaterials?: string;
}

export type StageParameterTypes = {
  RM_PURCHASE: RmPurchaseParams;
  CUTTING: CuttingParams;
  HEATING: HeatingParams;
  FORGING: ForgingParams;
  TRIMMING: TrimmingParams;
  HEAT_TREATMENT: HeatTreatmentParams;
  SHOT_BLASTING: ShotBlastingParams;
  MACHINING: MachiningParams;
  SURFACE_FINISHING: SurfaceFinishingParams;
  PRODUCT_MARKING: ProductMarkingParams;
  INSPECTION: InspectionParams;
  PACKAGING_DISPATCH: PackagingDispatchParams;
};

export const PROCESS_STAGE_ORDER = [
  'RM_PURCHASE', 'CUTTING', 'FORGING', 'HEAT_TREATMENT',
  'SHOT_BLASTING', 'SHOT_PEENING', 'ACID_PICKLING', 'FETTLING', 'MACHINING', 'SURFACE_FINISHING', 'PRODUCT_MARKING', 'INSPECTION', 'PACKAGING_DISPATCH'
] as const;

export const PROCESS_STAGE_LABELS: Record<string, string> = {
  RM_PURCHASE: 'RM Purchase',
  CUTTING: 'Cutting',
  FORGING: 'Forging',
  HEAT_TREATMENT: 'Heat Treatment',
  SHOT_BLASTING: 'Shot Blasting',
  SHOT_PEENING: 'Shot Peening',
  ACID_PICKLING: 'Acid Pickling',
  FETTLING: 'Fettling',
  MACHINING: 'Machining',
  SURFACE_FINISHING: 'Surface Treatment',
  PRODUCT_MARKING: 'Product Marking / Identification',
  INSPECTION: 'Inspection & Testing',
  PACKAGING_DISPATCH: 'Packaging & Dispatch',
};

// ===== CUSTOM TOOL CATEGORIES =====
export const customToolCategories = pgTable("custom_tool_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryCode: text("category_code").notNull().unique(),
  categoryName: text("category_name").notNull(),
  description: text("description"),
  lifeUnit: text("life_unit").default("CYCLES"),
  icon: text("icon"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertCustomToolCategorySchema = createInsertSchema(customToolCategories).omit({ id: true, createdAt: true });
export type InsertCustomToolCategory = z.infer<typeof insertCustomToolCategorySchema>;
export type CustomToolCategory = typeof customToolCategories.$inferSelect;

// ===== DIES (Tooling) =====
export const dies = pgTable("dies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dieCode: text("die_code").notNull().unique(),
  dieName: text("die_name").notNull(),
  toolCategory: text("tool_category").notNull().default("FORGING_DIE"),
  productId: varchar("product_id"),
  customerId: varchar("customer_id"),
  // Ownership
  ownership: text("ownership").notNull().default("OMMI"), // OMMI, CUSTOMER
  // Die Details
  dieType: text("die_type").notNull(), // TOP, BOTTOM, PUNCH, TRIM, UPSET, RING_ROLL
  dieMaterial: text("die_material"), // H13, DIN 2714, etc.
  dieHardness: text("die_hardness"), // HRC value
  // Dimensions
  topDieHeight: decimal("top_die_height", { precision: 8, scale: 2 }),
  bottomDieHeight: decimal("bottom_die_height", { precision: 8, scale: 2 }),
  impressionDepth: decimal("impression_depth", { precision: 8, scale: 2 }),
  numberOfSinks: integer("number_of_sinks").default(1),
  piecesPerSink: integer("pieces_per_sink").default(1),
  dieWeight: decimal("die_weight", { precision: 10, scale: 2 }),
  draftAngle: decimal("draft_angle", { precision: 5, scale: 2 }),
  innerDraftAngle: decimal("inner_draft_angle", { precision: 5, scale: 2 }),
  outerDraftAngle: decimal("outer_draft_angle", { precision: 5, scale: 2 }),
  // Forging Parameters
  forgeType: text("forge_type"), // HOT, WARM, COLD
  cavities: integer("cavities").default(1),
  flashLandWidth: decimal("flash_land_width", { precision: 8, scale: 2 }),
  preheatingRequired: boolean("preheating_required").default(false),
  preheatingTemp: integer("preheating_temp"),
  preheatingTime: integer("preheating_time"),
  lubricationType: text("lubrication_type"), // GRAPHITE, WATER_BASED, OIL_BASED, DRY
  // Design Files & Drawings
  customerDrawingNumber: text("customer_drawing_number"),
  customerDrawingRev: text("customer_drawing_rev"),
  internalDrawingNumber: text("internal_drawing_number"),
  cadFilePath: text("cad_file_path"),
  camFilePath: text("cam_file_path"),
  // Tolerances (JSONB)
  tolerances: jsonb("tolerances"),
  cornerRadii: jsonb("corner_radii"),
  // PPAP Status
  ppapStatus: text("ppap_status"), // NOT_REQUIRED, PENDING, SUBMITTED, APPROVED
  ppapLevel: integer("ppap_level"),
  firstArticleDate: date("first_article_date"),
  // Die Set Linkage
  dieSetId: varchar("die_set_id"),
  diePosition: text("die_position"), // TOP, BOTTOM, LEFT, RIGHT
  // Life Tracking
  designedLife: integer("designed_life").default(0), // Total shots designed for
  currentShots: integer("current_shots").default(0), // Shots used
  remainingLifePercent: decimal("remaining_life_percent", { precision: 5, scale: 2 }).default("100"),
  avgShotsPerRun: integer("avg_shots_per_run"),
  wearPatternNotes: text("wear_pattern_notes"),
  // Life Thresholds
  warningThreshold: integer("warning_threshold").default(80),
  criticalThreshold: integer("critical_threshold").default(95),
  // Regrind/Repair
  maxRegrindCount: integer("max_regrind_count"),
  currentRegrindCount: integer("current_regrind_count").default(0),
  // Cost
  dieCost: decimal("die_cost", { precision: 15, scale: 2 }),
  repairCount: integer("repair_count").default(0),
  // Condition & Regrind Intelligence
  conditionGrade: text("condition_grade"), // A_EXCELLENT | B_GOOD | C_FAIR | D_POOR | F_SCRAP
  regrindLifeReduction: integer("regrind_life_reduction").default(20), // % of designedLife lost per regrind
  // Status
  status: text("status").default("AVAILABLE"), // AVAILABLE, IN_USE, REPAIR, UNDER_REPAIR, REGRIND, CONDEMNED
  currentLocationId: varchar("current_location_id"),
  currentWorkCenterId: varchar("current_work_center_id"),
  // Dates
  developmentDate: date("development_date"),
  lastRepairDate: date("last_repair_date"),
  lastUsedDate: timestamp("last_used_date"),
  condemnedDate: date("condemned_date"),
  maxCavityDepthTop: decimal("max_cavity_depth_top", { precision: 8, scale: 2 }),
  maxCavityDepthBottom: decimal("max_cavity_depth_bottom", { precision: 8, scale: 2 }),
  ppapDrawings: jsonb("ppap_drawings"),
  dieSetLinks: jsonb("die_set_links"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertDieSchema = createInsertSchema(dies).omit({ id: true, createdAt: true });
export type InsertDie = z.infer<typeof insertDieSchema>;
export type Die = typeof dies.$inferSelect;

// ===== DIE SETS =====
export const dieSets = pgTable("die_sets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  setCode: text("set_code").notNull().unique(),
  setName: text("set_name").notNull(),
  productId: varchar("product_id"),
  customerId: varchar("customer_id"),
  description: text("description"),
  setType: text("set_type"), // MATCHED_PAIR, PROGRESSIVE, MULTI_CAVITY
  status: text("status").default("ACTIVE"), // ACTIVE, INACTIVE, SCRAPPED
  notes: text("notes"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertDieSetSchema = createInsertSchema(dieSets).omit({ id: true, createdAt: true });
export type InsertDieSet = z.infer<typeof insertDieSetSchema>;
export type DieSet = typeof dieSets.$inferSelect;

// ===== DIE COMPONENTS =====
export const dieComponents = pgTable("die_components", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dieId: varchar("die_id").notNull(),
  componentCode: text("component_code").notNull(),
  componentName: text("component_name").notNull(),
  componentType: text("component_type").notNull(), // INSERT, RING, KNOCKOUT, GUIDE_PIN, GUIDE_BUSH, SPRING, BOLSTER, SHOE, EJECTOR
  materialGrade: text("material_grade"),
  quantity: integer("quantity").default(1),
  position: text("position"),
  isWearPart: boolean("is_wear_part").default(false),
  expectedLife: integer("expected_life"),
  currentLife: integer("current_life").default(0),
  lastReplacedDate: date("last_replaced_date"),
  status: text("status").default("ACTIVE"), // ACTIVE, WORN, REPLACED
  notes: text("notes"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertDieComponentSchema = createInsertSchema(dieComponents).omit({ id: true, createdAt: true });
export type InsertDieComponent = z.infer<typeof insertDieComponentSchema>;
export type DieComponent = typeof dieComponents.$inferSelect;

// ===== DIE SHOT LOGS =====
export const dieShotLogs = pgTable("die_shot_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dieId: varchar("die_id").notNull(),
  logDate: timestamp("log_date").notNull().default(sql`now()`),
  workCenterId: varchar("work_center_id"),
  jobCardId: varchar("job_card_id"),
  productionOrderId: varchar("production_order_id"),
  productId: varchar("product_id"),
  operatorId: varchar("operator_id"),
  shiftId: varchar("shift_id"),
  shotsProduced: integer("shots_produced").notNull().default(0),
  goodParts: integer("good_parts").default(0),
  rejectParts: integer("reject_parts").default(0),
  startShotCount: integer("start_shot_count").default(0),
  endShotCount: integer("end_shot_count").default(0),
  mountTime: timestamp("mount_time"),
  dismountTime: timestamp("dismount_time"),
  source: text("source").default("MANUAL"), // MANUAL, MES_AUTO, SENSOR
  // Forging parameters — per spec §18.2, high impact on die life prediction
  forgingTemp: integer("forging_temp"), // Billet temperature °C at forging
  pressForce: decimal("press_force", { precision: 8, scale: 2 }), // Average press tonnage during run
  // Post-dismount inspection
  conditionAtDismount: text("condition_at_dismount"), // A_EXCELLENT | B_GOOD | C_FAIR | D_POOR | F_SCRAP
  inspectionDecision: text("inspection_decision"), // RETURN_TO_POOL | SEND_REGRIND | SEND_REPAIR | CONDEMN
  notes: text("notes"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertDieShotLogSchema = createInsertSchema(dieShotLogs).omit({ id: true, createdAt: true });
export type InsertDieShotLog = z.infer<typeof insertDieShotLogSchema>;
export type DieShotLog = typeof dieShotLogs.$inferSelect;

// ===== BILL OF MATERIALS =====
export const billOfMaterials = pgTable("bill_of_materials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  lineNumber: integer("line_number").notNull(),
  componentType: text("component_type").notNull(),
  materialId: varchar("material_id"),
  description: text("description").notNull(),
  quantity: decimal("quantity", { precision: 15, scale: 4 }).notNull(),
  uom: text("uom").notNull(),
  scrapFactor: decimal("scrap_factor", { precision: 5, scale: 2 }).default("0"),
  isPhantom: boolean("is_phantom").default(false),
  remarks: text("remarks"),
  isActive: boolean("is_active").default(true),
  sourceType: text("source_type").default("MANUAL"),
  setupSheetItemId: varchar("setup_sheet_item_id"),
  routingOperationId: varchar("routing_operation_id"),
  unitRate: decimal("unit_rate", { precision: 10, scale: 2 }),
  totalCost: decimal("total_cost", { precision: 15, scale: 2 }),
});

export const insertBillOfMaterialSchema = createInsertSchema(billOfMaterials).omit({ id: true });
export type InsertBillOfMaterial = z.infer<typeof insertBillOfMaterialSchema>;
export type BillOfMaterial = typeof billOfMaterials.$inferSelect;

// ===== ROUTING OPERATIONS =====
export const routingOperations = pgTable("routing_operations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  operationNumber: integer("operation_number").notNull(),
  operationName: text("operation_name").notNull(),
  operationType: text("operation_type").notNull(),
  workCenterId: varchar("work_center_id"),
  setupTimeMinutes: integer("setup_time_minutes").default(0),
  cycleTimeSeconds: integer("cycle_time_seconds"),
  waitTimeMinutes: integer("wait_time_minutes").default(0),
  moveTimeMinutes: integer("move_time_minutes").default(0),
  dieRequired: boolean("die_required").default(false),
  dieId: varchar("die_id"),
  operatorSkillLevel: text("operator_skill_level"),
  inspectionRequired: boolean("inspection_required").default(false),
  inspectionType: text("inspection_type"),
  instructions: text("instructions"),
  safetyNotes: text("safety_notes"),
  isActive: boolean("is_active").default(true),
  processCategory: text("process_category"),
  stageNumber: integer("stage_number").default(1),
  toolType: text("tool_type"),
  toolName: text("tool_name"),
  subcontracted: boolean("subcontracted").default(false),
  subcontractorId: varchar("subcontractor_id"),
  surfaceFinishType: text("surface_finish_type"),
  processParameters: text("process_parameters"),
  estimatedCostPerPiece: decimal("estimated_cost_per_piece", { precision: 10, scale: 2 }),
});

export const insertRoutingOperationSchema = createInsertSchema(routingOperations).omit({ id: true });
export type InsertRoutingOperation = z.infer<typeof insertRoutingOperationSchema>;
export type RoutingOperation = typeof routingOperations.$inferSelect;

// ===== PRODUCT SETUP SHEETS =====
export const productSetupSheets = pgTable("product_setup_sheets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  processCategory: text("process_category").notNull(),
  revision: text("revision").default("1"),
  status: text("status").default("DRAFT"),
  machineId: varchar("machine_id"),
  machineName: text("machine_name"),
  primaryToolId: varchar("primary_tool_id"),
  primaryToolName: text("primary_tool_name"),
  setupInstructions: text("setup_instructions"),
  safetyInstructions: text("safety_instructions"),
  qualityCheckpoints: text("quality_checkpoints"),
  estimatedSetupTimeMin: integer("estimated_setup_time_min"),
  estimatedCycleTimeSec: integer("estimated_cycle_time_sec"),
  operatorNotes: text("operator_notes"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
  isActive: boolean("is_active").default(true),
});

export const insertProductSetupSheetSchema = createInsertSchema(productSetupSheets).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProductSetupSheet = z.infer<typeof insertProductSetupSheetSchema>;
export type ProductSetupSheet = typeof productSetupSheets.$inferSelect;

// ===== SETUP SHEET ITEMS =====
export const setupSheetItems = pgTable("setup_sheet_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  setupSheetId: varchar("setup_sheet_id").notNull(),
  itemType: text("item_type").notNull(),
  itemName: text("item_name").notNull(),
  itemCode: text("item_code"),
  description: text("description"),
  quantityPerPiece: decimal("quantity_per_piece", { precision: 10, scale: 4 }),
  quantityPerBatch: decimal("quantity_per_batch", { precision: 10, scale: 4 }),
  uom: text("uom").notNull(),
  unitRate: decimal("unit_rate", { precision: 10, scale: 2 }),
  estimatedCostPerPiece: decimal("estimated_cost_per_piece", { precision: 10, scale: 2 }),
  supplierId: varchar("supplier_id"),
  supplierName: text("supplier_name"),
  isActive: boolean("is_active").default(true),
  remarks: text("remarks"),
});

export const insertSetupSheetItemSchema = createInsertSchema(setupSheetItems).omit({ id: true });
export type InsertSetupSheetItem = z.infer<typeof insertSetupSheetItemSchema>;
export type SetupSheetItem = typeof setupSheetItems.$inferSelect;

// ===== INSPECTION CHARACTERISTICS =====
export const inspectionCharacteristics = pgTable("inspection_characteristics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  characteristicNumber: integer("characteristic_number").notNull(),
  characteristicName: text("characteristic_name").notNull(),
  characteristicType: text("characteristic_type").notNull(),
  nominalValue: decimal("nominal_value", { precision: 15, scale: 4 }),
  upperLimit: decimal("upper_limit", { precision: 15, scale: 4 }),
  lowerLimit: decimal("lower_limit", { precision: 15, scale: 4 }),
  uom: text("uom"),
  inspectionMethod: text("inspection_method"),
  sampleSize: integer("sample_size"),
  aqlLevel: text("aql_level"),
  isCritical: boolean("is_critical").default(false),
  isMajor: boolean("is_major").default(false),
  requiresRecording: boolean("requires_recording").default(true),
  measuringEquipment: text("measuring_equipment"),
  gaugeName: text("gauge_name"),
  remarks: text("remarks"),
  isActive: boolean("is_active").default(true),
});

export const insertInspectionCharacteristicSchema = createInsertSchema(inspectionCharacteristics).omit({ id: true });
export type InsertInspectionCharacteristic = z.infer<typeof insertInspectionCharacteristicSchema>;
export type InspectionCharacteristic = typeof inspectionCharacteristics.$inferSelect;

// ===== CUSTOMER PRODUCT SETTINGS =====
export const customerProductSettings = pgTable("customer_product_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull(),
  productId: varchar("product_id").notNull(),
  customerPartNumber: text("customer_part_number"),
  customerDrawingNumber: text("customer_drawing_number"),
  customerRevision: text("customer_revision"),
  agreedPrice: decimal("agreed_price", { precision: 15, scale: 2 }),
  priceCurrency: text("price_currency").default("INR"),
  priceValidFrom: date("price_valid_from"),
  priceValidTo: date("price_valid_to"),
  deliveryLeadTimeDays: integer("delivery_lead_time_days"),
  preferredPackaging: text("preferred_packaging"),
  labelingRequirements: text("labeling_requirements"),
  specialInspectionRequired: boolean("special_inspection_required").default(false),
  specialInspectionNotes: text("special_inspection_notes"),
  testCertificateFormat: text("test_certificate_format"),
  requiresPPAP: boolean("requires_ppap").default(false),
  ppapLevel: integer("ppap_level"),
  ppapStatus: text("ppap_status"),
  approvalStatus: text("approval_status").default("PENDING"),
  approvedDate: date("approved_date"),
  remarks: text("remarks"),
  isActive: boolean("is_active").default(true),
});

export const insertCustomerProductSettingSchema = createInsertSchema(customerProductSettings).omit({ id: true });
export type InsertCustomerProductSetting = z.infer<typeof insertCustomerProductSettingSchema>;
export type CustomerProductSetting = typeof customerProductSettings.$inferSelect;

// ===== UNITS OF MEASURE =====
export const uoms = pgTable("uoms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  uomCode: text("uom_code").notNull().unique(),
  uomName: text("uom_name").notNull(),
  uomType: text("uom_type").notNull(), // QUANTITY, WEIGHT, LENGTH, VOLUME, TIME
  baseUom: boolean("base_uom").default(false),
  isActive: boolean("is_active").default(true),
});

// ===== UOM CONVERSIONS =====
export const uomConversions = pgTable("uom_conversions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromUomId: varchar("from_uom_id").notNull(),
  toUomId: varchar("to_uom_id").notNull(),
  conversionFactor: decimal("conversion_factor", { precision: 15, scale: 6 }).notNull(),
});

// ===== CURRENCIES =====
export const currencies = pgTable("currencies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  currencyCode: text("currency_code").notNull().unique(),
  currencyName: text("currency_name").notNull(),
  symbol: text("symbol"),
  decimalPlaces: integer("decimal_places").default(2),
  isBaseCurrency: boolean("is_base_currency").default(false),
  isActive: boolean("is_active").default(true),
});

// ===== EXCHANGE RATES =====
export const exchangeRates = pgTable("exchange_rates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromCurrencyId: varchar("from_currency_id").notNull(),
  toCurrencyId: varchar("to_currency_id").notNull(),
  effectiveDate: date("effective_date").notNull(),
  rate: decimal("rate", { precision: 15, scale: 6 }).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// ===== DOCUMENT NUMBERING SERIES =====
export const documentSeries = pgTable("document_series", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  plantId: varchar("plant_id"),
  documentType: text("document_type").notNull(), // PO, SO, GRN, INVOICE, WORK_ORDER, JOB_CARD, etc.
  prefix: text("prefix").notNull(),
  suffix: text("suffix"),
  currentNumber: integer("current_number").default(0),
  numberLength: integer("number_length").default(6),
  fiscalYearId: varchar("fiscal_year_id"),
  resetOnNewYear: boolean("reset_on_new_year").default(true),
  isActive: boolean("is_active").default(true),
});

// ===== FISCAL YEARS =====
export const fiscalYears = pgTable("fiscal_years", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  yearCode: text("year_code").notNull().unique(), // 2024-25
  yearName: text("year_name").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  isCurrent: boolean("is_current").default(false),
  isClosed: boolean("is_closed").default(false),
});

// ===== HSN CODES (for GST) =====
export const hsnCodes = pgTable("hsn_codes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hsnCode: text("hsn_code").notNull().unique(),
  description: text("description").notNull(),
  gstRate: decimal("gst_rate", { precision: 5, scale: 2 }).notNull(),
  cgstRate: decimal("cgst_rate", { precision: 5, scale: 2 }),
  sgstRate: decimal("sgst_rate", { precision: 5, scale: 2 }),
  igstRate: decimal("igst_rate", { precision: 5, scale: 2 }),
  cessRate: decimal("cess_rate", { precision: 5, scale: 2 }).default("0"),
  isActive: boolean("is_active").default(true),
});

// ===== SYSTEM SETTINGS =====
export const systemSettings = pgTable("system_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  settingKey: text("setting_key").notNull().unique(),
  settingValue: text("setting_value"),
  settingType: text("setting_type").default("STRING"), // STRING, NUMBER, BOOLEAN, JSON
  description: text("description"),
  isEditable: boolean("is_editable").default(true),
});

export const insertSystemSettingSchema = createInsertSchema(systemSettings).omit({ id: true });
export type InsertSystemSetting = z.infer<typeof insertSystemSettingSchema>;
export type SystemSetting = typeof systemSettings.$inferSelect;

// Schema for updating a system setting value
export const updateSystemSettingSchema = z.object({
  value: z.string().min(1, "Value is required"),
  description: z.string().optional(),
});
export type UpdateSystemSetting = z.infer<typeof updateSystemSettingSchema>;

// ===== AUDIT LOG =====
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tableName: text("table_name").notNull(),
  recordId: varchar("record_id").notNull(),
  action: text("action").notNull(), // CREATE, UPDATE, DELETE
  oldValues: jsonb("old_values"),
  newValues: jsonb("new_values"),
  userId: varchar("user_id"),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// =====================================================
// PHASE 2: WMS (Warehouse Management)
// =====================================================

// ===== WAREHOUSES =====
export const warehouses = pgTable("warehouses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  plantId: varchar("plant_id").notNull(),
  warehouseCode: text("warehouse_code").notNull(),
  warehouseName: text("warehouse_name").notNull(),
  warehouseType: text("warehouse_type").notNull(), // RAW_MATERIAL, WIP, FINISHED_GOODS, SCRAP, TOOLS
  address: text("address"),
  isActive: boolean("is_active").default(true),
});

export const insertWarehouseSchema = createInsertSchema(warehouses).omit({ id: true });
export type InsertWarehouse = z.infer<typeof insertWarehouseSchema>;
export type Warehouse = typeof warehouses.$inferSelect;

// ===== STORAGE LOCATIONS (Bins) =====
export const storageLocations = pgTable("storage_locations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  warehouseId: varchar("warehouse_id").notNull(),
  locationCode: text("location_code").notNull(),
  locationName: text("location_name"),
  zone: text("zone"), // RECEIVING, BULK, PICKFACE, QC_HOLD, DISPATCH
  aisle: text("aisle"),
  rack: text("rack"),
  level: text("level"),
  bin: text("bin"),
  locationType: text("location_type").default("STORAGE"), // RECEIVING, STORAGE, QC_HOLD, DISPATCH, FLOOR
  maxWeight: decimal("max_weight", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
});

export const insertStorageLocationSchema = createInsertSchema(storageLocations).omit({ id: true });
export type InsertStorageLocation = z.infer<typeof insertStorageLocationSchema>;
export type StorageLocation = typeof storageLocations.$inferSelect;

// ===== HEAT NUMBERS (Critical for Traceability) =====
export const heatNumbers = pgTable("heat_numbers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  heatNumber: text("heat_number").notNull(),
  uin: text("uin").unique(),
  barMarkingStatus: text("bar_marking_status").default("PENDING"),
  barMarkedBy: varchar("bar_marked_by"),
  barMarkedAt: timestamp("bar_marked_at"),
  supplierId: varchar("supplier_id"),
  supplierHeatNumber: text("supplier_heat_number"),
  materialGradeId: varchar("material_grade_id").notNull(),
  grnId: varchar("grn_id"),
  // Chemistry Actuals
  carbonActual: decimal("carbon_actual", { precision: 6, scale: 4 }),
  manganeseActual: decimal("manganese_actual", { precision: 6, scale: 4 }),
  siliconActual: decimal("silicon_actual", { precision: 6, scale: 4 }),
  sulphurActual: decimal("sulphur_actual", { precision: 6, scale: 4 }),
  phosphorusActual: decimal("phosphorus_actual", { precision: 6, scale: 4 }),
  chromiumActual: decimal("chromium_actual", { precision: 6, scale: 4 }),
  nickelActual: decimal("nickel_actual", { precision: 6, scale: 4 }),
  molybdenumActual: decimal("molybdenum_actual", { precision: 6, scale: 4 }),
  vanadiumActual: decimal("vanadium_actual", { precision: 6, scale: 4 }),
  copperActual: decimal("copper_actual", { precision: 6, scale: 4 }),
  aluminumActual: decimal("aluminum_actual", { precision: 6, scale: 4 }),
  titaniumActual: decimal("titanium_actual", { precision: 6, scale: 4 }),
  niobiumActual: decimal("niobium_actual", { precision: 6, scale: 4 }),
  boronActual: decimal("boron_actual", { precision: 6, scale: 4 }),
  nitrogenActual: decimal("nitrogen_actual", { precision: 6, scale: 4 }),
  // Mechanical Test Results
  tensileStrengthActual: decimal("tensile_strength_actual", { precision: 8, scale: 2 }),
  yieldStrengthActual: decimal("yield_strength_actual", { precision: 8, scale: 2 }),
  elongationActual: decimal("elongation_actual", { precision: 5, scale: 2 }),
  hardnessActual: decimal("hardness_actual", { precision: 5, scale: 1 }),
  hardnessScale: text("hardness_scale"),
  impactValueActual: decimal("impact_value_actual", { precision: 6, scale: 2 }),
  // Status
  qcStatus: text("qc_status").default("PENDING"), // PENDING, APPROVED, REJECTED, CONDITIONAL
  chemistryMatch: boolean("chemistry_match"),
  qcApprovedBy: varchar("qc_approved_by"),
  qcApprovedDate: date("qc_approved_date"),
  testCertificateNumber: text("test_certificate_number"),
  // Quantities
  receivedWeight: decimal("received_weight", { precision: 15, scale: 4 }),
  receivedBars: integer("received_bars"),
  availableWeight: decimal("available_weight", { precision: 15, scale: 4 }),
  availableBars: integer("available_bars"),
  // Dates
  receiptDate: date("receipt_date"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertHeatNumberSchema = createInsertSchema(heatNumbers).omit({ id: true, createdAt: true });
export type InsertHeatNumber = z.infer<typeof insertHeatNumberSchema>;
export type HeatNumber = typeof heatNumbers.$inferSelect;

export const heatNumberChemistry = pgTable("heat_number_chemistry", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  heatNumberId: varchar("heat_number_id").notNull(),
  elementSymbol: text("element_symbol").notNull(),
  elementName: text("element_name"),
  actualValue: decimal("actual_value", { precision: 8, scale: 4 }),
  minValue: decimal("min_value", { precision: 8, scale: 4 }),
  maxValue: decimal("max_value", { precision: 8, scale: 4 }),
  isOutOfSpec: boolean("is_out_of_spec"),
  source: text("source").default("MANUAL"),
});

export const insertHeatNumberChemistrySchema = createInsertSchema(heatNumberChemistry).omit({ id: true });
export type InsertHeatNumberChemistry = z.infer<typeof insertHeatNumberChemistrySchema>;
export type HeatNumberChemistry = typeof heatNumberChemistry.$inferSelect;

// ===== INVENTORY STOCK =====
export const inventoryStock = pgTable("inventory_stock", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  warehouseId: varchar("warehouse_id").notNull(),
  locationId: varchar("location_id"),
  productId: varchar("product_id"),
  materialGradeId: varchar("material_grade_id"),
  heatNumberId: varchar("heat_number_id"),
  stockType: text("stock_type").notNull(), // RAW_MATERIAL, WIP, FINISHED_GOODS
  quantity: decimal("quantity", { precision: 15, scale: 4 }).notNull().default("0"),
  uom: text("uom").notNull().default("KG"),
  numberOfPieces: integer("number_of_pieces").default(0),
  weightKg: decimal("weight_kg", { precision: 15, scale: 4 }),
  stockStatus: text("stock_status").default("AVAILABLE"),
  receiptDate: date("receipt_date"),
  barSize: text("bar_size"),
  reservedQuantity: decimal("reserved_quantity", { precision: 15, scale: 4 }).default("0"),
  availableQuantity: decimal("available_quantity", { precision: 15, scale: 4 }).default("0"),
  unitCost: decimal("unit_cost", { precision: 15, scale: 4 }),
  totalValue: decimal("total_value", { precision: 15, scale: 2 }),
  lastMovementDate: timestamp("last_movement_date"),
});

export const insertInventoryStockSchema = createInsertSchema(inventoryStock).omit({ id: true });
export type InsertInventoryStock = z.infer<typeof insertInventoryStockSchema>;
export type InventoryStock = typeof inventoryStock.$inferSelect;

// ===== STOCK TRANSACTIONS =====
export const stockTransactions = pgTable("stock_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  transactionNumber: text("transaction_number").notNull(),
  transactionType: text("transaction_type").notNull(), // GRN_RECEIPT, PRODUCTION_ISSUE, PRODUCTION_RECEIPT, DISPATCH, TRANSFER, ADJUSTMENT, SCRAP
  transactionDate: timestamp("transaction_date").notNull().default(sql`now()`),
  // From
  fromWarehouseId: varchar("from_warehouse_id"),
  fromLocationId: varchar("from_location_id"),
  // To
  toWarehouseId: varchar("to_warehouse_id"),
  toLocationId: varchar("to_location_id"),
  // Item Details
  productId: varchar("product_id"),
  materialGradeId: varchar("material_grade_id"),
  heatNumberId: varchar("heat_number_id"),
  // Quantities
  quantity: decimal("quantity", { precision: 15, scale: 4 }).notNull(),
  uom: text("uom").notNull(),
  weightKg: decimal("weight_kg", { precision: 15, scale: 4 }),
  numberOfPieces: integer("number_of_pieces"),
  byProductType: text("by_product_type"),
  // Reference
  referenceType: text("reference_type"), // GRN, WORK_ORDER, DISPATCH, etc.
  referenceId: varchar("reference_id"),
  referenceNumber: text("reference_number"),
  // Costing
  unitCost: decimal("unit_cost", { precision: 15, scale: 4 }),
  totalValue: decimal("total_value", { precision: 15, scale: 2 }),
  // Status
  status: text("status").default("COMPLETED"), // PENDING, COMPLETED, CANCELLED
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertStockTransactionSchema = createInsertSchema(stockTransactions).omit({ id: true, createdAt: true });
export type InsertStockTransaction = z.infer<typeof insertStockTransactionSchema>;
export type StockTransaction = typeof stockTransactions.$inferSelect;

// ===== BY-PRODUCT / SCRAP ENTRIES =====
export const byProductEntries = pgTable("by_product_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  entryNumber: text("entry_number").notNull(),
  entryDate: timestamp("entry_date").notNull().default(sql`now()`),
  byProductType: text("by_product_type").notNull(),
  sourceStage: text("source_stage").notNull(),
  jobCardId: varchar("job_card_id"),
  workOrderId: varchar("work_order_id"),
  heatNumberId: varchar("heat_number_id"),
  materialGradeId: varchar("material_grade_id"),
  productId: varchar("product_id"),
  equipmentId: varchar("equipment_id"),
  grossWeight: decimal("gross_weight", { precision: 15, scale: 4 }).notNull(),
  netWeight: decimal("net_weight", { precision: 15, scale: 4 }),
  numberOfPieces: integer("number_of_pieces"),
  disposition: text("disposition").default("SCRAP_YARD"),
  scrapWarehouseId: varchar("scrap_warehouse_id"),
  isRecoverable: boolean("is_recoverable").default(true),
  estimatedValue: decimal("estimated_value", { precision: 15, scale: 2 }),
  scrapSaleId: varchar("scrap_sale_id"),
  soldWeight: decimal("sold_weight", { precision: 15, scale: 4 }),
  saleRate: decimal("sale_rate", { precision: 15, scale: 4 }),
  saleValue: decimal("sale_value", { precision: 15, scale: 2 }),
  status: text("status").default("PENDING"),
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertByProductEntrySchema = createInsertSchema(byProductEntries).omit({ id: true, createdAt: true });
export type InsertByProductEntry = z.infer<typeof insertByProductEntrySchema>;
export type ByProductEntry = typeof byProductEntries.$inferSelect;

// ===== SCRAP SALES =====
export const scrapSales = pgTable("scrap_sales", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  saleNumber: text("sale_number").notNull().unique(),
  saleDate: date("sale_date").notNull(),
  buyerName: text("buyer_name").notNull(),
  buyerPartyId: varchar("buyer_party_id"),
  materialGradeId: varchar("material_grade_id"),
  scrapType: text("scrap_type").notNull(),
  totalWeight: decimal("total_weight", { precision: 15, scale: 4 }).notNull(),
  ratePerKg: decimal("rate_per_kg", { precision: 15, scale: 4 }).notNull(),
  grossAmount: decimal("gross_amount", { precision: 15, scale: 2 }).notNull(),
  gstAmount: decimal("gst_amount", { precision: 15, scale: 2 }).default("0"),
  netAmount: decimal("net_amount", { precision: 15, scale: 2 }).notNull(),
  vehicleNumber: text("vehicle_number"),
  weighbridgeSlipNumber: text("weighbridge_slip_number"),
  status: text("status").default("DRAFT"),
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertScrapSaleSchema = createInsertSchema(scrapSales).omit({ id: true, createdAt: true });
export type InsertScrapSale = z.infer<typeof insertScrapSaleSchema>;
export type ScrapSale = typeof scrapSales.$inferSelect;

// ===== WEIGHT RECONCILIATION =====
export const weightReconciliations = pgTable("weight_reconciliations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reconciliationNumber: text("reconciliation_number").notNull(),
  reconciliationDate: date("reconciliation_date").notNull(),
  jobCardId: varchar("job_card_id"),
  heatNumberId: varchar("heat_number_id"),
  productId: varchar("product_id"),
  rmInputWeight: decimal("rm_input_weight", { precision: 15, scale: 4 }).notNull(),
  fgOutputWeight: decimal("fg_output_weight", { precision: 15, scale: 4 }).notNull(),
  kerfWeight: decimal("kerf_weight", { precision: 15, scale: 4 }).default("0"),
  flashWeight: decimal("flash_weight", { precision: 15, scale: 4 }).default("0"),
  turningsWeight: decimal("turnings_weight", { precision: 15, scale: 4 }).default("0"),
  scaleLossWeight: decimal("scale_loss_weight", { precision: 15, scale: 4 }).default("0"),
  otherLossWeight: decimal("other_loss_weight", { precision: 15, scale: 4 }).default("0"),
  totalOutputWeight: decimal("total_output_weight", { precision: 15, scale: 4 }).notNull(),
  varianceWeight: decimal("variance_weight", { precision: 15, scale: 4 }),
  variancePercent: decimal("variance_percent", { precision: 5, scale: 2 }),
  isBalanced: boolean("is_balanced").default(false),
  tolerancePercent: decimal("tolerance_percent", { precision: 5, scale: 2 }).default("0.5"),
  status: text("status").default("DRAFT"),
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertWeightReconciliationSchema = createInsertSchema(weightReconciliations).omit({ id: true, createdAt: true });
export type InsertWeightReconciliation = z.infer<typeof insertWeightReconciliationSchema>;
export type WeightReconciliation = typeof weightReconciliations.$inferSelect;

// =====================================================
// PHASE 3: SCM (Supply Chain / Procurement)
// =====================================================

// ===== PURCHASE ORDERS =====
export const purchaseOrders = pgTable("purchase_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  poNumber: text("po_number").notNull().unique(),
  plantId: varchar("plant_id").notNull(),
  supplierId: varchar("supplier_id").notNull(),
  poDate: date("po_date").notNull(),
  expectedDeliveryDate: date("expected_delivery_date"),
  // Amounts
  subtotal: decimal("subtotal", { precision: 15, scale: 2 }).default("0"),
  cgstAmount: decimal("cgst_amount", { precision: 15, scale: 2 }).default("0"),
  sgstAmount: decimal("sgst_amount", { precision: 15, scale: 2 }).default("0"),
  igstAmount: decimal("igst_amount", { precision: 15, scale: 2 }).default("0"),
  totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).default("0"),
  currency: text("currency").default("INR"),
  // Terms
  paymentTermsDays: integer("payment_terms_days"),
  deliveryTerms: text("delivery_terms"),
  // TDS
  tdsApplicable: boolean("tds_applicable").default(false),
  tdsSection: text("tds_section"),
  tdsRate: decimal("tds_rate", { precision: 5, scale: 2 }),
  // Status & Approval
  status: text("status").default("DRAFT"), // DRAFT, PENDING_APPROVAL, APPROVED, SENT, ACKNOWLEDGED, PARTIAL, COMPLETED, CANCELLED
  approvalStatus: text("approval_status").default("PENDING"),
  approvedBy: varchar("approved_by"),
  approvedDate: timestamp("approved_date"),
  // Notes
  remarks: text("remarks"),
  termsAndConditions: text("terms_and_conditions"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
  // ── RFQ Linkage ────────────────────────────────────────────────────────
  rfqId: varchar("rfq_id"),
  vendorQuotationId: varchar("vendor_quotation_id"),
  // ── Import PO Fields (nullable — only used when isImport=true) ────────
  isImport: boolean("is_import").default(false),
  importCurrency: text("import_currency"),
  exchangeRate: decimal("exchange_rate", { precision: 12, scale: 6 }),
  lcNumber: text("lc_number"),
  lcBankName: text("lc_bank_name"),
  lcOpenDate: date("lc_open_date"),
  lcExpiryDate: date("lc_expiry_date"),
  lcAmount: decimal("lc_amount", { precision: 15, scale: 2 }),
  billOfLadingNumber: text("bill_of_lading_number"),
  vesselName: text("vessel_name"),
  etaDate: date("eta_date"),
  portOfLoading: text("port_of_loading"),
  portOfDischarge: text("port_of_discharge"),
  billOfEntryNumber: text("bill_of_entry_number"),
  billOfEntryDate: date("bill_of_entry_date"),
  customsDutyAmount: decimal("customs_duty_amount", { precision: 15, scale: 2 }),
  cvdAmount: decimal("cvd_amount", { precision: 15, scale: 2 }),
  sadAmount: decimal("sad_amount", { precision: 15, scale: 2 }),
  igstOnImports: decimal("igst_on_imports", { precision: 15, scale: 2 }),
  totalLandedCost: decimal("total_landed_cost", { precision: 15, scale: 2 }),
  clearingAgentId: varchar("clearing_agent_id"),
  supplierEwbNumber: text("supplier_ewb_number"),
});

export const insertPurchaseOrderSchema = createInsertSchema(purchaseOrders).omit({ id: true, createdAt: true });
export type InsertPurchaseOrder = z.infer<typeof insertPurchaseOrderSchema>;
export type PurchaseOrder = typeof purchaseOrders.$inferSelect;

// ===== PURCHASE ORDER LINES =====
export const purchaseOrderLines = pgTable("purchase_order_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  purchaseOrderId: varchar("purchase_order_id").notNull(),
  lineNumber: integer("line_number").notNull(),
  materialGradeId: varchar("material_grade_id"),
  productId: varchar("product_id"),
  description: text("description"),
  hsnCode: text("hsn_code"),
  quantity: decimal("quantity", { precision: 15, scale: 4 }).notNull(),
  uom: text("uom").notNull(),
  unitPrice: decimal("unit_price", { precision: 15, scale: 4 }).notNull(),
  discountPercent: decimal("discount_percent", { precision: 5, scale: 2 }).default("0"),
  lineTotal: decimal("line_total", { precision: 15, scale: 2 }).notNull(),
  gstRate: decimal("gst_rate", { precision: 5, scale: 2 }),
  cgstAmount: decimal("cgst_amount", { precision: 15, scale: 2 }),
  sgstAmount: decimal("sgst_amount", { precision: 15, scale: 2 }),
  igstAmount: decimal("igst_amount", { precision: 15, scale: 2 }),
  receivedQuantity: decimal("received_quantity", { precision: 15, scale: 4 }).default("0"),
  status: text("status").default("OPEN"), // OPEN, PARTIAL, COMPLETE, CANCELLED
});

export const vendorRfqHeaders = pgTable("vendor_rfq_headers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rfqNumber: text("rfq_number").notNull().unique(),       // RFQ-202506-0001
  plantId: varchar("plant_id").notNull(),
  prId: varchar("pr_id"),
  rfqDate: date("rfq_date").notNull(),
  responseDeadline: date("response_deadline").notNull(),
  materialCategory: text("material_category"),
  // RAW_MATERIAL | CONSUMABLE | TOOLING | SPARE_PART | SERVICE | SUBCONTRACT
  status: text("status").default("DRAFT"),
  // DRAFT → SENT → RECEIVING → CLOSED → CANCELLED
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vendorRfqLines = pgTable("vendor_rfq_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rfqId: varchar("rfq_id").notNull(),
  lineNumber: integer("line_number").notNull(),
  prLineId: varchar("pr_line_id"),
  materialGradeId: varchar("material_grade_id"),
  description: text("description").notNull(),
  quantity: decimal("quantity", { precision: 15, scale: 4 }).notNull(),
  uom: text("uom").notNull(),
  targetPrice: decimal("target_price", { precision: 15, scale: 4 }),
  requiredDeliveryDate: date("required_delivery_date"),
  technicalSpec: text("technical_spec"),
});

export const vendorRfqSuppliers = pgTable("vendor_rfq_suppliers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rfqId: varchar("rfq_id").notNull(),
  supplierId: varchar("supplier_id").notNull(),
  sentAt: timestamp("sent_at"),
  status: text("status").default("SENT"),
  // SENT | RECEIVED | DECLINED | NO_RESPONSE
});

export const vendorQuotations = pgTable("vendor_quotations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rfqId: varchar("rfq_id").notNull(),
  supplierId: varchar("supplier_id").notNull(),
  quotationRef: text("quotation_ref"),
  quotationDate: date("quotation_date"),
  validityDate: date("validity_date"),
  deliveryDays: integer("delivery_days"),
  paymentTermsDays: integer("payment_terms_days"),
  freightIncluded: boolean("freight_included").default(false),
  freightAmount: decimal("freight_amount", { precision: 15, scale: 2 }).default("0"),
  totalAmount: decimal("total_amount", { precision: 15, scale: 2 }),
  rank: text("rank"),                    // L1 | L2 | L3 | SELECTED | REJECTED
  selectionReason: text("selection_reason"),
  convertedToPO: boolean("converted_to_po").default(false),
  purchaseOrderId: varchar("purchase_order_id"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vendorQuotationLines = pgTable("vendor_quotation_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vendorQuotationId: varchar("vendor_quotation_id").notNull(),
  rfqLineId: varchar("rfq_line_id").notNull(),
  unitPrice: decimal("unit_price", { precision: 15, scale: 4 }).notNull(),
  discountPct: decimal("discount_pct", { precision: 5, scale: 2 }).default("0"),
  gstRate: decimal("gst_rate", { precision: 5, scale: 2 }),
  lineTotal: decimal("line_total", { precision: 15, scale: 2 }),
  deliveryDays: integer("delivery_days"),
  isLowest: boolean("is_lowest").default(false),
  diffFromLowestAmt: decimal("diff_from_lowest_amt", { precision: 10, scale: 2 }),
  diffFromLowestPct: decimal("diff_from_lowest_pct", { precision: 6, scale: 2 }),
  remarks: text("remarks"),
});

export const insertVendorRfqHeaderSchema = createInsertSchema(vendorRfqHeaders).omit({ id: true, createdAt: true });
export type InsertVendorRfqHeader = z.infer<typeof insertVendorRfqHeaderSchema>;
export type VendorRfqHeader = typeof vendorRfqHeaders.$inferSelect;

export const insertVendorRfqLineSchema = createInsertSchema(vendorRfqLines).omit({ id: true });
export type InsertVendorRfqLine = z.infer<typeof insertVendorRfqLineSchema>;
export type VendorRfqLine = typeof vendorRfqLines.$inferSelect;

export const insertVendorRfqSupplierSchema = createInsertSchema(vendorRfqSuppliers).omit({ id: true });
export type InsertVendorRfqSupplier = z.infer<typeof insertVendorRfqSupplierSchema>;
export type VendorRfqSupplier = typeof vendorRfqSuppliers.$inferSelect;

export const insertVendorQuotationSchema = createInsertSchema(vendorQuotations).omit({ id: true, createdAt: true });
export type InsertVendorQuotation = z.infer<typeof insertVendorQuotationSchema>;
export type VendorQuotation = typeof vendorQuotations.$inferSelect;

export const insertVendorQuotationLineSchema = createInsertSchema(vendorQuotationLines).omit({ id: true });
export type InsertVendorQuotationLine = z.infer<typeof insertVendorQuotationLineSchema>;
export type VendorQuotationLine = typeof vendorQuotationLines.$inferSelect;

export const insertPurchaseOrderLineSchema = createInsertSchema(purchaseOrderLines).omit({ id: true });
export type InsertPurchaseOrderLine = z.infer<typeof insertPurchaseOrderLineSchema>;
export type PurchaseOrderLine = typeof purchaseOrderLines.$inferSelect;

// ===== PURCHASE ORDER SCHEDULES =====
export const purchaseOrderSchedules = pgTable("purchase_order_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  poLineId: varchar("po_line_id").notNull(),
  scheduleNumber: integer("schedule_number").notNull(),
  scheduledDate: date("scheduled_date").notNull(),
  scheduledQuantity: decimal("scheduled_quantity", { precision: 15, scale: 4 }).notNull(),
  receivedQuantity: decimal("received_quantity", { precision: 15, scale: 4 }).default("0"),
  status: text("status").default("PENDING"), // PENDING, PARTIAL, COMPLETE
});

// ===== GOODS RECEIPT NOTES =====
export const goodsReceiptNotes = pgTable("goods_receipt_notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  grnNumber: text("grn_number").notNull().unique(),
  plantId: varchar("plant_id").notNull(),
  supplierId: varchar("supplier_id").notNull(),
  purchaseOrderId: varchar("purchase_order_id"),
  grnDate: date("grn_date").notNull(),
  supplierInvoiceNumber: text("supplier_invoice_number"),
  supplierInvoiceDate: date("supplier_invoice_date"),
  vehicleNumber: text("vehicle_number"),
  lrNumber: text("lr_number"),
  warehouseId: varchar("warehouse_id").notNull(),
  // Amounts
  subtotal: decimal("subtotal", { precision: 15, scale: 2 }).default("0"),
  freightAmount: decimal("freight_amount", { precision: 15, scale: 2 }).default("0"),
  cgstAmount: decimal("cgst_amount", { precision: 15, scale: 2 }).default("0"),
  sgstAmount: decimal("sgst_amount", { precision: 15, scale: 2 }).default("0"),
  igstAmount: decimal("igst_amount", { precision: 15, scale: 2 }).default("0"),
  totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).default("0"),
  // Status
  status: text("status").default("DRAFT"), // DRAFT, QC_PENDING, QC_COMPLETE, POSTED, CANCELLED
  qcStatus: text("qc_status").default("PENDING"),
  remarks: text("remarks"),
  eWayBillNumber: text("e_way_bill_number"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertGoodsReceiptNoteSchema = createInsertSchema(goodsReceiptNotes).omit({ id: true, createdAt: true });
export type InsertGoodsReceiptNote = z.infer<typeof insertGoodsReceiptNoteSchema>;
export type GoodsReceiptNote = typeof goodsReceiptNotes.$inferSelect;

// ===== GRN LINES (Heat-wise) =====
export const grnLines = pgTable("grn_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  grnId: varchar("grn_id").notNull(),
  lineNumber: integer("line_number").notNull(),
  poLineId: varchar("po_line_id"),
  materialGradeId: varchar("material_grade_id"),
  heatNumber: text("heat_number").notNull(),
  supplierHeatNumber: text("supplier_heat_number"),
  uin: text("uin"),
  // Quantities
  dcQuantity: decimal("dc_quantity", { precision: 15, scale: 4 }), // As per supplier DC
  receivedQuantity: decimal("received_quantity", { precision: 15, scale: 4 }).notNull(),
  acceptedQuantity: decimal("accepted_quantity", { precision: 15, scale: 4 }),
  rejectedQuantity: decimal("rejected_quantity", { precision: 15, scale: 4 }).default("0"),
  uom: text("uom").notNull(),
  numberOfBars: integer("number_of_bars"),
  barSize: text("bar_size"), // e.g., "60 dia"
  barLength: decimal("bar_length", { precision: 10, scale: 2 }),
  // Pricing
  unitPrice: decimal("unit_price", { precision: 15, scale: 4 }),
  lineTotal: decimal("line_total", { precision: 15, scale: 2 }),
  // Location
  locationId: varchar("location_id"),
  // QC
  qcStatus: text("qc_status").default("PENDING"), // PENDING, PASSED, FAILED, CONDITIONAL
  inspectionReportId: varchar("inspection_report_id"),
  // ── MTC (Mill Test Certificate) ───────────────────────────────────────
  mtcNumber: text("mtc_number"),
  millName: text("mill_name"),
  millHeatNumber: text("mill_heat_number"),
  castNumber: text("cast_number"),
  eWayBillNumber: text("e_way_bill_number"),
  // Chemistry actuals (written to heat_numbers on GRN POST)
  chemC:  decimal("chem_c",  { precision: 6, scale: 4 }),
  chemMn: decimal("chem_mn", { precision: 6, scale: 4 }),
  chemSi: decimal("chem_si", { precision: 6, scale: 4 }),
  chemS:  decimal("chem_s",  { precision: 6, scale: 4 }),
  chemP:  decimal("chem_p",  { precision: 6, scale: 4 }),
  chemCr: decimal("chem_cr", { precision: 6, scale: 4 }),
  chemNi: decimal("chem_ni", { precision: 6, scale: 4 }),
  chemMo: decimal("chem_mo", { precision: 6, scale: 4 }),
  chemV:  decimal("chem_v",  { precision: 6, scale: 4 }),
  chemCu: decimal("chem_cu", { precision: 6, scale: 4 }),
  chemAl: decimal("chem_al", { precision: 6, scale: 4 }),
  chemB:  decimal("chem_b",  { precision: 6, scale: 4 }),
  // Mechanical test actuals
  tensileActual: decimal("tensile_actual", { precision: 8, scale: 2 }),
  yieldActual:   decimal("yield_actual",   { precision: 8, scale: 2 }),
  elongActual:   decimal("elong_actual",   { precision: 5, scale: 2 }),
  hardActual:    integer("hard_actual"),
  // MTC Verification result
  mtcVerifStatus: text("mtc_verif_status").default("PENDING"),
  // PENDING | PASSED | FAILED | WAIVER_APPROVED
  mtcFailedElements: text("mtc_failed_elements"),
  mtcWaiverBy: varchar("mtc_waiver_by"),
  mtcWaiverReason: text("mtc_waiver_reason"),
});

export const insertGrnLineSchema = createInsertSchema(grnLines).omit({ id: true });
export type InsertGrnLine = z.infer<typeof insertGrnLineSchema>;
export type GrnLine = typeof grnLines.$inferSelect;

// ===== PURCHASE REQUISITIONS =====
export const purchaseRequisitions = pgTable("purchase_requisitions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  prNumber: text("pr_number").notNull().unique(),
  plantId: varchar("plant_id").notNull(),
  requestedBy: varchar("requested_by"),
  departmentId: varchar("department_id"),
  requiredDate: date("required_date"),
  priority: text("priority").default("NORMAL"), // NORMAL, URGENT, CRITICAL
  status: text("status").default("DRAFT"), // DRAFT, PENDING_APPROVAL, APPROVED, REJECTED, CONVERTED
  totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).default("0"),
  remarks: text("remarks"),
  approvalHistory: text("approval_history"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertPurchaseRequisitionSchema = createInsertSchema(purchaseRequisitions).omit({ id: true, createdAt: true });
export type InsertPurchaseRequisition = z.infer<typeof insertPurchaseRequisitionSchema>;
export type PurchaseRequisition = typeof purchaseRequisitions.$inferSelect;

// ===== PURCHASE REQUISITION LINES =====
export const purchaseRequisitionLines = pgTable("purchase_requisition_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  purchaseRequisitionId: varchar("purchase_requisition_id").notNull(),
  lineNumber: integer("line_number").notNull(),
  materialGradeId: varchar("material_grade_id"),
  description: text("description"),
  quantity: decimal("quantity", { precision: 15, scale: 4 }).notNull(),
  uom: text("uom").notNull(),
  estimatedRate: decimal("estimated_rate", { precision: 15, scale: 4 }),
  estimatedAmount: decimal("estimated_amount", { precision: 15, scale: 2 }),
  productId: varchar("product_id"),
  chemistrySpecRequired: boolean("chemistry_spec_required").default(false),
  notes: text("notes"),
  rfqId: varchar("rfq_id"),
  convertedToPo: boolean("converted_to_po").default(false),
  purchaseOrderId: varchar("purchase_order_id"),
});

export const insertPurchaseRequisitionLineSchema = createInsertSchema(purchaseRequisitionLines).omit({ id: true });
export type InsertPurchaseRequisitionLine = z.infer<typeof insertPurchaseRequisitionLineSchema>;
export type PurchaseRequisitionLine = typeof purchaseRequisitionLines.$inferSelect;

// =====================================================
// PHASE 4: QMS (Quality Management)
// =====================================================

// ===== INSPECTION REQUESTS =====
export const inspectionRequests = pgTable("inspection_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  inspectionNumber: text("inspection_number").notNull().unique(),
  inspectionType: text("inspection_type").notNull(), // INCOMING, IN_PROCESS, FINAL
  sourceType: text("source_type").notNull(), // GRN, WORK_ORDER, DISPATCH
  sourceId: varchar("source_id").notNull(),
  sourceNumber: text("source_number"),
  productId: varchar("product_id"),
  heatNumberId: varchar("heat_number_id"),
  materialGradeId: varchar("material_grade_id"),
  quantity: decimal("quantity", { precision: 15, scale: 4 }),
  sampleSize: integer("sample_size"),
  requestDate: date("request_date").notNull(),
  requestedBy: varchar("requested_by"),
  inspectorId: varchar("inspector_id"),
  status: text("status").default("PENDING"), // PENDING, IN_PROGRESS, COMPLETED
  result: text("result"), // PASS, FAIL, CONDITIONAL
  completedDate: date("completed_date"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// ===== INSPECTION RESULTS =====
export const inspectionResults = pgTable("inspection_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  inspectionRequestId: varchar("inspection_request_id").notNull(),
  parameterName: text("parameter_name").notNull(),
  parameterType: text("parameter_type").notNull(), // DIMENSION, CHEMISTRY, MECHANICAL, VISUAL
  specification: text("specification"),
  lowerLimit: decimal("lower_limit", { precision: 15, scale: 6 }),
  upperLimit: decimal("upper_limit", { precision: 15, scale: 6 }),
  nominal: decimal("nominal", { precision: 15, scale: 6 }),
  actualValue: text("actual_value"),
  uom: text("uom"),
  result: text("result").notNull(), // PASS, FAIL
  remarks: text("remarks"),
  inspectedBy: varchar("inspected_by"),
  inspectedAt: timestamp("inspected_at"),
});

// ===== NON-CONFORMANCE REPORTS =====
export const nonConformanceReports = pgTable("non_conformance_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ncrNumber: text("ncr_number").notNull().unique(),
  ncrDate: date("ncr_date").notNull(),
  ncrType: text("ncr_type").notNull(), // INTERNAL, SUPPLIER, CUSTOMER
  sourceType: text("source_type"), // INSPECTION, PRODUCTION, CUSTOMER_COMPLAINT
  sourceId: varchar("source_id"),
  productId: varchar("product_id"),
  heatNumberId: varchar("heat_number_id"),
  supplierId: varchar("supplier_id"),
  customerId: varchar("customer_id"),
  quantityAffected: decimal("quantity_affected", { precision: 15, scale: 4 }),
  defectDescription: text("defect_description").notNull(),
  defectCategory: text("defect_category"), // DIMENSIONAL, SURFACE, MATERIAL, PROCESS
  severity: text("severity").notNull(), // MINOR, MAJOR, CRITICAL
  // Disposition
  disposition: text("disposition"), // USE_AS_IS, REWORK, SCRAP, RETURN, CONCESSION
  dispositionApprovedBy: varchar("disposition_approved_by"),
  dispositionDate: date("disposition_date"),
  // Cost
  costOfQuality: decimal("cost_of_quality", { precision: 15, scale: 2 }),
  // Status
  status: text("status").default("OPEN"), // OPEN, INVESTIGATING, DISPOSITION, CLOSED
  closedDate: date("closed_date"),
  closedBy: varchar("closed_by"),
  rootCause: text("root_cause"),
  correctiveAction: text("corrective_action"),
  preventiveAction: text("preventive_action"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// ===== TEST CERTIFICATES =====
export const testCertificates = pgTable("test_certificates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tcNumber: text("tc_number").notNull().unique(),
  tcDate: date("tc_date").notNull(),
  customerId: varchar("customer_id"),
  invoiceId: varchar("invoice_id"),
  invoiceNumber: text("invoice_number"),
  productId: varchar("product_id").notNull(),
  heatNumberId: varchar("heat_number_id").notNull(),
  quantity: decimal("quantity", { precision: 15, scale: 4 }),
  // Drawing / Part references
  drawingNumber: text("drawing_number"),
  drawingRevision: text("drawing_revision"),
  partNumber: text("part_number"),
  // Material
  materialGradeId: varchar("material_grade_id"),
  materialSpec: text("material_spec"),
  // EN 10204 certificate type
  en10204Type: text("en10204_type").default("3.1"),
  // Supply condition
  supplyCondition: text("supply_condition"),
  // MTC reference from steelmaker
  mtcReference: text("mtc_reference"),
  // Quantity details
  pieceCount: integer("piece_count"),
  weightKg: decimal("weight_kg", { precision: 15, scale: 4 }),
  // Chemistry actuals (15 elements)
  chemC: decimal("chem_c", { precision: 6, scale: 4 }),
  chemMn: decimal("chem_mn", { precision: 6, scale: 4 }),
  chemSi: decimal("chem_si", { precision: 6, scale: 4 }),
  chemS: decimal("chem_s", { precision: 6, scale: 4 }),
  chemP: decimal("chem_p", { precision: 6, scale: 4 }),
  chemCr: decimal("chem_cr", { precision: 6, scale: 4 }),
  chemNi: decimal("chem_ni", { precision: 6, scale: 4 }),
  chemMo: decimal("chem_mo", { precision: 6, scale: 4 }),
  chemCu: decimal("chem_cu", { precision: 6, scale: 4 }),
  chemV: decimal("chem_v", { precision: 6, scale: 4 }),
  chemAl: decimal("chem_al", { precision: 6, scale: 4 }),
  chemTi: decimal("chem_ti", { precision: 6, scale: 4 }),
  chemNb: decimal("chem_nb", { precision: 6, scale: 4 }),
  chemB: decimal("chem_b", { precision: 6, scale: 4 }),
  chemN: decimal("chem_n", { precision: 6, scale: 4 }),
  // Mechanical actuals
  mechTensile: decimal("mech_tensile", { precision: 8, scale: 2 }),
  mechYield: decimal("mech_yield", { precision: 8, scale: 2 }),
  mechElongation: decimal("mech_elongation", { precision: 5, scale: 2 }),
  mechReductionOfArea: decimal("mech_reduction_of_area", { precision: 5, scale: 2 }),
  mechHardness: decimal("mech_hardness", { precision: 5, scale: 1 }),
  mechHardnessUnit: text("mech_hardness_unit"),
  mechImpactEnergy: decimal("mech_impact_energy", { precision: 6, scale: 2 }),
  // Certifications included
  chemistryIncluded: boolean("chemistry_included").default(true),
  mechanicalIncluded: boolean("mechanical_included").default(false),
  dimensionalIncluded: boolean("dimensional_included").default(false),
  // Linked references
  salesOrderId: varchar("sales_order_id"),
  salesOrderLineId: varchar("sales_order_line_id"),
  dispatchId: varchar("dispatch_id"),
  // Inspector
  inspectorName: text("inspector_name"),
  inspectorDesignation: text("inspector_designation"),
  // Status
  status: text("status").default("DRAFT"), // DRAFT, APPROVED, ISSUED
  approvedBy: varchar("approved_by"),
  approvedDate: date("approved_date"),
  issuedDate: date("issued_date"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertInspectionRequestSchema = createInsertSchema(inspectionRequests).omit({ id: true, createdAt: true });
export type InsertInspectionRequest = z.infer<typeof insertInspectionRequestSchema>;
export type InspectionRequest = typeof inspectionRequests.$inferSelect;

export const insertInspectionResultSchema = createInsertSchema(inspectionResults).omit({ id: true });
export type InsertInspectionResult = z.infer<typeof insertInspectionResultSchema>;
export type InspectionResult = typeof inspectionResults.$inferSelect;

export const insertNonConformanceReportSchema = createInsertSchema(nonConformanceReports).omit({ id: true, createdAt: true });
export type InsertNonConformanceReport = z.infer<typeof insertNonConformanceReportSchema>;
export type NonConformanceReport = typeof nonConformanceReports.$inferSelect;

export const insertTestCertificateSchema = createInsertSchema(testCertificates).omit({ id: true, createdAt: true });
export type InsertTestCertificate = z.infer<typeof insertTestCertificateSchema>;
export type TestCertificate = typeof testCertificates.$inferSelect;

// =====================================================
// PHASE 5: MES (Manufacturing Execution)
// =====================================================

// ===== PRODUCTION LINES =====
// 9 forging lines (L1-L9) with different hammer capacities
export const productionLines = pgTable("production_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  plantId: varchar("plant_id").notNull(),
  lineCode: text("line_code").notNull().unique(), // L1, L2, L3, etc.
  lineName: text("line_name").notNull(),
  lineType: text("line_type").notNull(), // FORGING, CUTTING, HEAT_TREATMENT, MACHINING
  hammerCapacity: decimal("hammer_capacity", { precision: 5, scale: 2 }), // Tons (1T, 1.5T, 2T, 3T, 5T)
  capacityPerShift: integer("capacity_per_shift"), // Pieces per shift
  currentWorkOrderId: varchar("current_work_order_id"), // Currently running WO
  currentStatus: text("current_status").default("IDLE"), // IDLE, SETUP, RUNNING, DOWN, MAINTENANCE
  lastStatusChangeAt: timestamp("last_status_change_at"),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
});

export const insertProductionLineSchema = createInsertSchema(productionLines).omit({ id: true });
export type InsertProductionLine = z.infer<typeof insertProductionLineSchema>;
export type ProductionLine = typeof productionLines.$inferSelect;

// ===== SHIFTS =====
export const shifts = pgTable("shifts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shiftCode: text("shift_code").notNull().unique(),
  shiftName: text("shift_name").notNull(),
  startTime: text("start_time").notNull(), // "06:00"
  endTime: text("end_time").notNull(), // "14:00"
  breakMinutes: integer("break_minutes").default(30),
  isActive: boolean("is_active").default(true),
});

export const insertShiftSchema = createInsertSchema(shifts).omit({ id: true });
export type InsertShift = z.infer<typeof insertShiftSchema>;
export type Shift = typeof shifts.$inferSelect;

// ===== MATERIAL ALLOCATIONS =====
// Links Sales Order Line to Heat Number with bar ranges
// Auto-creates Job Card upon confirmation
export const materialAllocations = pgTable("material_allocations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  allocationNumber: text("allocation_number").notNull().unique(), // MAL-24-0001
  // Source: Sales Order Line
  salesOrderId: varchar("sales_order_id").notNull(),
  salesOrderLineId: varchar("sales_order_line_id").notNull(),
  productId: varchar("product_id").notNull(),
  customerId: varchar("customer_id").notNull(),
  // Material: Heat Number with bar range
  heatNumberId: varchar("heat_number_id").notNull(),
  materialGradeId: varchar("material_grade_id").notNull(),
  barRangeStart: integer("bar_range_start").notNull(), // Starting bar number
  barRangeEnd: integer("bar_range_end").notNull(), // Ending bar number
  allocatedBars: integer("allocated_bars").notNull(), // Total bars allocated
  allocatedWeight: decimal("allocated_weight", { precision: 15, scale: 4 }), // Total weight (kg)
  // Billet specifications
  billetWeight: decimal("billet_weight", { precision: 10, scale: 4 }), // Weight per billet (kg)
  billetLength: decimal("billet_length", { precision: 10, scale: 2 }), // Length per billet (mm)
  billetsPerBar: integer("billets_per_bar").default(1), // How many billets per bar
  expectedPieces: integer("expected_pieces").notNull(), // Expected output pieces
  // Chemistry validation
  chemistryValidated: boolean("chemistry_validated").default(false),
  chemistryValidationNotes: text("chemistry_validation_notes"),
  // Status & Audit
  status: text("status").default("PENDING"), // PENDING, CONFIRMED, CANCELLED, COMPLETED
  allocatedBy: varchar("allocated_by"),
  allocatedAt: timestamp("allocated_at"),
  confirmedAt: timestamp("confirmed_at"),
  cancelledAt: timestamp("cancelled_at"),
  cancelReason: text("cancel_reason"),
  // Auto-created Job Card reference
  jobCardId: varchar("job_card_id"), // Filled when job card is auto-created
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertMaterialAllocationSchema = createInsertSchema(materialAllocations).omit({ id: true, createdAt: true });
export type InsertMaterialAllocation = z.infer<typeof insertMaterialAllocationSchema>;
export type MaterialAllocation = typeof materialAllocations.$inferSelect;

// ===== JOB CARDS =====
// Planning documents auto-created from Material Allocations
// One Job Card per Product per Heat Number per SO Line
export const jobCards = pgTable("job_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobCardNumber: text("job_card_number").notNull().unique(), // JC-24-0001
  // Source references
  materialAllocationId: varchar("material_allocation_id"), // Link to allocation that created this
  salesOrderId: varchar("sales_order_id"),
  salesOrderLineId: varchar("sales_order_line_id"),
  plantId: varchar("plant_id").notNull(),
  // Customer & Product
  customerId: varchar("customer_id"),
  productId: varchar("product_id").notNull(),
  productDescription: text("product_description"),
  // Material traceability
  heatNumberId: varchar("heat_number_id"),
  materialGradeId: varchar("material_grade_id"),
  barRangeStart: integer("bar_range_start"),
  barRangeEnd: integer("bar_range_end"),
  allocatedBars: integer("allocated_bars"),
  // Billet specifications
  billetWeight: decimal("billet_weight", { precision: 10, scale: 4 }),
  billetLength: decimal("billet_length", { precision: 10, scale: 2 }),
  billetsPerBar: integer("billets_per_bar").default(1),
  // Quantities
  targetQuantity: integer("target_quantity").notNull(),
  completedQuantity: integer("completed_quantity").default(0),
  scrapQuantity: integer("scrap_quantity").default(0),
  // Production stage tracking (from VB6 DEL_SHDL)
  pcsCut: integer("pcs_cut").default(0),
  addCut: integer("add_cut").default(0),
  cutReject: integer("cut_reject").default(0),
  cutIssue: integer("cut_issue").default(0),
  pcsForged: integer("pcs_forged").default(0),
  forgingReject: integer("forging_reject").default(0),
  forgingRework: integer("forging_rework").default(0),
  forgingIssue: integer("forging_issue").default(0),
  pcsForged1: integer("pcs_forged1").default(0),
  forging1Reject: integer("forging1_reject").default(0),
  forging1Rework: integer("forging1_rework").default(0),
  forging1Issue: integer("forging1_issue").default(0),
  pcsForged2: integer("pcs_forged2").default(0),
  forging2Reject: integer("forging2_reject").default(0),
  forging2Rework: integer("forging2_rework").default(0),
  forging2Issue: integer("forging2_issue").default(0),
  rework: integer("rework").default(0),
  rework1: integer("rework1").default(0),
  rework2: integer("rework2").default(0),
  reworkIssue: integer("rework_issue").default(0),
  rework1Issue: integer("rework1_issue").default(0),
  rework2Issue: integer("rework2_issue").default(0),
  heatIssue: integer("heat_issue").default(0),
  pcsHeatTreated: integer("pcs_heat_treated").default(0),
  heatRework: integer("heat_rework").default(0),
  heatReject: integer("heat_reject").default(0),
  machIssue: integer("mach_issue").default(0),
  pcsMachined: integer("pcs_machined").default(0),
  machReject: integer("mach_reject").default(0),
  machRework: integer("mach_rework").default(0),
  machFinalReject: integer("mach_final_reject").default(0),
  machFinalRework: integer("mach_final_rework").default(0),
  pcsFinished: integer("pcs_finished").default(0),
  finishReject: integer("finish_reject").default(0),
  pcsInvoiced: integer("pcs_invoiced").default(0),
  jobCardValue: decimal("job_card_value", { precision: 15, scale: 2 }).default("0"),
  isClosed: boolean("is_closed").default(false),
  legacyJcNo: integer("legacy_jc_no"),
  legacyOrderNo: text("legacy_order_no"),
  // Die reservation
  dieId: varchar("die_id"),
  dieReserved: boolean("die_reserved").default(false),
  dieReservedAt: timestamp("die_reserved_at"),
  // Routing (from product master process stages)
  routingTemplateId: varchar("routing_template_id"),
  routingStages: jsonb("routing_stages").$type<Array<{stageId: string, stageType: string, sortOrder: number, stageName: string, subOps?: Array<{stageOpId: string, opNumber: number, opName: string}>}>>(),
  // Readiness checklist
  materialAllocated: boolean("material_allocated").default(false),
  chemistryValidated: boolean("chemistry_validated").default(false),
  qualityPlanAssigned: boolean("quality_plan_assigned").default(false),
  routingAssigned: boolean("routing_assigned").default(false),
  lineCapacityAvailable: boolean("line_capacity_available").default(false),
  readinessStatus: text("readiness_status").default("PLANNED"), // PLANNED, STAGED, READY
  // Schedule
  dueDate: date("due_date"),
  plannedStartDate: date("planned_start_date"),
  plannedEndDate: date("planned_end_date"),
  actualStartDate: date("actual_start_date"),
  actualEndDate: date("actual_end_date"),
  // Priority & Status
  priority: text("priority").default("MEDIUM"), // LOW, MEDIUM, HIGH, URGENT
  status: text("status").default("PLANNED"), // PLANNED, RELEASED, IN_PROGRESS, COMPLETED, ON_HOLD, CANCELLED
  // Notes
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertJobCardSchema = createInsertSchema(jobCards).omit({ id: true, createdAt: true });
export type InsertJobCard = z.infer<typeof insertJobCardSchema>;
export type JobCard = typeof jobCards.$inferSelect;

// ===== WORK ORDERS =====
// Shop floor execution instructions - children of Job Cards
// One Job Card can have multiple Work Orders (different shifts, lines, or split quantities)
export const workOrders = pgTable("work_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workOrderNumber: text("work_order_number").notNull().unique(), // WO-24-0001
  // Parent Job Card
  jobCardId: varchar("job_card_id").notNull(),
  // Plant & Product
  plantId: varchar("plant_id").notNull(),
  productId: varchar("product_id").notNull(),
  dueDate: date("due_date").notNull(),
  // Execution details
  productionLineId: varchar("production_line_id"),
  shiftId: varchar("shift_id"),
  operationName: text("operation_name"), // CUTTING, FORGING, HEAT_TREATMENT, etc.
  workCenterId: varchar("work_center_id"),
  // Quantities
  targetQuantity: integer("target_quantity").notNull(),
  completedQuantity: integer("completed_quantity").default(0),
  scrapQuantity: integer("scrap_quantity").default(0),
  // Die issued
  dieId: varchar("die_id"),
  dieIssuedAt: timestamp("die_issued_at"),
  dieReturnedAt: timestamp("die_returned_at"),
  shotsAtStart: integer("shots_at_start").default(0),
  shotsUsed: integer("shots_used").default(0),
  // Operator
  operatorId: varchar("operator_id"),
  // Scheduling
  scheduledDate: date("scheduled_date"),
  plannedStartTime: timestamp("planned_start_time"),
  plannedEndTime: timestamp("planned_end_time"),
  actualStartTime: timestamp("actual_start_time"),
  actualEndTime: timestamp("actual_end_time"),
  // Setup tracking
  setupStartTime: timestamp("setup_start_time"),
  setupEndTime: timestamp("setup_end_time"),
  setupMinutes: integer("setup_minutes"),
  // Hold tracking
  holdReason: text("hold_reason"),
  holdStartTime: timestamp("hold_start_time"),
  holdEndTime: timestamp("hold_end_time"),
  // Status
  status: text("status").default("PENDING"), // PENDING, SETUP, RUNNING, COMPLETED, ON_HOLD, CANCELLED
  // Product master stage linkage (the key fields for sub-stage tracking)
  stageId: varchar("stage_id"), // links to productProcessStages.id
  stageOperationId: varchar("stage_operation_id"), // links to productStageOperations.id (for sub-ops)
  operationParams: jsonb("operation_params").$type<Record<string, unknown>>(), // editable params from stage
  // Notes
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertWorkOrderSchema = createInsertSchema(workOrders).omit({ id: true, createdAt: true });
export type InsertWorkOrder = z.infer<typeof insertWorkOrderSchema>;
export type WorkOrder = typeof workOrders.$inferSelect;

// ===== PRODUCTION LOGS =====
// Per-interval production recording (linked to Work Order)
export const productionLogs = pgTable("production_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workOrderId: varchar("work_order_id").notNull(), // Changed from jobCardId
  jobCardId: varchar("job_card_id"), // For convenience/reporting
  logDate: date("log_date").notNull(),
  logTime: timestamp("log_time"),
  shiftId: varchar("shift_id"),
  operatorId: varchar("operator_id"),
  productionLineId: varchar("production_line_id"),
  // Quantities
  producedQuantity: integer("produced_quantity").notNull(),
  scrapQuantity: integer("scrap_quantity").default(0),
  reworkQuantity: integer("rework_quantity").default(0),
  // Bar tracking (for cutting)
  barNumber: integer("bar_number"),
  cutWeight: decimal("cut_weight", { precision: 10, scale: 4 }),
  cutLength: decimal("cut_length", { precision: 10, scale: 2 }),
  // Forging tracking
  forgedWeight: decimal("forged_weight", { precision: 10, scale: 4 }),
  flashWeight: decimal("flash_weight", { precision: 10, scale: 4 }),
  forgingTemp: integer("forging_temp"),
  // Die usage
  dieId: varchar("die_id"),
  shotsUsed: integer("shots_used").default(0),
  dieLifeAtLog: integer("die_life_at_log"), // Cumulative shots on die
  // Heat number traceability
  heatNumberId: varchar("heat_number_id"),
  // Stage linkage (from work order, carried here for fast aggregation queries)
  stageId: varchar("stage_id"), // links to productProcessStages.id
  stageOperationId: varchar("stage_operation_id"), // links to productStageOperations.id
  // Stage-specific measured values (all per-operation fields go here)
  operationData: jsonb("operation_data").$type<Record<string, unknown>>(),
  // Quality notes
  scrapReasonId: varchar("scrap_reason_id"),
  scrapRemarks: text("scrap_remarks"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertProductionLogSchema = createInsertSchema(productionLogs).omit({ id: true, createdAt: true });
export type InsertProductionLog = z.infer<typeof insertProductionLogSchema>;
export type ProductionLog = typeof productionLogs.$inferSelect;

// ===== SCRAP REASONS =====
export const scrapReasons = pgTable("scrap_reasons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  description: text("description").notNull(),
  category: text("category"), // DIE, MATERIAL, OPERATOR, MACHINE, PROCESS
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
});

export const insertScrapReasonSchema = createInsertSchema(scrapReasons).omit({ id: true });
export type InsertScrapReason = z.infer<typeof insertScrapReasonSchema>;
export type ScrapReason = typeof scrapReasons.$inferSelect;

// ===== DOWNTIME REASONS =====
export const downtimeReasons = pgTable("downtime_reasons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  description: text("description").notNull(),
  category: text("category"), // PLANNED, UNPLANNED, BREAKDOWN, CHANGEOVER, WAITING
  affectsOee: boolean("affects_oee").default(true),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
});

export const insertDowntimeReasonSchema = createInsertSchema(downtimeReasons).omit({ id: true });
export type InsertDowntimeReason = z.infer<typeof insertDowntimeReasonSchema>;
export type DowntimeReason = typeof downtimeReasons.$inferSelect;

// ===== DOWNTIME LOGS =====
export const downtimeLogs = pgTable("downtime_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workOrderId: varchar("work_order_id"),
  productionLineId: varchar("production_line_id").notNull(),
  downtimeReasonId: varchar("downtime_reason_id").notNull(),
  shiftId: varchar("shift_id"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  durationMinutes: integer("duration_minutes"),
  remarks: text("remarks"),
  reportedBy: varchar("reported_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertDowntimeLogSchema = createInsertSchema(downtimeLogs).omit({ id: true, createdAt: true });
export type InsertDowntimeLog = z.infer<typeof insertDowntimeLogSchema>;
export type DowntimeLog = typeof downtimeLogs.$inferSelect;

// =====================================================
// PHASE 6: CRM / SALES
// =====================================================

// ===== SALES ORDERS =====
export const salesOrders = pgTable("sales_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderNumber: text("order_number").notNull().unique(),
  plantId: varchar("plant_id").notNull(),
  customerId: varchar("customer_id").notNull(),
  customerPoNumber: text("customer_po_number"),
  customerPoDate: date("customer_po_date"),
  customerPoId: varchar("customer_po_id"),
  customerPoLineId: varchar("customer_po_line_id"),
  enquiryId: varchar("enquiry_id"),
  quotationId: varchar("quotation_id"),
  orderDate: date("order_date").notNull(),
  // Amounts
  subtotal: decimal("subtotal", { precision: 15, scale: 2 }).default("0"),
  cgstAmount: decimal("cgst_amount", { precision: 15, scale: 2 }).default("0"),
  sgstAmount: decimal("sgst_amount", { precision: 15, scale: 2 }).default("0"),
  igstAmount: decimal("igst_amount", { precision: 15, scale: 2 }).default("0"),
  totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).default("0"),
  currency: text("currency").default("INR"),
  // Contact Information
  contactPerson: text("contact_person"),
  contactEmail: text("contact_email"),
  // Terms
  paymentTermsDays: integer("payment_terms_days"),
  deliveryTerms: text("delivery_terms"),
  // Order Type (auto-detected from product stage)
  orderType: text("order_type"), // SAMPLE, PPAP, PILOT, PRODUCTION
  // Status
  status: text("status").default("DRAFT"), // DRAFT, CONFIRMED, IN_PRODUCTION, PARTIAL_DISPATCH, DISPATCHED, INVOICED, CLOSED, CANCELLED
  // Notes
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertSalesOrderSchema = createInsertSchema(salesOrders).omit({ id: true, createdAt: true });
export type InsertSalesOrder = z.infer<typeof insertSalesOrderSchema>;
export type SalesOrder = typeof salesOrders.$inferSelect;

// ===== SALES ORDER LINES =====
export const salesOrderLines = pgTable("sales_order_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  salesOrderId: varchar("sales_order_id").notNull(),
  lineNumber: integer("line_number").notNull(),
  productId: varchar("product_id").notNull(),
  description: text("description"),
  hsnCode: text("hsn_code"),
  quantity: integer("quantity").notNull(),
  uom: text("uom").default("PCS"),
  unitPrice: decimal("unit_price", { precision: 15, scale: 4 }).notNull(),
  discountPercent: decimal("discount_percent", { precision: 5, scale: 2 }).default("0"),
  lineTotal: decimal("line_total", { precision: 15, scale: 2 }).notNull(),
  gstRate: decimal("gst_rate", { precision: 5, scale: 2 }),
  cgstAmount: decimal("cgst_amount", { precision: 15, scale: 2 }),
  sgstAmount: decimal("sgst_amount", { precision: 15, scale: 2 }),
  igstAmount: decimal("igst_amount", { precision: 15, scale: 2 }),
  requestedDeliveryDate: date("requested_delivery_date"),
  promisedDeliveryDate: date("promised_delivery_date"),
  producedQuantity: integer("produced_quantity").default(0),
  dispatchedQuantity: integer("dispatched_quantity").default(0),
  invoicedQuantity: integer("invoiced_quantity").default(0),
  status: text("status").default("OPEN"), // OPEN, IN_PRODUCTION, PARTIAL, COMPLETE, CANCELLED
});

export const insertSalesOrderLineSchema = createInsertSchema(salesOrderLines).omit({ id: true });
export type InsertSalesOrderLine = z.infer<typeof insertSalesOrderLineSchema>;
export type SalesOrderLine = typeof salesOrderLines.$inferSelect;

// ===== DISPATCH NOTES =====
export const dispatchNotes = pgTable("dispatch_notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dispatchNumber: text("dispatch_number").notNull().unique(),
  plantId: varchar("plant_id").notNull(),
  customerId: varchar("customer_id").notNull(),
  salesOrderId: varchar("sales_order_id"),
  dispatchDate: date("dispatch_date").notNull(),
  // Shipping
  shippingAddressId: varchar("shipping_address_id"),
  vehicleNumber: text("vehicle_number"),
  transporterId: varchar("transporter_id"),
  lrNumber: text("lr_number"),
  lrDate: date("lr_date"),
  // E-Way Bill
  ewayBillNumber: text("eway_bill_number"),
  ewayBillDate: date("eway_bill_date"),
  // Status
  status: text("status").default("DRAFT"), // DRAFT, DISPATCHED, DELIVERED, CANCELLED
  deliveryDate: date("delivery_date"),
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// ===== DISPATCH LINES =====
export const dispatchLines = pgTable("dispatch_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dispatchNoteId: varchar("dispatch_note_id").notNull(),
  lineNumber: integer("line_number").notNull(),
  salesOrderLineId: varchar("sales_order_line_id"),
  productId: varchar("product_id").notNull(),
  heatNumberId: varchar("heat_number_id"),
  quantity: integer("quantity").notNull(),
  weight: decimal("weight", { precision: 15, scale: 4 }),
  uom: text("uom").default("PCS"),
  testCertificateId: varchar("test_certificate_id"),
});

export const insertDispatchNoteSchema = createInsertSchema(dispatchNotes).omit({ id: true, createdAt: true });
export type InsertDispatchNote = z.infer<typeof insertDispatchNoteSchema>;
export type DispatchNote = typeof dispatchNotes.$inferSelect;

export const insertDispatchLineSchema = createInsertSchema(dispatchLines).omit({ id: true });
export type InsertDispatchLine = z.infer<typeof insertDispatchLineSchema>;
export type DispatchLine = typeof dispatchLines.$inferSelect;

// ===== INVOICES =====
export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: text("invoice_number").notNull().unique(),
  plantId: varchar("plant_id").notNull(),
  customerId: varchar("customer_id").notNull(),
  salesOrderId: varchar("sales_order_id"),
  dispatchNoteId: varchar("dispatch_note_id"),
  invoiceDate: date("invoice_date").notNull(),
  dueDate: date("due_date"),
  // Amounts
  subtotal: decimal("subtotal", { precision: 15, scale: 2 }).notNull(),
  discountAmount: decimal("discount_amount", { precision: 15, scale: 2 }).default("0"),
  freightAmount: decimal("freight_amount", { precision: 15, scale: 2 }).default("0"),
  cgstAmount: decimal("cgst_amount", { precision: 15, scale: 2 }).default("0"),
  sgstAmount: decimal("sgst_amount", { precision: 15, scale: 2 }).default("0"),
  igstAmount: decimal("igst_amount", { precision: 15, scale: 2 }).default("0"),
  tcsAmount: decimal("tcs_amount", { precision: 15, scale: 2 }).default("0"),
  roundOffAmount: decimal("round_off_amount", { precision: 15, scale: 2 }).default("0"),
  totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).notNull(),
  // E-Invoice
  irn: text("irn"), // Invoice Reference Number from GST portal
  irnDate: date("irn_date"),
  qrCode: text("qr_code"),
  acknowledgeNumber: text("acknowledge_number"),
  // E-Way Bill
  ewayBillNumber: text("eway_bill_number"),
  ewayBillDate: date("eway_bill_date"),
  // Status
  status: text("status").default("DRAFT"), // DRAFT, POSTED, CANCELLED
  paidAmount: decimal("paid_amount", { precision: 15, scale: 2 }).default("0"),
  paymentStatus: text("payment_status").default("UNPAID"), // UNPAID, PARTIAL, PAID
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({ id: true, createdAt: true });
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;

// ===== INVOICE LINES =====
export const invoiceLines = pgTable("invoice_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: varchar("invoice_id").notNull(),
  lineNumber: integer("line_number").notNull(),
  dispatchLineId: varchar("dispatch_line_id"),
  productId: varchar("product_id").notNull(),
  heatNumberId: varchar("heat_number_id"),
  description: text("description"),
  hsnCode: text("hsn_code"),
  quantity: integer("quantity").notNull(),
  uom: text("uom").default("PCS"),
  unitPrice: decimal("unit_price", { precision: 15, scale: 4 }).notNull(),
  discountPercent: decimal("discount_percent", { precision: 5, scale: 2 }).default("0"),
  lineTotal: decimal("line_total", { precision: 15, scale: 2 }).notNull(),
  gstRate: decimal("gst_rate", { precision: 5, scale: 2 }),
  cgstAmount: decimal("cgst_amount", { precision: 15, scale: 2 }),
  sgstAmount: decimal("sgst_amount", { precision: 15, scale: 2 }),
  igstAmount: decimal("igst_amount", { precision: 15, scale: 2 }),
  testCertificateNumber: text("test_certificate_number"),
});

export const insertInvoiceLineSchema = createInsertSchema(invoiceLines).omit({ id: true });
export type InsertInvoiceLine = z.infer<typeof insertInvoiceLineSchema>;
export type InvoiceLine = typeof invoiceLines.$inferSelect;

// =====================================================
// PHASE 7: FINANCE MODULE
// =====================================================

// ===== CHART OF ACCOUNTS =====
export const chartOfAccounts = pgTable("chart_of_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  accountCode: text("account_code").notNull().unique(),
  accountName: text("account_name").notNull(),
  accountType: text("account_type").notNull(), // ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE
  parentAccountId: varchar("parent_account_id"),
  level: integer("level").default(1),
  isGroup: boolean("is_group").default(false),
  isSystemAccount: boolean("is_system_account").default(false),
  currency: text("currency").default("INR"),
  isActive: boolean("is_active").default(true),
  description: text("description"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertChartOfAccountSchema = createInsertSchema(chartOfAccounts).omit({ id: true, createdAt: true });
export type InsertChartOfAccount = z.infer<typeof insertChartOfAccountSchema>;
export type ChartOfAccount = typeof chartOfAccounts.$inferSelect;

// ===== JOURNAL ENTRIES =====
export const journalEntries = pgTable("journal_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  entryNumber: text("entry_number").notNull().unique(),
  entryDate: date("entry_date").notNull(),
  fiscalYearId: varchar("fiscal_year_id"),
  entryType: text("entry_type").notNull(), // MANUAL, SALES, PURCHASE, PAYMENT, RECEIPT, ADJUSTMENT
  reference: text("reference"),
  sourceType: text("source_type"), // INVOICE, GRN, PAYMENT, RECEIPT
  sourceId: varchar("source_id"),
  narration: text("narration").notNull(),
  totalDebit: decimal("total_debit", { precision: 15, scale: 2 }).default("0"),
  totalCredit: decimal("total_credit", { precision: 15, scale: 2 }).default("0"),
  status: text("status").default("DRAFT"), // DRAFT, POSTED, REVERSED
  postedBy: varchar("posted_by"),
  postedDate: timestamp("posted_date"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({ id: true, createdAt: true });
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;

// ===== JOURNAL ENTRY LINES =====
export const journalEntryLines = pgTable("journal_entry_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  journalEntryId: varchar("journal_entry_id").notNull(),
  lineNumber: integer("line_number").notNull(),
  accountId: varchar("account_id").notNull(),
  debitAmount: decimal("debit_amount", { precision: 15, scale: 2 }).default("0"),
  creditAmount: decimal("credit_amount", { precision: 15, scale: 2 }).default("0"),
  partyId: varchar("party_id"),
  narration: text("narration"),
  costCenterId: varchar("cost_center_id"),
});

export const insertJournalEntryLineSchema = createInsertSchema(journalEntryLines).omit({ id: true });
export type InsertJournalEntryLine = z.infer<typeof insertJournalEntryLineSchema>;
export type JournalEntryLine = typeof journalEntryLines.$inferSelect;

// ===== PAYABLES (AP) =====
export const payables = pgTable("payables", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  supplierId: varchar("supplier_id").notNull(),
  invoiceNumber: text("invoice_number").notNull(),
  invoiceDate: date("invoice_date").notNull(),
  dueDate: date("due_date").notNull(),
  grnId: varchar("grn_id"),
  purchaseOrderId: varchar("purchase_order_id"),
  invoiceAmount: decimal("invoice_amount", { precision: 15, scale: 2 }).notNull(),
  paidAmount: decimal("paid_amount", { precision: 15, scale: 2 }).default("0"),
  balanceAmount: decimal("balance_amount", { precision: 15, scale: 2 }).notNull(),
  // TDS
  tdsApplicable: boolean("tds_applicable").default(false),
  tdsSection: text("tds_section"),
  tdsRate: decimal("tds_rate", { precision: 5, scale: 2 }),
  tdsAmount: decimal("tds_amount", { precision: 15, scale: 2 }).default("0"),
  // Status
  status: text("status").default("OPEN"), // OPEN, PARTIAL, PAID, CANCELLED
  createdAt: timestamp("created_at").default(sql`now()`),
  // ── 3-Way Match (SCM) ──────────────────────────────────────────────────
  matchStatus: text("match_status").default("PENDING"),
  // PENDING | MATCHED | QTY_MISMATCH | PRICE_MISMATCH | BOTH_MISMATCH | PENDING_REVIEW
  matchVarianceAmount: decimal("match_variance_amount", { precision: 15, scale: 2 }),
  matchVariancePct: decimal("match_variance_pct", { precision: 5, scale: 2 }),
  matchDetails: jsonb("match_details"),
  overrideReason: text("override_reason"),
  overriddenBy: varchar("overridden_by"),
  // ── MSME Compliance ────────────────────────────────────────────────────
  isMsmePayable: boolean("is_msme_payable").default(false),
  msmePaymentDeadline: date("msme_payment_deadline"),
  msmeBreached: boolean("msme_breached").default(false),
  msmeInterestDays: integer("msme_interest_days"),
  msmeInterestAmount: decimal("msme_interest_amount", { precision: 15, scale: 2 }),
  // ── Invoice Reference ──────────────────────────────────────────────────
  supplierInvoiceRef: text("supplier_invoice_ref"),
  supplierInvoiceDate: date("supplier_invoice_date"),
  cgstAmount: decimal("cgst_amount", { precision: 15, scale: 2 }).default("0"),
  sgstAmount: decimal("sgst_amount", { precision: 15, scale: 2 }).default("0"),
  igstAmount: decimal("igst_amount", { precision: 15, scale: 2 }).default("0"),
  deviationApprovedBy: varchar("deviation_approved_by"),
  deviationNote: text("deviation_note"),
  matchNote: text("match_note"),
});

export const payableLines = pgTable("payable_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  payableId: varchar("payable_id").notNull(),
  grnLineId: varchar("grn_line_id"),
  poLineId: varchar("po_line_id"),
  description: text("description"),
  hsnCode: text("hsn_code"),
  materialGradeId: varchar("material_grade_id"),
  invoicedQty:  decimal("invoiced_qty",  { precision: 15, scale: 4 }).notNull(),
  acceptedQty:  decimal("accepted_qty",  { precision: 15, scale: 4 }),
  poQty:        decimal("po_qty",        { precision: 15, scale: 4 }),
  uom: text("uom").notNull(),
  invoicedPrice: decimal("invoiced_price", { precision: 15, scale: 4 }).notNull(),
  poPrice:       decimal("po_price",       { precision: 15, scale: 4 }),
  gstRate: decimal("gst_rate", { precision: 5, scale: 2 }),
  lineTotal: decimal("line_total", { precision: 15, scale: 2 }),
  qtyMatch:    boolean("qty_match"),
  priceMatch:  boolean("price_match"),
  qtyVariance: decimal("qty_variance", { precision: 15, scale: 4 }),
  priceVariance: decimal("price_variance", { precision: 15, scale: 4 }),
  priceVariancePct: decimal("price_variance_pct", { precision: 6, scale: 2 }),
});

export const insertPayableLineSchema = createInsertSchema(payableLines).omit({ id: true });
export type InsertPayableLine = z.infer<typeof insertPayableLineSchema>;
export type PayableLine = typeof payableLines.$inferSelect;

export const insertPayableSchema = createInsertSchema(payables).omit({ id: true, createdAt: true });
export type InsertPayable = z.infer<typeof insertPayableSchema>;
export type Payable = typeof payables.$inferSelect;

// ===== RECEIVABLES (AR) =====
export const receivables = pgTable("receivables", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull(),
  invoiceId: varchar("invoice_id").notNull(),
  invoiceNumber: text("invoice_number").notNull(),
  invoiceDate: date("invoice_date").notNull(),
  dueDate: date("due_date").notNull(),
  invoiceAmount: decimal("invoice_amount", { precision: 15, scale: 2 }).notNull(),
  receivedAmount: decimal("received_amount", { precision: 15, scale: 2 }).default("0"),
  balanceAmount: decimal("balance_amount", { precision: 15, scale: 2 }).notNull(),
  // TCS
  tcsApplicable: boolean("tcs_applicable").default(false),
  tcsRate: decimal("tcs_rate", { precision: 5, scale: 2 }),
  tcsAmount: decimal("tcs_amount", { precision: 15, scale: 2 }).default("0"),
  // Status
  status: text("status").default("OPEN"), // OPEN, PARTIAL, RECEIVED, CANCELLED
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertReceivableSchema = createInsertSchema(receivables).omit({ id: true, createdAt: true });
export type InsertReceivable = z.infer<typeof insertReceivableSchema>;
export type Receivable = typeof receivables.$inferSelect;

// ===== GST RETURNS =====
export const gstReturns = pgTable("gst_returns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  returnType: text("return_type").notNull(), // GSTR1, GSTR2, GSTR3B, GSTR9
  returnPeriod: text("return_period").notNull(), // YYYY-MM
  fiscalYearId: varchar("fiscal_year_id"),
  // Amounts
  taxableValue: decimal("taxable_value", { precision: 15, scale: 2 }).default("0"),
  cgstAmount: decimal("cgst_amount", { precision: 15, scale: 2 }).default("0"),
  sgstAmount: decimal("sgst_amount", { precision: 15, scale: 2 }).default("0"),
  igstAmount: decimal("igst_amount", { precision: 15, scale: 2 }).default("0"),
  cessAmount: decimal("cess_amount", { precision: 15, scale: 2 }).default("0"),
  totalTaxAmount: decimal("total_tax_amount", { precision: 15, scale: 2 }).default("0"),
  // Filing
  filingDate: date("filing_date"),
  acknowledgementNumber: text("acknowledgement_number"),
  status: text("status").default("DRAFT"), // DRAFT, PREPARED, FILED
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertGstReturnSchema = createInsertSchema(gstReturns).omit({ id: true, createdAt: true });
export type InsertGstReturn = z.infer<typeof insertGstReturnSchema>;
export type GstReturn = typeof gstReturns.$inferSelect;

// ===== PAYMENTS =====
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  paymentNumber: text("payment_number").notNull().unique(),
  paymentDate: date("payment_date").notNull(),
  paymentType: text("payment_type").notNull(), // OUTGOING (AP), INCOMING (AR)
  partyId: varchar("party_id").notNull(),
  paymentMode: text("payment_mode").notNull(), // CASH, CHEQUE, NEFT, RTGS, UPI
  bankAccountId: varchar("bank_account_id"),
  chequeNumber: text("cheque_number"),
  chequeDate: date("cheque_date"),
  transactionRef: text("transaction_ref"),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  tdsAmount: decimal("tds_amount", { precision: 15, scale: 2 }).default("0"),
  netAmount: decimal("net_amount", { precision: 15, scale: 2 }).notNull(),
  status: text("status").default("DRAFT"), // DRAFT, POSTED, CLEARED, BOUNCED, CANCELLED
  narration: text("narration"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true, createdAt: true });
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

// ===== PAYMENT ALLOCATIONS =====
export const paymentAllocations = pgTable("payment_allocations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  paymentId: varchar("payment_id").notNull(),
  documentType: text("document_type").notNull(), // PAYABLE, RECEIVABLE
  documentId: varchar("document_id").notNull(),
  allocatedAmount: decimal("allocated_amount", { precision: 15, scale: 2 }).notNull(),
});

export const insertPaymentAllocationSchema = createInsertSchema(paymentAllocations).omit({ id: true });
export type InsertPaymentAllocation = z.infer<typeof insertPaymentAllocationSchema>;
export type PaymentAllocation = typeof paymentAllocations.$inferSelect;

// =====================================================
// PHASE 8: SUPPORTING MODULES (CMMS, APS, TOOL ROOM, EHS)
// =====================================================

// ===== CMMS EQUIPMENT =====
export const equipment = pgTable("equipment", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentCode: text("equipment_code").notNull().unique(),
  equipmentName: text("equipment_name").notNull(),
  equipmentType: text("equipment_type").notNull(), // HAMMER, PRESS, FURNACE, CNC, TESTING, UTILITY, CUTTING, SHOT_BLASTING, GRINDING, MATERIAL_HANDLING, SURFACE_FINISHING, INSPECTION_TESTING, HEAT_TREATMENT_SUPPORT
  workCenterId: varchar("work_center_id"),
  plantId: varchar("plant_id").notNull(),
  manufacturer: text("manufacturer"),
  model: text("model"),
  serialNumber: text("serial_number"),
  purchaseDate: date("purchase_date"),
  installationDate: date("installation_date"),
  warrantyExpiry: date("warranty_expiry"),
  
  // ===== CAPACITY FIELDS (for APS integration) =====
  // Hammer specific
  hammerTonnage: decimal("hammer_tonnage", { precision: 6, scale: 2 }), // Tons (e.g., 1.0, 1.5, 2.0, 3.0, 5.0)
  blowsPerMinute: integer("blows_per_minute"), // Strokes per minute
  // Press specific
  pressTonnage: decimal("press_tonnage", { precision: 8, scale: 2 }), // Tons
  pressStroke: decimal("press_stroke", { precision: 6, scale: 2 }), // mm
  // Furnace specific
  furnaceCapacity: decimal("furnace_capacity", { precision: 8, scale: 2 }), // kg/hr or pieces/hr
  maxTemperature: integer("max_temperature"), // Celsius
  // CNC specific
  spindleHours: decimal("spindle_hours", { precision: 10, scale: 2 }), // Total hours run
  maxSpindleSpeed: integer("max_spindle_speed"), // RPM
  // General capacity
  capacityPerHour: decimal("capacity_per_hour", { precision: 10, scale: 2 }), // Pieces per hour
  capacityUom: text("capacity_uom").default("pcs"), // pcs, kg, units
  // Department-specific capacity
  batchCapacityKg: decimal("batch_capacity_kg", { precision: 15, scale: 2 }), // For batch ops (furnace, shot blasting, surface finishing): max kg per batch load
  batchesPerDay: integer("batches_per_day"), // How many batches the equipment can process per day
  cuttingCapacitySqCmPerHr: decimal("cutting_capacity_sq_cm_per_hr", { precision: 15, scale: 2 }), // For cutting machines: sq cm per hour
  
  // ===== SCHEDULING & AVAILABILITY =====
  availableHoursPerDay: decimal("available_hours_per_day", { precision: 5, scale: 2 }).default("8"),
  shiftsPerDay: integer("shifts_per_day").default(1), // 1, 2, or 3 shifts
  shiftPattern: text("shift_pattern"), // MORNING, EVENING, NIGHT, GENERAL, 24x7
  efficiencyRating: decimal("efficiency_rating", { precision: 5, scale: 2 }).default("85"), // OEE percentage
  setupTimeMinutes: integer("setup_time_minutes").default(0), // Default setup time
  minBatchSize: integer("min_batch_size").default(1),
  maxConcurrentJobs: integer("max_concurrent_jobs").default(1),
  
  // ===== UTILIZATION TRACKING =====
  totalOperatingHours: decimal("total_operating_hours", { precision: 12, scale: 2 }).default("0"),
  mtbf: decimal("mtbf", { precision: 10, scale: 2 }), // Mean Time Between Failures (hours)
  mttr: decimal("mttr", { precision: 10, scale: 2 }), // Mean Time To Repair (hours)
  lastDowntimeDate: date("last_downtime_date"),
  lastDowntimeHours: decimal("last_downtime_hours", { precision: 8, scale: 2 }),
  
  // ===== ENERGY & COST =====
  powerConsumptionKw: decimal("power_consumption_kw", { precision: 8, scale: 2 }),
  hourlyOperatingCost: decimal("hourly_operating_cost", { precision: 12, scale: 2 }),
  
  // Maintenance Settings
  pmFrequencyDays: integer("pm_frequency_days").default(30),
  lastPmDate: date("last_pm_date"),
  nextPmDue: date("next_pm_due"),

  // ===== COST CENTER & DEPRECIATION =====
  costCenterCode: text("cost_center_code"),
  assetCategory: text("asset_category"), // PLANT_MACHINERY, FURNITURE, VEHICLES, IT_EQUIPMENT
  originalCost: decimal("original_cost", { precision: 15, scale: 2 }),
  depreciationMethod: text("depreciation_method"), // SLM, WDV
  depreciationRate: decimal("depreciation_rate", { precision: 5, scale: 2 }),
  usefulLifeYears: integer("useful_life_years"),
  salvageValue: decimal("salvage_value", { precision: 15, scale: 2 }),
  capitalizationDate: date("capitalization_date"),

  // ===== CRITICALITY & TAGGING =====
  criticalityRating: text("criticality_rating"), // A, B, C
  riskScore: integer("risk_score"), // 1-10
  isBottleneck: boolean("is_bottleneck").default(false),
  tags: text("tags").array(),
  criticalityJustification: text("criticality_justification"),

  // ===== OWNERSHIP / RENTAL / LEASE =====
  ownershipType: text("ownership_type").default("OWNED"), // OWNED, RENTED, LEASED, BORROWED
  leaseVendor: text("lease_vendor"),
  leaseStartDate: date("lease_start_date"),
  leaseEndDate: date("lease_end_date"),
  monthlyRentalCost: decimal("monthly_rental_cost", { precision: 15, scale: 2 }),
  securityDeposit: decimal("security_deposit", { precision: 15, scale: 2 }),
  renewalOption: boolean("renewal_option").default(false),

  // Status
  status: text("status").default("OPERATIONAL"), // OPERATIONAL, DOWN, MAINTENANCE, STANDBY
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const insertEquipmentSchema = createInsertSchema(equipment).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertEquipment = z.infer<typeof insertEquipmentSchema>;
export type Equipment = typeof equipment.$inferSelect;

// ===== MAINTENANCE WORK ORDERS =====
export const maintenanceWorkOrders = pgTable("maintenance_work_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mwoNumber: text("mwo_number").notNull().unique(),
  equipmentId: varchar("equipment_id").notNull(),
  workOrderType: text("work_order_type").notNull(), // PREVENTIVE, CORRECTIVE, BREAKDOWN, OVERHAUL
  priority: text("priority").default("MEDIUM"), // LOW, MEDIUM, HIGH, CRITICAL
  reportedDate: date("reported_date").notNull(),
  reportedBy: varchar("reported_by"),
  problemDescription: text("problem_description"),
  // Planning
  plannedStartDate: date("planned_start_date"),
  plannedEndDate: date("planned_end_date"),
  estimatedHours: decimal("estimated_hours", { precision: 8, scale: 2 }),
  // Execution
  actualStartDate: date("actual_start_date"),
  actualEndDate: date("actual_end_date"),
  actualHours: decimal("actual_hours", { precision: 8, scale: 2 }),
  workPerformed: text("work_performed"),
  rootCause: text("root_cause"),
  // Cost
  laborCost: decimal("labor_cost", { precision: 15, scale: 2 }).default("0"),
  partsCost: decimal("parts_cost", { precision: 15, scale: 2 }).default("0"),
  externalCost: decimal("external_cost", { precision: 15, scale: 2 }).default("0"),
  totalCost: decimal("total_cost", { precision: 15, scale: 2 }).default("0"),
  // Assignment
  assignedTo: varchar("assigned_to"),
  status: text("status").default("OPEN"), // OPEN, PLANNED, IN_PROGRESS, COMPLETED, CANCELLED
  completedBy: varchar("completed_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertMaintenanceWorkOrderSchema = createInsertSchema(maintenanceWorkOrders).omit({ id: true, createdAt: true });
export type InsertMaintenanceWorkOrder = z.infer<typeof insertMaintenanceWorkOrderSchema>;
export type MaintenanceWorkOrder = typeof maintenanceWorkOrders.$inferSelect;

// ===== SPARE PARTS =====
export const spareParts = pgTable("spare_parts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partCode: text("part_code").notNull().unique(),
  partName: text("part_name").notNull(),
  category: text("category"), // MECHANICAL, ELECTRICAL, HYDRAULIC, PNEUMATIC
  equipmentId: varchar("equipment_id"),
  reorderLevel: integer("reorder_level").default(0),
  stockQuantity: integer("stock_quantity").default(0),
  unitCost: decimal("unit_cost", { precision: 15, scale: 2 }),
  warehouseId: varchar("warehouse_id"),
  isActive: boolean("is_active").default(true),
});

export const insertSparePartSchema = createInsertSchema(spareParts).omit({ id: true });
export type InsertSparePart = z.infer<typeof insertSparePartSchema>;
export type SparePart = typeof spareParts.$inferSelect;

// ===== EQUIPMENT DOCUMENTS =====
export const equipmentDocuments = pgTable("equipment_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  documentType: text("document_type").notNull(), // MANUAL, DRAWING, SAFETY_DATASHEET, WARRANTY_CERT, INSURANCE, INSTALLATION_REPORT, PHOTO, OTHER
  fileName: text("file_name").notNull(),
  fileUrl: text("file_url").notNull(),
  description: text("description"),
  uploadedBy: varchar("uploaded_by"),
  uploadDate: date("upload_date"),
  expiryDate: date("expiry_date"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertEquipmentDocumentSchema = createInsertSchema(equipmentDocuments).omit({ id: true, createdAt: true });
export type InsertEquipmentDocument = z.infer<typeof insertEquipmentDocumentSchema>;
export type EquipmentDocument = typeof equipmentDocuments.$inferSelect;

// ===== PM CHECKLIST TEMPLATES =====
export const pmChecklistTemplates = pgTable("pm_checklist_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  templateName: text("template_name").notNull(),
  equipmentType: text("equipment_type").notNull(),
  frequency: text("frequency").notNull(), // DAILY, WEEKLY, MONTHLY, QUARTERLY, ANNUAL
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertPmChecklistTemplateSchema = createInsertSchema(pmChecklistTemplates).omit({ id: true, createdAt: true });
export type InsertPmChecklistTemplate = z.infer<typeof insertPmChecklistTemplateSchema>;
export type PmChecklistTemplate = typeof pmChecklistTemplates.$inferSelect;

// ===== PM CHECKLIST ITEMS =====
export const pmChecklistItems = pgTable("pm_checklist_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id").notNull(),
  sequenceNumber: integer("sequence_number").notNull(),
  checkDescription: text("check_description").notNull(),
  checkType: text("check_type").notNull(), // OK_NOT_OK, NUMERIC_READING, YES_NO, TEXT
  standardValue: text("standard_value"),
  minValue: text("min_value"),
  maxValue: text("max_value"),
  isMandatory: boolean("is_mandatory").default(true),
});
export const insertPmChecklistItemSchema = createInsertSchema(pmChecklistItems).omit({ id: true });
export type InsertPmChecklistItem = z.infer<typeof insertPmChecklistItemSchema>;
export type PmChecklistItem = typeof pmChecklistItems.$inferSelect;

// ===== PM CHECKLIST RECORDS =====
export const pmChecklistRecords = pgTable("pm_checklist_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id").notNull(),
  equipmentId: varchar("equipment_id").notNull(),
  completedDate: date("completed_date").notNull(),
  completedBy: varchar("completed_by"),
  overallResult: text("overall_result"), // PASS, FAIL, PARTIAL
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertPmChecklistRecordSchema = createInsertSchema(pmChecklistRecords).omit({ id: true, createdAt: true });
export type InsertPmChecklistRecord = z.infer<typeof insertPmChecklistRecordSchema>;
export type PmChecklistRecord = typeof pmChecklistRecords.$inferSelect;

// ===== PM CHECKLIST ITEM RESULTS =====
export const pmChecklistItemResults = pgTable("pm_checklist_item_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  checklistRecordId: varchar("checklist_record_id").notNull(),
  checklistItemId: varchar("checklist_item_id").notNull(),
  actualValue: text("actual_value"),
  status: text("status"), // OK, NOT_OK, SKIPPED
  photoUrl: text("photo_url"),
  remarks: text("remarks"),
});
export const insertPmChecklistItemResultSchema = createInsertSchema(pmChecklistItemResults).omit({ id: true });
export type InsertPmChecklistItemResult = z.infer<typeof insertPmChecklistItemResultSchema>;
export type PmChecklistItemResult = typeof pmChecklistItemResults.$inferSelect;

// ===== SPARE PARTS CONSUMPTION =====
export const sparePartsConsumption = pgTable("spare_parts_consumption", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workOrderId: varchar("work_order_id"),
  sparePartId: varchar("spare_part_id").notNull(),
  equipmentId: varchar("equipment_id").notNull(),
  quantityUsed: integer("quantity_used").notNull(),
  unitCostAtTime: decimal("unit_cost_at_time", { precision: 15, scale: 2 }),
  totalCost: decimal("total_cost", { precision: 15, scale: 2 }),
  issuedBy: varchar("issued_by"),
  issuedDate: date("issued_date").notNull(),
  returnedQuantity: integer("returned_quantity").default(0),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertSparePartsConsumptionSchema = createInsertSchema(sparePartsConsumption).omit({ id: true, createdAt: true });
export type InsertSparePartsConsumption = z.infer<typeof insertSparePartsConsumptionSchema>;
export type SparePartsConsumption = typeof sparePartsConsumption.$inferSelect;

// ===== METER READINGS =====
export const meterReadings = pgTable("meter_readings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  readingDate: date("reading_date").notNull(),
  shift: text("shift"), // MORNING, EVENING, NIGHT, GENERAL
  readingType: text("reading_type").notNull(), // HOUR_METER, CYCLE_COUNTER, TEMPERATURE, PRESSURE, ENERGY_KWH, ENERGY_GAS, ENERGY_FUEL, COMPRESSED_AIR, OTHER
  readingValue: decimal("reading_value", { precision: 15, scale: 4 }).notNull(),
  unit: text("unit"),
  consumption: decimal("consumption", { precision: 15, scale: 4 }),
  recordedBy: varchar("recorded_by"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertMeterReadingSchema = createInsertSchema(meterReadings).omit({ id: true, createdAt: true });
export type InsertMeterReading = z.infer<typeof insertMeterReadingSchema>;
export type MeterReading = typeof meterReadings.$inferSelect;

// ===== LUBRICATION SCHEDULES =====
export const lubricationSchedules = pgTable("lubrication_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  lubricationPoint: text("lubrication_point").notNull(),
  lubricantType: text("lubricant_type"),
  quantity: decimal("quantity", { precision: 10, scale: 2 }),
  quantityUnit: text("quantity_unit"), // ml, grams, liters
  frequency: text("frequency").notNull(), // DAILY, WEEKLY, MONTHLY
  method: text("method"), // GREASE_GUN, OIL_CAN, AUTO_LUBRICATOR, SPRAY
  isActive: boolean("is_active").default(true),
});
export const insertLubricationScheduleSchema = createInsertSchema(lubricationSchedules).omit({ id: true });
export type InsertLubricationSchedule = z.infer<typeof insertLubricationScheduleSchema>;
export type LubricationSchedule = typeof lubricationSchedules.$inferSelect;

// ===== LUBRICATION LOGS =====
export const lubricationLogs = pgTable("lubrication_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scheduleId: varchar("schedule_id"),
  equipmentId: varchar("equipment_id").notNull(),
  lubricationDate: date("lubrication_date").notNull(),
  doneBy: varchar("done_by"),
  lubricantUsed: text("lubricant_used"),
  quantityUsed: decimal("quantity_used", { precision: 10, scale: 2 }),
  conditionObserved: text("condition_observed"), // NORMAL, CONTAMINATED, EXCESS_WEAR
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertLubricationLogSchema = createInsertSchema(lubricationLogs).omit({ id: true, createdAt: true });
export type InsertLubricationLog = z.infer<typeof insertLubricationLogSchema>;
export type LubricationLog = typeof lubricationLogs.$inferSelect;

// ===== SHIFT HANDOVER RECORDS =====
export const shiftHandoverRecords = pgTable("shift_handover_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  handoverDate: date("handover_date").notNull(),
  outgoingShift: text("outgoing_shift").notNull(), // MORNING, EVENING, NIGHT
  outgoingOperator: varchar("outgoing_operator"),
  incomingOperator: varchar("incoming_operator"),
  machineCondition: text("machine_condition").notNull(), // RUNNING_OK, RUNNING_WITH_ISSUE, STOPPED
  issuesPending: text("issues_pending"),
  hasAbnormality: boolean("has_abnormality").default(false),
  abnormalityDescription: text("abnormality_description"),
  productionCount: integer("production_count"),
  coolantOilLevelOk: boolean("coolant_oil_level_ok").default(true),
  safetyGuardsInPlace: boolean("safety_guards_in_place").default(true),
  housekeepingDone: boolean("housekeeping_done").default(true),
  outgoingSignoff: boolean("outgoing_signoff").default(false),
  outgoingSignoffTime: timestamp("outgoing_signoff_time"),
  incomingAcknowledgement: boolean("incoming_acknowledgement").default(false),
  incomingAcknowledgementTime: timestamp("incoming_acknowledgement_time"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertShiftHandoverRecordSchema = createInsertSchema(shiftHandoverRecords).omit({ id: true, createdAt: true });
export type InsertShiftHandoverRecord = z.infer<typeof insertShiftHandoverRecordSchema>;
export type ShiftHandoverRecord = typeof shiftHandoverRecords.$inferSelect;

// ===== DIE MOUNTING LOGS =====
export const dieMountingLogs = pgTable("die_mounting_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  dieId: varchar("die_id"),
  mountedDateTime: timestamp("mounted_date_time").notNull(),
  dismountedDateTime: timestamp("dismounted_date_time"),
  setupPerson: varchar("setup_person"),
  setupTimeMinutes: integer("setup_time_minutes"),
  piecesProduced: integer("pieces_produced"),
  dismountReason: text("dismount_reason"), // JOB_COMPLETE, DIE_DAMAGE, CHANGEOVER, MAINTENANCE
  dieConditionAtDismount: text("die_condition_at_dismount"), // GOOD, WORN, DAMAGED, SCRAP
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertDieMountingLogSchema = createInsertSchema(dieMountingLogs).omit({ id: true, createdAt: true });
export type InsertDieMountingLog = z.infer<typeof insertDieMountingLogSchema>;
export type DieMountingLog = typeof dieMountingLogs.$inferSelect;

// ===== BREAKDOWN ANALYSES =====
export const breakdownAnalyses = pgTable("breakdown_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workOrderId: varchar("work_order_id"),
  failureMode: text("failure_mode"), // MECHANICAL_WEAR, FATIGUE_CRACK, ELECTRICAL_FAULT, OVERHEATING, HYDRAULIC_LEAK, SEAL_FAILURE, BEARING_FAILURE, MOTOR_BURNOUT, CONTROL_SYSTEM, OTHER
  failureComponent: text("failure_component"),
  failureClassification: text("failure_classification"), // MECHANICAL, ELECTRICAL, HYDRAULIC, PNEUMATIC, INSTRUMENTATION, OPERATOR_ERROR
  severity: text("severity"), // MINOR, MAJOR, CRITICAL
  productionHoursLost: decimal("production_hours_lost", { precision: 8, scale: 2 }),
  quantityLost: integer("quantity_lost"),
  rootCause: text("root_cause"),
  correctiveAction: text("corrective_action"),
  preventiveAction: text("preventive_action"),
  isRepeatFailure: boolean("is_repeat_failure").default(false),
  previousFailureId: varchar("previous_failure_id"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertBreakdownAnalysisSchema = createInsertSchema(breakdownAnalyses).omit({ id: true, createdAt: true });
export type InsertBreakdownAnalysis = z.infer<typeof insertBreakdownAnalysisSchema>;
export type BreakdownAnalysis = typeof breakdownAnalyses.$inferSelect;

// ===== CALIBRATION RECORDS =====
export const calibrationRecords = pgTable("calibration_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  instrumentName: text("instrument_name").notNull(),
  instrumentCode: text("instrument_code"),
  serialNumber: text("serial_number"),
  calibrationAgency: text("calibration_agency"),
  calibrationDate: date("calibration_date").notNull(),
  nextDueDate: date("next_due_date"),
  certificateNumber: text("certificate_number"),
  certificateFileUrl: text("certificate_file_url"),
  readingBefore: text("reading_before"),
  readingAfter: text("reading_after"),
  result: text("result"), // PASS, FAIL, CONDITIONAL
  calibratedBy: varchar("calibrated_by"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertCalibrationRecordSchema = createInsertSchema(calibrationRecords).omit({ id: true, createdAt: true });
export type InsertCalibrationRecord = z.infer<typeof insertCalibrationRecordSchema>;
export type CalibrationRecord = typeof calibrationRecords.$inferSelect;

// ===== CONDITION MONITORING READINGS =====
export const conditionMonitoringReadings = pgTable("condition_monitoring_readings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  monitoringDate: date("monitoring_date").notNull(),
  monitoringType: text("monitoring_type").notNull(), // VIBRATION, TEMPERATURE, OIL_ANALYSIS, NOISE, ULTRASONIC
  measurementPoint: text("measurement_point"),
  readingValue: decimal("reading_value", { precision: 15, scale: 4 }).notNull(),
  unit: text("unit"),
  alertLevel: text("alert_level"), // NORMAL, WARNING, CRITICAL
  thresholdReference: decimal("threshold_reference", { precision: 15, scale: 4 }),
  recordedBy: varchar("recorded_by"),
  analysisReportUrl: text("analysis_report_url"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertConditionMonitoringReadingSchema = createInsertSchema(conditionMonitoringReadings).omit({ id: true, createdAt: true });
export type InsertConditionMonitoringReading = z.infer<typeof insertConditionMonitoringReadingSchema>;
export type ConditionMonitoringReading = typeof conditionMonitoringReadings.$inferSelect;

// ===== EQUIPMENT SUB-ASSEMBLIES =====
export const equipmentSubAssemblies = pgTable("equipment_sub_assemblies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  subAssemblyName: text("sub_assembly_name").notNull(),
  subAssemblyCode: text("sub_assembly_code"),
  manufacturer: text("manufacturer"),
  serialNumber: text("serial_number"),
  installationDate: date("installation_date"),
  isCritical: boolean("is_critical").default(false),
  replacementCost: decimal("replacement_cost", { precision: 15, scale: 2 }),
  expectedLife: text("expected_life"),
  currentCondition: text("current_condition"), // GOOD, FAIR, POOR, REPLACE_SOON
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertEquipmentSubAssemblySchema = createInsertSchema(equipmentSubAssemblies).omit({ id: true, createdAt: true });
export type InsertEquipmentSubAssembly = z.infer<typeof insertEquipmentSubAssemblySchema>;
export type EquipmentSubAssembly = typeof equipmentSubAssemblies.$inferSelect;

// ===== EQUIPMENT TRANSFERS =====
export const equipmentTransfers = pgTable("equipment_transfers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  fromPlant: text("from_plant"),
  fromWorkCenter: text("from_work_center"),
  toPlant: text("to_plant"),
  toWorkCenter: text("to_work_center"),
  transferDate: date("transfer_date").notNull(),
  reason: text("reason"), // RELOCATION, LOAN, SENT_FOR_REPAIR, LAYOUT_CHANGE, OTHER
  authorizedBy: varchar("authorized_by"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertEquipmentTransferSchema = createInsertSchema(equipmentTransfers).omit({ id: true, createdAt: true });
export type InsertEquipmentTransfer = z.infer<typeof insertEquipmentTransferSchema>;
export type EquipmentTransfer = typeof equipmentTransfers.$inferSelect;

// ===== VENDOR AMC CONTRACTS =====
export const vendorAmcContracts = pgTable("vendor_amc_contracts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  vendorName: text("vendor_name").notNull(),
  contractType: text("contract_type").notNull(), // AMC_COMPREHENSIVE, AMC_NON_COMPREHENSIVE, ON_CALL, WARRANTY_SERVICE
  contractNumber: text("contract_number"),
  startDate: date("start_date"),
  endDate: date("end_date"),
  annualCost: decimal("annual_cost", { precision: 15, scale: 2 }),
  coverageDetails: text("coverage_details"),
  responseTimeSlaHours: decimal("response_time_sla_hours", { precision: 6, scale: 2 }),
  contactPerson: text("contact_person"),
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
  renewalAlertDays: integer("renewal_alert_days").default(30),
  policyDocumentUrl: text("policy_document_url"),
  status: text("status").default("ACTIVE"), // ACTIVE, EXPIRED, CANCELLED
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertVendorAmcContractSchema = createInsertSchema(vendorAmcContracts).omit({ id: true, createdAt: true });
export type InsertVendorAmcContract = z.infer<typeof insertVendorAmcContractSchema>;
export type VendorAmcContract = typeof vendorAmcContracts.$inferSelect;

// ===== WARRANTY CLAIMS =====
export const warrantyClaims = pgTable("warranty_claims", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  claimNumber: text("claim_number"),
  claimDate: date("claim_date").notNull(),
  problemDescription: text("problem_description"),
  linkedWorkOrderId: varchar("linked_work_order_id"),
  manufacturer: text("manufacturer"),
  claimAmount: decimal("claim_amount", { precision: 15, scale: 2 }),
  status: text("status").default("FILED"), // FILED, UNDER_REVIEW, APPROVED, PARTIALLY_APPROVED, REJECTED
  amountRecovered: decimal("amount_recovered", { precision: 15, scale: 2 }),
  resolutionDescription: text("resolution_description"),
  resolutionDate: date("resolution_date"),
  supportingDocumentsUrl: text("supporting_documents_url"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertWarrantyClaimSchema = createInsertSchema(warrantyClaims).omit({ id: true, createdAt: true });
export type InsertWarrantyClaim = z.infer<typeof insertWarrantyClaimSchema>;
export type WarrantyClaim = typeof warrantyClaims.$inferSelect;

// ===== EQUIPMENT INSURANCE =====
export const equipmentInsurance = pgTable("equipment_insurance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  policyNumber: text("policy_number"),
  insuranceProvider: text("insurance_provider"),
  coverageType: text("coverage_type"), // COMPREHENSIVE, FIRE, BREAKDOWN, ALL_RISK
  coverageAmount: decimal("coverage_amount", { precision: 15, scale: 2 }),
  premiumAmount: decimal("premium_amount", { precision: 15, scale: 2 }),
  premiumFrequency: text("premium_frequency"), // ANNUAL, HALF_YEARLY, QUARTERLY
  policyStartDate: date("policy_start_date"),
  policyEndDate: date("policy_end_date"),
  lastPremiumPaidDate: date("last_premium_paid_date"),
  agentName: text("agent_name"),
  agentContact: text("agent_contact"),
  policyDocumentUrl: text("policy_document_url"),
  status: text("status").default("ACTIVE"), // ACTIVE, EXPIRED, UNDER_CLAIM
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertEquipmentInsuranceSchema = createInsertSchema(equipmentInsurance).omit({ id: true, createdAt: true });
export type InsertEquipmentInsurance = z.infer<typeof insertEquipmentInsuranceSchema>;
export type EquipmentInsurance = typeof equipmentInsurance.$inferSelect;

// ===== STATUTORY CERTIFICATES =====
export const statutoryCertificates = pgTable("statutory_certificates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  certificateType: text("certificate_type").notNull(), // BOILER_INSPECTION, PRESSURE_VESSEL, ELECTRICAL_SAFETY, LIFTING_EQUIPMENT, POLLUTION_CONTROL, FACTORY_INSPECTOR
  certificateNumber: text("certificate_number"),
  issuingAuthority: text("issuing_authority"),
  issueDate: date("issue_date"),
  validUntil: date("valid_until"),
  certificateFileUrl: text("certificate_file_url"),
  inspectionAgency: text("inspection_agency"),
  result: text("result"), // APPROVED, CONDITIONAL, REJECTED
  conditionsRemarks: text("conditions_remarks"),
  nextInspectionDue: date("next_inspection_due"),
  alertDaysBefore: integer("alert_days_before").default(30),
  status: text("status").default("VALID"), // VALID, EXPIRED, PENDING_RENEWAL
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertStatutoryCertificateSchema = createInsertSchema(statutoryCertificates).omit({ id: true, createdAt: true });
export type InsertStatutoryCertificate = z.infer<typeof insertStatutoryCertificateSchema>;
export type StatutoryCertificate = typeof statutoryCertificates.$inferSelect;

// ===== SAFETY INSPECTIONS =====
export const safetyInspections = pgTable("safety_inspections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  inspectionType: text("inspection_type").notNull(), // SAFETY_AUDIT, RISK_ASSESSMENT, LOTO_VERIFICATION, FIRE_SAFETY_CHECK
  inspectionDate: date("inspection_date").notNull(),
  nextDueDate: date("next_due_date"),
  inspectorName: text("inspector_name"),
  result: text("result"), // PASS, FAIL, CONDITIONAL
  findings: text("findings"),
  correctiveActionsRequired: text("corrective_actions_required"),
  correctiveActionCompletedDate: date("corrective_action_completed_date"),
  certificateReportUrl: text("certificate_report_url"),
  linkedIncidentId: varchar("linked_incident_id"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertSafetyInspectionSchema = createInsertSchema(safetyInspections).omit({ id: true, createdAt: true });
export type InsertSafetyInspection = z.infer<typeof insertSafetyInspectionSchema>;
export type SafetyInspection = typeof safetyInspections.$inferSelect;

// ===== PERMIT TO WORK =====
export const permitToWork = pgTable("permit_to_work", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  permitNumber: text("permit_number").notNull().unique(),
  equipmentId: varchar("equipment_id"),
  permitType: text("permit_type").notNull(), // HOT_WORK, CONFINED_SPACE, ELECTRICAL, HEIGHT_WORK, EXCAVATION
  workDescription: text("work_description"),
  requestedBy: varchar("requested_by"),
  requestDate: date("request_date"),
  hazardsIdentified: text("hazards_identified"),
  precautionsRequired: text("precautions_required"),
  lotoRequired: boolean("loto_required").default(false),
  lotoPoints: text("loto_points"),
  approvedBy: varchar("approved_by"),
  approvalDate: date("approval_date"),
  validFrom: timestamp("valid_from"),
  validUntil: timestamp("valid_until"),
  workCompleted: boolean("work_completed").default(false),
  areaCleared: boolean("area_cleared").default(false),
  closedBy: varchar("closed_by"),
  closedDate: date("closed_date"),
  status: text("status").default("REQUESTED"), // REQUESTED, APPROVED, ACTIVE, CLOSED, CANCELLED
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertPermitToWorkSchema = createInsertSchema(permitToWork).omit({ id: true, createdAt: true });
export type InsertPermitToWork = z.infer<typeof insertPermitToWorkSchema>;
export type PermitToWork = typeof permitToWork.$inferSelect;

// ===== SHUTDOWN PLANS =====
export const shutdownPlans = pgTable("shutdown_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shutdownName: text("shutdown_name").notNull(),
  plannedStartDate: date("planned_start_date"),
  plannedEndDate: date("planned_end_date"),
  actualStartDate: date("actual_start_date"),
  actualEndDate: date("actual_end_date"),
  shutdownType: text("shutdown_type"), // ANNUAL, MID_YEAR, EMERGENCY, EQUIPMENT_SPECIFIC
  budgetEstimated: decimal("budget_estimated", { precision: 15, scale: 2 }),
  actualCost: decimal("actual_cost", { precision: 15, scale: 2 }),
  status: text("status").default("PLANNING"), // PLANNING, APPROVED, IN_PROGRESS, COMPLETED
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertShutdownPlanSchema = createInsertSchema(shutdownPlans).omit({ id: true, createdAt: true });
export type InsertShutdownPlan = z.infer<typeof insertShutdownPlanSchema>;
export type ShutdownPlan = typeof shutdownPlans.$inferSelect;

// ===== SHUTDOWN TASKS =====
export const shutdownTasks = pgTable("shutdown_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shutdownId: varchar("shutdown_id").notNull(),
  equipmentId: varchar("equipment_id"),
  taskDescription: text("task_description").notNull(),
  assignedTo: text("assigned_to"),
  estimatedHours: decimal("estimated_hours", { precision: 8, scale: 2 }),
  partsRequired: text("parts_required").array(),
  sequencePriority: integer("sequence_priority"),
  status: text("status").default("PENDING"), // PENDING, IN_PROGRESS, COMPLETED
  actualHours: decimal("actual_hours", { precision: 8, scale: 2 }),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertShutdownTaskSchema = createInsertSchema(shutdownTasks).omit({ id: true, createdAt: true });
export type InsertShutdownTask = z.infer<typeof insertShutdownTaskSchema>;
export type ShutdownTask = typeof shutdownTasks.$inferSelect;

// ===== PREDICTIVE MAINTENANCE RULES =====
export const predictiveMaintenanceRules = pgTable("predictive_maintenance_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ruleName: text("rule_name").notNull(),
  equipmentId: varchar("equipment_id"),
  equipmentType: text("equipment_type"),
  monitoringParameter: text("monitoring_parameter").notNull(), // VIBRATION, TEMPERATURE, HOURS_RUN, CYCLE_COUNT, OIL_CONDITION
  conditionOperator: text("condition_operator").notNull(), // GREATER_THAN, LESS_THAN, BETWEEN
  thresholdValue: decimal("threshold_value", { precision: 15, scale: 4 }).notNull(),
  secondaryValue: decimal("secondary_value", { precision: 15, scale: 4 }),
  action: text("action").notNull(), // AUTO_CREATE_WO, SEND_ALERT, CHANGE_STATUS
  workOrderPriority: text("work_order_priority"),
  workOrderDescription: text("work_order_description"),
  isActive: boolean("is_active").default(true),
  lastTriggeredDate: timestamp("last_triggered_date"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertPredictiveMaintenanceRuleSchema = createInsertSchema(predictiveMaintenanceRules).omit({ id: true, createdAt: true });
export type InsertPredictiveMaintenanceRule = z.infer<typeof insertPredictiveMaintenanceRuleSchema>;
export type PredictiveMaintenanceRule = typeof predictiveMaintenanceRules.$inferSelect;

// ===== MAINTENANCE SLA CONFIG =====
export const maintenanceSlaConfig = pgTable("maintenance_sla_config", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  priorityLevel: text("priority_level").notNull().unique(), // CRITICAL, HIGH, MEDIUM, LOW
  responseTimeTargetHours: decimal("response_time_target_hours", { precision: 6, scale: 2 }).notNull(),
  resolutionTimeTargetHours: decimal("resolution_time_target_hours", { precision: 6, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertMaintenanceSlaConfigSchema = createInsertSchema(maintenanceSlaConfig).omit({ id: true, createdAt: true });
export type InsertMaintenanceSlaConfig = z.infer<typeof insertMaintenanceSlaConfigSchema>;
export type MaintenanceSlaConfig = typeof maintenanceSlaConfig.$inferSelect;

// ===== EQUIPMENT AUDIT TRAIL =====
export const equipmentAuditTrail = pgTable("equipment_audit_trail", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").notNull(),
  changedField: text("changed_field").notNull(),
  oldValue: text("old_value"),
  newValue: text("new_value"),
  changedBy: varchar("changed_by"),
  changedAt: timestamp("changed_at").default(sql`now()`),
  changeType: text("change_type"), // STATUS_CHANGE, DATA_EDIT, MAINTENANCE_UPDATE
});
export const insertEquipmentAuditTrailSchema = createInsertSchema(equipmentAuditTrail).omit({ id: true, changedAt: true });
export type InsertEquipmentAuditTrail = z.infer<typeof insertEquipmentAuditTrailSchema>;
export type EquipmentAuditTrail = typeof equipmentAuditTrail.$inferSelect;

// ===== APS SCHEDULING RESOURCES =====
export const schedulingResources = pgTable("scheduling_resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  resourceCode: text("resource_code").notNull().unique(),
  resourceName: text("resource_name").notNull(),
  resourceType: text("resource_type").notNull(), // WORK_CENTER, MACHINE, OPERATOR, DIE
  linkedId: varchar("linked_id"), // Link to work_centers, equipment, employees, dies
  plantId: varchar("plant_id").notNull(),
  // Capacity
  availableHoursPerDay: decimal("available_hours_per_day", { precision: 5, scale: 2 }).default("8"),
  efficiencyFactor: decimal("efficiency_factor", { precision: 5, scale: 2 }).default("1"),
  // Constraints
  maxConcurrentJobs: integer("max_concurrent_jobs").default(1),
  setupTimeMinutes: integer("setup_time_minutes").default(0),
  isActive: boolean("is_active").default(true),
});

export const insertSchedulingResourceSchema = createInsertSchema(schedulingResources).omit({ id: true });
export type InsertSchedulingResource = z.infer<typeof insertSchedulingResourceSchema>;
export type SchedulingResource = typeof schedulingResources.$inferSelect;

// ===== PRODUCTION SCHEDULE =====
export const productionSchedule = pgTable("production_schedule", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scheduleDate: date("schedule_date").notNull(),
  workOrderId: varchar("work_order_id").notNull(),
  jobCardId: varchar("job_card_id"),
  resourceId: varchar("resource_id").notNull(),
  // Timing
  scheduledStartTime: timestamp("scheduled_start_time").notNull(),
  scheduledEndTime: timestamp("scheduled_end_time").notNull(),
  scheduledQuantity: integer("scheduled_quantity").notNull(),
  // Actual
  actualStartTime: timestamp("actual_start_time"),
  actualEndTime: timestamp("actual_end_time"),
  actualQuantity: integer("actual_quantity").default(0),
  // Status
  status: text("status").default("SCHEDULED"), // SCHEDULED, IN_PROGRESS, COMPLETED, DELAYED, CANCELLED
  delayReason: text("delay_reason"),
  sequence: integer("sequence").default(1),
});

export const insertProductionScheduleSchema = createInsertSchema(productionSchedule).omit({ id: true });
export type InsertProductionSchedule = z.infer<typeof insertProductionScheduleSchema>;
export type ProductionSchedule = typeof productionSchedule.$inferSelect;

// ===== APS SCHEDULING CONSTRAINTS =====

// Resource Shift Assignments - which shifts apply to which resources
export const resourceShiftAssignments = pgTable("resource_shift_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  resourceId: varchar("resource_id").notNull(),
  shiftId: varchar("shift_id").notNull(),
  dayOfWeek: integer("day_of_week").notNull(), // 0=Sunday, 1=Monday, etc.
  isActive: boolean("is_active").default(true),
  effectiveFrom: date("effective_from"),
  effectiveTo: date("effective_to"),
});

export const insertResourceShiftAssignmentSchema = createInsertSchema(resourceShiftAssignments).omit({ id: true });
export type InsertResourceShiftAssignment = z.infer<typeof insertResourceShiftAssignmentSchema>;
export type ResourceShiftAssignment = typeof resourceShiftAssignments.$inferSelect;

// Operator Skills Matrix - which operators can operate which resources
export const operatorSkills = pgTable("operator_skills", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").notNull(),
  resourceId: varchar("resource_id").notNull(),
  skillLevel: text("skill_level").default("BASIC"), // BASIC, INTERMEDIATE, ADVANCED, EXPERT
  certificationDate: date("certification_date"),
  certificationExpiry: date("certification_expiry"),
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
});

export const insertOperatorSkillSchema = createInsertSchema(operatorSkills).omit({ id: true });
export type InsertOperatorSkill = z.infer<typeof insertOperatorSkillSchema>;
export type OperatorSkill = typeof operatorSkills.$inferSelect;

// Maintenance Windows - planned downtime periods for resources
export const maintenanceWindows = pgTable("maintenance_windows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  resourceId: varchar("resource_id").notNull(),
  windowType: text("window_type").notNull(), // PREVENTIVE, CORRECTIVE, CALIBRATION, INSPECTION
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  recurrence: text("recurrence"), // ONCE, DAILY, WEEKLY, MONTHLY
  recurrenceEndDate: date("recurrence_end_date"),
  description: text("description"),
  status: text("status").default("SCHEDULED"), // SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertMaintenanceWindowSchema = createInsertSchema(maintenanceWindows).omit({ id: true, createdAt: true });
export type InsertMaintenanceWindow = z.infer<typeof insertMaintenanceWindowSchema>;
export type MaintenanceWindow = typeof maintenanceWindows.$inferSelect;

// Changeover Matrix - setup times between product families/material grades
export const changeoverMatrix = pgTable("changeover_matrix", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  resourceId: varchar("resource_id").notNull(),
  fromProductFamily: text("from_product_family"), // null means any
  toProductFamily: text("to_product_family"), // null means any
  fromMaterialGradeId: varchar("from_material_grade_id"),
  toMaterialGradeId: varchar("to_material_grade_id"),
  setupTimeMinutes: integer("setup_time_minutes").notNull(),
  teardownTimeMinutes: integer("teardown_time_minutes").default(0),
  changeoverType: text("changeover_type").default("STANDARD"), // STANDARD, QUICK, EXTENDED
  notes: text("notes"),
});

export const insertChangeoverMatrixSchema = createInsertSchema(changeoverMatrix).omit({ id: true });
export type InsertChangeoverMatrix = z.infer<typeof insertChangeoverMatrixSchema>;
export type ChangeoverMatrix = typeof changeoverMatrix.$inferSelect;

// Scheduling Constraints - general constraint rules for the optimizer
export const schedulingConstraints = pgTable("scheduling_constraints", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  constraintName: text("constraint_name").notNull(),
  constraintType: text("constraint_type").notNull(), // HARD, SOFT
  category: text("category").notNull(), // RESOURCE, TIME, MATERIAL, SEQUENCE, QUALITY, CAPACITY
  description: text("description"),
  // Constraint parameters stored as JSON
  parameters: text("parameters"), // JSON string with constraint-specific parameters
  priority: integer("priority").default(1), // Higher = more important for soft constraints
  penaltyWeight: decimal("penalty_weight", { precision: 10, scale: 2 }).default("1"), // For optimization scoring
  isActive: boolean("is_active").default(true),
  appliesToPlantId: varchar("applies_to_plant_id"),
  appliesToResourceId: varchar("applies_to_resource_id"),
});

export const insertSchedulingConstraintSchema = createInsertSchema(schedulingConstraints).omit({ id: true });
export type InsertSchedulingConstraint = z.infer<typeof insertSchedulingConstraintSchema>;
export type SchedulingConstraint = typeof schedulingConstraints.$inferSelect;

// Schedule Scenarios - for what-if analysis
export const scheduleScenarios = pgTable("schedule_scenarios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scenarioName: text("scenario_name").notNull(),
  scenarioType: text("scenario_type").notNull(), // BASELINE, WHAT_IF, OPTIMIZED
  description: text("description"),
  parameters: text("parameters"), // JSON with scenario parameters (e.g., disruption details)
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
  // Results
  totalMakespan: integer("total_makespan"), // Total time to complete all jobs
  averageUtilization: decimal("average_utilization", { precision: 5, scale: 2 }),
  onTimeDeliveryPercent: decimal("on_time_delivery_percent", { precision: 5, scale: 2 }),
  totalSetupTime: integer("total_setup_time"),
  bottleneckResourceId: varchar("bottleneck_resource_id"),
  constraintViolations: integer("constraint_violations").default(0),
  status: text("status").default("DRAFT"), // DRAFT, RUNNING, COMPLETED, APPLIED
});

export const insertScheduleScenarioSchema = createInsertSchema(scheduleScenarios).omit({ id: true, createdAt: true });
export type InsertScheduleScenario = z.infer<typeof insertScheduleScenarioSchema>;
export type ScheduleScenario = typeof scheduleScenarios.$inferSelect;

// Scenario Schedules - schedules belonging to a scenario (for comparison)
export const scenarioSchedules = pgTable("scenario_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  scenarioId: varchar("scenario_id").notNull(),
  resourceId: varchar("resource_id").notNull(),
  workOrderId: varchar("work_order_id").notNull(),
  jobCardId: varchar("job_card_id"),
  scheduledStartTime: timestamp("scheduled_start_time").notNull(),
  scheduledEndTime: timestamp("scheduled_end_time").notNull(),
  scheduledQuantity: integer("scheduled_quantity").notNull(),
  sequence: integer("sequence").default(1),
  setupTimeUsed: integer("setup_time_used").default(0),
  constraintViolations: text("constraint_violations"), // JSON array of violations
});

export const insertScenarioScheduleSchema = createInsertSchema(scenarioSchedules).omit({ id: true });
export type InsertScenarioSchedule = z.infer<typeof insertScenarioScheduleSchema>;
export type ScenarioSchedule = typeof scenarioSchedules.$inferSelect;

// ===== DIE REPAIR REQUESTS =====
export const dieRepairRequests = pgTable("die_repair_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requestNumber: text("request_number").notNull().unique(),
  dieId: varchar("die_id").notNull(),
  requestDate: date("request_date").notNull(),
  requestedBy: varchar("requested_by"),
  repairType: text("repair_type").notNull(), // REGRIND, WELDING, REMACHINING, SURFACE_TREATMENT, FULL_REPAIR
  problemDescription: text("problem_description").notNull(),
  urgency: text("urgency").default("NORMAL"), // NORMAL, URGENT, CRITICAL
  // Assessment
  assessmentNotes: text("assessment_notes"),
  estimatedCost: decimal("estimated_cost", { precision: 15, scale: 2 }),
  estimatedDays: integer("estimated_days"),
  // Completion
  actualCost: decimal("actual_cost", { precision: 15, scale: 2 }),
  completionDate: date("completion_date"),
  repairNotes: text("repair_notes"),
  postRepairShots: integer("post_repair_shots"), // Expected shots after repair
  status: text("status").default("PENDING"), // PENDING, ASSESSED, APPROVED, IN_PROGRESS, COMPLETED, REJECTED
  approvedBy: varchar("approved_by"),
  approvedDate: date("approved_date"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertDieRepairRequestSchema = createInsertSchema(dieRepairRequests).omit({ id: true, createdAt: true });
export type InsertDieRepairRequest = z.infer<typeof insertDieRepairRequestSchema>;
export type DieRepairRequest = typeof dieRepairRequests.$inferSelect;

// ===== DIE MOVEMENT HISTORY =====
export const dieMovements = pgTable("die_movements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dieId: varchar("die_id").notNull(),
  movementDate: timestamp("movement_date").notNull().default(sql`now()`),
  movementType: text("movement_type").notNull(), // ISSUE, RETURN, TRANSFER, REPAIR_OUT, REPAIR_IN
  fromLocationId: varchar("from_location_id"),
  toLocationId: varchar("to_location_id"),
  fromWorkCenterId: varchar("from_work_center_id"),
  toWorkCenterId: varchar("to_work_center_id"),
  jobCardId: varchar("job_card_id"),
  shotsAtMovement: integer("shots_at_movement").default(0),
  movedBy: varchar("moved_by"),
  remarks: text("remarks"),
});

export const insertDieMovementSchema = createInsertSchema(dieMovements).omit({ id: true });
export type InsertDieMovement = z.infer<typeof insertDieMovementSchema>;
export type DieMovement = typeof dieMovements.$inferSelect;

// ===== SAFETY INCIDENTS =====
export const safetyIncidents = pgTable("safety_incidents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  incidentNumber: text("incident_number").notNull().unique(),
  incidentDate: timestamp("incident_date").notNull(),
  plantId: varchar("plant_id").notNull(),
  locationDescription: text("location_description"),
  workCenterId: varchar("work_center_id"),
  // Incident Type
  incidentType: text("incident_type").notNull(), // NEAR_MISS, FIRST_AID, MEDICAL_TREATMENT, LOST_TIME, FATALITY
  category: text("category"), // SLIP_FALL, BURN, CUT, STRAIN, CHEMICAL, ELECTRICAL, EQUIPMENT
  // Description
  description: text("description").notNull(),
  immediateAction: text("immediate_action"),
  // People Involved
  reportedBy: varchar("reported_by"),
  involvedPersonId: varchar("involved_person_id"),
  involvedPersonType: text("involved_person_type"), // EMPLOYEE, CONTRACTOR, VISITOR
  injuryDescription: text("injury_description"),
  // Investigation
  investigationNotes: text("investigation_notes"),
  rootCause: text("root_cause"),
  correctiveAction: text("corrective_action"),
  preventiveAction: text("preventive_action"),
  // Status
  status: text("status").default("REPORTED"), // REPORTED, INVESTIGATING, CORRECTIVE_ACTION, CLOSED
  closedDate: date("closed_date"),
  closedBy: varchar("closed_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertSafetyIncidentSchema = createInsertSchema(safetyIncidents).omit({ id: true, createdAt: true });
export type InsertSafetyIncident = z.infer<typeof insertSafetyIncidentSchema>;
export type SafetyIncident = typeof safetyIncidents.$inferSelect;

// ===== SAFETY TRAINING =====
export const safetyTraining = pgTable("safety_training", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  trainingCode: text("training_code").notNull(),
  trainingName: text("training_name").notNull(),
  trainingType: text("training_type").notNull(), // INDUCTION, REFRESHER, SPECIALIZED, EMERGENCY
  description: text("description"),
  durationHours: decimal("duration_hours", { precision: 5, scale: 2 }),
  validityMonths: integer("validity_months"),
  isActive: boolean("is_active").default(true),
});

export const insertSafetyTrainingSchema = createInsertSchema(safetyTraining).omit({ id: true });
export type InsertSafetyTraining = z.infer<typeof insertSafetyTrainingSchema>;
export type SafetyTraining = typeof safetyTraining.$inferSelect;

// ===== EMPLOYEE TRAINING RECORDS =====
export const employeeTrainingRecords = pgTable("employee_training_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").notNull(),
  trainingId: varchar("training_id").notNull(),
  trainingDate: date("training_date").notNull(),
  expiryDate: date("expiry_date"),
  conductedBy: text("conducted_by"),
  score: decimal("score", { precision: 5, scale: 2 }),
  certificateNumber: text("certificate_number"),
  status: text("status").default("VALID"), // VALID, EXPIRED, SCHEDULED
});

export const insertEmployeeTrainingRecordSchema = createInsertSchema(employeeTrainingRecords).omit({ id: true });
export type InsertEmployeeTrainingRecord = z.infer<typeof insertEmployeeTrainingRecordSchema>;
export type EmployeeTrainingRecord = typeof employeeTrainingRecords.$inferSelect;

// =====================================================
// PHASE 9: CUSTOMER PORTAL & ANALYTICS
// =====================================================

// ===== CUSTOMER PORTAL USERS =====
export const customerPortalUsers = pgTable("customer_portal_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  designation: text("designation"),
  phone: text("phone"),
  isActive: boolean("is_active").default(true),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertCustomerPortalUserSchema = createInsertSchema(customerPortalUsers).omit({ id: true, createdAt: true, lastLoginAt: true });
export type InsertCustomerPortalUser = z.infer<typeof insertCustomerPortalUserSchema>;
export type CustomerPortalUser = typeof customerPortalUsers.$inferSelect;

// ===== CUSTOMER COMPLAINTS =====
export const customerComplaints = pgTable("customer_complaints", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  complaintNumber: text("complaint_number").notNull().unique(),
  customerId: varchar("customer_id").notNull(),
  portalUserId: varchar("portal_user_id"),
  salesOrderId: varchar("sales_order_id"),
  invoiceId: varchar("invoice_id"),
  complaintDate: date("complaint_date").notNull(),
  category: text("category").notNull(),
  priority: text("priority").default("MEDIUM"),
  subject: text("subject").notNull(),
  description: text("description").notNull(),
  attachmentUrl: text("attachment_url"),
  assignedTo: varchar("assigned_to"),
  resolution: text("resolution"),
  resolvedDate: date("resolved_date"),
  customerFeedback: text("customer_feedback"),
  status: text("status").default("OPEN"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertCustomerComplaintSchema = createInsertSchema(customerComplaints).omit({ id: true, createdAt: true });
export type InsertCustomerComplaint = z.infer<typeof insertCustomerComplaintSchema>;
export type CustomerComplaint = typeof customerComplaints.$inferSelect;

// =====================================================
// CRM MODULE: ENQUIRY & QUOTATION MANAGEMENT
// =====================================================

// ===== COSTING MASTER RATES =====
export const costingMasterRates = pgTable("costing_master_rates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  rateType: text("rate_type").notNull(), // CONVERSION, HEAT_TREATMENT, FORGING, OVERHEAD, SCRAP
  rateCode: text("rate_code").notNull(),
  rateName: text("rate_name").notNull(),
  materialType: text("material_type"), // CARBON, STAINLESS, NON_FERROUS (for type-specific rates)
  rateValue: decimal("rate_value", { precision: 10, scale: 4 }).notNull(),
  rateUnit: text("rate_unit"), // PER_KG, PERCENT, FIXED
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertCostingMasterRateSchema = createInsertSchema(costingMasterRates).omit({ id: true, createdAt: true });
export type InsertCostingMasterRate = z.infer<typeof insertCostingMasterRateSchema>;
export type CostingMasterRate = typeof costingMasterRates.$inferSelect;

// ===== COSTING TERMS (Payment, Delivery, etc.) =====
export const costingTerms = pgTable("costing_terms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  termType: text("term_type").notNull(), // PAYMENT, DELIVERY, PACKING, TRANSPORT, SUPPLY_CONDITION
  termCode: text("term_code").notNull(),
  termValue: text("term_value").notNull(),
  description: text("description"),
  isDefault: boolean("is_default").default(false),
  sortOrder: integer("sort_order").default(0),
  isActive: boolean("is_active").default(true),
});

export const insertCostingTermSchema = createInsertSchema(costingTerms).omit({ id: true });
export type InsertCostingTerm = z.infer<typeof insertCostingTermSchema>;
export type CostingTerm = typeof costingTerms.$inferSelect;

// ===== ENQUIRIES (Customer RFQs) =====
export const enquiries = pgTable("enquiries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  enquiryNumber: text("enquiry_number").notNull().unique(),
  enquiryDate: date("enquiry_date").notNull(),
  customerId: varchar("customer_id").notNull(),
  customerReference: text("customer_reference"), // Customer's RFQ number
  referenceSource: text("reference_source"), // Email dated, Phone call, etc.
  // Contact Information
  contactPerson: text("contact_person"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  // Source tracking
  source: text("source"), // EMAIL, PHONE, WEBSITE, REFERRAL, EXHIBITION
  sourceReference: text("source_reference"), // Specific reference (email ID, phone call date)
  // Value estimation
  estimatedValue: decimal("estimated_value", { precision: 15, scale: 2 }),
  currency: text("currency").default("INR"),
  // Priority and Status
  priority: text("priority").default("MEDIUM"), // LOW, MEDIUM, HIGH, URGENT
  status: text("status").default("NEW"), // NEW, UNDER_REVIEW, QUOTED, WON, LOST, CANCELLED, REGRET
  regretReason: text("regret_reason"),
  lostReason: text("lost_reason"),
  // Terms (defaults from customer)
  deliveryTerms: text("delivery_terms"),
  paymentTermsDays: integer("payment_terms_days"),
  // Commercial Terms (captured at enquiry stage, flows into quotation)
  paymentTerms: text("payment_terms"),
  supplyCondition: text("supply_condition"),
  packingType: text("packing_type"),
  transportTerms: text("transport_terms"),
  deliveryWeeks: text("delivery_weeks"),
  developmentPaymentTerms: text("development_payment_terms"),
  exchangeRate: decimal("exchange_rate", { precision: 10, scale: 4 }).default("1"),
  // Expected order date
  expectedOrderDate: date("expected_order_date"),
  // Follow-up
  followUpDate: date("follow_up_date"),
  assignedTo: varchar("assigned_to"),
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertEnquirySchema = createInsertSchema(enquiries).omit({ id: true, createdAt: true });
export type InsertEnquiry = z.infer<typeof insertEnquirySchema>;
export type Enquiry = typeof enquiries.$inferSelect;

// ===== ENQUIRY LINES (Items in RFQ) =====
export const enquiryLines = pgTable("enquiry_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  enquiryId: varchar("enquiry_id").notNull(),
  lineNumber: integer("line_number").notNull(),
  // Product Details
  drawingNumber: text("drawing_number"),
  partNumber: text("part_number"),
  partDescription: text("part_description").notNull(),
  productId: varchar("product_id"), // Link to existing product if exists
  // Material
  gradeCode: text("grade_code").notNull(),
  materialGradeId: varchar("material_grade_id"),
  materialType: text("material_type"), // CARBON, STAINLESS, NON_FERROUS
  // Quantity
  quantity: decimal("quantity", { precision: 15, scale: 3 }).notNull(),
  uom: text("uom").default("PCS"),
  // B2B MTO Fields
  annualVolume: decimal("annual_volume", { precision: 15, scale: 0 }), // Estimated yearly pieces
  firstLotQuantity: decimal("first_lot_quantity", { precision: 15, scale: 0 }), // Sample/PPAP qty
  deliveryStartWeeks: integer("delivery_start_weeks"), // Weeks until first delivery
  // Tooling
  toolingStatus: text("tooling_status").default("NEW_REQUIRED"), // EXISTING, NEW_REQUIRED, CUSTOMER_SUPPLIED
  estimatedToolingCost: decimal("estimated_tooling_cost", { precision: 15, scale: 2 }),
  // Technical Feasibility (filled by Engineering)
  technicalFeasibility: text("technical_feasibility").default("PENDING"), // PENDING, FEASIBLE, NEEDS_STUDY, NOT_FEASIBLE
  feasibilityRemarks: text("feasibility_remarks"),
  equipmentRequired: text("equipment_required"), // HAMMER_1600T, PRESS_2500T, etc.
  reviewedBy: varchar("reviewed_by"),
  reviewedAt: timestamp("reviewed_at"),
  // Multi-Approval Workflow
  designApprovedBy: varchar("design_approved_by"),
  designApprovedAt: timestamp("design_approved_at"),
  productionApprovedBy: varchar("production_approved_by"),
  productionApprovedAt: timestamp("production_approved_at"),
  qaqcApprovedBy: varchar("qaqc_approved_by"),
  qaqcApprovedAt: timestamp("qaqc_approved_at"),
  processFlowStatus: text("process_flow_status").default("NOT_REQUIRED"), // NOT_REQUIRED | PENDING | CONFIGURED
  processFlowApprovedBy: varchar("process_flow_approved_by"),
  processFlowApprovedAt: timestamp("process_flow_approved_at"),
  // Order-specific Overrides
  packingType: text("packing_type"), // BOX, BAGS, LOOSE - overrides product default
  deliveryTerms: text("delivery_terms"), // EX_WORKS, PAID_DOOR_DELIVERY - overrides product default
  tdcAttached: boolean("tdc_attached"), // TDC status for this enquiry
  // Additional Info
  drawingRevision: text("drawing_revision"),
  dieAmortisation: boolean("die_amortisation").default(false),
  remarks: text("remarks"),
});

export const insertEnquiryLineSchema = createInsertSchema(enquiryLines).omit({ id: true });
export type InsertEnquiryLine = z.infer<typeof insertEnquiryLineSchema>;
export type EnquiryLine = typeof enquiryLines.$inferSelect;

// ===== ENQUIRY CONTACTS (Multiple contacts per enquiry) =====
export const enquiryContacts = pgTable("enquiry_contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  enquiryId: varchar("enquiry_id").notNull(),
  contactType: text("contact_type").notNull(), // PROCUREMENT, ENGINEERING, QUALITY, COMMERCIAL, OTHER
  contactName: text("contact_name").notNull(),
  designation: text("designation"),
  email: text("email"),
  phone: text("phone"),
  isPrimary: boolean("is_primary").default(false),
});

export const insertEnquiryContactSchema = createInsertSchema(enquiryContacts).omit({ id: true });
export type InsertEnquiryContact = z.infer<typeof insertEnquiryContactSchema>;
export type EnquiryContact = typeof enquiryContacts.$inferSelect;

// ===== ENQUIRY DOCUMENTS (Attachments) =====
export const enquiryDocuments = pgTable("enquiry_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  enquiryId: varchar("enquiry_id").notNull(),
  enquiryLineId: varchar("enquiry_line_id"), // Optional - line-specific document
  documentType: text("document_type").notNull(), // RFQ, DRAWING, SPECIFICATION, PO, OTHER
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size"),
  mimeType: text("mime_type"),
  filePath: text("file_path"), // Storage path
  description: text("description"),
  uploadedBy: varchar("uploaded_by"),
  uploadedAt: timestamp("uploaded_at").default(sql`now()`),
});

export const insertEnquiryDocumentSchema = createInsertSchema(enquiryDocuments).omit({ id: true, uploadedAt: true });
export type InsertEnquiryDocument = z.infer<typeof insertEnquiryDocumentSchema>;
export type EnquiryDocument = typeof enquiryDocuments.$inferSelect;

// ===== ENQUIRY ACTIVITIES (Audit Log) =====
export const enquiryActivities = pgTable("enquiry_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  enquiryId: varchar("enquiry_id").notNull(),
  activityType: text("activity_type").notNull(), // CREATED, STATUS_CHANGE, EDITED, NOTE_ADDED, DOCUMENT_ADDED, QUOTATION_CREATED, ASSIGNED
  description: text("description").notNull(),
  oldValue: text("old_value"),
  newValue: text("new_value"),
  performedBy: varchar("performed_by"),
  performedAt: timestamp("performed_at").default(sql`now()`),
});

export const insertEnquiryActivitySchema = createInsertSchema(enquiryActivities).omit({ id: true, performedAt: true });
export type InsertEnquiryActivity = z.infer<typeof insertEnquiryActivitySchema>;
export type EnquiryActivity = typeof enquiryActivities.$inferSelect;

// ===== ENQUIRY LINE COSTING (Costing worksheet at enquiry stage) =====
export const enquiryLineCosting = pgTable("enquiry_line_costing", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  enquiryLineId: varchar("enquiry_line_id").notNull(),
  // Product Costing Template Reference (if linked)
  productCostingId: varchar("product_costing_id"),
  copiedFromVersion: integer("copied_from_version"),
  // Process Type
  processType: text("process_type"), // ODF, CDF, RING_ROLLING
  // Weight Parameters (Kg)
  inputWeight: decimal("input_weight", { precision: 12, scale: 4 }),
  finishedWeight: decimal("finished_weight", { precision: 12, scale: 4 }),
  heatLossPercent: decimal("heat_loss_percent", { precision: 5, scale: 2 }).default("3"),
  cuttingLossPercent: decimal("cutting_loss_percent", { precision: 5, scale: 2 }).default("2"),
  // RM Costing (Rs/Kg)
  rmRate: decimal("rm_rate", { precision: 12, scale: 2 }),
  rmCostPerPiece: decimal("rm_cost_per_piece", { precision: 12, scale: 2 }),
  // Manufacturing Costs (Rs/Pc)
  forgingRate: decimal("forging_rate", { precision: 10, scale: 2 }),
  forgingCost: decimal("forging_cost", { precision: 12, scale: 2 }),
  htRate: decimal("ht_rate", { precision: 10, scale: 2 }),
  htCost: decimal("ht_cost", { precision: 12, scale: 2 }),
  machiningCost: decimal("machining_cost", { precision: 12, scale: 2 }),
  shotBlastingCost: decimal("shot_blasting_cost", { precision: 10, scale: 2 }),
  packingCost: decimal("packing_cost", { precision: 10, scale: 2 }),
  transportCost: decimal("transport_cost", { precision: 10, scale: 2 }),
  // Manufacturing Total
  manufacturingCost: decimal("manufacturing_cost", { precision: 15, scale: 2 }),
  // Overheads & Margins (%)
  overheadPercent: decimal("overhead_percent", { precision: 5, scale: 2 }).default("5"),
  interestPercent: decimal("interest_percent", { precision: 5, scale: 2 }).default("2"),
  profitPercent: decimal("profit_percent", { precision: 5, scale: 2 }).default("10"),
  // Calculated Totals
  afterOverhead: decimal("after_overhead", { precision: 15, scale: 2 }),
  afterInterest: decimal("after_interest", { precision: 15, scale: 2 }),
  afterProfit: decimal("after_profit", { precision: 15, scale: 2 }),
  // Final Price
  pricePerPiece: decimal("price_per_piece", { precision: 15, scale: 2 }),
  pricePerKg: decimal("price_per_kg", { precision: 15, scale: 2 }),
  // GST
  gstPercent: decimal("gst_percent", { precision: 5, scale: 2 }).default("18"),
  gstAmount: decimal("gst_amount", { precision: 15, scale: 2 }),
  finalPriceWithGst: decimal("final_price_with_gst", { precision: 15, scale: 2 }),
  // Status
  status: text("status").default("DRAFT"), // DRAFT, COMPLETED, APPROVED
  costedBy: varchar("costed_by"),
  costedAt: timestamp("costed_at"),
  approvedBy: varchar("approved_by"),
  approvedAt: timestamp("approved_at"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertEnquiryLineCostingSchema = createInsertSchema(enquiryLineCosting).omit({ id: true, createdAt: true });
export type InsertEnquiryLineCosting = z.infer<typeof insertEnquiryLineCostingSchema>;
export type EnquiryLineCosting = typeof enquiryLineCosting.$inferSelect;

// ===== QUOTATIONS =====
export const quotations = pgTable("quotations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quotationNumber: text("quotation_number").notNull().unique(),
  quotationDate: date("quotation_date").notNull(),
  enquiryId: varchar("enquiry_id").notNull(), // Quotations can only be created from enquiries
  customerId: varchar("customer_id").notNull(),
  customerReference: text("customer_reference"),
  // Currency
  currency: text("currency").default("INR"),
  exchangeRate: decimal("exchange_rate", { precision: 10, scale: 4 }).default("1"),
  // Amounts
  subtotal: decimal("subtotal", { precision: 15, scale: 2 }).default("0"),
  developmentTotal: decimal("development_total", { precision: 15, scale: 2 }).default("0"),
  gstPercent: decimal("gst_percent", { precision: 5, scale: 2 }).default("18"),
  gstAmount: decimal("gst_amount", { precision: 15, scale: 2 }).default("0"),
  grandTotal: decimal("grand_total", { precision: 15, scale: 2 }).default("0"),
  // Terms
  supplyCondition: text("supply_condition"), // AS_FORGED, HT_SHOTBLASTED, PROOF_MACHINED, FINAL_MACHINED
  heatTreatment: text("heat_treatment"), // N, NT, QT, SOLUTION, ANNEALING, etc.
  deliveryTerms: text("delivery_terms"),
  deliveryWeeks: text("delivery_weeks"),
  paymentTerms: text("payment_terms"),
  packingType: text("packing_type"), // BOX, LOOSE, PALLET
  transportTerms: text("transport_terms"), // EX_WORKS, PAID_DOOR_DELIVERY
  developmentPaymentTerms: text("development_payment_terms"),
  // Standard clauses
  validityNote: text("validity_note").default("Due to the high volatility of inputs the quoted prices have to be reconsidered at the time of finalisation."),
  guaranteeNote: text("guarantee_note").default("Our guarantee ceases once the products are further worked upon."),
  testSpecimenNote: text("test_specimen_note"),
  // Status
  status: text("status").default("DRAFT"), // DRAFT, SUBMITTED, REVISED, ACCEPTED, REJECTED, EXPIRED
  submittedDate: date("submitted_date"),
  validUntil: date("valid_until"),
  revisionNumber: integer("revision_number").default(0),
  previousQuotationId: varchar("previous_quotation_id"),
  // PO Info (when converted)
  poNumber: text("po_number"),
  poValue: decimal("po_value", { precision: 15, scale: 2 }),
  poDate: date("po_date"),
  salesOrderId: varchar("sales_order_id"),
  nonAcceptanceReason: text("non_acceptance_reason"),
  finalisedPrice: decimal("finalised_price", { precision: 15, scale: 2 }),
  contactSalutation: text("contact_salutation"), // Sir, Madam
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertQuotationSchema = createInsertSchema(quotations).omit({ id: true, createdAt: true });
export type InsertQuotation = z.infer<typeof insertQuotationSchema>;
export type Quotation = typeof quotations.$inferSelect;

// ===== QUOTATION LINES =====
export const quotationLines = pgTable("quotation_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quotationId: varchar("quotation_id").notNull(),
  lineNumber: integer("line_number").notNull(),
  enquiryLineId: varchar("enquiry_line_id"),
  // Product Details
  drawingNumber: text("drawing_number"),
  partNumber: text("part_number"),
  partDescription: text("part_description").notNull(),
  productId: varchar("product_id"),
  // Material
  gradeCode: text("grade_code").notNull(),
  materialGradeId: varchar("material_grade_id"),
  materialType: text("material_type"), // CARBON, STAINLESS, NON_FERROUS
  // Quantity & Pricing
  mbq: decimal("mbq", { precision: 15, scale: 3 }).notNull(), // Minimum Batch Quantity
  ratePerPiece: decimal("rate_per_piece", { precision: 15, scale: 2 }).default("0"),
  amount: decimal("amount", { precision: 15, scale: 2 }).default("0"),
  developmentCost: decimal("development_cost", { precision: 15, scale: 2 }).default("0"),
  // Target Pricing (for negotiation)
  targetPrice: decimal("target_price", { precision: 15, scale: 2 }),
  finalisedPrice: decimal("finalised_price", { precision: 15, scale: 2 }),
  discountPercent: decimal("discount_percent", { precision: 5, scale: 2 }).default("0"),
  discountAmount: decimal("discount_amount", { precision: 15, scale: 2 }).default("0"),
  remarks: text("remarks"),
});

export const insertQuotationLineSchema = createInsertSchema(quotationLines).omit({ id: true });
export type InsertQuotationLine = z.infer<typeof insertQuotationLineSchema>;
export type QuotationLine = typeof quotationLines.$inferSelect;

// ===== QUOTATION COSTING (Detailed Cost Breakdown per Line) =====
export const quotationCosting = pgTable("quotation_costing", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quotationLineId: varchar("quotation_line_id").notNull(),
  // Template Linkage (when copied from product master)
  productCostingId: varchar("product_costing_id"), // Reference to product_costings template
  copiedFromVersion: integer("copied_from_version"), // Version number when template was copied
  isOverridden: boolean("is_overridden").default(false), // True if values differ from template
  // Product Parameters
  processType: text("process_type"), // ODF, CDF, RING_ROLLING_350, RING_ROLLING_500, RING_ROLLING_750, BAR_STOCK, PIPE
  rmSection: decimal("rm_section", { precision: 10, scale: 2 }), // Raw material section size
  htProcess: text("ht_process"), // N, NT, QT, SOLUTION, ANNEALING, AS_FORGED
  preForming: boolean("pre_forming").default(false),
  coining: boolean("coining").default(false),
  surfaceTreatment: text("surface_treatment"),
  batchQuantity: decimal("batch_quantity", { precision: 15, scale: 3 }),
  // Weight Inputs (in Kg)
  machinedWeight: decimal("machined_weight", { precision: 12, scale: 4 }),
  nettWeight: decimal("nett_weight", { precision: 12, scale: 4 }),
  heatLossPercent: decimal("heat_loss_percent", { precision: 5, scale: 2 }).default("12"),
  heatLoss: decimal("heat_loss", { precision: 12, scale: 4 }),
  flashLoss: decimal("flash_loss", { precision: 12, scale: 4 }),
  cutMaterialWeight: decimal("cut_material_weight", { precision: 12, scale: 4 }),
  cuttingLoss: decimal("cutting_loss", { precision: 12, scale: 4 }),
  endBitWastage: decimal("end_bit_wastage", { precision: 12, scale: 4 }),
  inputMaterialWeight: decimal("input_material_weight", { precision: 12, scale: 4 }),
  // Material Costing (Rs/Kg)
  basicCost: decimal("basic_cost", { precision: 10, scale: 2 }),
  freight: decimal("freight", { precision: 10, scale: 2 }),
  handling: decimal("handling", { precision: 10, scale: 2 }),
  rmTesting: decimal("rm_testing", { precision: 10, scale: 2 }),
  processRejectionPercent: decimal("process_rejection_percent", { precision: 5, scale: 2 }),
  processRejection: decimal("process_rejection", { precision: 10, scale: 2 }),
  landedCostPerKg: decimal("landed_cost_per_kg", { precision: 10, scale: 2 }),
  rmCostPerComponent: decimal("rm_cost_per_component", { precision: 15, scale: 2 }),
  // Manufacturing Cost Rates (Rs/Kg except cutting which is Rs/cm²)
  cuttingArea: decimal("cutting_area", { precision: 10, scale: 2 }),
  cuttingRate: decimal("cutting_rate", { precision: 10, scale: 2 }),
  heatingRate: decimal("heating_rate", { precision: 10, scale: 2 }),
  forgingRate: decimal("forging_rate", { precision: 10, scale: 2 }),
  trimmingRate: decimal("trimming_rate", { precision: 10, scale: 2 }),
  preFormingRate: decimal("pre_forming_rate", { precision: 10, scale: 2 }),
  coiningRate: decimal("coining_rate", { precision: 10, scale: 2 }),
  // Manufacturing Cost (Rs/Pc) - calculated from rates × nett weight
  cuttingCost: decimal("cutting_cost", { precision: 10, scale: 2 }),
  heatingCost: decimal("heating_cost", { precision: 10, scale: 2 }),
  forgingCost: decimal("forging_cost", { precision: 10, scale: 2 }),
  trimmingCost: decimal("trimming_cost", { precision: 10, scale: 2 }),
  preFormingCost: decimal("pre_forming_cost", { precision: 10, scale: 2 }),
  coiningCost: decimal("coining_cost", { precision: 10, scale: 2 }),
  dieRecutAmortisation: decimal("die_recut_amortisation", { precision: 10, scale: 2 }),
  totalManufacturingCost: decimal("total_manufacturing_cost", { precision: 15, scale: 2 }),
  // Post Process Cost (Rs/Kg)
  htRatePerKg: decimal("ht_rate_per_kg", { precision: 10, scale: 2 }),
  htCost: decimal("ht_cost", { precision: 10, scale: 2 }),
  machiningRatePerKg: decimal("machining_rate_per_kg", { precision: 10, scale: 2 }),
  machiningCostKg: decimal("machining_cost_kg", { precision: 10, scale: 2 }),
  totalPostProcessKg: decimal("total_post_process_kg", { precision: 15, scale: 2 }),
  // Post Process Cost (Rs/Pc)
  fettlingCost: decimal("fettling_cost", { precision: 10, scale: 2 }),
  shotBlastingCost: decimal("shot_blasting_cost", { precision: 10, scale: 2 }),
  glassBeadCleaningCost: decimal("glass_bead_cleaning_cost", { precision: 10, scale: 2 }),
  numbPunchingCost: decimal("numb_punching_cost", { precision: 10, scale: 2 }),
  rustPreventiveCost: decimal("rust_preventive_cost", { precision: 10, scale: 2 }),
  machiningCost: decimal("machining_cost", { precision: 10, scale: 2 }),
  surfaceTreatmentCost: decimal("surface_treatment_cost", { precision: 10, scale: 2 }),
  additionalTestingCost: decimal("additional_testing_cost", { precision: 10, scale: 2 }),
  totalPostProcessPc: decimal("total_post_process_pc", { precision: 15, scale: 2 }),
  totalPostProcessCost: decimal("total_post_process_cost", { precision: 15, scale: 2 }),
  // Packing & Transportation
  packingType: text("packing_type"),
  piecesPerCase: integer("pieces_per_case"),
  costPerCase: decimal("cost_per_case", { precision: 10, scale: 2 }),
  packingCostPerPiece: decimal("packing_cost_per_piece", { precision: 10, scale: 2 }),
  transportationCost: decimal("transportation_cost", { precision: 10, scale: 2 }),
  totalPackingTransportCost: decimal("total_packing_transport_cost", { precision: 15, scale: 2 }),
  // Final Cost Calculation
  materialCost: decimal("material_cost", { precision: 15, scale: 2 }),
  manufacturingCost: decimal("manufacturing_cost", { precision: 15, scale: 2 }),
  postProcessCost: decimal("post_process_cost", { precision: 15, scale: 2 }),
  packingTransportCost: decimal("packing_transport_cost", { precision: 15, scale: 2 }),
  totalCost: decimal("total_cost", { precision: 15, scale: 2 }),
  // Overheads & Margins
  overheadPercent: decimal("overhead_percent", { precision: 5, scale: 2 }).default("1"),
  overheadCost: decimal("overhead_cost", { precision: 15, scale: 2 }),
  iccPercent: decimal("icc_percent", { precision: 5, scale: 2 }).default("1"),
  iccCost: decimal("icc_cost", { precision: 15, scale: 2 }),
  interestPercent: decimal("interest_percent", { precision: 5, scale: 2 }).default("10"),
  interestOnCredit: decimal("interest_on_credit", { precision: 15, scale: 2 }),
  profitPercent: decimal("profit_percent", { precision: 5, scale: 2 }).default("10"),
  profitAmount: decimal("profit_amount", { precision: 15, scale: 2 }),
  // Final Price
  totalCostPerPiece: decimal("total_cost_per_piece", { precision: 15, scale: 2 }),
  costPerKg: decimal("cost_per_kg", { precision: 15, scale: 2 }),
  basicConversionPerKg: decimal("basic_conversion_per_kg", { precision: 15, scale: 2 }),
  rmPercentage: decimal("rm_percentage", { precision: 5, scale: 2 }),
  // Notes
  calculationNotes: text("calculation_notes"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertQuotationCostingSchema = createInsertSchema(quotationCosting).omit({ id: true, createdAt: true });
export type InsertQuotationCosting = z.infer<typeof insertQuotationCostingSchema>;
export type QuotationCosting = typeof quotationCosting.$inferSelect;

// ===== TOOLING COSTING (Die Development Cost) =====
export const toolingCosting = pgTable("tooling_costing", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quotationLineId: varchar("quotation_line_id"),
  productId: varchar("product_id"),
  dieId: varchar("die_id"),
  // Block Details
  blockType: text("block_type"), // ROUND, SQUARE, RECTANGULAR
  rmPerKg: decimal("rm_per_kg", { precision: 10, scale: 2 }),
  blockLength: decimal("block_length", { precision: 10, scale: 2 }),
  blockWidth: decimal("block_width", { precision: 10, scale: 2 }),
  bottomBlockHeight: decimal("bottom_block_height", { precision: 10, scale: 2 }),
  topBlockHeight: decimal("top_block_height", { precision: 10, scale: 2 }),
  // Production Parameters
  piecesPerSink: integer("pieces_per_sink"),
  numberOfResinks: integer("number_of_resinks"),
  machiningCostPerSink: decimal("machining_cost_per_sink", { precision: 10, scale: 2 }),
  trToolCost: decimal("tr_tool_cost", { precision: 10, scale: 2 }),
  mcFixtureCost: decimal("mc_fixture_cost", { precision: 10, scale: 2 }),
  // Die Costing
  dieWeight: decimal("die_weight", { precision: 10, scale: 2 }),
  dieCost: decimal("die_cost", { precision: 15, scale: 2 }),
  dieLife: integer("die_life"),
  totalDevelopmentCost: decimal("total_development_cost", { precision: 15, scale: 2 }),
  amortisationPerPiece: decimal("amortisation_per_piece", { precision: 10, scale: 4 }),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertToolingCostingSchema = createInsertSchema(toolingCosting).omit({ id: true, createdAt: true });
export type InsertToolingCosting = z.infer<typeof insertToolingCostingSchema>;
export type ToolingCosting = typeof toolingCosting.$inferSelect;

// ===== PRODUCT COSTING (Master Template per Product - Versioned) =====
export const productCostings = pgTable("product_costings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  version: integer("version").notNull().default(1),
  isActive: boolean("is_active").default(true),
  name: text("name"), // Optional name for this version
  // Marketing / Enquiry Info
  enquiryNumber: text("enquiry_number"),
  drawingNumber: text("drawing_number"),
  customerCode: text("customer_code"),
  partDescription: text("part_description"),
  partNumber: text("part_number"),
  deliveryTerms: text("delivery_terms"), // Ex Works, Paid Door Delivery, FOR Destination
  paymentDays: integer("payment_days").default(30),
  // Product Parameters
  grade: text("grade"), // Material grade like A105N, F316, etc.
  processType: text("process_type"), // ODF, CDF, RING_ROLLING_350, etc.
  rmSection: decimal("rm_section", { precision: 10, scale: 2 }),
  altSection: decimal("alt_section", { precision: 10, scale: 2 }), // Alternative RM Section
  htProcess: text("ht_process"), // N, NT, QT, SOLUTION, ANNEALING, AS_FORGED
  htSoakTime: decimal("ht_soak_time", { precision: 5, scale: 2 }), // HT Soak time (hours)
  htCoolingMethod: text("ht_cooling_method"), // OIL, WATER, AIR
  preForming: boolean("pre_forming").default(false),
  coining: boolean("coining").default(false),
  trimmingRequired: boolean("trimming_required").default(true),
  surfaceTreatment: text("surface_treatment"),
  materialType: text("material_type"), // Carbon, Stainless, Non Ferrous
  batchQuantity: decimal("batch_quantity", { precision: 15, scale: 3 }),
  // Process Completion Status
  cadComplete: boolean("cad_complete").default(false),
  stepComplete: boolean("step_complete").default(false),
  simulationComplete: boolean("simulation_complete").default(false),
  // Forging Stroke Counts
  strokesGathering: integer("strokes_gathering"),
  strokesEdger: integer("strokes_edger"),
  strokesBlocker: integer("strokes_blocker"),
  strokesFinisher: integer("strokes_finisher"),
  strokesTotal: integer("strokes_total"),
  heatsRequired: integer("heats_required"),
  // Tooling Parameters
  topDieLength: decimal("top_die_length", { precision: 10, scale: 2 }),
  topDieWidth: decimal("top_die_width", { precision: 10, scale: 2 }),
  topDieHeight: decimal("top_die_height", { precision: 10, scale: 2 }),
  bottomDieLength: decimal("bottom_die_length", { precision: 10, scale: 2 }),
  bottomDieWidth: decimal("bottom_die_width", { precision: 10, scale: 2 }),
  bottomDieHeight: decimal("bottom_die_height", { precision: 10, scale: 2 }),
  dieMaterialCostPerKg: decimal("die_material_cost_per_kg", { precision: 10, scale: 2 }),
  sinkingCost: decimal("sinking_cost", { precision: 15, scale: 2 }),
  numberOfSinks: integer("number_of_sinks"),
  mbqRequired: integer("mbq_required"), // Minimum Batch Quantity
  dieLife: integer("die_life"),
  // Weight Inputs (in Kg)
  machinedWeight: decimal("machined_weight", { precision: 12, scale: 4 }),
  nettWeight: decimal("nett_weight", { precision: 12, scale: 4 }),
  heatLossPercent: decimal("heat_loss_percent", { precision: 5, scale: 4 }).default("0.12"), // Stored as decimal e.g. 0.12 for 12%
  heatLoss: decimal("heat_loss", { precision: 12, scale: 4 }),
  flashLossPercent: decimal("flash_loss_percent", { precision: 5, scale: 4 }).default("0"), // Stored as decimal
  flashLoss: decimal("flash_loss", { precision: 12, scale: 4 }),
  cutMaterialWeight: decimal("cut_material_weight", { precision: 12, scale: 4 }),
  cuttingLossPercent: decimal("cutting_loss_percent", { precision: 5, scale: 4 }),
  cuttingLoss: decimal("cutting_loss", { precision: 12, scale: 4 }),
  endBitWastage: decimal("end_bit_wastage", { precision: 12, scale: 4 }),
  inputMaterialWeight: decimal("input_material_weight", { precision: 12, scale: 4 }),
  // Material Costing (Rs/Kg)
  basicCost: decimal("basic_cost", { precision: 10, scale: 2 }),
  freight: decimal("freight", { precision: 10, scale: 2 }),
  handling: decimal("handling", { precision: 10, scale: 2 }),
  rmTesting: decimal("rm_testing", { precision: 10, scale: 2 }),
  processRejectionPercent: decimal("process_rejection_percent", { precision: 5, scale: 2 }),
  processRejection: decimal("process_rejection", { precision: 10, scale: 2 }),
  landedCostPerKg: decimal("landed_cost_per_kg", { precision: 10, scale: 2 }),
  rmCostPerComponent: decimal("rm_cost_per_component", { precision: 15, scale: 2 }),
  // Manufacturing Cost Rates (Rs/Kg except cutting which is Rs/cm²)
  cuttingArea: decimal("cutting_area", { precision: 10, scale: 2 }),
  cuttingRate: decimal("cutting_rate", { precision: 10, scale: 2 }),
  heatingRate: decimal("heating_rate", { precision: 10, scale: 2 }),
  forgingRate: decimal("forging_rate", { precision: 10, scale: 2 }),
  trimmingRate: decimal("trimming_rate", { precision: 10, scale: 2 }),
  preFormingRate: decimal("pre_forming_rate", { precision: 10, scale: 2 }),
  coiningRate: decimal("coining_rate", { precision: 10, scale: 2 }),
  // Manufacturing Cost (Rs/Pc) - calculated from rates × nett weight
  cuttingCost: decimal("cutting_cost", { precision: 10, scale: 2 }),
  heatingCost: decimal("heating_cost", { precision: 10, scale: 2 }),
  forgingCost: decimal("forging_cost", { precision: 10, scale: 2 }),
  trimmingCost: decimal("trimming_cost", { precision: 10, scale: 2 }),
  preFormingCost: decimal("pre_forming_cost", { precision: 10, scale: 2 }),
  coiningCost: decimal("coining_cost", { precision: 10, scale: 2 }),
  dieRecutAmortisation: decimal("die_recut_amortisation", { precision: 10, scale: 2 }),
  totalManufacturingCost: decimal("total_manufacturing_cost", { precision: 15, scale: 2 }),
  // Post Process Cost (Rs/Kg)
  htRatePerKg: decimal("ht_rate_per_kg", { precision: 10, scale: 2 }),
  htCost: decimal("ht_cost", { precision: 10, scale: 2 }),
  machiningRatePerKg: decimal("machining_rate_per_kg", { precision: 10, scale: 2 }),
  machiningCostKg: decimal("machining_cost_kg", { precision: 10, scale: 2 }),
  totalPostProcessKg: decimal("total_post_process_kg", { precision: 15, scale: 2 }),
  // Post Process Cost (Rs/Pc)
  fettlingCost: decimal("fettling_cost", { precision: 10, scale: 2 }),
  shotBlastingCost: decimal("shot_blasting_cost", { precision: 10, scale: 2 }),
  glassBeadCleaningCost: decimal("glass_bead_cleaning_cost", { precision: 10, scale: 2 }),
  numbPunchingCost: decimal("numb_punching_cost", { precision: 10, scale: 2 }),
  rustPreventiveCost: decimal("rust_preventive_cost", { precision: 10, scale: 2 }),
  machiningCost: decimal("machining_cost", { precision: 10, scale: 2 }),
  surfaceTreatmentCost: decimal("surface_treatment_cost", { precision: 10, scale: 2 }),
  additionalTestingCost: decimal("additional_testing_cost", { precision: 10, scale: 2 }),
  totalPostProcessPc: decimal("total_post_process_pc", { precision: 15, scale: 2 }),
  totalPostProcessCost: decimal("total_post_process_cost", { precision: 15, scale: 2 }),
  // Packing & Transportation
  packingType: text("packing_type"),
  piecesPerCase: integer("pieces_per_case"),
  costPerCase: decimal("cost_per_case", { precision: 10, scale: 2 }),
  packingCostPerPiece: decimal("packing_cost_per_piece", { precision: 10, scale: 2 }),
  transportationCost: decimal("transportation_cost", { precision: 10, scale: 2 }),
  totalPackingTransportCost: decimal("total_packing_transport_cost", { precision: 15, scale: 2 }),
  // Final Cost Calculation
  materialCost: decimal("material_cost", { precision: 15, scale: 2 }),
  manufacturingCost: decimal("manufacturing_cost", { precision: 15, scale: 2 }),
  postProcessCost: decimal("post_process_cost", { precision: 15, scale: 2 }),
  packingTransportCost: decimal("packing_transport_cost", { precision: 15, scale: 2 }),
  totalCost: decimal("total_cost", { precision: 15, scale: 2 }),
  // Overheads & Margins (percentages stored as whole numbers e.g. 3 for 3%)
  overheadPercent: decimal("overhead_percent", { precision: 5, scale: 2 }).default("3"),
  overheads: decimal("overheads", { precision: 15, scale: 2 }), // Calculated: totalCost * overheadPercent%
  iccPercent: decimal("icc_percent", { precision: 5, scale: 2 }).default("0"),
  iccCost: decimal("icc_cost", { precision: 15, scale: 2 }), // Calculated
  interestPercent: decimal("interest_percent", { precision: 5, scale: 2 }).default("12"),
  interestOnCredit: decimal("interest_on_credit", { precision: 15, scale: 2 }), // Calculated with payment days
  profitPercent: decimal("profit_percent", { precision: 5, scale: 2 }).default("8"),
  profit: decimal("profit", { precision: 15, scale: 2 }), // Calculated
  // Calculated Final Price
  totalCostPerPiece: decimal("total_cost_per_piece", { precision: 15, scale: 2 }),
  developmentCost: decimal("development_cost", { precision: 15, scale: 2 }).default("0"),
  finalisedCostPerPiece: decimal("finalised_cost_per_piece", { precision: 15, scale: 2 }), // Final negotiated price
  costPerKg: decimal("cost_per_kg", { precision: 15, scale: 2 }),
  finalisedCostPerKg: decimal("finalised_cost_per_kg", { precision: 15, scale: 2 }),
  discount: decimal("discount", { precision: 15, scale: 2 }), // Difference between calculated and finalised
  // Notes
  calculationNotes: text("calculation_notes"),
  effectiveFrom: timestamp("effective_from"),
  effectiveTo: timestamp("effective_to"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
  // Section Completion Status (Role-based workflow tracking)
  // Each section tracks: isComplete, updatedBy (employee/user), updatedAt
  marketingSectionComplete: boolean("marketing_section_complete").default(false),
  marketingSectionUpdatedBy: varchar("marketing_section_updated_by"),
  marketingSectionUpdatedAt: timestamp("marketing_section_updated_at"),
  designSectionComplete: boolean("design_section_complete").default(false),
  designSectionUpdatedBy: varchar("design_section_updated_by"),
  designSectionUpdatedAt: timestamp("design_section_updated_at"),
  purchaseSectionComplete: boolean("purchase_section_complete").default(false),
  purchaseSectionUpdatedBy: varchar("purchase_section_updated_by"),
  purchaseSectionUpdatedAt: timestamp("purchase_section_updated_at"),
  metallurgySectionComplete: boolean("metallurgy_section_complete").default(false),
  metallurgySectionUpdatedBy: varchar("metallurgy_section_updated_by"),
  metallurgySectionUpdatedAt: timestamp("metallurgy_section_updated_at"),
  manufacturingSectionComplete: boolean("manufacturing_section_complete").default(false),
  manufacturingSectionUpdatedBy: varchar("manufacturing_section_updated_by"),
  manufacturingSectionUpdatedAt: timestamp("manufacturing_section_updated_at"),
  finishingSectionComplete: boolean("finishing_section_complete").default(false),
  finishingSectionUpdatedBy: varchar("finishing_section_updated_by"),
  finishingSectionUpdatedAt: timestamp("finishing_section_updated_at"),
  toolingSectionComplete: boolean("tooling_section_complete").default(false),
  toolingSectionUpdatedBy: varchar("tooling_section_updated_by"),
  toolingSectionUpdatedAt: timestamp("tooling_section_updated_at"),
  financeSectionComplete: boolean("finance_section_complete").default(false),
  financeSectionUpdatedBy: varchar("finance_section_updated_by"),
  financeSectionUpdatedAt: timestamp("finance_section_updated_at"),
  // Overall costing status
  costingStatus: text("costing_status").default("DRAFT"), // DRAFT, IN_PROGRESS, COMPLETE, APPROVED
});

export const insertProductCostingSchema = createInsertSchema(productCostings, {
  effectiveFrom: z.coerce.date().optional().nullable(),
  effectiveTo: z.coerce.date().optional().nullable(),
  paymentDays: z.coerce.number().int().optional().nullable(),
  mbqRequired: z.coerce.number().int().optional().nullable(),
  dieLife: z.coerce.number().int().optional().nullable(),
  numberOfSinks: z.coerce.number().int().optional().nullable(),
  piecesPerCase: z.coerce.number().int().optional().nullable(),
  strokesGathering: z.coerce.number().int().optional().nullable(),
  strokesEdger: z.coerce.number().int().optional().nullable(),
  strokesBlocker: z.coerce.number().int().optional().nullable(),
  strokesFinisher: z.coerce.number().int().optional().nullable(),
  strokesTotal: z.coerce.number().int().optional().nullable(),
  heatsRequired: z.coerce.number().int().optional().nullable(),
}).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertProductCosting = z.infer<typeof insertProductCostingSchema>;
export type ProductCosting = typeof productCostings.$inferSelect;

// ===== PRODUCT TESTS (Test Requirements per Product) =====
export const productTests = pgTable("product_tests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  testType: text("test_type").notNull(), // TEST_BAR, TEST_SPECIMEN, IGCT, DIMENSION, MPI, UT, HARDNESS, GRAIN_FLOW, WITNESS, TENSILE, IMPACT, MICROSTRUCTURE, PMI, PED
  required: boolean("required").default(false),
  samplingPercent: decimal("sampling_percent", { precision: 5, scale: 2 }), // e.g., 10 for 10%
  testPattern: text("test_pattern"), // Description of test pattern
  customerSubmissionPercent: decimal("customer_submission_percent", { precision: 5, scale: 2 }), // % submitted to customer
  costPerTest: decimal("cost_per_test", { precision: 10, scale: 2 }),
  costPerPiece: decimal("cost_per_piece", { precision: 10, scale: 4 }), // Derived cost per piece
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertProductTestSchema = createInsertSchema(productTests).omit({ id: true, createdAt: true });
export type InsertProductTest = z.infer<typeof insertProductTestSchema>;
export type ProductTest = typeof productTests.$inferSelect;

// ===== PRODUCT CHEMISTRY RULES (Combined Element Limits & Carbon Equivalent Formulas) =====
export const productChemistryRules = pgTable("product_chemistry_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  formulaName: text("formula_name").notNull(), // e.g., "V+Ni+Ti", "CE", "C+Mn/6"
  formula: text("formula").notNull(), // The actual formula expression e.g., "V+Ni+Ti", "C+Mn/6+(Cr+Mo+V)/5+(Ni+Cu)/15"
  operator: text("operator").default("<=").notNull(), // <=, >=, =, <, >
  maxValue: decimal("max_value", { precision: 10, scale: 4 }), // e.g., 0.120
  unit: text("unit").default("%"), // %, or blank
  includeInTdc: boolean("include_in_tdc").default(true),
  remarks: text("remarks"),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertProductChemistryRuleSchema = createInsertSchema(productChemistryRules).omit({ id: true, createdAt: true });
export type InsertProductChemistryRule = z.infer<typeof insertProductChemistryRuleSchema>;
export type ProductChemistryRule = typeof productChemistryRules.$inferSelect;

// ===== PRODUCT DOCUMENTS REQUIRED (Document Checklist per Product) =====
export const productDocumentsRequired = pgTable("product_documents_required", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  documentType: text("document_type").notNull(), // MILL_TC, NABL_REPORT, HT_CHART, PED, IBR, OTHER
  required: boolean("required").default(false),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertProductDocumentRequiredSchema = createInsertSchema(productDocumentsRequired).omit({ id: true, createdAt: true });
export type InsertProductDocumentRequired = z.infer<typeof insertProductDocumentRequiredSchema>;
export type ProductDocumentRequired = typeof productDocumentsRequired.$inferSelect;

// ===== ACTUAL COSTING (Real Production Costs from Job Cards/Work Orders) =====
export const actualCostings = pgTable("actual_costings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  // Linkages
  jobCardId: varchar("job_card_id"),
  workOrderId: varchar("work_order_id"),
  salesOrderLineId: varchar("sales_order_line_id"),
  quotationLineId: varchar("quotation_line_id"),
  productId: varchar("product_id").notNull(),
  // Production Quantities
  producedQuantity: decimal("produced_quantity", { precision: 15, scale: 3 }),
  scrapQuantity: decimal("scrap_quantity", { precision: 15, scale: 3 }),
  goodQuantity: decimal("good_quantity", { precision: 15, scale: 3 }),
  // Actual Weight Inputs (in Kg)
  actualInputWeight: decimal("actual_input_weight", { precision: 12, scale: 4 }),
  actualNettWeight: decimal("actual_nett_weight", { precision: 12, scale: 4 }),
  actualHeatLoss: decimal("actual_heat_loss", { precision: 12, scale: 4 }),
  actualFlashLoss: decimal("actual_flash_loss", { precision: 12, scale: 4 }),
  actualCuttingLoss: decimal("actual_cutting_loss", { precision: 12, scale: 4 }),
  // Actual Material Cost
  actualRmRate: decimal("actual_rm_rate", { precision: 10, scale: 2 }),
  actualFreight: decimal("actual_freight", { precision: 10, scale: 2 }),
  actualHandling: decimal("actual_handling", { precision: 10, scale: 2 }),
  actualRmCostPerComponent: decimal("actual_rm_cost_per_component", { precision: 15, scale: 2 }),
  // Actual Manufacturing Cost
  actualCuttingCost: decimal("actual_cutting_cost", { precision: 10, scale: 2 }),
  actualHeatingCost: decimal("actual_heating_cost", { precision: 10, scale: 2 }),
  actualForgingCost: decimal("actual_forging_cost", { precision: 10, scale: 2 }),
  actualTrimmingCost: decimal("actual_trimming_cost", { precision: 10, scale: 2 }),
  actualPreFormingCost: decimal("actual_pre_forming_cost", { precision: 10, scale: 2 }),
  actualCoiningCost: decimal("actual_coining_cost", { precision: 10, scale: 2 }),
  actualTotalManufacturingCost: decimal("actual_total_manufacturing_cost", { precision: 15, scale: 2 }),
  // Actual Post Process Cost
  actualFettlingCost: decimal("actual_fettling_cost", { precision: 10, scale: 2 }),
  actualShotBlastingCost: decimal("actual_shot_blasting_cost", { precision: 10, scale: 2 }),
  actualHtCost: decimal("actual_ht_cost", { precision: 10, scale: 2 }),
  actualMachiningCost: decimal("actual_machining_cost", { precision: 10, scale: 2 }),
  actualSurfaceTreatmentCost: decimal("actual_surface_treatment_cost", { precision: 10, scale: 2 }),
  actualTotalPostProcessCost: decimal("actual_total_post_process_cost", { precision: 15, scale: 2 }),
  // Actual Packing & Transport
  actualPackingCost: decimal("actual_packing_cost", { precision: 10, scale: 2 }),
  actualTransportCost: decimal("actual_transport_cost", { precision: 10, scale: 2 }),
  // Production Time & Resources
  runtimeHours: decimal("runtime_hours", { precision: 10, scale: 2 }),
  setupHours: decimal("setup_hours", { precision: 10, scale: 2 }),
  laborCost: decimal("labor_cost", { precision: 15, scale: 2 }),
  energyCost: decimal("energy_cost", { precision: 15, scale: 2 }),
  toolingCost: decimal("tooling_cost", { precision: 15, scale: 2 }),
  consumablesCost: decimal("consumables_cost", { precision: 15, scale: 2 }),
  qcCost: decimal("qc_cost", { precision: 15, scale: 2 }),
  // Final Actual Costs
  actualMaterialCost: decimal("actual_material_cost", { precision: 15, scale: 2 }),
  actualManufacturingCost: decimal("actual_manufacturing_cost_total", { precision: 15, scale: 2 }),
  actualPostProcessCost: decimal("actual_post_process_cost_total", { precision: 15, scale: 2 }),
  actualPackingTransportCost: decimal("actual_packing_transport_cost", { precision: 15, scale: 2 }),
  actualTotalCost: decimal("actual_total_cost", { precision: 15, scale: 2 }),
  actualCostPerPiece: decimal("actual_cost_per_piece", { precision: 15, scale: 2 }),
  actualCostPerKg: decimal("actual_cost_per_kg", { precision: 15, scale: 2 }),
  // Variance (calculated: Quoted - Actual)
  varianceAmount: decimal("variance_amount", { precision: 15, scale: 2 }),
  variancePercent: decimal("variance_percent", { precision: 8, scale: 2 }),
  // Notes
  remarks: text("remarks"),
  source: text("source").default("SHOP_ACTUAL"), // SHOP_ACTUAL, ESTIMATE, RECONCILED
  capturedAt: timestamp("captured_at").default(sql`now()`),
  capturedBy: varchar("captured_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertActualCostingSchema = createInsertSchema(actualCostings).omit({ id: true, createdAt: true });
export type InsertActualCosting = z.infer<typeof insertActualCostingSchema>;
export type ActualCosting = typeof actualCostings.$inferSelect;

// =====================================================
// PHASE 10: MRP & PLANT PLANNING
// =====================================================

// ===== MRP RUNS (Master Planning Runs) =====
export const mrpRuns = pgTable("mrp_runs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  runNumber: text("run_number").notNull().unique(),
  plantId: varchar("plant_id"),
  runDate: timestamp("run_date").default(sql`now()`),
  planningHorizonDays: integer("planning_horizon_days").default(90),
  status: text("status").default("IN_PROGRESS"), // IN_PROGRESS, COMPLETED, FAILED
  // Summary metrics
  totalDemandItems: integer("total_demand_items").default(0),
  totalPlannedOrders: integer("total_planned_orders").default(0),
  totalShortages: integer("total_shortages").default(0),
  capacityUtilization: decimal("capacity_utilization", { precision: 5, scale: 2 }),
  // Processing info
  startTime: timestamp("start_time").default(sql`now()`),
  endTime: timestamp("end_time"),
  errorMessage: text("error_message"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertMrpRunSchema = createInsertSchema(mrpRuns).omit({ id: true, createdAt: true });
export type InsertMrpRun = z.infer<typeof insertMrpRunSchema>;
export type MrpRun = typeof mrpRuns.$inferSelect;

// ===== MRP DEMAND (Exploded Demand from Sales Orders, Job Cards, Forecasts) =====
export const mrpDemand = pgTable("mrp_demand", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mrpRunId: varchar("mrp_run_id").notNull(),
  // Source of demand
  demandSource: text("demand_source").notNull(), // SALES_ORDER, JOB_CARD, FORECAST, SAFETY_STOCK
  sourceId: varchar("source_id"),
  sourceNumber: text("source_number"),
  // What is demanded
  productId: varchar("product_id"),
  materialGradeId: varchar("material_grade_id"),
  itemDescription: text("item_description"),
  // Quantities
  requiredQuantity: decimal("required_quantity", { precision: 15, scale: 3 }).notNull(),
  uom: text("uom").default("KG"),
  requiredDate: date("required_date"),
  // Priority
  priority: text("priority").default("MEDIUM"), // HIGH, MEDIUM, LOW
  customerId: varchar("customer_id"),
  customerName: text("customer_name"),
});

export const insertMrpDemandSchema = createInsertSchema(mrpDemand).omit({ id: true });
export type InsertMrpDemand = z.infer<typeof insertMrpDemandSchema>;
export type MrpDemand = typeof mrpDemand.$inferSelect;

// ===== MRP SUPPLY (Available Inventory and In-Transit) =====
export const mrpSupply = pgTable("mrp_supply", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mrpRunId: varchar("mrp_run_id").notNull(),
  // Supply source
  supplySource: text("supply_source").notNull(), // ON_HAND, IN_TRANSIT, OPEN_PO, PLANNED_ORDER
  sourceId: varchar("source_id"),
  sourceNumber: text("source_number"),
  // What is supplied
  productId: varchar("product_id"),
  materialGradeId: varchar("material_grade_id"),
  heatNumber: text("heat_number"),
  itemDescription: text("item_description"),
  // Quantities
  availableQuantity: decimal("available_quantity", { precision: 15, scale: 3 }).notNull(),
  allocatedQuantity: decimal("allocated_quantity", { precision: 15, scale: 3 }).default("0"),
  uom: text("uom").default("KG"),
  expectedDate: date("expected_date"),
  warehouseId: varchar("warehouse_id"),
});

export const insertMrpSupplySchema = createInsertSchema(mrpSupply).omit({ id: true });
export type InsertMrpSupply = z.infer<typeof insertMrpSupplySchema>;
export type MrpSupply = typeof mrpSupply.$inferSelect;

// ===== MRP PLANNED ORDERS (Output of MRP - What to procure/produce) =====
export const mrpPlannedOrders = pgTable("mrp_planned_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mrpRunId: varchar("mrp_run_id").notNull(),
  orderType: text("order_type").notNull(), // PURCHASE, PRODUCTION, TRANSFER
  status: text("status").default("PLANNED"), // PLANNED, RELEASED, CANCELLED
  // What to order
  productId: varchar("product_id"),
  materialGradeId: varchar("material_grade_id"),
  itemDescription: text("item_description"),
  // Quantities
  orderQuantity: decimal("order_quantity", { precision: 15, scale: 3 }).notNull(),
  uom: text("uom").default("KG"),
  // Dates
  requiredDate: date("required_date"),
  plannedStartDate: date("planned_start_date"),
  plannedEndDate: date("planned_end_date"),
  // Cost estimate
  estimatedCost: decimal("estimated_cost", { precision: 15, scale: 2 }),
  // For purchases
  preferredSupplierId: varchar("preferred_supplier_id"),
  supplierName: text("supplier_name"),
  leadTimeDays: integer("lead_time_days"),
  // For production
  workCenterId: varchar("work_center_id"),
  equipmentId: varchar("equipment_id"),
  // Pegging - what demand this covers
  peggedDemandId: varchar("pegged_demand_id"),
  // Shortage indicator
  isShortage: boolean("is_shortage").default(false),
  shortageQuantity: decimal("shortage_quantity", { precision: 15, scale: 3 }),
  shortageReason: text("shortage_reason"),
  // Converted to actual order
  convertedToId: varchar("converted_to_id"),
  convertedAt: timestamp("converted_at"),
});

export const insertMrpPlannedOrderSchema = createInsertSchema(mrpPlannedOrders).omit({ id: true });
export type InsertMrpPlannedOrder = z.infer<typeof insertMrpPlannedOrderSchema>;
export type MrpPlannedOrder = typeof mrpPlannedOrders.$inferSelect;

// ===== PLANT CAPACITY ANALYSIS (Per MRP Run) =====
export const plantCapacityAnalysis = pgTable("plant_capacity_analysis", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mrpRunId: varchar("mrp_run_id").notNull(),
  plantId: varchar("plant_id"),
  plantName: text("plant_name"),
  // Work center / equipment analysis
  workCenterId: varchar("work_center_id"),
  workCenterName: text("work_center_name"),
  equipmentId: varchar("equipment_id"),
  equipmentName: text("equipment_name"),
  resourceType: text("resource_type"), // HAMMER, PRESS, FURNACE, CNC
  // Capacity metrics (in hours for the planning horizon)
  availableCapacityHours: decimal("available_capacity_hours", { precision: 10, scale: 2 }),
  scheduledLoadHours: decimal("scheduled_load_hours", { precision: 10, scale: 2 }),
  plannedLoadHours: decimal("planned_load_hours", { precision: 10, scale: 2 }),
  totalLoadHours: decimal("total_load_hours", { precision: 10, scale: 2 }),
  utilizationPercent: decimal("utilization_percent", { precision: 5, scale: 2 }),
  // Status
  isBottleneck: boolean("is_bottleneck").default(false),
  isUnderutilized: boolean("is_underutilized").default(false),
  overloadHours: decimal("overload_hours", { precision: 10, scale: 2 }),
  // Recommendations
  recommendation: text("recommendation"),
});

export const insertPlantCapacityAnalysisSchema = createInsertSchema(plantCapacityAnalysis).omit({ id: true });
export type InsertPlantCapacityAnalysis = z.infer<typeof insertPlantCapacityAnalysisSchema>;
export type PlantCapacityAnalysis = typeof plantCapacityAnalysis.$inferSelect;

// ===== DAILY PROGRESS TRACKER (FIFO Model) =====
export const dailyProgressEntries = pgTable("daily_progress_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  entryNumber: text("entry_number").notNull(),
  entryDate: date("entry_date").notNull(),
  shiftId: varchar("shift_id"),
  operatorId: varchar("operator_id").notNull(),
  supervisorId: varchar("supervisor_id"),
  workOrderId: varchar("work_order_id"),
  jobCardId: varchar("job_card_id"),
  productId: varchar("product_id"),
  operationType: text("operation_type").notNull(),
  machineId: varchar("machine_id"),
  machineName: text("machine_name"),
  dieId: varchar("die_id"),
  targetQuantity: integer("target_quantity").notNull().default(0),
  completedQuantity: integer("completed_quantity").default(0),
  goodQuantity: integer("good_quantity").default(0),
  scrapQuantity: integer("scrap_quantity").default(0),
  reworkQuantity: integer("rework_quantity").default(0),
  strokesTarget: integer("strokes_target").default(0),
  strokesActual: integer("strokes_actual").default(0),
  strokesPerPiece: integer("strokes_per_piece").default(0),
  dieLifeStart: integer("die_life_start").default(0),
  dieLifeEnd: integer("die_life_end").default(0),
  startTime: timestamp("start_time"),
  endTime: timestamp("end_time"),
  cycleTimeActual: integer("cycle_time_actual"),
  downtimeMinutes: integer("downtime_minutes").default(0),
  downtimeReason: text("downtime_reason"),
  fifoSequence: integer("fifo_sequence").notNull().default(0),
  priority: text("priority").default("NORMAL"),
  status: text("status").default("QUEUED"),
  remarks: text("remarks"),
  qualityStatus: text("quality_status"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const insertDailyProgressEntrySchema = createInsertSchema(dailyProgressEntries).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDailyProgressEntry = z.infer<typeof insertDailyProgressEntrySchema>;
export type DailyProgressEntry = typeof dailyProgressEntries.$inferSelect;

export const operatorKpiSnapshots = pgTable("operator_kpi_snapshots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  operatorId: varchar("operator_id").notNull(),
  snapshotDate: date("snapshot_date").notNull(),
  shiftId: varchar("shift_id"),
  totalTasksAssigned: integer("total_tasks_assigned").default(0),
  totalTasksCompleted: integer("total_tasks_completed").default(0),
  totalTargetQuantity: integer("total_target_quantity").default(0),
  totalCompletedQuantity: integer("total_completed_quantity").default(0),
  totalGoodQuantity: integer("total_good_quantity").default(0),
  totalScrapQuantity: integer("total_scrap_quantity").default(0),
  totalReworkQuantity: integer("total_rework_quantity").default(0),
  totalStrokesTarget: integer("total_strokes_target").default(0),
  totalStrokesActual: integer("total_strokes_actual").default(0),
  outputEfficiency: decimal("output_efficiency", { precision: 5, scale: 2 }),
  qualityRate: decimal("quality_rate", { precision: 5, scale: 2 }),
  strokesEfficiency: decimal("strokes_efficiency", { precision: 5, scale: 2 }),
  onTimeRate: decimal("on_time_rate", { precision: 5, scale: 2 }),
  totalDowntimeMinutes: integer("total_downtime_minutes").default(0),
  operationsBreakdown: text("operations_breakdown"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertOperatorKpiSnapshotSchema = createInsertSchema(operatorKpiSnapshots).omit({ id: true, createdAt: true });
export type InsertOperatorKpiSnapshot = z.infer<typeof insertOperatorKpiSnapshotSchema>;
export type OperatorKpiSnapshot = typeof operatorKpiSnapshots.$inferSelect;

// =====================================================
// KPI Definitions & Task Management
// =====================================================

export const kpiDefinitions = pgTable("kpi_definitions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  department: text("department").notNull(),
  category: text("category").notNull(),
  targetValue: decimal("target_value", { precision: 10, scale: 2 }),
  unit: text("unit").notNull(),
  frequency: text("frequency").notNull().default("DAILY"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const insertKpiDefinitionSchema = createInsertSchema(kpiDefinitions).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertKpiDefinition = z.infer<typeof insertKpiDefinitionSchema>;
export type KpiDefinition = typeof kpiDefinitions.$inferSelect;

export const userKpiAssignments = pgTable("user_kpi_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  employeeId: varchar("employee_id"),
  kpiDefinitionId: varchar("kpi_definition_id").notNull(),
  targetValue: decimal("target_value", { precision: 10, scale: 2 }).notNull(),
  period: text("period").notNull().default("MONTHLY"),
  startDate: date("start_date"),
  endDate: date("end_date"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertUserKpiAssignmentSchema = createInsertSchema(userKpiAssignments).omit({ id: true, createdAt: true });
export type InsertUserKpiAssignment = z.infer<typeof insertUserKpiAssignmentSchema>;
export type UserKpiAssignment = typeof userKpiAssignments.$inferSelect;

export const actionItems = pgTable("action_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  department: text("department").notNull(),
  category: text("category"),
  assignedToId: varchar("assigned_to_id"),
  assignedToName: text("assigned_to_name"),
  kpiDefinitionId: varchar("kpi_definition_id"),
  priority: text("priority").notNull().default("MEDIUM"),
  dueDate: date("due_date"),
  status: text("status").notNull().default("OPEN"),
  actualValue: decimal("actual_value", { precision: 10, scale: 2 }),
  targetValue: decimal("target_value", { precision: 10, scale: 2 }),
  unit: text("unit"),
  completedDate: date("completed_date"),
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const insertActionItemSchema = createInsertSchema(actionItems).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertActionItem = z.infer<typeof insertActionItemSchema>;
export type ActionItem = typeof actionItems.$inferSelect;

// ===== CUSTOMER PURCHASE ORDERS (PO Booking) =====
export const customerPurchaseOrders = pgTable("customer_purchase_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  poNumber: text("po_number").notNull(),
  poDate: date("po_date").notNull(),
  customerId: varchar("customer_id").notNull(),
  plantId: varchar("plant_id"),
  quotationId: varchar("quotation_id"),
  enquiryId: varchar("enquiry_id"),
  poFileUrl: text("po_file_url"),
  poFileName: text("po_file_name"),
  currency: text("currency").default("INR"),
  subtotal: decimal("subtotal", { precision: 15, scale: 2 }).default("0"),
  gstAmount: decimal("gst_amount", { precision: 15, scale: 2 }).default("0"),
  totalAmount: decimal("total_amount", { precision: 15, scale: 2 }).default("0"),
  paymentTerms: text("payment_terms"),
  deliveryTerms: text("delivery_terms"),
  specialInstructions: text("special_instructions"),
  status: text("status").default("DRAFT"),
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertCustomerPurchaseOrderSchema = createInsertSchema(customerPurchaseOrders).omit({ id: true, createdAt: true });
export type InsertCustomerPurchaseOrder = z.infer<typeof insertCustomerPurchaseOrderSchema>;
export type CustomerPurchaseOrder = typeof customerPurchaseOrders.$inferSelect;

// ===== CUSTOMER PURCHASE ORDER LINES =====
export const customerPurchaseOrderLines = pgTable("customer_purchase_order_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerPoId: varchar("customer_po_id").notNull(),
  lineNumber: integer("line_number").notNull(),
  partDescription: text("part_description").notNull(),
  drawingNumber: text("drawing_number"),
  partNumber: text("part_number"),
  materialGrade: text("material_grade"),
  productId: varchar("product_id"),
  quantity: decimal("quantity", { precision: 15, scale: 3 }).notNull(),
  uom: text("uom").default("PCS"),
  unitPrice: decimal("unit_price", { precision: 15, scale: 4 }),
  lineTotal: decimal("line_total", { precision: 15, scale: 2 }),
  requestedDeliveryDate: date("requested_delivery_date"),
  salesOrderId: varchar("sales_order_id"),
  remarks: text("remarks"),
});

export const insertCustomerPurchaseOrderLineSchema = createInsertSchema(customerPurchaseOrderLines).omit({ id: true });
export type InsertCustomerPurchaseOrderLine = z.infer<typeof insertCustomerPurchaseOrderLineSchema>;
export type CustomerPurchaseOrderLine = typeof customerPurchaseOrderLines.$inferSelect;

// =====================================================
// SUMMARY: All Tables Created
// =====================================================
// Phase 1: plants, departments, workCenters, employees, users, parties, partyContacts, partyAddresses, partyBanks,
//          materialGrades, products, dies, uoms, uomConversions, currencies, exchangeRates, documentSeries,
//          fiscalYears, hsnCodes, systemSettings, auditLogs
// Phase 2: warehouses, storageLocations, heatNumbers, inventoryStock, stockTransactions
// Phase 3: purchaseOrders, purchaseOrderLines, purchaseOrderSchedules, goodsReceiptNotes, grnLines
// Phase 4: inspectionRequests, inspectionResults, nonConformanceReports, testCertificates
// Phase 5: productionLines, shifts, materialAllocations, jobCards, workOrders, productionLogs, scrapReasons, downtimeReasons, downtimeLogs
//          NEW HIERARCHY: Material Allocation → Job Card → Work Order (Job Cards auto-created from allocations)
// Phase 6: salesOrders, salesOrderLines, dispatchNotes, dispatchLines, invoices, invoiceLines
// Phase 7: chartOfAccounts, journalEntries, journalEntryLines, payables, receivables, gstReturns, payments, paymentAllocations
// Phase 8: equipment, maintenanceWorkOrders, spareParts, schedulingResources, productionSchedule,
//          dieRepairRequests, dieMovements, safetyIncidents, safetyTraining, employeeTrainingRecords
// Phase 9: customerPortalUsers, customerComplaints
// CRM Module: costingMasterRates, costingTerms, enquiries, enquiryLines, quotations, quotationLines, quotationCosting, toolingCosting
// Phase 10: mrpRuns, mrpDemand, mrpSupply, mrpPlannedOrders, plantCapacityAnalysis
// Phase 11: customerPurchaseOrders, customerPurchaseOrderLines
// Phase 12: productStageReports (Batch reports for Sample/PPAP/Pilot stages)

// ===== PRODUCT STAGE REPORTS (Batch Reports) =====
export const productStageReports = pgTable("product_stage_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  salesOrderId: varchar("sales_order_id"),
  dieId: varchar("die_id"),
  productCostingId: varchar("product_costing_id"),
  stage: text("stage").notNull(), // SAMPLE, PPAP, PILOT
  reportNumber: text("report_number").notNull(),
  // Quantities
  orderQuantity: integer("order_quantity"),
  producedQuantity: integer("produced_quantity"),
  acceptedQuantity: integer("accepted_quantity"),
  rejectedQuantity: integer("rejected_quantity"),
  // Actual weights vs quoted
  quotedNettWeight: decimal("quoted_nett_weight", { precision: 12, scale: 4 }),
  actualNettWeight: decimal("actual_nett_weight", { precision: 12, scale: 4 }),
  quotedInputWeight: decimal("quoted_input_weight", { precision: 12, scale: 4 }),
  actualInputWeight: decimal("actual_input_weight", { precision: 12, scale: 4 }),
  quotedFlashWeight: decimal("quoted_flash_weight", { precision: 12, scale: 4 }),
  actualFlashWeight: decimal("actual_flash_weight", { precision: 12, scale: 4 }),
  // Actual costs vs quoted
  quotedRmCost: decimal("quoted_rm_cost", { precision: 15, scale: 2 }),
  actualRmCost: decimal("actual_rm_cost", { precision: 15, scale: 2 }),
  quotedManufacturingCost: decimal("quoted_manufacturing_cost", { precision: 15, scale: 2 }),
  actualManufacturingCost: decimal("actual_manufacturing_cost", { precision: 15, scale: 2 }),
  quotedPostProcessCost: decimal("quoted_post_process_cost", { precision: 15, scale: 2 }),
  actualPostProcessCost: decimal("actual_post_process_cost", { precision: 15, scale: 2 }),
  quotedMachiningCost: decimal("quoted_machining_cost", { precision: 15, scale: 2 }),
  actualMachiningCost: decimal("actual_machining_cost", { precision: 15, scale: 2 }),
  quotedPackingCost: decimal("quoted_packing_cost", { precision: 15, scale: 2 }),
  actualPackingCost: decimal("actual_packing_cost", { precision: 15, scale: 2 }),
  quotedTotalCost: decimal("quoted_total_cost", { precision: 15, scale: 2 }),
  actualTotalCost: decimal("actual_total_cost", { precision: 15, scale: 2 }),
  quotedPrice: decimal("quoted_price", { precision: 15, scale: 2 }),
  // Quality observations
  dimensionalOk: boolean("dimensional_ok"),
  surfaceFinishOk: boolean("surface_finish_ok"),
  hardnessOk: boolean("hardness_ok"),
  chemistryOk: boolean("chemistry_ok"),
  visualInspectionOk: boolean("visual_inspection_ok"),
  qualityRemarks: text("quality_remarks"),
  // Customer feedback
  customerApproval: text("customer_approval"), // APPROVED, CONDITIONAL, REJECTED, PENDING
  customerFeedback: text("customer_feedback"),
  customerApprovalDate: date("customer_approval_date"),
  // Recommendations
  processChanges: text("process_changes"),
  toolingChanges: text("tooling_changes"),
  readyForNextStage: boolean("ready_for_next_stage").default(false),
  // Status
  status: text("status").default("DRAFT"), // DRAFT, SUBMITTED, APPROVED, REJECTED
  approvedBy: varchar("approved_by"),
  approvedAt: timestamp("approved_at"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertProductStageReportSchema = createInsertSchema(productStageReports).omit({ id: true, createdAt: true });
export type InsertProductStageReport = z.infer<typeof insertProductStageReportSchema>;
export type ProductStageReport = typeof productStageReports.$inferSelect;

// =====================================================
// INTEGRATION HUB - Department App Communication
// =====================================================

// ===== CONNECTED APPS (Registry of department apps) =====
export const connectedApps = pgTable("connected_apps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  appCode: text("app_code").notNull().unique(), // MACHINING, TOOL_ROOM, CUTTING, FORGING, HT, SHOTBLASTING, PAINTING, PACKING
  appName: text("app_name").notNull(),
  appType: text("app_type").notNull(), // MACHINING, TOOL_ROOM, CUTTING, FORGING, HEAT_TREATMENT, SHOTBLASTING, SURFACE_FINISHING, PACKING
  baseUrl: text("base_url").notNull(), // e.g. http://localhost:3001
  apiKey: text("api_key").notNull(), // shared secret for auth
  description: text("description"),
  version: text("version"), // app version reported
  status: text("status").default("REGISTERED"), // REGISTERED, ACTIVE, INACTIVE, ERROR
  lastHeartbeat: timestamp("last_heartbeat"),
  healthStatus: text("health_status").default("UNKNOWN"), // HEALTHY, DEGRADED, UNREACHABLE, UNKNOWN
  capabilities: text("capabilities").array(), // what message types this app can handle
  registeredAt: timestamp("registered_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const insertConnectedAppSchema = createInsertSchema(connectedApps).omit({ id: true, registeredAt: true, updatedAt: true });
export type InsertConnectedApp = z.infer<typeof insertConnectedAppSchema>;
export type ConnectedApp = typeof connectedApps.$inferSelect;

// ===== INTEGRATION MESSAGES (All inter-department communication) =====
export const integrationMessages = pgTable("integration_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  messageCode: text("message_code").notNull().unique(), // auto-generated MSG-XXXXXX
  sourceAppId: varchar("source_app_id"), // null = this ERP is the source
  targetAppId: varchar("target_app_id"), // null = this ERP is the target
  sourceAppCode: text("source_app_code"), // denormalized for quick display
  targetAppCode: text("target_app_code"), // denormalized for quick display
  messageType: text("message_type").notNull(), // DIE_MACHINING_REQUEST, MACHINING_COMPLETE, WORK_ORDER_SYNC, PRODUCT_SYNC, DIE_LIFE_UPDATE, TRIAL_REQUEST, TRIAL_RESULT, CUTTING_INSTRUCTION, FORGING_INSTRUCTION, STATUS_UPDATE, HEARTBEAT, etc.
  category: text("category").default("INSTRUCTION"), // INSTRUCTION, STATUS_UPDATE, DATA_SYNC, ALERT, QUERY, RESPONSE
  priority: text("priority").default("NORMAL"), // URGENT, HIGH, NORMAL, LOW
  subject: text("subject").notNull(), // human-readable summary
  payload: jsonb("payload"), // full structured message data
  referenceType: text("reference_type"), // WORK_ORDER, DIE, PRODUCT, SALES_ORDER, etc.
  referenceId: varchar("reference_id"), // ID of the related entity
  parentMessageId: varchar("parent_message_id"), // for request-response chains
  status: text("status").default("PENDING"), // PENDING, SENT, DELIVERED, ACKNOWLEDGED, PROCESSED, FAILED, EXPIRED
  retryCount: integer("retry_count").default(0),
  maxRetries: integer("max_retries").default(3),
  errorMessage: text("error_message"),
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  acknowledgedAt: timestamp("acknowledged_at"),
  processedAt: timestamp("processed_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertIntegrationMessageSchema = createInsertSchema(integrationMessages).omit({ id: true, createdAt: true });
export type InsertIntegrationMessage = z.infer<typeof insertIntegrationMessageSchema>;
export type IntegrationMessage = typeof integrationMessages.$inferSelect;

// ===== INTEGRATION WEBHOOKS (Event subscriptions) =====
export const integrationWebhooks = pgTable("integration_webhooks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  appId: varchar("app_id").notNull(),
  eventType: text("event_type").notNull(), // message types this webhook listens for
  webhookUrl: text("webhook_url").notNull(), // full URL to POST to
  headers: jsonb("headers"), // custom headers to include
  isActive: boolean("is_active").default(true),
  lastTriggered: timestamp("last_triggered"),
  failureCount: integer("failure_count").default(0),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertIntegrationWebhookSchema = createInsertSchema(integrationWebhooks).omit({ id: true, createdAt: true });
export type InsertIntegrationWebhook = z.infer<typeof insertIntegrationWebhookSchema>;
export type IntegrationWebhook = typeof integrationWebhooks.$inferSelect;

// ===== COSTING NEGOTIATIONS (Price negotiation tracking log) =====
export const costingNegotiations = pgTable("costing_negotiations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productCostingId: varchar("product_costing_id").notNull(),
  productId: varchar("product_id").notNull(),
  roundNumber: integer("round_number").notNull().default(1),
  entryType: text("entry_type").notNull(),
  // entryType: OMMI_OFFER | CUSTOMER_TARGET | CUSTOMER_COUNTER | CUSTOMER_ACCEPTED | CUSTOMER_REJECTED | NOTE
  pricePerPiece: decimal("price_per_piece", { precision: 15, scale: 2 }),
  notes: text("notes"),
  enteredByUserId: varchar("entered_by_user_id"),
  enteredByName: text("entered_by_name"),
  enteredByRole: text("entered_by_role"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertCostingNegotiationSchema = createInsertSchema(costingNegotiations).omit({ id: true, createdAt: true });
export type InsertCostingNegotiation = z.infer<typeof insertCostingNegotiationSchema>;
export type CostingNegotiation = typeof costingNegotiations.$inferSelect;

// ===== CRM: LEADS (Pre-enquiry pipeline) =====
export const leads = pgTable("leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  leadNumber: text("lead_number"),
  companyName: text("company_name").notNull(),
  contactName: text("contact_name"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  designation: text("designation"),
  source: text("source"),
  industryId: varchar("industry_id"),
  productsNeeded: text("products_needed"),
  estimatedAnnualValue: decimal("estimated_annual_value", { precision: 15, scale: 2 }),
  currency: text("currency").default("INR"),
  stage: text("stage").default("NEW"),
  score: integer("score").default(0),
  lossReason: text("loss_reason"),
  assignedToUserId: varchar("assigned_to_user_id"),
  assignedToName: text("assigned_to_name"),
  convertedToPartyId: varchar("converted_to_party_id"),
  convertedToEnquiryId: varchar("converted_to_enquiry_id"),
  convertedAt: timestamp("converted_at"),
  followUpDate: date("follow_up_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});
export const insertLeadSchema = createInsertSchema(leads).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leads.$inferSelect;

// ===== CRM: ACTIVITIES (Activity log across all CRM entities) =====
export const crmActivities = pgTable("crm_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  entityType: text("entity_type").notNull(),
  entityId: varchar("entity_id").notNull(),
  activityType: text("activity_type").notNull(),
  subject: text("subject"),
  description: text("description"),
  outcome: text("outcome"),
  nextAction: text("next_action"),
  followUpDate: date("follow_up_date"),
  followUpDone: boolean("follow_up_done").default(false),
  durationMinutes: integer("duration_minutes"),
  location: text("location"),
  performedByUserId: varchar("performed_by_user_id"),
  performedByName: text("performed_by_name"),
  performedAt: timestamp("performed_at").default(sql`now()`),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertCrmActivitySchema = createInsertSchema(crmActivities).omit({ id: true, createdAt: true });
export type InsertCrmActivity = z.infer<typeof insertCrmActivitySchema>;
export type CrmActivity = typeof crmActivities.$inferSelect;

// ===== CRM: WIN/LOSS ANALYSIS =====
export const winLossAnalysis = pgTable("win_loss_analysis", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  enquiryId: varchar("enquiry_id").notNull(),
  customerId: varchar("customer_id"),
  outcome: text("outcome").notNull(),
  primaryReason: text("primary_reason"),
  competitorName: text("competitor_name"),
  competitorPrice: decimal("competitor_price", { precision: 15, scale: 2 }),
  ourFinalPrice: decimal("our_final_price", { precision: 15, scale: 2 }),
  lessonsLearned: text("lessons_learned"),
  reviewedByUserId: varchar("reviewed_by_user_id"),
  reviewedByName: text("reviewed_by_name"),
  reviewedAt: timestamp("reviewed_at").default(sql`now()`),
});
export const insertWinLossAnalysisSchema = createInsertSchema(winLossAnalysis).omit({ id: true, reviewedAt: true });
export type InsertWinLossAnalysis = z.infer<typeof insertWinLossAnalysisSchema>;
export type WinLossAnalysis = typeof winLossAnalysis.$inferSelect;

// ===== CRM: CUSTOMER VISIT REPORTS =====
export const customerVisitReports = pgTable("customer_visit_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  visitNumber: text("visit_number"),
  customerId: varchar("customer_id").notNull(),
  visitDate: date("visit_date").notNull(),
  visitType: text("visit_type"),
  attendeesOmmi: text("attendees_ommi"),
  attendeesCustomer: text("attendees_customer"),
  agenda: text("agenda"),
  keyDiscussionPoints: text("key_discussion_points"),
  actionItems: text("action_items"),
  opportunitiesIdentified: text("opportunities_identified"),
  concerns: text("concerns"),
  overallSentiment: text("overall_sentiment"),
  followUpDate: date("follow_up_date"),
  reportedByUserId: varchar("reported_by_user_id"),
  reportedByName: text("reported_by_name"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertCustomerVisitReportSchema = createInsertSchema(customerVisitReports).omit({ id: true, createdAt: true });
export type InsertCustomerVisitReport = z.infer<typeof insertCustomerVisitReportSchema>;
export type CustomerVisitReport = typeof customerVisitReports.$inferSelect;

// ===== CRM: SALES TARGETS (Quota management) =====
export const salesTargets = pgTable("sales_targets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  userName: text("user_name"),
  period: text("period").notNull(),
  periodType: text("period_type"),
  targetValue: decimal("target_value", { precision: 15, scale: 2 }),
  targetEnquiries: integer("target_enquiries"),
  targetConversions: integer("target_conversions"),
  notes: text("notes"),
  createdAt: timestamp("created_at").default(sql`now()`),
});
export const insertSalesTargetSchema = createInsertSchema(salesTargets).omit({ id: true, createdAt: true });
export type InsertSalesTarget = z.infer<typeof insertSalesTargetSchema>;
export type SalesTarget = typeof salesTargets.$inferSelect;
// ── Purchase Returns ───────────────────────────────────────────────────
export const purchaseReturns = pgTable("purchase_returns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  returnNumber: text("return_number").notNull().unique(),
  grnId: varchar("grn_id").notNull(),
  supplierId: varchar("supplier_id").notNull(),
  plantId: varchar("plant_id").notNull(),
  returnDate: date("return_date").notNull(),
  returnReason: text("return_reason").notNull(),
  // CHEMISTRY_FAILURE | DIMENSIONAL_REJECTION | SURFACE_DEFECT |
  // QUANTITY_SHORT | WRONG_MATERIAL | DAMAGED_IN_TRANSIT | OTHER
  dispositionType: text("disposition_type").default("RETURN_TO_SUPPLIER"),
  // RETURN_TO_SUPPLIER | SCRAP_DISPOSAL
  scrapSaleId: varchar("scrap_sale_id"),
  vehicleNumber: text("vehicle_number"),
  transporterName: text("transporter_name"),
  lrNumber: text("lr_number"),
  eWayBillNumber: text("e_way_bill_number"),
  dcNumber: text("dc_number"),
  debitNoteNumber: text("debit_note_number"),
  debitNoteDate: date("debit_note_date"),
  debitNoteAmount: decimal("debit_note_amount", { precision: 15, scale: 2 }),
  cgstReversal: decimal("cgst_reversal", { precision: 15, scale: 2 }),
  sgstReversal: decimal("sgst_reversal", { precision: 15, scale: 2 }),
  igstReversal: decimal("igst_reversal", { precision: 15, scale: 2 }),
  ncrId: varchar("ncr_id"),
  status: text("status").default("DRAFT"),
  // DRAFT | DC_PRINTED | DISPATCHED | SUPPLIER_ACKNOWLEDGED | CREDIT_RECEIVED | CLOSED | SCRAP_DISPOSED
  supplierCreditNoteRef: text("supplier_credit_note_ref"),
  supplierCreditNoteAmt: decimal("supplier_credit_note_amt", { precision: 15, scale: 2 }),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow(),
});
export const insertPurchaseReturnSchema = createInsertSchema(purchaseReturns).omit({ id: true, createdAt: true });
export type InsertPurchaseReturn = z.infer<typeof insertPurchaseReturnSchema>;
export type PurchaseReturn = typeof purchaseReturns.$inferSelect;

// ── Purchase Return Lines ──────────────────────────────────────────────
export const purchaseReturnLines = pgTable("purchase_return_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  returnId: varchar("return_id").notNull(),
  grnLineId: varchar("grn_line_id").notNull(),
  heatNumber: text("heat_number").notNull(),
  materialGradeId: varchar("material_grade_id"),
  returnQty: decimal("return_qty", { precision: 15, scale: 4 }).notNull(),
  uom: text("uom").notNull(),
  unitPrice: decimal("unit_price", { precision: 15, scale: 4 }),
  lineAmount: decimal("line_amount", { precision: 15, scale: 2 }),
  rejectionCategory: text("rejection_category"),
  failedElements: text("failed_elements"),
  actualValues: text("actual_values"),
  specLimits: text("spec_limits"),
});
export const insertPurchaseReturnLineSchema = createInsertSchema(purchaseReturnLines).omit({ id: true });
export type InsertPurchaseReturnLine = z.infer<typeof insertPurchaseReturnLineSchema>;
export type PurchaseReturnLine = typeof purchaseReturnLines.$inferSelect;

// ── Job Work Orders ────────────────────────────────────────────────────
export const jobWorkOrders = pgTable("job_work_orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jwoNumber: text("jwo_number").notNull().unique(),
  plantId: varchar("plant_id").notNull(),
  subcontractorId: varchar("subcontractor_id").notNull(),
  workOrderId: varchar("work_order_id"),
  processType: text("process_type").notNull(),
  // HEAT_TREATMENT | STRESS_RELIEF | ROUGH_MACHINING | FINISH_MACHINING |
  // SHOT_BLAST | PHOSPHATING | ZINC_PLATING | ELECTROPLATING | OTHER
  processDescription: text("process_description"),
  dispatchDate: date("dispatch_date"),
  expectedReturnDate: date("expected_return_date"),
  actualReturnDate: date("actual_return_date"),
  dcNumber: text("dc_number"),
  eWayBillNumber: text("e_way_bill_number"),
  rateType: text("rate_type"),          // PER_KG | PER_PIECE | LUMP_SUM
  rateAmount: decimal("rate_amount", { precision: 12, scale: 4 }),
  gstRate: decimal("gst_rate", { precision: 5, scale: 2 }).default("18"),
  tdsRate: decimal("tds_rate", { precision: 5, scale: 2 }).default("2"),
  estimatedAmount: decimal("estimated_amount", { precision: 15, scale: 2 }),
  actualAmount: decimal("actual_amount", { precision: 15, scale: 2 }),
  status: text("status").default("DRAFT"),
  // DRAFT | PO_ISSUED | DISPATCHED | IN_PROCESS | RECEIVED | INVOICED | CLOSED
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow(),
});
export const insertJobWorkOrderSchema = createInsertSchema(jobWorkOrders).omit({ id: true, createdAt: true });
export type InsertJobWorkOrder = z.infer<typeof insertJobWorkOrderSchema>;
export type JobWorkOrder = typeof jobWorkOrders.$inferSelect;

// ── Job Work Order Lines ───────────────────────────────────────────────
export const jobWorkOrderLines = pgTable("job_work_order_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jwoId: varchar("jwo_id").notNull(),
  heatNumber: text("heat_number").notNull(),
  materialGradeId: varchar("material_grade_id"),
  partDescription: text("part_description"),
  dispatchedQty: decimal("dispatched_qty", { precision: 15, scale: 4 }).notNull(),
  dispatchedWt:  decimal("dispatched_wt",  { precision: 15, scale: 4 }),
  receivedQty:   decimal("received_qty",   { precision: 15, scale: 4 }),
  receivedWt:    decimal("received_wt",    { precision: 15, scale: 4 }),
  rejectedQty:   decimal("rejected_qty",   { precision: 15, scale: 4 }).default("0"),
  uom: text("uom").notNull(),
  lineAmount: decimal("line_amount", { precision: 15, scale: 2 }),
  qcResult: text("qc_result"),          // PASS | FAIL | PENDING
});
export const insertJobWorkOrderLineSchema = createInsertSchema(jobWorkOrderLines).omit({ id: true });
export type InsertJobWorkOrderLine = z.infer<typeof insertJobWorkOrderLineSchema>;
export type JobWorkOrderLine = typeof jobWorkOrderLines.$inferSelect;

// ── Rate Contracts ─────────────────────────────────────────────────────
export const rateContracts = pgTable("rate_contracts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  contractNumber: text("contract_number").notNull().unique(),
  supplierId: varchar("supplier_id").notNull(),
  plantId: varchar("plant_id"),
  validFrom: date("valid_from").notNull(),
  validTo: date("valid_to").notNull(),
  currency: text("currency").default("INR"),
  paymentTermsDays: integer("payment_terms_days"),
  status: text("status").default("ACTIVE"),     // DRAFT | ACTIVE | EXPIRED | CANCELLED
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});
export const insertRateContractSchema = createInsertSchema(rateContracts).omit({ id: true, createdAt: true });
export type InsertRateContract = z.infer<typeof insertRateContractSchema>;
export type RateContract = typeof rateContracts.$inferSelect;

// ── Rate Contract Lines ────────────────────────────────────────────────
export const rateContractLines = pgTable("rate_contract_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  contractId: varchar("contract_id").notNull(),
  materialGradeId: varchar("material_grade_id").notNull(),
  uom: text("uom").notNull(),
  unitPrice: decimal("unit_price", { precision: 15, scale: 4 }).notNull(),
  gstRate: decimal("gst_rate", { precision: 5, scale: 2 }),
  minOrderQty: decimal("min_order_qty", { precision: 15, scale: 4 }),
  maxOrderQty: decimal("max_order_qty", { precision: 15, scale: 4 }),
});
export const insertRateContractLineSchema = createInsertSchema(rateContractLines).omit({ id: true });
export type InsertRateContractLine = z.infer<typeof insertRateContractLineSchema>;
export type RateContractLine = typeof rateContractLines.$inferSelect;

// ── TDS Challans ───────────────────────────────────────────────────────
export const tdsChallans = pgTable("tds_challans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  challanNumber: text("challan_number").notNull(),
  tdsSection: text("tds_section").notNull(),    // 194C | 194Q | 194J
  period: text("period").notNull(),              // "Apr-2025"
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  depositDate: date("deposit_date").notNull(),
  bankBsrCode: text("bank_bsr_code"),
  bankName: text("bank_name"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow(),
});
export const insertTdsChallanSchema = createInsertSchema(tdsChallans).omit({ id: true, createdAt: true });
export type InsertTdsChallan = z.infer<typeof insertTdsChallanSchema>;
export type TdsChallan = typeof tdsChallans.$inferSelect;

// ── Approved Vendor List (AVL) ─────────────────────────────────────────
export const avlSuppliers = pgTable("avl_suppliers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  supplierId: varchar("supplier_id").notNull().unique(),
  qualificationStatus: text("qualification_status").notNull().default("PENDING"),
  // PENDING | TRIAL_ORDER | SAMPLE_APPROVED | QUALIFIED | SUSPENDED | DISQUALIFIED
  qualificationDate: date("qualification_date"),
  requalificationDue: date("requalification_due"),
  qualifiedBy: varchar("qualified_by"),
  qualityScore:    integer("quality_score"),
  deliveryScore:   integer("delivery_score"),
  commercialScore: integer("commercial_score"),
  technicalScore:  integer("technical_score"),
  overallScore:    integer("overall_score"),
  approvedGrades: text("approved_grades"),       // JSON: [materialGradeId, ...]
  lastAuditDate: date("last_audit_date"),
  nextAuditDue: date("next_audit_due"),
  auditRating: text("audit_rating"),             // A | B | C | D
  qualityManualReceived: boolean("quality_manual_received").default(false),
  iso9001Certified: boolean("iso9001_certified").default(false),
  iso9001Expiry: date("iso9001_expiry"),
  iatf16949Certified: boolean("iatf16949_certified").default(false),
  iatf16949Expiry: date("iatf16949_expiry"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});
export const insertAvlSupplierSchema = createInsertSchema(avlSuppliers).omit({ id: true, createdAt: true });
export type InsertAvlSupplier = z.infer<typeof insertAvlSupplierSchema>;
export type AvlSupplier = typeof avlSuppliers.$inferSelect;

// ── AVL Audit Log ──────────────────────────────────────────────────────
export const avlAuditLog = pgTable("avl_audit_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  supplierId: varchar("supplier_id").notNull(),
  action: text("action").notNull(),
  // QUALIFICATION | AUDIT | REQUALIFICATION | STATUS_CHANGE | GRADE_APPROVAL
  fromStatus: text("from_status"),
  toStatus: text("to_status"),
  score: integer("score"),
  conductedBy: varchar("conducted_by"),
  actionDate: date("action_date").notNull(),
  findings: text("findings"),
  attachmentRef: text("attachment_ref"),
  createdAt: timestamp("created_at").defaultNow(),
});
export const insertAvlAuditLogSchema = createInsertSchema(avlAuditLog).omit({ id: true, createdAt: true });
export type InsertAvlAuditLog = z.infer<typeof insertAvlAuditLogSchema>;
export type AvlAuditLogEntry = typeof avlAuditLog.$inferSelect;

// ===== WMS: Stock Takes (Cycle Count) =====
export const stockTakes = pgTable("stock_takes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  takeNumber: text("take_number").notNull().unique(),
  warehouseId: varchar("warehouse_id").notNull(),
  takeType: text("take_type").notNull().default("CYCLE_COUNT"), // CYCLE_COUNT | ANNUAL | SPOT_CHECK
  scheduledDate: date("scheduled_date"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  conductedBy: varchar("conducted_by"),
  approvedBy: varchar("approved_by"),
  status: text("status").notNull().default("PLANNED"), // PLANNED | IN_PROGRESS | COMPLETED | CLOSED
  totalVarianceQty: decimal("total_variance_qty", { precision: 15, scale: 4 }),
  totalVarianceValue: decimal("total_variance_value", { precision: 15, scale: 2 }),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow(),
});
export const insertStockTakeSchema = createInsertSchema(stockTakes).omit({ id: true, createdAt: true });
export type InsertStockTake = z.infer<typeof insertStockTakeSchema>;
export type StockTake = typeof stockTakes.$inferSelect;

export const stockTakeLines = pgTable("stock_take_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  stockTakeId: varchar("stock_take_id").notNull(),
  inventoryStockId: varchar("inventory_stock_id").notNull(),
  heatNumberId: varchar("heat_number_id"),
  materialGradeId: varchar("material_grade_id"),
  locationId: varchar("location_id"),
  systemQty: decimal("system_qty", { precision: 15, scale: 4 }).notNull().default("0"),
  countedQty: decimal("counted_qty", { precision: 15, scale: 4 }),
  varianceQty: decimal("variance_qty", { precision: 15, scale: 4 }),
  variancePct: decimal("variance_pct", { precision: 6, scale: 2 }),
  countedBy: varchar("counted_by"),
  countedAt: timestamp("counted_at"),
  status: text("status").notNull().default("PENDING"), // PENDING | COUNTED | VARIANCE_FLAGGED
  notes: text("notes"),
});
export const insertStockTakeLineSchema = createInsertSchema(stockTakeLines).omit({ id: true });
export type InsertStockTakeLine = z.infer<typeof insertStockTakeLineSchema>;
export type StockTakeLine = typeof stockTakeLines.$inferSelect;

// ===== JC STAGE HANDOFFS =====
// Formal cross-department WIP transfers between production stages
export const jcStageHandoffs = pgTable("jc_stage_handoffs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobCardId: varchar("job_card_id").notNull(),
  fromStageId: varchar("from_stage_id").notNull(), // productProcessStages.id of issuing dept's stage
  toStageId: varchar("to_stage_id").notNull(),     // productProcessStages.id of receiving dept's stage
  quantity: integer("quantity").notNull().default(0),
  issuedBy: varchar("issued_by"),
  issuedAt: timestamp("issued_at").default(sql`now()`),
  remarks: text("remarks"),
});

export const insertJcStageHandoffSchema = createInsertSchema(jcStageHandoffs).omit({ id: true, issuedAt: true });
export type InsertJcStageHandoff = z.infer<typeof insertJcStageHandoffSchema>;
export type JcStageHandoff = typeof jcStageHandoffs.$inferSelect;

// ===== ORDER ACKNOWLEDGEMENTS =====
export const orderAcknowledgements = pgTable("order_acknowledgements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  oaNumber: text("oa_number").notNull().unique(),
  stage: text("stage").notNull().default("PROVISIONAL"), // PROVISIONAL | CONFIRMED
  status: text("status").notNull().default("DRAFT"),     // DRAFT | ISSUED | CONFIRMED | SUPERSEDED | CANCELLED
  salesOrderId: varchar("sales_order_id").notNull(),
  customerPoId: varchar("customer_po_id"),
  enquiryId: varchar("enquiry_id"),
  customerId: varchar("customer_id").notNull(),
  poReference: text("po_reference"),
  poDate: date("po_date"),
  oaDate: date("oa_date").notNull(),
  issuedDate: date("issued_date"),
  confirmedDate: date("confirmed_date"),
  tdsAcknowledgedDate: date("tds_acknowledged_date"),
  apsReference: text("aps_reference"),
  provisionalDeliveryWeeks: text("provisional_delivery_weeks"),
  supplyCondition: text("supply_condition"),
  paymentTerms: text("payment_terms"),
  deliveryTerms: text("delivery_terms"),
  packingType: text("packing_type"),
  transportTerms: text("transport_terms"),
  currency: text("currency").default("INR"),
  subtotal: decimal("subtotal", { precision: 15, scale: 2 }).default("0"),
  gstPercent: decimal("gst_percent", { precision: 5, scale: 2 }).default("18"),
  gstAmount: decimal("gst_amount", { precision: 15, scale: 2 }).default("0"),
  grandTotal: decimal("grand_total", { precision: 15, scale: 2 }).default("0"),
  supersededById: varchar("superseded_by_id"),
  remarks: text("remarks"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertOASchema = createInsertSchema(orderAcknowledgements).omit({ id: true, createdAt: true });
export type InsertOA = z.infer<typeof insertOASchema>;
export type OrderAcknowledgement = typeof orderAcknowledgements.$inferSelect;

// ===== ORDER ACKNOWLEDGEMENT LINES =====
export const orderAcknowledgementLines = pgTable("order_acknowledgement_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  oaId: varchar("oa_id").notNull(),
  lineNumber: integer("line_number").notNull(),
  salesOrderLineId: varchar("sales_order_line_id"),
  productId: varchar("product_id").notNull(),
  partNumber: text("part_number"),
  partDescription: text("part_description").notNull(),
  drawingNumber: text("drawing_number"),
  drawingRevision: text("drawing_revision"),
  materialGrade: text("material_grade"),
  toleranceStandard: text("tolerance_standard").default("IS 4897 Class B"),
  heatTreatment: text("heat_treatment"),
  testCertType: text("test_cert_type"),
  supplyCondition: text("supply_condition"),
  quantity: integer("quantity").notNull(),
  uom: text("uom").default("PCS"),
  unitPrice: decimal("unit_price", { precision: 15, scale: 4 }).notNull(),
  lineTotal: decimal("line_total", { precision: 15, scale: 2 }).notNull(),
  gstRate: decimal("gst_rate", { precision: 5, scale: 2 }),
  requestedDeliveryDate: date("requested_delivery_date"),
  provisionalDeliveryDate: date("provisional_delivery_date"),
  confirmedDeliveryDate: date("confirmed_delivery_date"),
});

export const insertOALineSchema = createInsertSchema(orderAcknowledgementLines).omit({ id: true });
export type InsertOALine = z.infer<typeof insertOALineSchema>;
export type OrderAcknowledgementLine = typeof orderAcknowledgementLines.$inferSelect;

export * from "./platform-schema";
export * from "./platform-contracts";
