import { execSync } from "child_process";
import ExcelJS from "exceljs";
import type { InsertParty, InsertMaterialGrade, InsertProduct } from "@shared/schema";

const MDB_PATH = "attached_assets/ommi_data/OMMI.mdb";
const TALLY_SALES_PATH = "attached_assets/Sales_Register_1766209975901.xlsx";
const TALLY_PURCHASE_PATH = "attached_assets/Purchase_register_1766209975902.xlsx";

// Tally Sales Register row structure
interface TallySalesRecord {
  Date: number | string;
  Particulars: string;
  "Buyer Address": string;
  "Voucher Type": string;
  "Voucher No.": string;
  "GSTIN/UIN": string;
  "PAN No.": string;
  Quantity: number | string;
  Rate: number | string;
  Value: number | string;
  "Gross Total": number | string;
}

// Tally Purchase Register row structure
interface TallyPurchaseRecord {
  Particulars: string;
  "Supplier Address": string;
  "GSTIN/UIN": string;
}

interface VB6Customer {
  cf_custcode: string;
  cf_custname: string;
  cf_address1: string;
  cf_address2: string;
  cf_address3: string;
  cf_phone1: string;
  cf_phone2: string;
  cf_email1: string;
  cf_email2: string;
  cf_website: string;
  cf_kstno: string;
  cf_cstno: string;
  cf_eccno: string;
  cf_cpname1: string;
  cf_cpname2: string;
  cf_cpdesig1: string;
  cf_mobile1: string;
  cf_mobile2: string;
  lf_customer: string;
  lf_supplier: string;
  lf_subcontractor: string;
  CF_DELIVERY: string;
  CF_PAYMENT: string;
}

interface VB6Grade {
  CF_GRADE: string;
  CF_REFDOC: string;
  CF_SPEC: string;
  NF_CMIN: string;
  NF_CMAX: string;
  NF_MNMIN: string;
  NF_MNMAX: string;
  NF_SIMIN: string;
  NF_SIMAX: string;
  NF_SUMIN: string;
  NF_SUMAX: string;
  NF_PMIN: string;
  NF_PMAX: string;
  NF_CUMIN: string;
  NF_CUMAX: string;
  NF_NIMIN: string;
  NF_NIMAX: string;
  NF_CRMIN: string;
  NF_CRMAX: string;
  NF_MOMIN: string;
  NF_MOMAX: string;
  NF_VMIN: string;
  NF_VMAX: string;
}

interface VB6Product {
  CF_PARTNO: string;
  CF_PARTNAME: string;
  CF_CUSTCODE: string;
  NF_REV: string;
  CF_GRADE: string;
  CF_MACSIZE: string;
  CF_FRGSIZE: string;
  NF_RATE: string;
  NF_WEIGHT: string;
  NF_FORGEDWT: string;
  NF_FLASHWT: string;
  NF_DIECOST: string;
  CF_DRG: string;
  CF_DRGNO: string;
  NF_PMRATE: string;
  NF_DURATION: string;
  CF_HAMMER: string;
  NF_PMWEIGHT: string;
  NF_WEIGHT1: string;
  NF_HTLOSS: string;
  NF_STROKES: string;
  NF_OPSTOCK: string;
  CF_FGA1: string;
  NF_FGA2: string;
  NF_FGA4: string;
  NF_FGA6: string;
  DBPARTNO: string;
}

export function parseCSV(csvText: string): Record<string, string>[] {
  const lines = csvText.trim().split("\n");
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]);
  const records: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === headers.length) {
      const record: Record<string, string> = {};
      headers.forEach((header, idx) => {
        record[header] = values[idx] || "";
      });
      records.push(record);
    }
  }

  return records;
}

export function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());

  return result;
}

export function exportTable(tableName: string): string {
  try {
    const output = execSync(`mdb-export "${MDB_PATH}" "${tableName}"`, {
      encoding: "utf-8",
      maxBuffer: 50 * 1024 * 1024,
    });
    return output;
  } catch (error) {
    throw new Error(`Failed to export table ${tableName}: ${(error as Error).message}`);
  }
}

function parseNumber(value: string | undefined): string | null {
  if (!value || value === "" || value === "0") return null;
  const num = parseFloat(value);
  return isNaN(num) ? null : num.toString();
}

function cleanString(value: string | undefined): string {
  if (!value) return "";
  return value.replace(/[\x00-\x1F\x7F]/g, "").trim();
}

export function getVB6Customers(): VB6Customer[] {
  const csvData = exportTable("customer");
  return parseCSV(csvData) as unknown as VB6Customer[];
}

export function getVB6Grades(): VB6Grade[] {
  const csvData = exportTable("RAW_MATERIAL_MASTER");
  return parseCSV(csvData) as unknown as VB6Grade[];
}

export function getVB6Products(): VB6Product[] {
  const csvData = exportTable("PRODUCT_MASTER");
  return parseCSV(csvData) as unknown as VB6Product[];
}

export function mapCustomerToParty(customer: VB6Customer): InsertParty {
  const isCustomer = customer.lf_customer === "1";
  const isSupplier = customer.lf_supplier === "1";
  const isSubcontractor = customer.lf_subcontractor === "1";

  const gstin = cleanString(customer.cf_kstno) || cleanString(customer.cf_cstno) || null;

  return {
    partyCode: cleanString(customer.cf_custcode),
    partyName: cleanString(customer.cf_custname),
    partyType: "DOMESTIC",
    isCustomer,
    isSupplier,
    isSubcontractor,
    isJobWorker: false,
    isTransporter: false,
    contactPerson: cleanString(customer.cf_cpname1) || null,
    phone: cleanString(customer.cf_phone1) || null,
    mobile: cleanString(customer.cf_mobile1) || null,
    email: cleanString(customer.cf_email1) || null,
    website: cleanString(customer.cf_website) || null,
    addressLine1: cleanString(customer.cf_address1) || null,
    addressLine2: cleanString(customer.cf_address2) || null,
    city: null,
    state: null,
    stateCode: null,
    pincode: null,
    country: "India",
    gstin: gstin,
    legacyCode: cleanString(customer.cf_custcode),
    paymentTermsDays: parseInt(customer.CF_PAYMENT) || 30,
    isActive: true,
  };
}

export function mapGradeToMaterialGrade(grade: VB6Grade): InsertMaterialGrade {
  const gradeCode = cleanString(grade.CF_GRADE);

  return {
    gradeCode,
    gradeName: gradeCode,
    legacyGradeCode: gradeCode,
    specification: cleanString(grade.CF_SPEC) || null,
    referenceDocument: cleanString(grade.CF_REFDOC) || null,
    materialType: "CARBON_STEEL",
    carbonMin: parseNumber(grade.NF_CMIN),
    carbonMax: parseNumber(grade.NF_CMAX),
    manganeseMin: parseNumber(grade.NF_MNMIN),
    manganeseMax: parseNumber(grade.NF_MNMAX),
    siliconMin: parseNumber(grade.NF_SIMIN),
    siliconMax: parseNumber(grade.NF_SIMAX),
    sulphurMin: parseNumber(grade.NF_SUMIN),
    sulphurMax: parseNumber(grade.NF_SUMAX),
    phosphorusMin: parseNumber(grade.NF_PMIN),
    phosphorusMax: parseNumber(grade.NF_PMAX),
    chromiumMin: parseNumber(grade.NF_CRMIN),
    chromiumMax: parseNumber(grade.NF_CRMAX),
    nickelMin: parseNumber(grade.NF_NIMIN),
    nickelMax: parseNumber(grade.NF_NIMAX),
    molybdenumMin: parseNumber(grade.NF_MOMIN),
    molybdenumMax: parseNumber(grade.NF_MOMAX),
    vanadiumMin: parseNumber(grade.NF_VMIN),
    vanadiumMax: parseNumber(grade.NF_VMAX),
    copperMin: parseNumber(grade.NF_CUMIN),
    copperMax: parseNumber(grade.NF_CUMAX),
    isActive: true,
  };
}

export function mapProductToProduct(
  product: VB6Product,
  partyLookup: Map<string, string>,
  gradeLookup: Map<string, string>
): InsertProduct {
  const partNumber = cleanString(product.CF_PARTNO);
  const customerId = partyLookup.get(cleanString(product.CF_CUSTCODE)) || null;
  const materialGradeId = gradeLookup.get(cleanString(product.CF_GRADE)) || null;

  const unitPrice = parseNumber(product.NF_RATE);
  const drawingNumber = cleanString(product.CF_DRGNO) || cleanString(product.CF_DRG) || null;

  const cycleTimeStr = parseNumber(product.NF_DURATION);
  const cycleTimeSeconds = cycleTimeStr ? parseInt(cycleTimeStr) || null : null;

  const strokesStr = parseNumber(product.NF_STROKES);
  const strokesPerPiece = strokesStr ? parseInt(strokesStr) || null : null;

  const forgedOd = parseNumber(product.NF_FGA2);
  const forgedLength = parseNumber(product.NF_FGA4);

  return {
    partNumber,
    partName: cleanString(product.CF_PARTNAME),
    legacyPartNo: partNumber,
    customerId,
    materialGradeId,
    revision: product.NF_REV || "0",
    drawingNumber,
    unitPrice: unitPrice ? unitPrice.toString() : null,
    finishedWeight: parseNumber(product.NF_WEIGHT),
    forgedWeight: parseNumber(product.NF_FORGEDWT),
    flashWeight: parseNumber(product.NF_FLASHWT),
    cutWeight: parseNumber(product.NF_PMWEIGHT),
    inputWeight: parseNumber(product.NF_WEIGHT1),
    cutSize: cleanString(product.CF_MACSIZE) || null,
    hammerType: cleanString(product.CF_HAMMER) || null,
    cycleTimeSeconds,
    strokesPerPiece,
    forgedOd: forgedOd || null,
    forgedLength: forgedLength || null,
    status: "ACTIVE",
    isActive: true,
  };
}

export interface PreviewData {
  table: string;
  totalRecords: number;
  sampleRecords: Record<string, string>[];
  mappedRecords: (InsertParty | InsertMaterialGrade | InsertProduct)[];
}

export function getPreviewData(tableType: "customers" | "grades" | "products"): PreviewData {
  switch (tableType) {
    case "customers": {
      const customers = getVB6Customers();
      const sampleCustomers = customers.slice(0, 20);
      const mappedRecords = sampleCustomers.map(mapCustomerToParty);
      return {
        table: "customer",
        totalRecords: customers.length,
        sampleRecords: sampleCustomers as unknown as Record<string, string>[],
        mappedRecords,
      };
    }
    case "grades": {
      const grades = getVB6Grades();
      const sampleGrades = grades.slice(0, 20);
      const mappedRecords = sampleGrades.map(mapGradeToMaterialGrade);
      return {
        table: "RAW_MATERIAL_MASTER",
        totalRecords: grades.length,
        sampleRecords: sampleGrades as unknown as Record<string, string>[],
        mappedRecords,
      };
    }
    case "products": {
      const products = getVB6Products();
      const sampleProducts = products.slice(0, 20);
      const mappedRecords = sampleProducts.map((p) =>
        mapProductToProduct(p, new Map(), new Map())
      );
      return {
        table: "PRODUCT_MASTER",
        totalRecords: products.length,
        sampleRecords: sampleProducts as unknown as Record<string, string>[],
        mappedRecords,
      };
    }
  }
}

export function getAllMappedData(
  partyLookup: Map<string, string>,
  gradeLookup: Map<string, string>
): {
  parties: InsertParty[];
  grades: InsertMaterialGrade[];
  products: InsertProduct[];
} {
  const customers = getVB6Customers();
  const grades = getVB6Grades();
  const products = getVB6Products();

  return {
    parties: customers.map(mapCustomerToParty),
    grades: grades.map(mapGradeToMaterialGrade),
    products: products.map((p) => mapProductToProduct(p, partyLookup, gradeLookup)),
  };
}

// ===== TALLY EXCEL IMPORT FUNCTIONS =====

async function parseExcel(filePath: string, headerRow: number = 0): Promise<Record<string, string | number>[]> {
  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    const worksheet = workbook.worksheets[0];
    if (!worksheet) {
      throw new Error("No worksheets found");
    }

    const headerRowNum = headerRow + 1;
    const headerRowData = worksheet.getRow(headerRowNum);
    const headers: string[] = [];
    headerRowData.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      headers[colNumber] = cell.text?.trim() || `Column${colNumber}`;
    });

    const data: Record<string, string | number>[] = [];
    for (let rowNum = headerRowNum + 1; rowNum <= worksheet.rowCount; rowNum++) {
      const row = worksheet.getRow(rowNum);
      const record: Record<string, string | number> = {};
      let hasData = false;
      row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
        const header = headers[colNumber];
        if (!header) return;
        if (cell.type === ExcelJS.ValueType.Number) {
          record[header] = cell.value as number;
          hasData = true;
        } else {
          const val = cell.text?.trim() ?? "";
          record[header] = val;
          if (val) hasData = true;
        }
      });
      headers.forEach((h) => {
        if (!(h in record)) record[h] = "";
      });
      if (hasData) data.push(record);
    }

    return data;
  } catch (error) {
    throw new Error(`Failed to parse Excel file ${filePath}: ${(error as Error).message}`);
  }
}

export async function getTallySalesRecords(): Promise<TallySalesRecord[]> {
  const records = await parseExcel(TALLY_SALES_PATH, 7);
  return records as unknown as TallySalesRecord[];
}

export async function getTallyPurchaseRecords(): Promise<TallyPurchaseRecord[]> {
  const records = await parseExcel(TALLY_PURCHASE_PATH, 3);
  return records as unknown as TallyPurchaseRecord[];
}

// Extract unique customers from Tally Sales Register
export async function getTallyCustomers(): Promise<{ name: string; address: string; gstin: string; pan: string }[]> {
  const records = await getTallySalesRecords();
  const uniqueCustomers = new Map<string, { name: string; address: string; gstin: string; pan: string }>();
  
  for (const record of records) {
    const name = cleanString(String(record.Particulars || ""));
    if (!name || name === "Particulars") continue; // Skip empty or header rows
    
    const gstin = cleanString(String(record["GSTIN/UIN"] || ""));
    const key = gstin || name.toLowerCase();
    
    if (!uniqueCustomers.has(key)) {
      uniqueCustomers.set(key, {
        name,
        address: cleanString(String(record["Buyer Address"] || "")),
        gstin,
        pan: cleanString(String(record["PAN No."] || "")),
      });
    }
  }
  
  return Array.from(uniqueCustomers.values());
}

// Extract unique suppliers from Tally Purchase Register
export async function getTallySuppliers(): Promise<{ name: string; address: string; gstin: string }[]> {
  const records = await getTallyPurchaseRecords();
  const uniqueSuppliers = new Map<string, { name: string; address: string; gstin: string }>();
  
  for (const record of records) {
    const name = cleanString(String(record.Particulars || ""));
    if (!name || name === "Particulars") continue; // Skip empty or header rows
    
    const gstin = cleanString(String(record["GSTIN/UIN"] || ""));
    const key = gstin || name.toLowerCase();
    
    if (!uniqueSuppliers.has(key)) {
      uniqueSuppliers.set(key, {
        name,
        address: cleanString(String(record["Supplier Address"] || "")),
        gstin,
      });
    }
  }
  
  return Array.from(uniqueSuppliers.values());
}

// Generate party code from name (uppercase first 3 letters + sequence)
function generatePartyCode(name: string, existingCodes: Set<string>): string {
  const prefix = name.replace(/[^A-Za-z]/g, "").substring(0, 3).toUpperCase() || "PAR";
  let counter = 1;
  let code = `${prefix}${String(counter).padStart(3, "0")}`;
  while (existingCodes.has(code)) {
    counter++;
    code = `${prefix}${String(counter).padStart(3, "0")}`;
  }
  existingCodes.add(code);
  return code;
}

// Map Tally customer to ERP party
export function mapTallyCustomerToParty(
  customer: { name: string; address: string; gstin: string; pan: string },
  existingCodes: Set<string>
): InsertParty {
  const partyCode = generatePartyCode(customer.name, existingCodes);
  
  return {
    partyCode,
    partyName: customer.name,
    partyType: "DOMESTIC",
    isCustomer: true,
    isSupplier: false,
    isSubcontractor: false,
    isJobWorker: false,
    isTransporter: false,
    addressLine1: customer.address || null,
    gstin: customer.gstin || null,
    pan: customer.pan || null,
    country: "India",
    paymentTermsDays: 30,
    isActive: true,
  };
}

// Map Tally supplier to ERP party
export function mapTallySupplierToParty(
  supplier: { name: string; address: string; gstin: string },
  existingCodes: Set<string>
): InsertParty {
  const partyCode = generatePartyCode(supplier.name, existingCodes);
  
  return {
    partyCode,
    partyName: supplier.name,
    partyType: "DOMESTIC",
    isCustomer: false,
    isSupplier: true,
    isSubcontractor: false,
    isJobWorker: false,
    isTransporter: false,
    addressLine1: supplier.address || null,
    gstin: supplier.gstin || null,
    country: "India",
    paymentTermsDays: 30,
    isActive: true,
  };
}

// Tally preview data
export interface TallyPreviewData {
  source: string;
  totalRecords: number;
  uniqueParties: number;
  sampleRecords: { name: string; address: string; gstin: string }[];
  mappedRecords: InsertParty[];
}

export async function getTallyPreviewData(tableType: "tally-sales" | "tally-suppliers"): Promise<TallyPreviewData> {
  const existingCodes = new Set<string>();
  
  switch (tableType) {
    case "tally-sales": {
      const customers = await getTallyCustomers();
      const sampleCustomers = customers.slice(0, 20);
      const mappedRecords = sampleCustomers.map(c => mapTallyCustomerToParty(c, existingCodes));
      const salesRecords = await getTallySalesRecords();
      return {
        source: "Sales_Register",
        totalRecords: salesRecords.length,
        uniqueParties: customers.length,
        sampleRecords: sampleCustomers,
        mappedRecords,
      };
    }
    case "tally-suppliers": {
      const suppliers = await getTallySuppliers();
      const sampleSuppliers = suppliers.slice(0, 20);
      const mappedRecords = sampleSuppliers.map(s => mapTallySupplierToParty(s, existingCodes));
      const purchaseRecords = await getTallyPurchaseRecords();
      return {
        source: "Purchase_register",
        totalRecords: purchaseRecords.length,
        uniqueParties: suppliers.length,
        sampleRecords: sampleSuppliers,
        mappedRecords,
      };
    }
  }
}

export async function getAllTallyParties(): Promise<{
  customers: InsertParty[];
  suppliers: InsertParty[];
}> {
  const existingCodes = new Set<string>();
  const tallyCustomers = await getTallyCustomers();
  const customers = tallyCustomers.map(c => mapTallyCustomerToParty(c, existingCodes));
  const tallySuppliers = await getTallySuppliers();
  const suppliers = tallySuppliers.map(s => mapTallySupplierToParty(s, existingCodes));
  
  return { customers, suppliers };
}
