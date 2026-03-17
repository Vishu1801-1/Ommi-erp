import { db } from "../server/db";
import { sql } from "drizzle-orm";
import {
  plants,
  departments,
  workCenters,
  employees,
  parties,
  materialGrades,
  products,
  dies,
  warehouses,
  storageLocations,
  currencies,
  exchangeRates,
  fiscalYears,
  hsnCodes,
  documentSeries,
  chartOfAccounts,
  equipment,
  systemSettings,
  billOfMaterials,
  routingOperations,
  inspectionCharacteristics,
  customerProductSettings,
} from "../shared/schema";

const forceReseed = process.argv.includes("--force");

type TransactionClient = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function seedIfEmpty<T extends Record<string, any>>(
  tx: TransactionClient,
  table: any,
  tableName: string,
  data: T[]
): Promise<{ inserted: boolean; records: T[]; count: number }> {
  const existing = await tx.select().from(table);
  if (existing.length > 0 && !forceReseed) {
    console.log(`   ⏭️  ${tableName} already has ${existing.length} records, skipping...`);
    return { inserted: false, records: existing as T[], count: existing.length };
  }
  const inserted = await tx.insert(table).values(data).returning();
  console.log(`   ✓ ${tableName}: seeded ${inserted.length} records`);
  return { inserted: true, records: inserted as T[], count: inserted.length };
}

async function seedMasterData() {
  console.log("🚀 Starting Ommi Forge ERP Master Data Seeding...\n");
  
  if (forceReseed) {
    console.log("⚠️  FORCE RESEED MODE: Will truncate existing data and reseed.\n");
  }

  await db.transaction(async (tx) => {
    if (forceReseed) {
      console.log("🗑️  Truncating existing data (respecting FK order)...");
      await tx.delete(customerProductSettings);
      await tx.delete(inspectionCharacteristics);
      await tx.delete(routingOperations);
      await tx.delete(billOfMaterials);
      await tx.delete(documentSeries);
      await tx.delete(equipment);
      await tx.delete(dies);
      await tx.delete(products);
      await tx.delete(employees);
      await tx.delete(chartOfAccounts);
      await tx.delete(storageLocations);
      await tx.delete(warehouses);
      await tx.delete(workCenters);
      await tx.delete(departments);
      await tx.delete(parties);
      await tx.delete(hsnCodes);
      await tx.delete(materialGrades);
      await tx.delete(exchangeRates);
      await tx.delete(currencies);
      await tx.delete(fiscalYears);
      await tx.delete(systemSettings);
      await tx.delete(plants);
      console.log("   ✓ All tables truncated\n");
    }

    // =====================================================
    // 1. SYSTEM CONFIGURATION
    // =====================================================
    console.log("1️⃣  Seeding System Configuration...");
    
    await seedIfEmpty(tx, systemSettings, "systemSettings", [
      { settingKey: "COMPANY_NAME", settingValue: "Ommi Forge Pvt. Ltd.", settingType: "STRING", description: "Company legal name" },
      { settingKey: "COMPANY_ADDRESS", settingValue: "Industrial Area, Tumkur, Karnataka - 572103, India", settingType: "STRING", description: "Registered office address" },
      { settingKey: "COMPANY_GSTIN", settingValue: "29AABCO1234L1Z5", settingType: "STRING", description: "Company GSTIN" },
      { settingKey: "COMPANY_PAN", settingValue: "AABCO1234L", settingType: "STRING", description: "Company PAN" },
      { settingKey: "COMPANY_CIN", settingValue: "U28100KA2010PTC054321", settingType: "STRING", description: "Company Identification Number" },
      { settingKey: "COMPANY_PHONE", settingValue: "+91-816-2234567", settingType: "STRING", description: "Company phone number" },
      { settingKey: "COMPANY_EMAIL", settingValue: "info@ommiforge.com", settingType: "STRING", description: "Company email" },
      { settingKey: "COMPANY_WEBSITE", settingValue: "www.ommiforge.com", settingType: "STRING", description: "Company website" },
      { settingKey: "BASE_CURRENCY", settingValue: "INR", settingType: "STRING", description: "Base currency code" },
      { settingKey: "DEFAULT_GST_RATE", settingValue: "18", settingType: "NUMBER", description: "Default GST rate %" },
      { settingKey: "FORGING_TEMP_MIN", settingValue: "1100", settingType: "NUMBER", description: "Minimum forging temperature in Celsius" },
      { settingKey: "FORGING_TEMP_MAX", settingValue: "1250", settingType: "NUMBER", description: "Maximum forging temperature in Celsius" },
    ]);

    // =====================================================
    // 2. FISCAL YEARS
    // =====================================================
    console.log("2️⃣  Seeding Fiscal Years...");
    
    const fiscalYearsResult = await seedIfEmpty(tx, fiscalYears, "fiscalYears", [
      {
        yearCode: "2024-25",
        yearName: "Financial Year 2024-25",
        startDate: "2024-04-01",
        endDate: "2025-03-31",
        isCurrent: true,
        isClosed: false,
      },
      {
        yearCode: "2023-24",
        yearName: "Financial Year 2023-24",
        startDate: "2023-04-01",
        endDate: "2024-03-31",
        isCurrent: false,
        isClosed: true,
      },
    ]);
    const fiscalYear = fiscalYearsResult.records.find(fy => fy.yearCode === "2024-25")!;

    // =====================================================
    // 3. CURRENCIES & EXCHANGE RATES
    // =====================================================
    console.log("3️⃣  Seeding Currencies & Exchange Rates...");
    
    const currencyResult = await seedIfEmpty(tx, currencies, "currencies", [
      { currencyCode: "INR", currencyName: "Indian Rupee", symbol: "₹", decimalPlaces: 2, isBaseCurrency: true, isActive: true },
      { currencyCode: "USD", currencyName: "US Dollar", symbol: "$", decimalPlaces: 2, isBaseCurrency: false, isActive: true },
      { currencyCode: "EUR", currencyName: "Euro", symbol: "€", decimalPlaces: 2, isBaseCurrency: false, isActive: true },
      { currencyCode: "GBP", currencyName: "British Pound", symbol: "£", decimalPlaces: 2, isBaseCurrency: false, isActive: true },
    ]);
    
    const inrCurrency = currencyResult.records.find(c => c.currencyCode === "INR")!;
    const usdCurrency = currencyResult.records.find(c => c.currencyCode === "USD")!;
    const eurCurrency = currencyResult.records.find(c => c.currencyCode === "EUR")!;
    const gbpCurrency = currencyResult.records.find(c => c.currencyCode === "GBP")!;

    await seedIfEmpty(tx, exchangeRates, "exchangeRates", [
      { fromCurrencyId: usdCurrency.id, toCurrencyId: inrCurrency.id, effectiveDate: "2024-04-01", rate: "83.50" },
      { fromCurrencyId: eurCurrency.id, toCurrencyId: inrCurrency.id, effectiveDate: "2024-04-01", rate: "90.00" },
      { fromCurrencyId: gbpCurrency.id, toCurrencyId: inrCurrency.id, effectiveDate: "2024-04-01", rate: "105.00" },
    ]);

    // =====================================================
    // 4. PLANTS
    // =====================================================
    console.log("4️⃣  Seeding Plants...");
    
    const plantResult = await seedIfEmpty(tx, plants, "plants", [
      {
        plantCode: "OMMI-KAR",
        plantName: "Ommi Forge Karnataka Plant (Main)",
        address: "Plot No. 45-48, Industrial Area Phase II",
        city: "Tumkur",
        state: "Karnataka",
        pincode: "572103",
        country: "India",
        phone: "+91-816-2234567",
        email: "karnataka@ommiforge.com",
        gstin: "29AABCO1234L1Z5",
        pan: "AABCO1234L",
        cinNumber: "U28100KA2010PTC054321",
        factoryLicense: "KAR/FAC/2010/12345",
        isHeadOffice: true,
        isActive: true,
      },
      {
        plantCode: "OMMI-MH",
        plantName: "Ommi Forge Maharashtra Plant",
        address: "Survey No. 123, Chakan Industrial Zone",
        city: "Pune",
        state: "Maharashtra",
        pincode: "410501",
        country: "India",
        phone: "+91-212-6543210",
        email: "maharashtra@ommiforge.com",
        gstin: "27AABCO1234M1Z3",
        pan: "AABCO1234L",
        cinNumber: "U28100KA2010PTC054321",
        factoryLicense: "MH/FAC/2015/67890",
        isHeadOffice: false,
        isActive: true,
      },
    ]);

    const karPlant = plantResult.records.find(p => p.plantCode === "OMMI-KAR")!;
    const mhPlant = plantResult.records.find(p => p.plantCode === "OMMI-MH")!;

    // =====================================================
    // 5. DEPARTMENTS (per plant)
    // =====================================================
    console.log("5️⃣  Seeding Departments...");
    
    const departmentNames = [
      { code: "PROD", name: "Production", costCenter: "CC-PROD" },
      { code: "QA", name: "Quality Assurance", costCenter: "CC-QA" },
      { code: "STORES", name: "Stores", costCenter: "CC-STORES" },
      { code: "MAINT", name: "Maintenance", costCenter: "CC-MAINT" },
      { code: "TOOL", name: "Tool Room", costCenter: "CC-TOOL" },
      { code: "ADMIN", name: "Administration", costCenter: "CC-ADMIN" },
    ];

    const allDepartments: { plantId: string; deptCode: string; deptName: string; costCenter: string }[] = [];
    for (const plant of [karPlant, mhPlant]) {
      for (const dept of departmentNames) {
        allDepartments.push({
          plantId: plant.id,
          deptCode: `${plant.plantCode}-${dept.code}`,
          deptName: dept.name,
          costCenter: `${plant.plantCode}-${dept.costCenter}`,
        });
      }
    }
    
    const deptResult = await seedIfEmpty(tx, departments, "departments", allDepartments);
    const deptData = deptResult.records;

    // =====================================================
    // 6. WORK CENTERS (14 per plant)
    // =====================================================
    console.log("6️⃣  Seeding Work Centers...");
    
    const workCenterDefs = [
      { code: "CUTTING-01", name: "Bar Cutting", type: "CUTTING", capacity: 500, cost: 150 },
      { code: "HAMMER-01", name: "Forging Hammer 1 (3T)", type: "FORGING_HAMMER", capacity: 80, cost: 450 },
      { code: "HAMMER-02", name: "Forging Hammer 2 (3T)", type: "FORGING_HAMMER", capacity: 80, cost: 450 },
      { code: "HAMMER-03", name: "Forging Hammer 3 (5T)", type: "FORGING_HAMMER", capacity: 60, cost: 550 },
      { code: "PRESS-01", name: "Forging Press 1 (1600T)", type: "FORGING_PRESS", capacity: 40, cost: 650 },
      { code: "PRESS-02", name: "Forging Press 2 (2500T)", type: "FORGING_PRESS", capacity: 30, cost: 750 },
      { code: "HT-01", name: "Heat Treatment Furnace", type: "HEAT_TREATMENT", capacity: 200, cost: 350 },
      { code: "CNC-01", name: "CNC Machine 1", type: "MACHINING", capacity: 25, cost: 500 },
      { code: "CNC-02", name: "CNC Machine 2", type: "MACHINING", capacity: 25, cost: 500 },
      { code: "CNC-03", name: "CNC Machine 3", type: "MACHINING", capacity: 25, cost: 500 },
      { code: "INSPECT-01", name: "Inspection Station 1", type: "INSPECTION", capacity: 100, cost: 200 },
      { code: "INSPECT-02", name: "Inspection Station 2", type: "INSPECTION", capacity: 100, cost: 200 },
      { code: "PACK-01", name: "Packing Area", type: "PACKING", capacity: 300, cost: 100 },
      { code: "TRIM-01", name: "Trimming Press", type: "TRIMMING", capacity: 150, cost: 250 },
    ];

    const allWorkCenters: any[] = [];
    for (const plant of [karPlant, mhPlant]) {
      const prodDept = deptData.find(d => d.plantId === plant.id && d.deptCode.includes("PROD"));
      for (const wc of workCenterDefs) {
        allWorkCenters.push({
          plantId: plant.id,
          wcCode: `${plant.plantCode}-${wc.code}`,
          wcName: wc.name,
          wcType: wc.type,
          departmentId: prodDept?.id,
          capacityPerHour: wc.capacity.toString(),
          capacityUom: "pcs",
          costPerHour: wc.cost.toString(),
          setupTimeMinutes: 15,
          status: "IDLE",
          isActive: true,
        });
      }
    }
    
    const wcResult = await seedIfEmpty(tx, workCenters, "workCenters", allWorkCenters);
    const wcData = wcResult.records;

    // =====================================================
    // 7. WAREHOUSES & STORAGE LOCATIONS (BINS)
    // =====================================================
    console.log("7️⃣  Seeding Warehouses & Bins...");
    
    const warehouseDefs = [
      { code: "RM-WH", name: "Raw Material Warehouse", type: "RAW_MATERIAL", binPrefix: "RM-A", binCount: 10 },
      { code: "FG-WH", name: "Finished Goods Warehouse", type: "FINISHED_GOODS", binPrefix: "FG-A", binCount: 10 },
      { code: "WIP-WH", name: "Work in Progress", type: "WIP", binPrefix: "WIP-", binCount: 5 },
      { code: "TOOLING-WH", name: "Die Storage", type: "TOOLS", binPrefix: "DIE-A", binCount: 10 },
    ];

    const existingWarehouses = await tx.select().from(warehouses);
    if (existingWarehouses.length === 0 || forceReseed) {
      for (const plant of [karPlant, mhPlant]) {
        for (const wh of warehouseDefs) {
          const [warehouse] = await tx.insert(warehouses).values({
            plantId: plant.id,
            warehouseCode: `${plant.plantCode}-${wh.code}`,
            warehouseName: wh.name,
            warehouseType: wh.type,
            address: plant.address,
            isActive: true,
          }).returning();

          const bins: any[] = [];
          for (let i = 1; i <= wh.binCount; i++) {
            const binNum = wh.type === "WIP" ? i.toString().padStart(2, "0") : i.toString();
            bins.push({
              warehouseId: warehouse.id,
              locationCode: `${wh.binPrefix}${binNum}`,
              locationName: `${wh.name} Bin ${binNum}`,
              zone: wh.type,
              locationType: "STORAGE",
              maxWeight: "5000",
              isActive: true,
            });
          }
          await tx.insert(storageLocations).values(bins);
        }
      }
      console.log("   ✓ warehouses: seeded 8 warehouses with storage bins");
    } else {
      console.log(`   ⏭️  warehouses already has ${existingWarehouses.length} records, skipping...`);
    }

    // =====================================================
    // 8. MATERIAL GRADES
    // =====================================================
    console.log("8️⃣  Seeding Material Grades...");
    
    const gradeResult = await seedIfEmpty(tx, materialGrades, "materialGrades", [
      {
        gradeCode: "EN8",
        gradeName: "Carbon Steel EN8",
        specification: "IS:1570",
        materialType: "CARBON_STEEL",
        carbonMin: "0.35", carbonMax: "0.45",
        manganeseMin: "0.60", manganeseMax: "0.90",
        siliconMin: "0.10", siliconMax: "0.35",
        sulphurMax: "0.050", phosphorusMax: "0.050",
        tensileStrengthMin: "550", tensileStrengthMax: "700",
        hardnessMin: "160", hardnessMax: "210", hardnessScale: "BHN",
      },
      {
        gradeCode: "EN19",
        gradeName: "Alloy Steel EN19 (40Cr4)",
        specification: "IS:2074",
        materialType: "ALLOY_STEEL",
        carbonMin: "0.35", carbonMax: "0.45",
        manganeseMin: "0.50", manganeseMax: "0.80",
        chromiumMin: "0.90", chromiumMax: "1.20",
        siliconMin: "0.10", siliconMax: "0.35",
        sulphurMax: "0.040", phosphorusMax: "0.040",
        tensileStrengthMin: "850", tensileStrengthMax: "1000",
        hardnessMin: "248", hardnessMax: "302", hardnessScale: "BHN",
      },
      {
        gradeCode: "EN24",
        gradeName: "Alloy Steel EN24 (40NiCrMo6)",
        specification: "IS:2074",
        materialType: "ALLOY_STEEL",
        carbonMin: "0.36", carbonMax: "0.44",
        manganeseMin: "0.45", manganeseMax: "0.70",
        chromiumMin: "1.00", chromiumMax: "1.40",
        nickelMin: "1.30", nickelMax: "1.70",
        molybdenumMin: "0.20", molybdenumMax: "0.35",
        tensileStrengthMin: "1000", tensileStrengthMax: "1200",
        hardnessMin: "280", hardnessMax: "340", hardnessScale: "BHN",
      },
      {
        gradeCode: "EN31",
        gradeName: "Bearing Steel EN31 (100Cr6)",
        specification: "IS:2074",
        materialType: "ALLOY_STEEL",
        carbonMin: "0.95", carbonMax: "1.10",
        manganeseMin: "0.30", manganeseMax: "0.60",
        chromiumMin: "1.30", chromiumMax: "1.65",
        siliconMin: "0.15", siliconMax: "0.35",
        tensileStrengthMin: "700", tensileStrengthMax: "850",
        hardnessMin: "60", hardnessMax: "65", hardnessScale: "HRC",
      },
      {
        gradeCode: "EN353",
        gradeName: "Case Hardening Steel EN353",
        specification: "IS:2074",
        materialType: "ALLOY_STEEL",
        carbonMin: "0.10", carbonMax: "0.17",
        manganeseMin: "0.70", manganeseMax: "1.00",
        chromiumMin: "0.90", chromiumMax: "1.25",
        nickelMin: "0.90", nickelMax: "1.30",
        molybdenumMin: "0.08", molybdenumMax: "0.15",
        tensileStrengthMin: "800", tensileStrengthMax: "1000",
        hardnessMin: "58", hardnessMax: "62", hardnessScale: "HRC",
      },
      {
        gradeCode: "42CrMo4",
        gradeName: "Alloy Steel 42CrMo4",
        specification: "DIN EN 10083-3",
        materialType: "ALLOY_STEEL",
        carbonMin: "0.38", carbonMax: "0.45",
        manganeseMin: "0.60", manganeseMax: "0.90",
        chromiumMin: "0.90", chromiumMax: "1.20",
        molybdenumMin: "0.15", molybdenumMax: "0.30",
        tensileStrengthMin: "900", tensileStrengthMax: "1100",
        hardnessMin: "260", hardnessMax: "320", hardnessScale: "BHN",
      },
      {
        gradeCode: "AISI4140",
        gradeName: "AISI 4140 (42CrMo4 equivalent)",
        specification: "ASTM A29",
        materialType: "ALLOY_STEEL",
        carbonMin: "0.38", carbonMax: "0.43",
        manganeseMin: "0.75", manganeseMax: "1.00",
        chromiumMin: "0.80", chromiumMax: "1.10",
        molybdenumMin: "0.15", molybdenumMax: "0.25",
        tensileStrengthMin: "900", tensileStrengthMax: "1100",
        hardnessMin: "260", hardnessMax: "320", hardnessScale: "BHN",
      },
    ]);
    const gradeData = gradeResult.records;

    // =====================================================
    // 9. HSN CODES
    // =====================================================
    console.log("9️⃣  Seeding HSN Codes...");
    
    await seedIfEmpty(tx, hsnCodes, "hsnCodes", [
      { hsnCode: "7326", description: "Articles of iron or steel - Forged parts", gstRate: "18", cgstRate: "9", sgstRate: "9", igstRate: "18" },
      { hsnCode: "7318", description: "Bolts, nuts, screws, fasteners of iron or steel", gstRate: "18", cgstRate: "9", sgstRate: "9", igstRate: "18" },
      { hsnCode: "8483", description: "Transmission shafts, cranks, gears", gstRate: "18", cgstRate: "9", sgstRate: "9", igstRate: "18" },
      { hsnCode: "8708", description: "Parts and accessories for motor vehicles", gstRate: "28", cgstRate: "14", sgstRate: "14", igstRate: "28" },
      { hsnCode: "7208", description: "Hot-rolled steel plates and sheets", gstRate: "18", cgstRate: "9", sgstRate: "9", igstRate: "18" },
      { hsnCode: "7214", description: "Bars and rods of iron or non-alloy steel", gstRate: "18", cgstRate: "9", sgstRate: "9", igstRate: "18" },
      { hsnCode: "7228", description: "Bars and rods of alloy steel", gstRate: "18", cgstRate: "9", sgstRate: "9", igstRate: "18" },
    ]);

    // =====================================================
    // 10. PARTIES - SUPPLIERS & CUSTOMERS
    // =====================================================
    console.log("🔟  Seeding Parties (Suppliers & Customers)...");
    
    const partyData = [
      {
        partyCode: "SUP-TATA",
        partyName: "TATA Steel Limited",
        partyType: "SUPPLIER",
        isSupplier: true,
        gstin: "27AAACT2727Q1ZX",
        gstRegistrationType: "REGULAR",
        pan: "AAACT2727Q",
        addressLine1: "Bombay House, 24 Homi Mody Street",
        city: "Mumbai",
        state: "Maharashtra",
        stateCode: "27",
        pincode: "400001",
        phone: "+91-22-66658282",
        email: "sales@tatasteel.com",
        website: "www.tatasteel.com",
        paymentTermsDays: 45,
        creditLimit: "50000000",
        category: "A",
        industryType: "Steel Manufacturing",
      },
      {
        partyCode: "SUP-JSW",
        partyName: "JSW Steel Ltd",
        partyType: "SUPPLIER",
        isSupplier: true,
        gstin: "29AAACJ8891D1ZQ",
        gstRegistrationType: "REGULAR",
        pan: "AAACJ8891D",
        addressLine1: "Toranagallu, Bellary District",
        city: "Bellary",
        state: "Karnataka",
        stateCode: "29",
        pincode: "583123",
        phone: "+91-8395-250001",
        email: "sales@jsw.in",
        website: "www.jsw.in",
        paymentTermsDays: 30,
        creditLimit: "40000000",
        category: "A",
        industryType: "Steel Manufacturing",
      },
      {
        partyCode: "SUP-BHARATFORGE",
        partyName: "Bharat Forge Limited",
        partyType: "SUPPLIER",
        isSupplier: true,
        gstin: "27AAACB5089K1ZC",
        gstRegistrationType: "REGULAR",
        pan: "AAACB5089K",
        addressLine1: "Mundhwa, Pune-Nagar Road",
        city: "Pune",
        state: "Maharashtra",
        stateCode: "27",
        pincode: "411036",
        phone: "+91-20-66042000",
        email: "tooling@bharatforge.com",
        website: "www.bharatforge.com",
        paymentTermsDays: 30,
        creditLimit: "10000000",
        category: "A",
        industryType: "Tooling & Dies",
      },
      {
        partyCode: "SUP-LT",
        partyName: "Larsen & Toubro Limited",
        partyType: "SUPPLIER",
        isSupplier: true,
        gstin: "33AAACL0140E1Z0",
        gstRegistrationType: "REGULAR",
        pan: "AAACL0140E",
        addressLine1: "Mount Poonamallee Road, Manapakkam",
        city: "Chennai",
        state: "Tamil Nadu",
        stateCode: "33",
        pincode: "600089",
        phone: "+91-44-22526000",
        email: "equipment@larsentoubro.com",
        website: "www.larsentoubro.com",
        paymentTermsDays: 60,
        creditLimit: "25000000",
        category: "A",
        industryType: "Equipment",
      },
      {
        partyCode: "SUP-INDGAS",
        partyName: "Industrial Gases Ltd",
        partyType: "SUPPLIER",
        isSupplier: true,
        gstin: "29AABCI1234A1Z5",
        gstRegistrationType: "REGULAR",
        pan: "AABCI1234A",
        addressLine1: "Peenya Industrial Area, Phase 2",
        city: "Bangalore",
        state: "Karnataka",
        stateCode: "29",
        pincode: "560058",
        phone: "+91-80-28394500",
        email: "sales@indgases.com",
        website: "www.indgases.com",
        paymentTermsDays: 30,
        creditLimit: "5000000",
        category: "B",
        industryType: "Industrial Gases",
      },
      {
        partyCode: "CUS-ASHOK",
        partyName: "Ashok Leyland Ltd",
        partyType: "CUSTOMER",
        isCustomer: true,
        gstin: "33AAACA5765Q1Z5",
        gstRegistrationType: "REGULAR",
        pan: "AAACA5765Q",
        addressLine1: "1 Sardar Patel Road, Guindy",
        city: "Chennai",
        state: "Tamil Nadu",
        stateCode: "33",
        pincode: "600032",
        phone: "+91-44-22206000",
        email: "procurement@ashokleyland.com",
        website: "www.ashokleyland.com",
        paymentTermsDays: 60,
        creditLimit: "100000000",
        category: "A",
        industryType: "Commercial Vehicles",
      },
      {
        partyCode: "CUS-TAMOTO",
        partyName: "Tata Motors Ltd",
        shortName: "Tata Motors",
        partyType: "CUSTOMER",
        isCustomer: true,
        gstin: "27AAACT4214G1ZM",
        gstRegistrationType: "REGULAR",
        pan: "AAACT4214G",
        addressLine1: "Pimpri, Pune",
        city: "Pune",
        state: "Maharashtra",
        stateCode: "27",
        pincode: "411018",
        phone: "+91-20-66136136",
        email: "sourcing@tatamotors.com",
        website: "www.tatamotors.com",
        paymentTermsDays: 45,
        creditLimit: "150000000",
        category: "A",
        industryType: "Commercial Vehicles",
      },
      {
        partyCode: "CUS-DEERE",
        partyName: "John Deere India Pvt Ltd",
        shortName: "John Deere",
        partyType: "CUSTOMER",
        isCustomer: true,
        gstin: "27AAACJ2091D1ZL",
        gstRegistrationType: "REGULAR",
        pan: "AAACJ2091D",
        addressLine1: "Sanaswadi, Tal Shirur",
        city: "Pune",
        state: "Maharashtra",
        stateCode: "27",
        pincode: "412208",
        phone: "+91-20-67474000",
        email: "supplierquality@johndeere.com",
        website: "www.deere.co.in",
        paymentTermsDays: 45,
        creditLimit: "80000000",
        category: "A",
        industryType: "Agricultural Equipment",
      },
      {
        partyCode: "CUS-CAT",
        partyName: "Caterpillar India Pvt Ltd",
        shortName: "Caterpillar",
        partyType: "CUSTOMER",
        isCustomer: true,
        gstin: "33AABCC1234A1ZX",
        gstRegistrationType: "REGULAR",
        pan: "AABCC1234A",
        addressLine1: "Thiruvallur District",
        city: "Chennai",
        state: "Tamil Nadu",
        stateCode: "33",
        pincode: "601201",
        phone: "+91-44-67146714",
        email: "india_sourcing@cat.com",
        website: "www.caterpillar.com",
        paymentTermsDays: 60,
        creditLimit: "120000000",
        category: "A",
        industryType: "Construction Equipment",
      },
      {
        partyCode: "CUS-BFL",
        partyName: "Bharat Forge Ltd - Customer Division",
        shortName: "Bharat Forge",
        partyType: "CUSTOMER",
        isCustomer: true,
        gstin: "27AAACB5089K2ZB",
        gstRegistrationType: "REGULAR",
        pan: "AAACB5089K",
        addressLine1: "Mundhwa, Pune-Nagar Road",
        city: "Pune",
        state: "Maharashtra",
        stateCode: "27",
        pincode: "411036",
        phone: "+91-20-66042100",
        email: "tier1sourcing@bharatforge.com",
        website: "www.bharatforge.com",
        paymentTermsDays: 45,
        creditLimit: "75000000",
        category: "A",
        industryType: "Tier 1 Automotive",
      },
    ];

    const partiesResult = await seedIfEmpty(tx, parties, "parties", partyData);
    const partiesData = partiesResult.records;

    const ashokLeyland = partiesData.find(c => c.partyCode === "CUS-ASHOK")!;
    const tataMotors = partiesData.find(c => c.partyCode === "CUS-TAMOTO")!;
    const johnDeere = partiesData.find(c => c.partyCode === "CUS-DEERE")!;
    const caterpillar = partiesData.find(c => c.partyCode === "CUS-CAT")!;
    const bharatForge = partiesData.find(c => c.partyCode === "CUS-BFL")!;

    // =====================================================
    // 11. EMPLOYEES
    // =====================================================
    console.log("1️⃣1️⃣ Seeding Employees...");
    
    const prodDeptKar = deptData.find(d => d.plantId === karPlant.id && d.deptCode.includes("PROD"))!;
    const qaDeptKar = deptData.find(d => d.plantId === karPlant.id && d.deptCode.includes("QA"))!;
    const storesDeptKar = deptData.find(d => d.plantId === karPlant.id && d.deptCode.includes("STORES"))!;
    const maintDeptKar = deptData.find(d => d.plantId === karPlant.id && d.deptCode.includes("MAINT"))!;
    const toolDeptKar = deptData.find(d => d.plantId === karPlant.id && d.deptCode.includes("TOOL"))!;
    const adminDeptKar = deptData.find(d => d.plantId === karPlant.id && d.deptCode.includes("ADMIN"))!;

    await seedIfEmpty(tx, employees, "employees", [
      {
        employeeCode: "EMP001",
        firstName: "Rajesh",
        lastName: "Kumar",
        email: "rajesh.kumar@ommiforge.com",
        phone: "+91-9876543210",
        plantId: karPlant.id,
        departmentId: adminDeptKar.id,
        designation: "Plant Manager",
        dateOfJoining: "2015-04-01",
        status: "ACTIVE",
      },
      {
        employeeCode: "EMP002",
        firstName: "Suresh",
        lastName: "Patel",
        email: "suresh.patel@ommiforge.com",
        phone: "+91-9876543211",
        plantId: karPlant.id,
        departmentId: prodDeptKar.id,
        designation: "Production Manager",
        dateOfJoining: "2016-07-15",
        status: "ACTIVE",
      },
      {
        employeeCode: "EMP003",
        firstName: "Vikram",
        lastName: "Singh",
        email: "vikram.singh@ommiforge.com",
        phone: "+91-9876543212",
        plantId: karPlant.id,
        departmentId: qaDeptKar.id,
        designation: "Quality Manager",
        dateOfJoining: "2017-01-10",
        status: "ACTIVE",
      },
      {
        employeeCode: "EMP004",
        firstName: "Anita",
        lastName: "Sharma",
        email: "anita.sharma@ommiforge.com",
        phone: "+91-9876543213",
        plantId: karPlant.id,
        departmentId: storesDeptKar.id,
        designation: "Stores Manager",
        dateOfJoining: "2018-03-20",
        status: "ACTIVE",
      },
      {
        employeeCode: "EMP005",
        firstName: "Mahesh",
        lastName: "Rao",
        email: "mahesh.rao@ommiforge.com",
        phone: "+91-9876543214",
        plantId: karPlant.id,
        departmentId: maintDeptKar.id,
        designation: "Maintenance Head",
        dateOfJoining: "2016-11-05",
        status: "ACTIVE",
      },
      {
        employeeCode: "EMP006",
        firstName: "Priya",
        lastName: "Nair",
        email: "priya.nair@ommiforge.com",
        phone: "+91-9876543215",
        plantId: karPlant.id,
        departmentId: adminDeptKar.id,
        designation: "Finance Manager",
        dateOfJoining: "2019-02-01",
        status: "ACTIVE",
      },
      {
        employeeCode: "EMP007",
        firstName: "Arun",
        lastName: "Joshi",
        email: "arun.joshi@ommiforge.com",
        phone: "+91-9876543216",
        plantId: karPlant.id,
        departmentId: toolDeptKar.id,
        designation: "Tool Room Head",
        dateOfJoining: "2017-08-15",
        status: "ACTIVE",
      },
      {
        employeeCode: "EMP008",
        firstName: "Kiran",
        lastName: "Reddy",
        email: "kiran.reddy@ommiforge.com",
        phone: "+91-9876543217",
        plantId: karPlant.id,
        departmentId: adminDeptKar.id,
        designation: "Sales Manager",
        dateOfJoining: "2018-06-10",
        status: "ACTIVE",
      },
      {
        employeeCode: "EMP009",
        firstName: "Deepak",
        lastName: "Menon",
        email: "deepak.menon@ommiforge.com",
        phone: "+91-9876543218",
        plantId: karPlant.id,
        departmentId: adminDeptKar.id,
        designation: "HR Manager",
        dateOfJoining: "2019-09-01",
        status: "ACTIVE",
      },
      {
        employeeCode: "EMP010",
        firstName: "Sanjay",
        lastName: "Gupta",
        email: "sanjay.gupta@ommiforge.com",
        phone: "+91-9876543219",
        plantId: karPlant.id,
        departmentId: adminDeptKar.id,
        designation: "IT Head",
        dateOfJoining: "2020-01-15",
        status: "ACTIVE",
      },
    ]);

    // =====================================================
    // 12. PRODUCTS (10 forged components with enriched data)
    // =====================================================
    console.log("1️⃣2️⃣ Seeding Products with Enriched Forging Data...");
    
    const en24Grade = gradeData.find(g => g.gradeCode === "EN24")!;
    const en19Grade = gradeData.find(g => g.gradeCode === "EN19")!;
    const en8Grade = gradeData.find(g => g.gradeCode === "EN8")!;
    const crmo42Grade = gradeData.find(g => g.gradeCode === "42CrMo4")!;
    const en353Grade = gradeData.find(g => g.gradeCode === "EN353")!;

    const productResult = await seedIfEmpty(tx, products, "products", [
      {
        partNumber: "CRANK-AL01",
        partName: "Crankshaft for Commercial Vehicle",
        customerId: ashokLeyland.id,
        customerPartNumber: "AL-CRANK-2024-V1",
        revision: "A",
        drawingNumber: "DRG-CRANK-001",
        hsnCode: "8483",
        materialGradeId: en19Grade.id,
        inputWeight: "45.500",
        cutWeight: "45.500",
        forgedWeight: "42.000",
        finishedWeight: "38.500",
        flashWeight: "3.500",
        carbonMin: "0.36", carbonMax: "0.44",
        manganeseMin: "0.50", manganeseMax: "0.80",
        siliconMin: "0.10", siliconMax: "0.40",
        phosphorusMax: "0.035", sulphurMax: "0.040",
        chromiumMin: "0.90", chromiumMax: "1.20",
        molybdenumMin: "0.15", molybdenumMax: "0.30",
        length: "650", width: "180", height: "95", dimensionUnit: "mm",
        cutSize: "80 dia x 350 length",
        forgedSize: "Complex crankshaft profile",
        heatTreatmentRequired: true,
        heatTreatmentType: "HARDENING",
        hardenessMin: "28", hardenessMax: "34", hardenessUnit: "HRC",
        forgingTemp: 1150,
        forgingTemperatureMin: 1100, forgingTemperatureMax: 1200,
        hammerType: "5T",
        strokesPerPiece: 6,
        cycleTimeSeconds: 45, piecesPerHour: 80,
        dieLifePerBatch: 5000,
        unitPrice: "4500.0000", currency: "INR",
        moq: 100, leadTimeDays: 30, packagingType: "CRATE",
        criticalToQuality: true, requiresTestCertificate: true, inspectionLevel: "TIGHTENED",
        manufacturingNotes: "Forged on 5T hammer. Critical grain flow required. Maintain precise temperature control.",
        qualityNotes: "UT inspection mandatory. 100% hardness check. Magnaflux testing required.",
        status: "ACTIVE", isActive: true,
      },
      {
        partNumber: "CONROD-TM01",
        partName: "Connecting Rod for Heavy Commercial Vehicle",
        customerId: tataMotors.id,
        customerPartNumber: "TM-CONROD-BS6-V2",
        revision: "B",
        drawingNumber: "DRG-CONROD-002",
        hsnCode: "8483",
        materialGradeId: en24Grade.id,
        inputWeight: "3.200",
        cutWeight: "3.200",
        forgedWeight: "2.850",
        finishedWeight: "2.200",
        flashWeight: "0.650",
        carbonMin: "0.36", carbonMax: "0.44",
        manganeseMin: "0.45", manganeseMax: "0.70",
        siliconMin: "0.10", siliconMax: "0.35",
        phosphorusMax: "0.035", sulphurMax: "0.040",
        chromiumMin: "1.00", chromiumMax: "1.40",
        nickelMin: "1.30", nickelMax: "1.70",
        molybdenumMin: "0.20", molybdenumMax: "0.35",
        length: "220", width: "55", height: "35", dimensionUnit: "mm",
        cutSize: "40 dia x 180 length",
        forgedSize: "I-Section Profile",
        heatTreatmentRequired: true,
        heatTreatmentType: "CASE_HARDENING",
        hardenessMin: "58", hardenessMax: "62", hardenessUnit: "HRC",
        forgingTemp: 1180,
        forgingTemperatureMin: 1150, forgingTemperatureMax: 1200,
        hammerType: "3T",
        strokesPerPiece: 4,
        cycleTimeSeconds: 25, piecesPerHour: 144,
        dieLifePerBatch: 8000,
        unitPrice: "850.0000", currency: "INR",
        moq: 500, leadTimeDays: 21, packagingType: "PALLET",
        criticalToQuality: true, requiresTestCertificate: true, inspectionLevel: "TIGHTENED",
        manufacturingNotes: "Forged on 3T hammer. Ensure I-section uniformity. Critical balance requirement.",
        qualityNotes: "100% dimensional check on big end and small end bores. Case depth verification.",
        status: "ACTIVE", isActive: true,
      },
      {
        partNumber: "AXLE-JD01",
        partName: "Front Axle for Agricultural Tractor",
        customerId: johnDeere.id,
        customerPartNumber: "JD-AXLE-5050-FR",
        revision: "A",
        drawingNumber: "DRG-AXLE-003",
        hsnCode: "8708",
        materialGradeId: crmo42Grade.id,
        inputWeight: "45.000",
        cutWeight: "45.000",
        forgedWeight: "41.500",
        finishedWeight: "35.000",
        flashWeight: "6.500",
        carbonMin: "0.38", carbonMax: "0.45",
        manganeseMin: "0.60", manganeseMax: "0.90",
        siliconMin: "0.15", siliconMax: "0.35",
        phosphorusMax: "0.035", sulphurMax: "0.040",
        chromiumMin: "0.90", chromiumMax: "1.20",
        molybdenumMin: "0.15", molybdenumMax: "0.30",
        length: "850", width: "120", height: "110", dimensionUnit: "mm",
        cutSize: "100 dia x 450 length",
        forgedSize: "Complex beam profile",
        heatTreatmentRequired: true,
        heatTreatmentType: "NORMALIZING",
        hardenessMin: "241", hardenessMax: "285", hardenessUnit: "BHN",
        forgingTemp: 1150,
        forgingTemperatureMin: 1100, forgingTemperatureMax: 1180,
        pressType: "2500T",
        strokesPerPiece: 5,
        cycleTimeSeconds: 90, piecesPerHour: 40,
        dieLifePerBatch: 3000,
        unitPrice: "12500.0000", currency: "INR",
        moq: 50, leadTimeDays: 45, packagingType: "CRATE",
        criticalToQuality: true, requiresTestCertificate: true, inspectionLevel: "NORMAL",
        manufacturingNotes: "Forged on 2500T press. Multiple heating operations. Critical alignment required.",
        qualityNotes: "Beam straightness verification. UT inspection on critical zones.",
        status: "ACTIVE", isActive: true,
      },
      {
        partNumber: "GEAR-CAT01",
        partName: "Transmission Gear Blank for Earthmover",
        customerId: caterpillar.id,
        customerPartNumber: "CAT-GEAR-D6N-V1",
        revision: "C",
        drawingNumber: "DRG-GEAR-004",
        hsnCode: "8483",
        materialGradeId: en353Grade.id,
        inputWeight: "8.500",
        cutWeight: "8.500",
        forgedWeight: "7.800",
        finishedWeight: "6.200",
        flashWeight: "1.600",
        carbonMin: "0.10", carbonMax: "0.17",
        manganeseMin: "0.70", manganeseMax: "1.00",
        siliconMin: "0.10", siliconMax: "0.35",
        phosphorusMax: "0.035", sulphurMax: "0.040",
        chromiumMin: "0.90", chromiumMax: "1.25",
        nickelMin: "0.90", nickelMax: "1.30",
        molybdenumMin: "0.08", molybdenumMax: "0.15",
        diameter: "180", height: "45", dimensionUnit: "mm",
        cutSize: "65 dia x 120 length",
        forgedSize: "Gear blank profile",
        heatTreatmentRequired: true,
        heatTreatmentType: "CASE_HARDENING",
        hardenessMin: "58", hardenessMax: "62", hardenessUnit: "HRC",
        forgingTemp: 1100,
        forgingTemperatureMin: 1050, forgingTemperatureMax: 1150,
        hammerType: "3T",
        strokesPerPiece: 3,
        cycleTimeSeconds: 35, piecesPerHour: 103,
        dieLifePerBatch: 6000,
        unitPrice: "2800.0000", currency: "INR",
        moq: 200, leadTimeDays: 28, packagingType: "PALLET",
        criticalToQuality: true, requiresTestCertificate: true, inspectionLevel: "TIGHTENED",
        manufacturingNotes: "Forged on 3T hammer. Critical grain flow for gear teeth. Upset operation required.",
        qualityNotes: "Case depth 0.8-1.2mm. Core hardness check. Grain flow verification.",
        status: "ACTIVE", isActive: true,
      },
      {
        partNumber: "YOKE-BF01",
        partName: "Universal Joint Yoke",
        customerId: bharatForge.id,
        customerPartNumber: "BF-YOKE-UJ-2024",
        revision: "A",
        drawingNumber: "DRG-YOKE-005",
        hsnCode: "8483",
        materialGradeId: en8Grade.id,
        inputWeight: "2.800",
        cutWeight: "2.800",
        forgedWeight: "2.500",
        finishedWeight: "1.950",
        flashWeight: "0.550",
        carbonMin: "0.35", carbonMax: "0.45",
        manganeseMin: "0.60", manganeseMax: "0.90",
        siliconMin: "0.10", siliconMax: "0.35",
        phosphorusMax: "0.050", sulphurMax: "0.050",
        length: "95", width: "75", height: "65", dimensionUnit: "mm",
        cutSize: "50 dia x 95 length",
        forgedSize: "Fork profile",
        heatTreatmentRequired: true,
        heatTreatmentType: "NORMALIZING",
        hardenessMin: "160", hardenessMax: "210", hardenessUnit: "BHN",
        forgingTemp: 1150,
        forgingTemperatureMin: 1100, forgingTemperatureMax: 1180,
        hammerType: "1T",
        strokesPerPiece: 4,
        cycleTimeSeconds: 18, piecesPerHour: 200,
        dieLifePerBatch: 10000,
        unitPrice: "650.0000", currency: "INR",
        moq: 1000, leadTimeDays: 14, packagingType: "CARTON",
        criticalToQuality: false, requiresTestCertificate: true, inspectionLevel: "NORMAL",
        manufacturingNotes: "Forged on 1T hammer. Fork arm alignment critical. Bending operation in sequence.",
        qualityNotes: "Fork arm parallelism check. Bore concentricity verification.",
        status: "ACTIVE", isActive: true,
      },
      {
        partNumber: "SPINDLE-AL01",
        partName: "Steering Spindle for Commercial Vehicle",
        customerId: ashokLeyland.id,
        customerPartNumber: "AL-SPIN-STEER-V1",
        revision: "A",
        drawingNumber: "DRG-SPINDLE-006",
        hsnCode: "8708",
        materialGradeId: en24Grade.id,
        inputWeight: "12.500",
        cutWeight: "12.500",
        forgedWeight: "11.200",
        finishedWeight: "9.500",
        flashWeight: "1.700",
        carbonMin: "0.36", carbonMax: "0.44",
        manganeseMin: "0.45", manganeseMax: "0.70",
        siliconMin: "0.10", siliconMax: "0.35",
        phosphorusMax: "0.035", sulphurMax: "0.040",
        chromiumMin: "1.00", chromiumMax: "1.40",
        nickelMin: "1.30", nickelMax: "1.70",
        molybdenumMin: "0.20", molybdenumMax: "0.35",
        length: "320", diameter: "65", dimensionUnit: "mm",
        cutSize: "65 dia x 280 length",
        forgedSize: "Stepped shaft profile",
        heatTreatmentRequired: true,
        heatTreatmentType: "HARDENING",
        hardenessMin: "28", hardenessMax: "32", hardenessUnit: "HRC",
        forgingTemp: 1150,
        forgingTemperatureMin: 1100, forgingTemperatureMax: 1180,
        hammerType: "3T",
        strokesPerPiece: 5,
        cycleTimeSeconds: 40, piecesPerHour: 90,
        dieLifePerBatch: 5000,
        unitPrice: "2200.0000", currency: "INR",
        moq: 200, leadTimeDays: 25, packagingType: "PALLET",
        criticalToQuality: true, requiresTestCertificate: true, inspectionLevel: "TIGHTENED",
        manufacturingNotes: "Forged on 3T hammer. Stepped shaft precision critical. Taper accuracy required.",
        qualityNotes: "King pin bore geometry. Taper runout check. 100% hardness verification.",
        status: "ACTIVE", isActive: true,
      },
      {
        partNumber: "HUB-TM01",
        partName: "Wheel Hub for Heavy Duty Vehicle",
        customerId: tataMotors.id,
        customerPartNumber: "TM-HUB-FRONT-HD",
        revision: "B",
        drawingNumber: "DRG-HUB-007",
        hsnCode: "8708",
        materialGradeId: en8Grade.id,
        inputWeight: "18.000",
        cutWeight: "18.000",
        forgedWeight: "16.500",
        finishedWeight: "14.000",
        flashWeight: "2.500",
        carbonMin: "0.35", carbonMax: "0.45",
        manganeseMin: "0.60", manganeseMax: "0.90",
        siliconMin: "0.10", siliconMax: "0.35",
        phosphorusMax: "0.050", sulphurMax: "0.050",
        diameter: "280", height: "180", dimensionUnit: "mm",
        cutSize: "90 dia x 200 length",
        forgedSize: "Hub flange profile",
        heatTreatmentRequired: true,
        heatTreatmentType: "NORMALIZING",
        hardenessMin: "160", hardenessMax: "210", hardenessUnit: "BHN",
        forgingTemp: 1100,
        forgingTemperatureMin: 1050, forgingTemperatureMax: 1150,
        pressType: "1600T",
        strokesPerPiece: 3,
        cycleTimeSeconds: 55, piecesPerHour: 65,
        dieLifePerBatch: 4000,
        unitPrice: "3500.0000", currency: "INR",
        moq: 100, leadTimeDays: 30, packagingType: "CRATE",
        criticalToQuality: false, requiresTestCertificate: true, inspectionLevel: "NORMAL",
        manufacturingNotes: "Forged on 1600T press. Flange flatness critical. Uniform wall thickness.",
        qualityNotes: "Bearing bore geometry. Bolt hole PCD accuracy. Runout check.",
        status: "ACTIVE", isActive: true,
      },
      {
        partNumber: "SHAFT-JD01",
        partName: "PTO Drive Shaft for Tractor",
        customerId: johnDeere.id,
        customerPartNumber: "JD-SHAFT-PTO-V2",
        revision: "A",
        drawingNumber: "DRG-SHAFT-008",
        hsnCode: "8483",
        materialGradeId: en19Grade.id,
        inputWeight: "8.800",
        cutWeight: "8.800",
        forgedWeight: "8.000",
        finishedWeight: "6.800",
        flashWeight: "1.200",
        carbonMin: "0.36", carbonMax: "0.44",
        manganeseMin: "0.50", manganeseMax: "0.80",
        siliconMin: "0.10", siliconMax: "0.40",
        phosphorusMax: "0.035", sulphurMax: "0.040",
        chromiumMin: "0.90", chromiumMax: "1.20",
        molybdenumMin: "0.15", molybdenumMax: "0.30",
        length: "380", diameter: "55", dimensionUnit: "mm",
        cutSize: "55 dia x 350 length",
        forgedSize: "Splined shaft profile",
        heatTreatmentRequired: true,
        heatTreatmentType: "HARDENING",
        hardenessMin: "26", hardenessMax: "32", hardenessUnit: "HRC",
        forgingTemp: 1150,
        forgingTemperatureMin: 1100, forgingTemperatureMax: 1180,
        hammerType: "3T",
        strokesPerPiece: 4,
        cycleTimeSeconds: 32, piecesPerHour: 112,
        dieLifePerBatch: 6000,
        unitPrice: "1800.0000", currency: "INR",
        moq: 150, leadTimeDays: 21, packagingType: "PALLET",
        criticalToQuality: true, requiresTestCertificate: true, inspectionLevel: "NORMAL",
        manufacturingNotes: "Forged on 3T hammer. Spline root fillet radius critical. Torsional strength focus.",
        qualityNotes: "Spline profile verification. Runout check. Hardness gradient verification.",
        status: "ACTIVE", isActive: true,
      },
      {
        partNumber: "FORK-CAT01",
        partName: "Transmission Shift Fork",
        customerId: caterpillar.id,
        customerPartNumber: "CAT-FORK-TRANS-V1",
        revision: "A",
        drawingNumber: "DRG-FORK-009",
        hsnCode: "8483",
        materialGradeId: en8Grade.id,
        inputWeight: "1.500",
        cutWeight: "1.500",
        forgedWeight: "1.350",
        finishedWeight: "1.100",
        flashWeight: "0.250",
        carbonMin: "0.35", carbonMax: "0.45",
        manganeseMin: "0.60", manganeseMax: "0.90",
        siliconMin: "0.10", siliconMax: "0.35",
        phosphorusMax: "0.050", sulphurMax: "0.050",
        length: "140", width: "85", height: "28", dimensionUnit: "mm",
        cutSize: "32 dia x 120 length",
        forgedSize: "Fork profile",
        heatTreatmentRequired: true,
        heatTreatmentType: "NORMALIZING",
        hardenessMin: "160", hardenessMax: "210", hardenessUnit: "BHN",
        forgingTemp: 1100,
        forgingTemperatureMin: 1050, forgingTemperatureMax: 1150,
        hammerType: "1T",
        strokesPerPiece: 3,
        cycleTimeSeconds: 15, piecesPerHour: 240,
        dieLifePerBatch: 12000,
        unitPrice: "450.0000", currency: "INR",
        moq: 2000, leadTimeDays: 14, packagingType: "CARTON",
        criticalToQuality: false, requiresTestCertificate: true, inspectionLevel: "REDUCED",
        manufacturingNotes: "Forged on 1T hammer. Fork pad wear surface critical. Light section part.",
        qualityNotes: "Fork pad flatness. Shaft hole concentricity. Visual inspection for cracks.",
        status: "ACTIVE", isActive: true,
      },
      {
        partNumber: "FLANGE-BF01",
        partName: "Coupling Flange for Driveline",
        customerId: bharatForge.id,
        customerPartNumber: "BF-FLANGE-COUP-V1",
        revision: "A",
        drawingNumber: "DRG-FLANGE-010",
        hsnCode: "8483",
        materialGradeId: en8Grade.id,
        inputWeight: "5.200",
        cutWeight: "5.200",
        forgedWeight: "4.800",
        finishedWeight: "4.000",
        flashWeight: "0.800",
        carbonMin: "0.35", carbonMax: "0.45",
        manganeseMin: "0.60", manganeseMax: "0.90",
        siliconMin: "0.10", siliconMax: "0.35",
        phosphorusMax: "0.050", sulphurMax: "0.050",
        diameter: "150", height: "55", dimensionUnit: "mm",
        cutSize: "65 dia x 80 length",
        forgedSize: "Flange disc profile",
        heatTreatmentRequired: true,
        heatTreatmentType: "NORMALIZING",
        hardenessMin: "160", hardenessMax: "210", hardenessUnit: "BHN",
        forgingTemp: 1150,
        forgingTemperatureMin: 1100, forgingTemperatureMax: 1180,
        pressType: "1600T",
        strokesPerPiece: 2,
        cycleTimeSeconds: 28, piecesPerHour: 129,
        dieLifePerBatch: 8000,
        unitPrice: "950.0000", currency: "INR",
        moq: 500, leadTimeDays: 18, packagingType: "PALLET",
        criticalToQuality: false, requiresTestCertificate: true, inspectionLevel: "NORMAL",
        manufacturingNotes: "Forged on 1600T press. Flange face flatness critical. Uniform thickness.",
        qualityNotes: "Bolt hole PCD accuracy. Flange face runout. Spigot diameter check.",
        status: "ACTIVE", isActive: true,
      },
    ]);
    const productData = productResult.records;

    // =====================================================
    // 13. DIES (10 dies)
    // =====================================================
    console.log("1️⃣3️⃣ Seeding Dies...");
    
    await seedIfEmpty(tx, dies, "dies", [
      {
        dieCode: "DIE-CRANK-01",
        dieName: "Die for Crankshaft - Ashok Leyland",
        productId: productData.find(p => p.partNumber === "CRANK-AL01")?.id,
        customerId: ashokLeyland.id,
        ownership: "OMMI",
        dieType: "TOP",
        dieMaterial: "H13",
        dieHardness: "48-52 HRC",
        topDieHeight: "350",
        bottomDieHeight: "350",
        impressionDepth: "120",
        numberOfSinks: 1,
        piecesPerSink: 1,
        designedLife: 25000,
        currentShots: 8500,
        remainingLifePercent: "66",
        dieCost: "450000",
        status: "AVAILABLE",
        developmentDate: "2022-03-15",
      },
      {
        dieCode: "DIE-CONROD-01",
        dieName: "Die for Connecting Rod - Tata Motors",
        productId: productData.find(p => p.partNumber === "CONROD-TM01")?.id,
        customerId: tataMotors.id,
        ownership: "OMMI",
        dieType: "TOP",
        dieMaterial: "DIN 2714",
        dieHardness: "46-50 HRC",
        topDieHeight: "250",
        bottomDieHeight: "250",
        impressionDepth: "80",
        numberOfSinks: 2,
        piecesPerSink: 1,
        designedLife: 50000,
        currentShots: 22000,
        remainingLifePercent: "56",
        dieCost: "280000",
        status: "IN_USE",
        developmentDate: "2021-08-20",
      },
      {
        dieCode: "DIE-AXLE-01",
        dieName: "Die for Front Axle - John Deere",
        productId: productData.find(p => p.partNumber === "AXLE-JD01")?.id,
        customerId: johnDeere.id,
        ownership: "CUSTOMER",
        dieType: "TOP",
        dieMaterial: "H13",
        dieHardness: "48-52 HRC",
        topDieHeight: "450",
        bottomDieHeight: "450",
        impressionDepth: "150",
        numberOfSinks: 1,
        piecesPerSink: 1,
        designedLife: 15000,
        currentShots: 4200,
        remainingLifePercent: "72",
        dieCost: "680000",
        status: "AVAILABLE",
        developmentDate: "2023-01-10",
      },
      {
        dieCode: "DIE-GEAR-01",
        dieName: "Die for Transmission Gear - Caterpillar",
        productId: productData.find(p => p.partNumber === "GEAR-CAT01")?.id,
        customerId: caterpillar.id,
        ownership: "OMMI",
        dieType: "TOP",
        dieMaterial: "DIN 2714",
        dieHardness: "46-50 HRC",
        topDieHeight: "280",
        bottomDieHeight: "280",
        impressionDepth: "90",
        numberOfSinks: 1,
        piecesPerSink: 1,
        designedLife: 40000,
        currentShots: 15600,
        remainingLifePercent: "61",
        dieCost: "320000",
        status: "AVAILABLE",
        developmentDate: "2022-06-05",
      },
      {
        dieCode: "DIE-YOKE-01",
        dieName: "Die for Universal Joint Yoke - Bharat Forge",
        productId: productData.find(p => p.partNumber === "YOKE-BF01")?.id,
        customerId: bharatForge.id,
        ownership: "OMMI",
        dieType: "TOP",
        dieMaterial: "H13",
        dieHardness: "48-52 HRC",
        topDieHeight: "200",
        bottomDieHeight: "200",
        impressionDepth: "60",
        numberOfSinks: 4,
        piecesPerSink: 1,
        designedLife: 60000,
        currentShots: 35000,
        remainingLifePercent: "42",
        dieCost: "180000",
        status: "IN_USE",
        developmentDate: "2020-11-15",
      },
      {
        dieCode: "DIE-SPINDLE-01",
        dieName: "Die for Steering Spindle - Ashok Leyland",
        productId: productData.find(p => p.partNumber === "SPINDLE-AL01")?.id,
        customerId: ashokLeyland.id,
        ownership: "OMMI",
        dieType: "TOP",
        dieMaterial: "DIN 2714",
        dieHardness: "46-50 HRC",
        topDieHeight: "320",
        bottomDieHeight: "320",
        impressionDepth: "100",
        numberOfSinks: 1,
        piecesPerSink: 1,
        designedLife: 30000,
        currentShots: 12000,
        remainingLifePercent: "60",
        dieCost: "380000",
        status: "AVAILABLE",
        developmentDate: "2022-09-01",
      },
      {
        dieCode: "DIE-HUB-01",
        dieName: "Die for Wheel Hub - Tata Motors",
        productId: productData.find(p => p.partNumber === "HUB-TM01")?.id,
        customerId: tataMotors.id,
        ownership: "OMMI",
        dieType: "TOP",
        dieMaterial: "H13",
        dieHardness: "48-52 HRC",
        topDieHeight: "300",
        bottomDieHeight: "300",
        impressionDepth: "110",
        numberOfSinks: 1,
        piecesPerSink: 1,
        designedLife: 35000,
        currentShots: 18500,
        remainingLifePercent: "47",
        dieCost: "420000",
        status: "AVAILABLE",
        developmentDate: "2021-12-20",
      },
      {
        dieCode: "DIE-SHAFT-01",
        dieName: "Die for Drive Shaft - John Deere",
        productId: productData.find(p => p.partNumber === "SHAFT-JD01")?.id,
        customerId: johnDeere.id,
        ownership: "OMMI",
        dieType: "TOP",
        dieMaterial: "DIN 2714",
        dieHardness: "46-50 HRC",
        topDieHeight: "380",
        bottomDieHeight: "380",
        impressionDepth: "95",
        numberOfSinks: 1,
        piecesPerSink: 1,
        designedLife: 45000,
        currentShots: 8000,
        remainingLifePercent: "82",
        dieCost: "350000",
        status: "AVAILABLE",
        developmentDate: "2023-04-10",
      },
      {
        dieCode: "DIE-FORK-01",
        dieName: "Die for Shift Fork - Caterpillar",
        productId: productData.find(p => p.partNumber === "FORK-CAT01")?.id,
        customerId: caterpillar.id,
        ownership: "OMMI",
        dieType: "TOP",
        dieMaterial: "H13",
        dieHardness: "48-52 HRC",
        topDieHeight: "180",
        bottomDieHeight: "180",
        impressionDepth: "50",
        numberOfSinks: 6,
        piecesPerSink: 1,
        designedLife: 80000,
        currentShots: 45000,
        remainingLifePercent: "44",
        dieCost: "150000",
        status: "IN_USE",
        developmentDate: "2020-05-25",
      },
      {
        dieCode: "DIE-FLANGE-01",
        dieName: "Die for Coupling Flange - Bharat Forge",
        productId: productData.find(p => p.partNumber === "FLANGE-BF01")?.id,
        customerId: bharatForge.id,
        ownership: "CUSTOMER",
        dieType: "TOP",
        dieMaterial: "DIN 2714",
        dieHardness: "46-50 HRC",
        topDieHeight: "220",
        bottomDieHeight: "220",
        impressionDepth: "65",
        numberOfSinks: 2,
        piecesPerSink: 1,
        designedLife: 55000,
        currentShots: 28000,
        remainingLifePercent: "49",
        dieCost: "240000",
        status: "AVAILABLE",
        developmentDate: "2021-07-15",
      },
    ]);

    // Get product IDs for seeding related tables
    const crankProduct = productData.find(p => p.partNumber === "CRANK-AL01")!;
    const conrodProduct = productData.find(p => p.partNumber === "CONROD-TM01")!;
    const axleProduct = productData.find(p => p.partNumber === "AXLE-JD01")!;
    const gearProduct = productData.find(p => p.partNumber === "GEAR-CAT01")!;
    const yokeProduct = productData.find(p => p.partNumber === "YOKE-BF01")!;

    // =====================================================
    // 14. BILL OF MATERIALS (BOM Lines for 5 products)
    // =====================================================
    console.log("1️⃣4️⃣ Seeding Bill of Materials...");
    
    await seedIfEmpty(tx, billOfMaterials, "billOfMaterials", [
      // CRANK-AL01 BOM (Crankshaft)
      { productId: crankProduct.id, lineNumber: 10, componentType: "RAW_MATERIAL", description: "EN19 Round Bar 80mm dia", quantity: "45.500", uom: "KG", scrapFactor: "3.00", isPhantom: false, remarks: "Primary raw material", isActive: true },
      { productId: crankProduct.id, lineNumber: 20, componentType: "CONSUMABLE", description: "Die Lubricant - Graphite Based", quantity: "0.050", uom: "KG", scrapFactor: "0.00", isPhantom: false, remarks: "Per piece consumption", isActive: true },
      { productId: crankProduct.id, lineNumber: 30, componentType: "CONSUMABLE", description: "Scale Inhibitor Coating", quantity: "0.100", uom: "KG", scrapFactor: "0.00", isPhantom: false, remarks: "Applied before heating", isActive: true },
      
      // CONROD-TM01 BOM (Connecting Rod)
      { productId: conrodProduct.id, lineNumber: 10, componentType: "RAW_MATERIAL", description: "EN24 Round Bar 40mm dia", quantity: "3.200", uom: "KG", scrapFactor: "2.50", isPhantom: false, remarks: "Primary raw material", isActive: true },
      { productId: conrodProduct.id, lineNumber: 20, componentType: "CONSUMABLE", description: "Die Lubricant - Graphite Based", quantity: "0.015", uom: "KG", scrapFactor: "0.00", isPhantom: false, remarks: "Per piece consumption", isActive: true },
      
      // AXLE-JD01 BOM (Front Axle)
      { productId: axleProduct.id, lineNumber: 10, componentType: "RAW_MATERIAL", description: "42CrMo4 Round Bar 100mm dia", quantity: "45.000", uom: "KG", scrapFactor: "4.00", isPhantom: false, remarks: "Primary raw material - imported steel", isActive: true },
      { productId: axleProduct.id, lineNumber: 20, componentType: "CONSUMABLE", description: "Die Lubricant - High Temperature", quantity: "0.080", uom: "KG", scrapFactor: "0.00", isPhantom: false, remarks: "Per piece consumption", isActive: true },
      { productId: axleProduct.id, lineNumber: 30, componentType: "CONSUMABLE", description: "Descaling Compound", quantity: "0.200", uom: "KG", scrapFactor: "0.00", isPhantom: false, remarks: "Applied during forging", isActive: true },
      
      // GEAR-CAT01 BOM (Transmission Gear)
      { productId: gearProduct.id, lineNumber: 10, componentType: "RAW_MATERIAL", description: "EN353 Round Bar 65mm dia", quantity: "8.500", uom: "KG", scrapFactor: "3.50", isPhantom: false, remarks: "Case hardening steel", isActive: true },
      { productId: gearProduct.id, lineNumber: 20, componentType: "CONSUMABLE", description: "Die Lubricant - Graphite Based", quantity: "0.025", uom: "KG", scrapFactor: "0.00", isPhantom: false, remarks: "Per piece consumption", isActive: true },
      
      // YOKE-BF01 BOM (Universal Joint Yoke)
      { productId: yokeProduct.id, lineNumber: 10, componentType: "RAW_MATERIAL", description: "EN8 Round Bar 50mm dia", quantity: "2.800", uom: "KG", scrapFactor: "2.00", isPhantom: false, remarks: "Primary raw material", isActive: true },
      { productId: yokeProduct.id, lineNumber: 20, componentType: "CONSUMABLE", description: "Die Lubricant - Standard", quantity: "0.010", uom: "KG", scrapFactor: "0.00", isPhantom: false, remarks: "Per piece consumption", isActive: true },
    ]);

    // =====================================================
    // 15. ROUTING OPERATIONS (5-7 operations per product)
    // =====================================================
    console.log("1️⃣5️⃣ Seeding Routing Operations...");
    
    const heatingWC = wcData.find(wc => wc.wcCode === `${karPlant.plantCode}-HEATING-01`);
    const hammerWC = wcData.find(wc => wc.wcCode === `${karPlant.plantCode}-HAMMER-01`);
    const pressWC = wcData.find(wc => wc.wcCode === `${karPlant.plantCode}-PRESS-01`);
    const trimWC = wcData.find(wc => wc.wcCode === `${karPlant.plantCode}-TRIM-01`);
    const htWC = wcData.find(wc => wc.wcCode === `${karPlant.plantCode}-HT-01`);
    const cncWC = wcData.find(wc => wc.wcCode === `${karPlant.plantCode}-CNC-01`);
    const inspectWC = wcData.find(wc => wc.wcCode === `${karPlant.plantCode}-INSPECT-01`);
    const cutWC = wcData.find(wc => wc.wcCode === `${karPlant.plantCode}-CUT-01`);
    
    await seedIfEmpty(tx, routingOperations, "routingOperations", [
      // CRANK-AL01 Routing (Crankshaft - 7 operations)
      { productId: crankProduct.id, operationNumber: 10, operationName: "Bar Cutting", operationType: "CUTTING", workCenterId: cutWC?.id, setupTimeMinutes: 15, cycleTimeSeconds: 60, waitTimeMinutes: 0, moveTimeMinutes: 5, dieRequired: false, operatorSkillLevel: "SKILLED", inspectionRequired: false, instructions: "Cut EN19 bar to 350mm length. Chamfer both ends.", safetyNotes: "Use safety glasses and gloves.", isActive: true },
      { productId: crankProduct.id, operationNumber: 20, operationName: "Induction Heating", operationType: "HEATING", workCenterId: heatingWC?.id, setupTimeMinutes: 10, cycleTimeSeconds: 90, waitTimeMinutes: 0, moveTimeMinutes: 2, dieRequired: false, operatorSkillLevel: "SKILLED", inspectionRequired: true, inspectionType: "TEMPERATURE", instructions: "Heat to 1150°C ±30°C. Use pyrometer for verification.", safetyNotes: "High temperature hazard. Wear PPE.", isActive: true },
      { productId: crankProduct.id, operationNumber: 30, operationName: "Forging - Preform", operationType: "FORGING", workCenterId: hammerWC?.id, setupTimeMinutes: 30, cycleTimeSeconds: 20, waitTimeMinutes: 0, moveTimeMinutes: 1, dieRequired: true, operatorSkillLevel: "HIGHLY_SKILLED", inspectionRequired: false, instructions: "First 3 strokes for preform. Maintain grain flow direction.", safetyNotes: "Keep safe distance from hammer. Use tongs.", isActive: true },
      { productId: crankProduct.id, operationNumber: 40, operationName: "Forging - Finish", operationType: "FORGING", workCenterId: hammerWC?.id, setupTimeMinutes: 0, cycleTimeSeconds: 25, waitTimeMinutes: 0, moveTimeMinutes: 1, dieRequired: true, operatorSkillLevel: "HIGHLY_SKILLED", inspectionRequired: true, inspectionType: "VISUAL", instructions: "Final 3 strokes for finish. Check for fill and flash.", safetyNotes: "Keep safe distance from hammer.", isActive: true },
      { productId: crankProduct.id, operationNumber: 50, operationName: "Trimming", operationType: "TRIMMING", workCenterId: trimWC?.id, setupTimeMinutes: 15, cycleTimeSeconds: 15, waitTimeMinutes: 0, moveTimeMinutes: 2, dieRequired: true, operatorSkillLevel: "SKILLED", inspectionRequired: false, instructions: "Trim flash completely. No burrs allowed.", safetyNotes: "Watch for flying flash pieces.", isActive: true },
      { productId: crankProduct.id, operationNumber: 60, operationName: "Heat Treatment - Hardening", operationType: "HEAT_TREATMENT", workCenterId: htWC?.id, setupTimeMinutes: 20, cycleTimeSeconds: 3600, waitTimeMinutes: 60, moveTimeMinutes: 10, dieRequired: false, operatorSkillLevel: "SKILLED", inspectionRequired: true, inspectionType: "HARDNESS", instructions: "Austenitize at 850°C, oil quench, temper at 550°C.", safetyNotes: "Handle hot parts with care. Use proper quenching PPE.", isActive: true },
      { productId: crankProduct.id, operationNumber: 70, operationName: "Final Inspection", operationType: "INSPECTION", workCenterId: inspectWC?.id, setupTimeMinutes: 5, cycleTimeSeconds: 180, waitTimeMinutes: 0, moveTimeMinutes: 0, dieRequired: false, operatorSkillLevel: "QC_INSPECTOR", inspectionRequired: true, inspectionType: "DIMENSIONAL", instructions: "100% dimensional check. Hardness verification. UT inspection.", safetyNotes: "Handle parts carefully.", isActive: true },
      
      // CONROD-TM01 Routing (Connecting Rod - 7 operations)
      { productId: conrodProduct.id, operationNumber: 10, operationName: "Bar Cutting", operationType: "CUTTING", workCenterId: cutWC?.id, setupTimeMinutes: 10, cycleTimeSeconds: 30, waitTimeMinutes: 0, moveTimeMinutes: 5, dieRequired: false, operatorSkillLevel: "SEMI_SKILLED", inspectionRequired: false, instructions: "Cut EN24 bar to 180mm length.", safetyNotes: "Use safety glasses.", isActive: true },
      { productId: conrodProduct.id, operationNumber: 20, operationName: "Induction Heating", operationType: "HEATING", workCenterId: heatingWC?.id, setupTimeMinutes: 8, cycleTimeSeconds: 45, waitTimeMinutes: 0, moveTimeMinutes: 2, dieRequired: false, operatorSkillLevel: "SKILLED", inspectionRequired: true, inspectionType: "TEMPERATURE", instructions: "Heat to 1180°C ±25°C.", safetyNotes: "High temperature hazard.", isActive: true },
      { productId: conrodProduct.id, operationNumber: 30, operationName: "Forging - Upset", operationType: "FORGING", workCenterId: hammerWC?.id, setupTimeMinutes: 20, cycleTimeSeconds: 10, waitTimeMinutes: 0, moveTimeMinutes: 1, dieRequired: true, operatorSkillLevel: "HIGHLY_SKILLED", inspectionRequired: false, instructions: "Upset operation to form big end.", safetyNotes: "Keep safe distance.", isActive: true },
      { productId: conrodProduct.id, operationNumber: 40, operationName: "Forging - Finish", operationType: "FORGING", workCenterId: hammerWC?.id, setupTimeMinutes: 0, cycleTimeSeconds: 15, waitTimeMinutes: 0, moveTimeMinutes: 1, dieRequired: true, operatorSkillLevel: "HIGHLY_SKILLED", inspectionRequired: true, inspectionType: "VISUAL", instructions: "Final strokes for I-section profile.", safetyNotes: "Keep safe distance.", isActive: true },
      { productId: conrodProduct.id, operationNumber: 50, operationName: "Trimming & Piercing", operationType: "TRIMMING", workCenterId: trimWC?.id, setupTimeMinutes: 15, cycleTimeSeconds: 12, waitTimeMinutes: 0, moveTimeMinutes: 2, dieRequired: true, operatorSkillLevel: "SKILLED", inspectionRequired: false, instructions: "Trim flash and pierce bore holes.", safetyNotes: "Watch for flying pieces.", isActive: true },
      { productId: conrodProduct.id, operationNumber: 60, operationName: "Heat Treatment - Case Hardening", operationType: "HEAT_TREATMENT", workCenterId: htWC?.id, setupTimeMinutes: 30, cycleTimeSeconds: 7200, waitTimeMinutes: 120, moveTimeMinutes: 15, dieRequired: false, operatorSkillLevel: "SKILLED", inspectionRequired: true, inspectionType: "CASE_DEPTH", instructions: "Carburize at 920°C for 4 hours. Case depth 0.8-1.2mm.", safetyNotes: "Handle with care after quenching.", isActive: true },
      { productId: conrodProduct.id, operationNumber: 70, operationName: "Final Inspection", operationType: "INSPECTION", workCenterId: inspectWC?.id, setupTimeMinutes: 5, cycleTimeSeconds: 120, waitTimeMinutes: 0, moveTimeMinutes: 0, dieRequired: false, operatorSkillLevel: "QC_INSPECTOR", inspectionRequired: true, inspectionType: "DIMENSIONAL", instructions: "Check bore diameters, I-section dimensions, case depth.", safetyNotes: "Handle carefully.", isActive: true },
      
      // AXLE-JD01 Routing (Front Axle - 7 operations)
      { productId: axleProduct.id, operationNumber: 10, operationName: "Bar Cutting", operationType: "CUTTING", workCenterId: cutWC?.id, setupTimeMinutes: 20, cycleTimeSeconds: 120, waitTimeMinutes: 0, moveTimeMinutes: 10, dieRequired: false, operatorSkillLevel: "SKILLED", inspectionRequired: false, instructions: "Cut 42CrMo4 bar to 450mm length. Heavy section cutting.", safetyNotes: "Use crane for handling.", isActive: true },
      { productId: axleProduct.id, operationNumber: 20, operationName: "Induction Heating", operationType: "HEATING", workCenterId: heatingWC?.id, setupTimeMinutes: 15, cycleTimeSeconds: 180, waitTimeMinutes: 0, moveTimeMinutes: 5, dieRequired: false, operatorSkillLevel: "SKILLED", inspectionRequired: true, inspectionType: "TEMPERATURE", instructions: "Heat to 1150°C uniformly. Multiple zone heating.", safetyNotes: "Heavy part - use mechanical handling.", isActive: true },
      { productId: axleProduct.id, operationNumber: 30, operationName: "Forging - Preform", operationType: "FORGING", workCenterId: pressWC?.id, setupTimeMinutes: 45, cycleTimeSeconds: 40, waitTimeMinutes: 0, moveTimeMinutes: 2, dieRequired: true, operatorSkillLevel: "HIGHLY_SKILLED", inspectionRequired: false, instructions: "First pass on 2500T press. Form basic beam shape.", safetyNotes: "Heavy tooling - ensure proper die setup.", isActive: true },
      { productId: axleProduct.id, operationNumber: 40, operationName: "Forging - Finish", operationType: "FORGING", workCenterId: pressWC?.id, setupTimeMinutes: 0, cycleTimeSeconds: 50, waitTimeMinutes: 0, moveTimeMinutes: 2, dieRequired: true, operatorSkillLevel: "HIGHLY_SKILLED", inspectionRequired: true, inspectionType: "VISUAL", instructions: "Final forming. Check for complete die fill.", safetyNotes: "Monitor press pressure.", isActive: true },
      { productId: axleProduct.id, operationNumber: 50, operationName: "Trimming", operationType: "TRIMMING", workCenterId: trimWC?.id, setupTimeMinutes: 25, cycleTimeSeconds: 30, waitTimeMinutes: 0, moveTimeMinutes: 5, dieRequired: true, operatorSkillLevel: "SKILLED", inspectionRequired: false, instructions: "Heavy flash trimming. Use appropriate press capacity.", safetyNotes: "Large flash pieces - ensure guards in place.", isActive: true },
      { productId: axleProduct.id, operationNumber: 60, operationName: "Heat Treatment - Normalizing", operationType: "HEAT_TREATMENT", workCenterId: htWC?.id, setupTimeMinutes: 30, cycleTimeSeconds: 5400, waitTimeMinutes: 90, moveTimeMinutes: 20, dieRequired: false, operatorSkillLevel: "SKILLED", inspectionRequired: true, inspectionType: "HARDNESS", instructions: "Normalize at 870°C. Air cool. Target hardness 241-285 BHN.", safetyNotes: "Heavy part handling precautions.", isActive: true },
      { productId: axleProduct.id, operationNumber: 70, operationName: "Final Inspection", operationType: "INSPECTION", workCenterId: inspectWC?.id, setupTimeMinutes: 10, cycleTimeSeconds: 300, waitTimeMinutes: 0, moveTimeMinutes: 0, dieRequired: false, operatorSkillLevel: "QC_INSPECTOR", inspectionRequired: true, inspectionType: "DIMENSIONAL", instructions: "Check beam straightness, critical dimensions, UT on critical zones.", safetyNotes: "Handle with crane.", isActive: true },
      
      // GEAR-CAT01 Routing (Transmission Gear - 6 operations)
      { productId: gearProduct.id, operationNumber: 10, operationName: "Bar Cutting", operationType: "CUTTING", workCenterId: cutWC?.id, setupTimeMinutes: 12, cycleTimeSeconds: 45, waitTimeMinutes: 0, moveTimeMinutes: 5, dieRequired: false, operatorSkillLevel: "SEMI_SKILLED", inspectionRequired: false, instructions: "Cut EN353 bar to 120mm length.", safetyNotes: "Use safety glasses.", isActive: true },
      { productId: gearProduct.id, operationNumber: 20, operationName: "Induction Heating", operationType: "HEATING", workCenterId: heatingWC?.id, setupTimeMinutes: 10, cycleTimeSeconds: 60, waitTimeMinutes: 0, moveTimeMinutes: 2, dieRequired: false, operatorSkillLevel: "SKILLED", inspectionRequired: true, inspectionType: "TEMPERATURE", instructions: "Heat to 1100°C for upset forging.", safetyNotes: "High temperature hazard.", isActive: true },
      { productId: gearProduct.id, operationNumber: 30, operationName: "Forging - Upset & Form", operationType: "FORGING", workCenterId: hammerWC?.id, setupTimeMinutes: 25, cycleTimeSeconds: 35, waitTimeMinutes: 0, moveTimeMinutes: 1, dieRequired: true, operatorSkillLevel: "HIGHLY_SKILLED", inspectionRequired: true, inspectionType: "VISUAL", instructions: "Upset and form gear blank. Grain flow critical for teeth.", safetyNotes: "Keep safe distance.", isActive: true },
      { productId: gearProduct.id, operationNumber: 40, operationName: "Trimming & Piercing", operationType: "TRIMMING", workCenterId: trimWC?.id, setupTimeMinutes: 15, cycleTimeSeconds: 15, waitTimeMinutes: 0, moveTimeMinutes: 2, dieRequired: true, operatorSkillLevel: "SKILLED", inspectionRequired: false, instructions: "Trim flash and pierce center hole.", safetyNotes: "Watch for flying pieces.", isActive: true },
      { productId: gearProduct.id, operationNumber: 50, operationName: "Heat Treatment - Case Hardening", operationType: "HEAT_TREATMENT", workCenterId: htWC?.id, setupTimeMinutes: 30, cycleTimeSeconds: 10800, waitTimeMinutes: 180, moveTimeMinutes: 15, dieRequired: false, operatorSkillLevel: "SKILLED", inspectionRequired: true, inspectionType: "CASE_DEPTH", instructions: "Carburize at 920°C. Case depth 0.8-1.2mm. Surface hardness 58-62 HRC.", safetyNotes: "Handle with care.", isActive: true },
      { productId: gearProduct.id, operationNumber: 60, operationName: "Final Inspection", operationType: "INSPECTION", workCenterId: inspectWC?.id, setupTimeMinutes: 5, cycleTimeSeconds: 150, waitTimeMinutes: 0, moveTimeMinutes: 0, dieRequired: false, operatorSkillLevel: "QC_INSPECTOR", inspectionRequired: true, inspectionType: "DIMENSIONAL", instructions: "Check blank diameter, thickness, case depth, hardness.", safetyNotes: "Handle carefully.", isActive: true },
      
      // YOKE-BF01 Routing (Universal Joint Yoke - 5 operations)
      { productId: yokeProduct.id, operationNumber: 10, operationName: "Bar Cutting", operationType: "CUTTING", workCenterId: cutWC?.id, setupTimeMinutes: 8, cycleTimeSeconds: 25, waitTimeMinutes: 0, moveTimeMinutes: 3, dieRequired: false, operatorSkillLevel: "SEMI_SKILLED", inspectionRequired: false, instructions: "Cut EN8 bar to 95mm length.", safetyNotes: "Use safety glasses.", isActive: true },
      { productId: yokeProduct.id, operationNumber: 20, operationName: "Induction Heating", operationType: "HEATING", workCenterId: heatingWC?.id, setupTimeMinutes: 8, cycleTimeSeconds: 35, waitTimeMinutes: 0, moveTimeMinutes: 1, dieRequired: false, operatorSkillLevel: "SKILLED", inspectionRequired: true, inspectionType: "TEMPERATURE", instructions: "Heat to 1150°C.", safetyNotes: "High temperature.", isActive: true },
      { productId: yokeProduct.id, operationNumber: 30, operationName: "Forging - Form Yoke", operationType: "FORGING", workCenterId: hammerWC?.id, setupTimeMinutes: 20, cycleTimeSeconds: 18, waitTimeMinutes: 0, moveTimeMinutes: 1, dieRequired: true, operatorSkillLevel: "SKILLED", inspectionRequired: true, inspectionType: "VISUAL", instructions: "Form yoke shape with fork arms. Check arm parallelism.", safetyNotes: "Keep safe distance.", isActive: true },
      { productId: yokeProduct.id, operationNumber: 40, operationName: "Trimming & Piercing", operationType: "TRIMMING", workCenterId: trimWC?.id, setupTimeMinutes: 12, cycleTimeSeconds: 10, waitTimeMinutes: 0, moveTimeMinutes: 2, dieRequired: true, operatorSkillLevel: "SKILLED", inspectionRequired: false, instructions: "Trim flash and pierce bore.", safetyNotes: "Watch for pieces.", isActive: true },
      { productId: yokeProduct.id, operationNumber: 50, operationName: "Final Inspection", operationType: "INSPECTION", workCenterId: inspectWC?.id, setupTimeMinutes: 5, cycleTimeSeconds: 90, waitTimeMinutes: 0, moveTimeMinutes: 0, dieRequired: false, operatorSkillLevel: "QC_INSPECTOR", inspectionRequired: true, inspectionType: "DIMENSIONAL", instructions: "Check fork arm dimensions, bore diameter, parallelism.", safetyNotes: "Handle carefully.", isActive: true },
    ]);

    // =====================================================
    // 16. INSPECTION CHARACTERISTICS (5-10 per product)
    // =====================================================
    console.log("1️⃣6️⃣ Seeding Inspection Characteristics...");
    
    await seedIfEmpty(tx, inspectionCharacteristics, "inspectionCharacteristics", [
      // CRANK-AL01 Inspection Characteristics (10 characteristics)
      { productId: crankProduct.id, characteristicNumber: 1, characteristicName: "Overall Length", characteristicType: "DIMENSIONAL", nominalValue: "650.000", upperLimit: "650.500", lowerLimit: "649.500", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "1.0", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Vernier Caliper", gaugeName: "VC-600", isActive: true },
      { productId: crankProduct.id, characteristicNumber: 2, characteristicName: "Journal Diameter", characteristicType: "DIMENSIONAL", nominalValue: "65.000", upperLimit: "65.025", lowerLimit: "65.000", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "0.65", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Outside Micrometer", gaugeName: "OM-75", isActive: true },
      { productId: crankProduct.id, characteristicNumber: 3, characteristicName: "Crank Pin Diameter", characteristicType: "DIMENSIONAL", nominalValue: "55.000", upperLimit: "55.021", lowerLimit: "55.000", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "0.65", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Outside Micrometer", gaugeName: "OM-75", isActive: true },
      { productId: crankProduct.id, characteristicNumber: 4, characteristicName: "Surface Hardness", characteristicType: "HARDNESS", nominalValue: "31.000", upperLimit: "34.000", lowerLimit: "28.000", uom: "HRC", inspectionMethod: "HARDNESS_TEST", sampleSize: 3, aqlLevel: "1.0", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Rockwell Hardness Tester", gaugeName: "RHT-150", isActive: true },
      { productId: crankProduct.id, characteristicNumber: 5, characteristicName: "Runout at Journals", characteristicType: "GEOMETRIC", nominalValue: "0.000", upperLimit: "0.050", lowerLimit: "0.000", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "1.0", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Dial Indicator", gaugeName: "DI-001", isActive: true },
      { productId: crankProduct.id, characteristicNumber: 6, characteristicName: "Surface Finish - Journals", characteristicType: "SURFACE", nominalValue: "0.800", upperLimit: "1.600", lowerLimit: "0.400", uom: "Ra", inspectionMethod: "SURFACE_TEST", sampleSize: 3, aqlLevel: "2.5", isCritical: false, isMajor: true, requiresRecording: true, measuringEquipment: "Surface Roughness Tester", gaugeName: "SRT-001", isActive: true },
      { productId: crankProduct.id, characteristicNumber: 7, characteristicName: "UT - Internal Defects", characteristicType: "NDT", uom: "PASS/FAIL", inspectionMethod: "ULTRASONIC", sampleSize: 100, aqlLevel: "0.00", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "UT Equipment", gaugeName: "UT-001", remarks: "Zero defect tolerance", isActive: true },
      { productId: crankProduct.id, characteristicNumber: 8, characteristicName: "Magnaflux - Surface Cracks", characteristicType: "NDT", uom: "PASS/FAIL", inspectionMethod: "MAGNETIC_PARTICLE", sampleSize: 100, aqlLevel: "0.00", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "MT Equipment", gaugeName: "MT-001", remarks: "No cracks allowed", isActive: true },
      { productId: crankProduct.id, characteristicNumber: 9, characteristicName: "Weight", characteristicType: "WEIGHT", nominalValue: "38.500", upperLimit: "39.270", lowerLimit: "37.730", uom: "kg", inspectionMethod: "WEIGHING", sampleSize: 10, aqlLevel: "2.5", isCritical: false, isMajor: false, requiresRecording: true, measuringEquipment: "Weighing Scale", gaugeName: "WS-50", isActive: true },
      { productId: crankProduct.id, characteristicNumber: 10, characteristicName: "Visual - Surface Defects", characteristicType: "VISUAL", uom: "PASS/FAIL", inspectionMethod: "VISUAL", sampleSize: 100, aqlLevel: "1.0", isCritical: false, isMajor: true, requiresRecording: true, remarks: "No laps, folds, or scale pits", isActive: true },
      
      // CONROD-TM01 Inspection Characteristics (8 characteristics)
      { productId: conrodProduct.id, characteristicNumber: 1, characteristicName: "Overall Length", characteristicType: "DIMENSIONAL", nominalValue: "220.000", upperLimit: "220.300", lowerLimit: "219.700", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "1.0", isCritical: false, isMajor: true, requiresRecording: true, measuringEquipment: "Vernier Caliper", gaugeName: "VC-300", isActive: true },
      { productId: conrodProduct.id, characteristicNumber: 2, characteristicName: "Big End Bore Diameter", characteristicType: "DIMENSIONAL", nominalValue: "62.000", upperLimit: "62.100", lowerLimit: "62.000", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "0.65", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Bore Gauge", gaugeName: "BG-75", isActive: true },
      { productId: conrodProduct.id, characteristicNumber: 3, characteristicName: "Small End Bore Diameter", characteristicType: "DIMENSIONAL", nominalValue: "28.000", upperLimit: "28.050", lowerLimit: "28.000", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "0.65", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Bore Gauge", gaugeName: "BG-35", isActive: true },
      { productId: conrodProduct.id, characteristicNumber: 4, characteristicName: "I-Section Height", characteristicType: "DIMENSIONAL", nominalValue: "35.000", upperLimit: "35.200", lowerLimit: "34.800", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "1.0", isCritical: false, isMajor: true, requiresRecording: true, measuringEquipment: "Vernier Caliper", gaugeName: "VC-150", isActive: true },
      { productId: conrodProduct.id, characteristicNumber: 5, characteristicName: "Surface Hardness", characteristicType: "HARDNESS", nominalValue: "60.000", upperLimit: "62.000", lowerLimit: "58.000", uom: "HRC", inspectionMethod: "HARDNESS_TEST", sampleSize: 3, aqlLevel: "1.0", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Rockwell Hardness Tester", gaugeName: "RHT-150", isActive: true },
      { productId: conrodProduct.id, characteristicNumber: 6, characteristicName: "Case Depth", characteristicType: "METALLURGICAL", nominalValue: "1.000", upperLimit: "1.200", lowerLimit: "0.800", uom: "mm", inspectionMethod: "METALLURGICAL", sampleSize: 1, aqlLevel: "0.00", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Metallurgical Microscope", gaugeName: "MM-001", isActive: true },
      { productId: conrodProduct.id, characteristicNumber: 7, characteristicName: "Weight", characteristicType: "WEIGHT", nominalValue: "2.200", upperLimit: "2.244", lowerLimit: "2.156", uom: "kg", inspectionMethod: "WEIGHING", sampleSize: 10, aqlLevel: "2.5", isCritical: false, isMajor: false, requiresRecording: true, measuringEquipment: "Weighing Scale", gaugeName: "WS-5", isActive: true },
      { productId: conrodProduct.id, characteristicNumber: 8, characteristicName: "Visual Inspection", characteristicType: "VISUAL", uom: "PASS/FAIL", inspectionMethod: "VISUAL", sampleSize: 100, aqlLevel: "1.0", isCritical: false, isMajor: true, requiresRecording: true, remarks: "No surface defects", isActive: true },
      
      // AXLE-JD01 Inspection Characteristics (8 characteristics)
      { productId: axleProduct.id, characteristicNumber: 1, characteristicName: "Overall Length", characteristicType: "DIMENSIONAL", nominalValue: "850.000", upperLimit: "851.000", lowerLimit: "849.000", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "1.0", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Tape Measure", gaugeName: "TM-1000", isActive: true },
      { productId: axleProduct.id, characteristicNumber: 2, characteristicName: "Beam Height at Center", characteristicType: "DIMENSIONAL", nominalValue: "110.000", upperLimit: "110.500", lowerLimit: "109.500", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "1.0", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Vernier Caliper", gaugeName: "VC-150", isActive: true },
      { productId: axleProduct.id, characteristicNumber: 3, characteristicName: "Spindle Bore Diameter", characteristicType: "DIMENSIONAL", nominalValue: "85.000", upperLimit: "85.100", lowerLimit: "85.000", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "0.65", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Bore Gauge", gaugeName: "BG-100", isActive: true },
      { productId: axleProduct.id, characteristicNumber: 4, characteristicName: "Beam Straightness", characteristicType: "GEOMETRIC", nominalValue: "0.000", upperLimit: "1.000", lowerLimit: "0.000", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 100, aqlLevel: "0.65", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Straight Edge & Feeler", gaugeName: "SE-001", isActive: true },
      { productId: axleProduct.id, characteristicNumber: 5, characteristicName: "Surface Hardness", characteristicType: "HARDNESS", nominalValue: "260.000", upperLimit: "285.000", lowerLimit: "241.000", uom: "BHN", inspectionMethod: "HARDNESS_TEST", sampleSize: 3, aqlLevel: "1.0", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Brinell Hardness Tester", gaugeName: "BHT-3000", isActive: true },
      { productId: axleProduct.id, characteristicNumber: 6, characteristicName: "UT - Critical Zones", characteristicType: "NDT", uom: "PASS/FAIL", inspectionMethod: "ULTRASONIC", sampleSize: 100, aqlLevel: "0.00", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "UT Equipment", gaugeName: "UT-001", remarks: "Check stress concentration areas", isActive: true },
      { productId: axleProduct.id, characteristicNumber: 7, characteristicName: "Weight", characteristicType: "WEIGHT", nominalValue: "35.000", upperLimit: "35.700", lowerLimit: "34.300", uom: "kg", inspectionMethod: "WEIGHING", sampleSize: 10, aqlLevel: "2.5", isCritical: false, isMajor: false, requiresRecording: true, measuringEquipment: "Weighing Scale", gaugeName: "WS-50", isActive: true },
      { productId: axleProduct.id, characteristicNumber: 8, characteristicName: "Visual Inspection", characteristicType: "VISUAL", uom: "PASS/FAIL", inspectionMethod: "VISUAL", sampleSize: 100, aqlLevel: "1.0", isCritical: false, isMajor: true, requiresRecording: true, remarks: "No laps, folds, or surface defects", isActive: true },
      
      // GEAR-CAT01 Inspection Characteristics (7 characteristics)
      { productId: gearProduct.id, characteristicNumber: 1, characteristicName: "Blank Outer Diameter", characteristicType: "DIMENSIONAL", nominalValue: "180.000", upperLimit: "180.500", lowerLimit: "180.000", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "1.0", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Outside Micrometer", gaugeName: "OM-200", isActive: true },
      { productId: gearProduct.id, characteristicNumber: 2, characteristicName: "Blank Thickness", characteristicType: "DIMENSIONAL", nominalValue: "45.000", upperLimit: "45.300", lowerLimit: "45.000", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "1.0", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Vernier Caliper", gaugeName: "VC-75", isActive: true },
      { productId: gearProduct.id, characteristicNumber: 3, characteristicName: "Center Bore Diameter", characteristicType: "DIMENSIONAL", nominalValue: "50.000", upperLimit: "50.050", lowerLimit: "50.000", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "0.65", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Bore Gauge", gaugeName: "BG-60", isActive: true },
      { productId: gearProduct.id, characteristicNumber: 4, characteristicName: "Surface Hardness", characteristicType: "HARDNESS", nominalValue: "60.000", upperLimit: "62.000", lowerLimit: "58.000", uom: "HRC", inspectionMethod: "HARDNESS_TEST", sampleSize: 3, aqlLevel: "1.0", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Rockwell Hardness Tester", gaugeName: "RHT-150", isActive: true },
      { productId: gearProduct.id, characteristicNumber: 5, characteristicName: "Case Depth", characteristicType: "METALLURGICAL", nominalValue: "1.000", upperLimit: "1.200", lowerLimit: "0.800", uom: "mm", inspectionMethod: "METALLURGICAL", sampleSize: 1, aqlLevel: "0.00", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Metallurgical Microscope", gaugeName: "MM-001", isActive: true },
      { productId: gearProduct.id, characteristicNumber: 6, characteristicName: "Grain Flow Orientation", characteristicType: "METALLURGICAL", uom: "PASS/FAIL", inspectionMethod: "METALLURGICAL", sampleSize: 1, aqlLevel: "0.00", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Macro Etch", gaugeName: "ME-001", remarks: "Grain flow must follow tooth profile", isActive: true },
      { productId: gearProduct.id, characteristicNumber: 7, characteristicName: "Visual Inspection", characteristicType: "VISUAL", uom: "PASS/FAIL", inspectionMethod: "VISUAL", sampleSize: 100, aqlLevel: "1.0", isCritical: false, isMajor: true, requiresRecording: true, remarks: "No surface defects", isActive: true },
      
      // YOKE-BF01 Inspection Characteristics (6 characteristics)
      { productId: yokeProduct.id, characteristicNumber: 1, characteristicName: "Fork Arm Length", characteristicType: "DIMENSIONAL", nominalValue: "45.000", upperLimit: "45.200", lowerLimit: "44.800", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "1.0", isCritical: false, isMajor: true, requiresRecording: true, measuringEquipment: "Vernier Caliper", gaugeName: "VC-75", isActive: true },
      { productId: yokeProduct.id, characteristicNumber: 2, characteristicName: "Bore Diameter", characteristicType: "DIMENSIONAL", nominalValue: "25.000", upperLimit: "25.050", lowerLimit: "25.000", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "0.65", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Bore Gauge", gaugeName: "BG-30", isActive: true },
      { productId: yokeProduct.id, characteristicNumber: 3, characteristicName: "Fork Arm Parallelism", characteristicType: "GEOMETRIC", nominalValue: "0.000", upperLimit: "0.200", lowerLimit: "0.000", uom: "mm", inspectionMethod: "MEASUREMENT", sampleSize: 5, aqlLevel: "1.0", isCritical: true, isMajor: true, requiresRecording: true, measuringEquipment: "Dial Indicator & Fixture", gaugeName: "DI-001", isActive: true },
      { productId: yokeProduct.id, characteristicNumber: 4, characteristicName: "Surface Hardness", characteristicType: "HARDNESS", nominalValue: "185.000", upperLimit: "210.000", lowerLimit: "160.000", uom: "BHN", inspectionMethod: "HARDNESS_TEST", sampleSize: 3, aqlLevel: "1.0", isCritical: false, isMajor: true, requiresRecording: true, measuringEquipment: "Brinell Hardness Tester", gaugeName: "BHT-3000", isActive: true },
      { productId: yokeProduct.id, characteristicNumber: 5, characteristicName: "Weight", characteristicType: "WEIGHT", nominalValue: "1.950", upperLimit: "1.989", lowerLimit: "1.911", uom: "kg", inspectionMethod: "WEIGHING", sampleSize: 10, aqlLevel: "2.5", isCritical: false, isMajor: false, requiresRecording: true, measuringEquipment: "Weighing Scale", gaugeName: "WS-5", isActive: true },
      { productId: yokeProduct.id, characteristicNumber: 6, characteristicName: "Visual Inspection", characteristicType: "VISUAL", uom: "PASS/FAIL", inspectionMethod: "VISUAL", sampleSize: 100, aqlLevel: "1.0", isCritical: false, isMajor: true, requiresRecording: true, remarks: "No cracks or surface defects", isActive: true },
    ]);

    // =====================================================
    // 17. CUSTOMER PRODUCT SETTINGS
    // =====================================================
    console.log("1️⃣7️⃣ Seeding Customer Product Settings...");
    
    await seedIfEmpty(tx, customerProductSettings, "customerProductSettings", [
      // Ashok Leyland products
      { customerId: ashokLeyland.id, productId: crankProduct.id, customerPartNumber: "AL-CRANK-2024-V1", customerDrawingNumber: "AL-DWG-CRANK-001", customerRevision: "A", agreedPrice: "4500.00", priceCurrency: "INR", priceValidFrom: "2024-01-01", priceValidTo: "2024-12-31", deliveryLeadTimeDays: 30, preferredPackaging: "CRATE", labelingRequirements: "AL Part Number, Heat Number, Batch Number", specialInspectionRequired: true, specialInspectionNotes: "100% UT and Magnaflux. Monthly PPAP samples.", testCertificateFormat: "EN 10204 Type 3.1", requiresPPAP: true, ppapLevel: 3, ppapStatus: "APPROVED", approvalStatus: "APPROVED", approvedDate: "2024-01-15", remarks: "Tier-1 customer. High volume ongoing program.", isActive: true },
      { customerId: ashokLeyland.id, productId: productData.find(p => p.partNumber === "SPINDLE-AL01")!.id, customerPartNumber: "AL-SPIN-STEER-V1", customerDrawingNumber: "AL-DWG-SPIN-001", customerRevision: "A", agreedPrice: "2200.00", priceCurrency: "INR", priceValidFrom: "2024-01-01", priceValidTo: "2024-12-31", deliveryLeadTimeDays: 25, preferredPackaging: "PALLET", labelingRequirements: "AL Part Number, Heat Number", specialInspectionRequired: true, specialInspectionNotes: "King pin bore inspection mandatory", testCertificateFormat: "EN 10204 Type 3.1", requiresPPAP: true, ppapLevel: 3, ppapStatus: "APPROVED", approvalStatus: "APPROVED", approvedDate: "2024-02-10", isActive: true },
      
      // Tata Motors products
      { customerId: tataMotors.id, productId: conrodProduct.id, customerPartNumber: "TM-CONROD-BS6-V2", customerDrawingNumber: "TM-DWG-CONROD-002", customerRevision: "B", agreedPrice: "850.00", priceCurrency: "INR", priceValidFrom: "2024-01-01", priceValidTo: "2024-12-31", deliveryLeadTimeDays: 21, preferredPackaging: "PALLET", labelingRequirements: "TM Part Number, Date Code, Heat Number", specialInspectionRequired: true, specialInspectionNotes: "100% bore inspection. Weekly SPC submission.", testCertificateFormat: "EN 10204 Type 3.1", requiresPPAP: true, ppapLevel: 4, ppapStatus: "APPROVED", approvalStatus: "APPROVED", approvedDate: "2023-11-20", remarks: "BS6 emission norms product. High precision requirement.", isActive: true },
      { customerId: tataMotors.id, productId: productData.find(p => p.partNumber === "HUB-TM01")!.id, customerPartNumber: "TM-HUB-FRONT-HD", customerDrawingNumber: "TM-DWG-HUB-001", customerRevision: "B", agreedPrice: "3500.00", priceCurrency: "INR", priceValidFrom: "2024-01-01", priceValidTo: "2024-12-31", deliveryLeadTimeDays: 30, preferredPackaging: "CRATE", labelingRequirements: "TM Part Number, Production Date", specialInspectionRequired: false, testCertificateFormat: "EN 10204 Type 2.2", requiresPPAP: true, ppapLevel: 3, ppapStatus: "APPROVED", approvalStatus: "APPROVED", approvedDate: "2024-01-05", isActive: true },
      
      // John Deere products
      { customerId: johnDeere.id, productId: axleProduct.id, customerPartNumber: "JD-AXLE-5050-FR", customerDrawingNumber: "JD-DWG-AXLE-003", customerRevision: "A", agreedPrice: "12500.00", priceCurrency: "INR", priceValidFrom: "2024-01-01", priceValidTo: "2024-12-31", deliveryLeadTimeDays: 45, preferredPackaging: "CRATE", labelingRequirements: "JD Part Number, Lot Number, Heat Number, Country of Origin", specialInspectionRequired: true, specialInspectionNotes: "UT on critical zones. Beam straightness verification.", testCertificateFormat: "EN 10204 Type 3.2", requiresPPAP: true, ppapLevel: 3, ppapStatus: "APPROVED", approvalStatus: "APPROVED", approvedDate: "2023-08-15", remarks: "Export customer. Stringent documentation requirements.", isActive: true },
      { customerId: johnDeere.id, productId: productData.find(p => p.partNumber === "SHAFT-JD01")!.id, customerPartNumber: "JD-SHAFT-PTO-V2", customerDrawingNumber: "JD-DWG-SHAFT-001", customerRevision: "A", agreedPrice: "1800.00", priceCurrency: "INR", priceValidFrom: "2024-01-01", priceValidTo: "2024-12-31", deliveryLeadTimeDays: 21, preferredPackaging: "PALLET", labelingRequirements: "JD Part Number, Heat Number", specialInspectionRequired: true, specialInspectionNotes: "Spline profile verification", testCertificateFormat: "EN 10204 Type 3.1", requiresPPAP: true, ppapLevel: 3, ppapStatus: "APPROVED", approvalStatus: "APPROVED", approvedDate: "2024-03-01", isActive: true },
      
      // Caterpillar products
      { customerId: caterpillar.id, productId: gearProduct.id, customerPartNumber: "CAT-GEAR-D6N-V1", customerDrawingNumber: "CAT-DWG-GEAR-004", customerRevision: "C", agreedPrice: "2800.00", priceCurrency: "INR", priceValidFrom: "2024-01-01", priceValidTo: "2024-12-31", deliveryLeadTimeDays: 28, preferredPackaging: "PALLET", labelingRequirements: "CAT Part Number, Lot, Heat, Date Code", specialInspectionRequired: true, specialInspectionNotes: "Grain flow verification. Case depth per CAT spec.", testCertificateFormat: "EN 10204 Type 3.2", requiresPPAP: true, ppapLevel: 4, ppapStatus: "APPROVED", approvalStatus: "APPROVED", approvedDate: "2023-06-20", remarks: "Critical transmission component. Zero defect tolerance.", isActive: true },
      { customerId: caterpillar.id, productId: productData.find(p => p.partNumber === "FORK-CAT01")!.id, customerPartNumber: "CAT-FORK-TRANS-V1", customerDrawingNumber: "CAT-DWG-FORK-001", customerRevision: "A", agreedPrice: "450.00", priceCurrency: "INR", priceValidFrom: "2024-01-01", priceValidTo: "2024-12-31", deliveryLeadTimeDays: 14, preferredPackaging: "CARTON", labelingRequirements: "CAT Part Number, Batch Number", specialInspectionRequired: false, testCertificateFormat: "EN 10204 Type 2.2", requiresPPAP: true, ppapLevel: 3, ppapStatus: "APPROVED", approvalStatus: "APPROVED", approvedDate: "2024-02-28", isActive: true },
      
      // Bharat Forge products
      { customerId: bharatForge.id, productId: yokeProduct.id, customerPartNumber: "BF-YOKE-UJ-2024", customerDrawingNumber: "BF-DWG-YOKE-005", customerRevision: "A", agreedPrice: "650.00", priceCurrency: "INR", priceValidFrom: "2024-01-01", priceValidTo: "2024-12-31", deliveryLeadTimeDays: 14, preferredPackaging: "CARTON", labelingRequirements: "BF Part Number, Heat Number", specialInspectionRequired: false, testCertificateFormat: "EN 10204 Type 2.2", requiresPPAP: true, ppapLevel: 2, ppapStatus: "APPROVED", approvalStatus: "APPROVED", approvedDate: "2024-01-10", remarks: "Tier-2 supply chain. Competitive pricing.", isActive: true },
      { customerId: bharatForge.id, productId: productData.find(p => p.partNumber === "FLANGE-BF01")!.id, customerPartNumber: "BF-FLANGE-COUP-V1", customerDrawingNumber: "BF-DWG-FLANGE-001", customerRevision: "A", agreedPrice: "950.00", priceCurrency: "INR", priceValidFrom: "2024-01-01", priceValidTo: "2024-12-31", deliveryLeadTimeDays: 18, preferredPackaging: "PALLET", labelingRequirements: "BF Part Number, Batch Number", specialInspectionRequired: false, testCertificateFormat: "EN 10204 Type 2.2", requiresPPAP: true, ppapLevel: 2, ppapStatus: "APPROVED", approvalStatus: "APPROVED", approvedDate: "2024-01-25", isActive: true },
    ]);

    // =====================================================
    // 18. EQUIPMENT (for CMMS)
    // =====================================================
    console.log("1️⃣4️⃣ Seeding Equipment...");
    
    const hammer01WC = wcData.find(wc => wc.wcCode === `${karPlant.plantCode}-HAMMER-01`);
    const press01WC = wcData.find(wc => wc.wcCode === `${karPlant.plantCode}-PRESS-01`);
    const ht01WC = wcData.find(wc => wc.wcCode === `${karPlant.plantCode}-HT-01`);
    const cnc01WC = wcData.find(wc => wc.wcCode === `${karPlant.plantCode}-CNC-01`);
    const inspect01WC = wcData.find(wc => wc.wcCode === `${karPlant.plantCode}-INSPECT-01`);

    await seedIfEmpty(tx, equipment, "equipment", [
      {
        equipmentCode: "EQ-HAMMER-01",
        equipmentName: "3T Forging Hammer",
        equipmentType: "HAMMER",
        workCenterId: hammer01WC?.id,
        plantId: karPlant.id,
        manufacturer: "Lasco",
        model: "LASCO HO-U 315",
        serialNumber: "LAS-2018-HOU-12345",
        purchaseDate: "2018-06-15",
        installationDate: "2018-07-01",
        warrantyExpiry: "2023-06-30",
        pmFrequencyDays: 30,
        lastPmDate: "2024-10-15",
        nextPmDue: "2024-11-14",
        status: "OPERATIONAL",
      },
      {
        equipmentCode: "EQ-PRESS-01",
        equipmentName: "1600T Forging Press",
        equipmentType: "PRESS",
        workCenterId: press01WC?.id,
        plantId: karPlant.id,
        manufacturer: "Ajax-CECO",
        model: "Ajax 1600T Hydraulic",
        serialNumber: "AJAX-2019-1600-67890",
        purchaseDate: "2019-03-10",
        installationDate: "2019-04-15",
        warrantyExpiry: "2024-03-09",
        pmFrequencyDays: 45,
        lastPmDate: "2024-09-20",
        nextPmDue: "2024-11-04",
        status: "OPERATIONAL",
      },
      {
        equipmentCode: "EQ-FURNACE-01",
        equipmentName: "Induction Heating Furnace 500kW",
        equipmentType: "FURNACE",
        workCenterId: ht01WC?.id,
        plantId: karPlant.id,
        manufacturer: "Inductotherm",
        model: "VIP Power-Trak 500",
        serialNumber: "IND-2020-PT5-11223",
        purchaseDate: "2020-01-20",
        installationDate: "2020-02-15",
        warrantyExpiry: "2025-01-19",
        pmFrequencyDays: 15,
        lastPmDate: "2024-11-01",
        nextPmDue: "2024-11-16",
        status: "OPERATIONAL",
      },
      {
        equipmentCode: "EQ-CNC-01",
        equipmentName: "CNC Turning Center",
        equipmentType: "CNC",
        workCenterId: cnc01WC?.id,
        plantId: karPlant.id,
        manufacturer: "Mazak",
        model: "QUICK TURN NEXUS 350-II",
        serialNumber: "MAZ-2021-QTN-44556",
        purchaseDate: "2021-05-10",
        installationDate: "2021-06-01",
        warrantyExpiry: "2026-05-09",
        pmFrequencyDays: 30,
        lastPmDate: "2024-10-25",
        nextPmDue: "2024-11-24",
        status: "OPERATIONAL",
      },
      {
        equipmentCode: "EQ-HARDNESS-01",
        equipmentName: "Digital Hardness Tester",
        equipmentType: "TESTING",
        workCenterId: inspect01WC?.id,
        plantId: karPlant.id,
        manufacturer: "Mitutoyo",
        model: "HR-530L",
        serialNumber: "MIT-2022-HR5-77889",
        purchaseDate: "2022-02-15",
        installationDate: "2022-02-20",
        warrantyExpiry: "2027-02-14",
        pmFrequencyDays: 90,
        lastPmDate: "2024-08-15",
        nextPmDue: "2024-11-13",
        status: "OPERATIONAL",
      },
      {
        equipmentCode: "EQ-CRANE-01",
        equipmentName: "Overhead EOT Crane 10T",
        equipmentType: "UTILITY",
        plantId: karPlant.id,
        manufacturer: "ElectroMech",
        model: "EM 10T Single Girder",
        serialNumber: "EM-2017-10T-33445",
        purchaseDate: "2017-08-20",
        installationDate: "2017-09-10",
        warrantyExpiry: "2022-08-19",
        pmFrequencyDays: 90,
        lastPmDate: "2024-09-01",
        nextPmDue: "2024-11-30",
        status: "OPERATIONAL",
      },
      {
        equipmentCode: "EQ-COMPRESSOR-01",
        equipmentName: "Screw Air Compressor 200CFM",
        equipmentType: "UTILITY",
        plantId: karPlant.id,
        manufacturer: "Atlas Copco",
        model: "GA 37+ VSD",
        serialNumber: "AC-2019-GA37-55667",
        purchaseDate: "2019-11-10",
        installationDate: "2019-11-25",
        warrantyExpiry: "2024-11-09",
        pmFrequencyDays: 30,
        lastPmDate: "2024-10-20",
        nextPmDue: "2024-11-19",
        status: "OPERATIONAL",
      },
    ]);

    // =====================================================
    // 15. CHART OF ACCOUNTS
    // =====================================================
    console.log("1️⃣5️⃣ Seeding Chart of Accounts...");
    
    await seedIfEmpty(tx, chartOfAccounts, "chartOfAccounts", [
      { accountCode: "1000", accountName: "Assets", accountType: "ASSET", level: 1, isGroup: true, isSystemAccount: true },
      { accountCode: "1100", accountName: "Fixed Assets", accountType: "ASSET", level: 2, isGroup: true },
      { accountCode: "1200", accountName: "Current Assets", accountType: "ASSET", level: 2, isGroup: true },
      { accountCode: "1110", accountName: "Land & Building", accountType: "ASSET", level: 3, isGroup: false },
      { accountCode: "1120", accountName: "Plant & Machinery", accountType: "ASSET", level: 3, isGroup: false },
      { accountCode: "1130", accountName: "Dies & Tools", accountType: "ASSET", level: 3, isGroup: false },
      { accountCode: "1140", accountName: "Vehicles", accountType: "ASSET", level: 3, isGroup: false },
      { accountCode: "1150", accountName: "Office Equipment", accountType: "ASSET", level: 3, isGroup: false },
      { accountCode: "1210", accountName: "Cash in Hand", accountType: "ASSET", level: 3, isGroup: false },
      { accountCode: "1220", accountName: "Bank Accounts", accountType: "ASSET", level: 3, isGroup: false },
      { accountCode: "1230", accountName: "Accounts Receivable", accountType: "ASSET", level: 3, isGroup: false },
      { accountCode: "1240", accountName: "Inventory - Raw Materials", accountType: "ASSET", level: 3, isGroup: false },
      { accountCode: "1250", accountName: "Inventory - WIP", accountType: "ASSET", level: 3, isGroup: false },
      { accountCode: "1260", accountName: "Inventory - Finished Goods", accountType: "ASSET", level: 3, isGroup: false },
      { accountCode: "1270", accountName: "Advance to Suppliers", accountType: "ASSET", level: 3, isGroup: false },
      { accountCode: "1280", accountName: "GST Input Credit", accountType: "ASSET", level: 3, isGroup: false },
      { accountCode: "2000", accountName: "Liabilities", accountType: "LIABILITY", level: 1, isGroup: true, isSystemAccount: true },
      { accountCode: "2100", accountName: "Current Liabilities", accountType: "LIABILITY", level: 2, isGroup: true },
      { accountCode: "2200", accountName: "Long Term Liabilities", accountType: "LIABILITY", level: 2, isGroup: true },
      { accountCode: "2110", accountName: "Accounts Payable", accountType: "LIABILITY", level: 3, isGroup: false },
      { accountCode: "2120", accountName: "GST Output Payable", accountType: "LIABILITY", level: 3, isGroup: false },
      { accountCode: "2130", accountName: "TDS Payable", accountType: "LIABILITY", level: 3, isGroup: false },
      { accountCode: "2140", accountName: "Advance from Customers", accountType: "LIABILITY", level: 3, isGroup: false },
      { accountCode: "2150", accountName: "Salaries Payable", accountType: "LIABILITY", level: 3, isGroup: false },
      { accountCode: "2210", accountName: "Bank Loans", accountType: "LIABILITY", level: 3, isGroup: false },
      { accountCode: "2220", accountName: "Term Loans", accountType: "LIABILITY", level: 3, isGroup: false },
      { accountCode: "3000", accountName: "Equity", accountType: "EQUITY", level: 1, isGroup: true, isSystemAccount: true },
      { accountCode: "3100", accountName: "Share Capital", accountType: "EQUITY", level: 2, isGroup: false },
      { accountCode: "3200", accountName: "Retained Earnings", accountType: "EQUITY", level: 2, isGroup: false },
      { accountCode: "3300", accountName: "Current Year Profit/Loss", accountType: "EQUITY", level: 2, isGroup: false },
      { accountCode: "4000", accountName: "Revenue", accountType: "REVENUE", level: 1, isGroup: true, isSystemAccount: true },
      { accountCode: "4100", accountName: "Sales - Forgings", accountType: "REVENUE", level: 2, isGroup: false },
      { accountCode: "4200", accountName: "Sales - Machined Parts", accountType: "REVENUE", level: 2, isGroup: false },
      { accountCode: "4300", accountName: "Job Work Income", accountType: "REVENUE", level: 2, isGroup: false },
      { accountCode: "4400", accountName: "Scrap Sales", accountType: "REVENUE", level: 2, isGroup: false },
      { accountCode: "4500", accountName: "Other Income", accountType: "REVENUE", level: 2, isGroup: false },
      { accountCode: "5000", accountName: "Expenses", accountType: "EXPENSE", level: 1, isGroup: true, isSystemAccount: true },
      { accountCode: "5100", accountName: "Direct Materials", accountType: "EXPENSE", level: 2, isGroup: true },
      { accountCode: "5200", accountName: "Direct Labor", accountType: "EXPENSE", level: 2, isGroup: true },
      { accountCode: "5300", accountName: "Manufacturing Overhead", accountType: "EXPENSE", level: 2, isGroup: true },
      { accountCode: "5400", accountName: "Administrative Expenses", accountType: "EXPENSE", level: 2, isGroup: true },
      { accountCode: "5500", accountName: "Selling Expenses", accountType: "EXPENSE", level: 2, isGroup: true },
      { accountCode: "5110", accountName: "Raw Material Consumption", accountType: "EXPENSE", level: 3, isGroup: false },
      { accountCode: "5120", accountName: "Consumables", accountType: "EXPENSE", level: 3, isGroup: false },
      { accountCode: "5210", accountName: "Wages - Production", accountType: "EXPENSE", level: 3, isGroup: false },
      { accountCode: "5220", accountName: "Overtime", accountType: "EXPENSE", level: 3, isGroup: false },
      { accountCode: "5310", accountName: "Power & Fuel", accountType: "EXPENSE", level: 3, isGroup: false },
      { accountCode: "5320", accountName: "Repairs & Maintenance", accountType: "EXPENSE", level: 3, isGroup: false },
      { accountCode: "5330", accountName: "Depreciation", accountType: "EXPENSE", level: 3, isGroup: false },
      { accountCode: "5340", accountName: "Die Amortization", accountType: "EXPENSE", level: 3, isGroup: false },
      { accountCode: "5410", accountName: "Salaries - Admin", accountType: "EXPENSE", level: 3, isGroup: false },
      { accountCode: "5420", accountName: "Office Expenses", accountType: "EXPENSE", level: 3, isGroup: false },
      { accountCode: "5510", accountName: "Freight Outward", accountType: "EXPENSE", level: 3, isGroup: false },
      { accountCode: "5520", accountName: "Commission", accountType: "EXPENSE", level: 3, isGroup: false },
    ]);

    // =====================================================
    // 21. DOCUMENT SERIES
    // =====================================================
    console.log("2️⃣1️⃣ Seeding Document Series...");
    
    await seedIfEmpty(tx, documentSeries, "documentSeries", [
      { plantId: karPlant.id, documentType: "PO", prefix: "PO-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: karPlant.id, documentType: "SO", prefix: "SO-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: karPlant.id, documentType: "WO", prefix: "WO-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: karPlant.id, documentType: "GRN", prefix: "GRN-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: karPlant.id, documentType: "INV", prefix: "INV-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: karPlant.id, documentType: "JC", prefix: "JC-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: karPlant.id, documentType: "NCR", prefix: "NCR-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: karPlant.id, documentType: "TC", prefix: "TC-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: karPlant.id, documentType: "DN", prefix: "DN-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: karPlant.id, documentType: "MWO", prefix: "MWO-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: mhPlant.id, documentType: "PO", prefix: "PO-MH-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: mhPlant.id, documentType: "SO", prefix: "SO-MH-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: mhPlant.id, documentType: "WO", prefix: "WO-MH-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: mhPlant.id, documentType: "GRN", prefix: "GRN-MH-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
      { plantId: mhPlant.id, documentType: "INV", prefix: "INV-MH-", numberLength: 6, currentNumber: 0, fiscalYearId: fiscalYear.id, resetOnNewYear: true },
    ]);

    // =====================================================
    // VERIFICATION
    // =====================================================
    console.log("\n📊 Verifying seeded data...");
    
    const verification = {
      plants: (await tx.select().from(plants)).length,
      departments: (await tx.select().from(departments)).length,
      workCenters: (await tx.select().from(workCenters)).length,
      warehouses: (await tx.select().from(warehouses)).length,
      storageLocations: (await tx.select().from(storageLocations)).length,
      materialGrades: (await tx.select().from(materialGrades)).length,
      hsnCodes: (await tx.select().from(hsnCodes)).length,
      parties: (await tx.select().from(parties)).length,
      employees: (await tx.select().from(employees)).length,
      products: (await tx.select().from(products)).length,
      dies: (await tx.select().from(dies)).length,
      billOfMaterials: (await tx.select().from(billOfMaterials)).length,
      routingOperations: (await tx.select().from(routingOperations)).length,
      inspectionCharacteristics: (await tx.select().from(inspectionCharacteristics)).length,
      customerProductSettings: (await tx.select().from(customerProductSettings)).length,
      equipment: (await tx.select().from(equipment)).length,
      chartOfAccounts: (await tx.select().from(chartOfAccounts)).length,
      documentSeries: (await tx.select().from(documentSeries)).length,
      currencies: (await tx.select().from(currencies)).length,
      exchangeRates: (await tx.select().from(exchangeRates)).length,
      fiscalYears: (await tx.select().from(fiscalYears)).length,
      systemSettings: (await tx.select().from(systemSettings)).length,
    };

    const expectedCounts = {
      plants: 2,
      departments: 12,
      workCenters: 28,
      warehouses: 8,
      storageLocations: 70,
      materialGrades: 7,
      hsnCodes: 7,
      parties: 10,
      employees: 10,
      products: 10,
      dies: 10,
      billOfMaterials: 12,
      routingOperations: 32,
      inspectionCharacteristics: 39,
      customerProductSettings: 10,
      equipment: 7,
      chartOfAccounts: 54,
      documentSeries: 15,
      currencies: 4,
      exchangeRates: 3,
      fiscalYears: 2,
      systemSettings: 12,
    };

    console.log("\n=== Verification Results ===");
    let allPassed = true;
    for (const [table, expected] of Object.entries(expectedCounts)) {
      const actual = verification[table as keyof typeof verification];
      const status = actual >= expected ? "✓" : "✗";
      if (actual < expected) allPassed = false;
      console.log(`   ${status} ${table}: ${actual} (expected >= ${expected})`);
    }

    if (!allPassed) {
      throw new Error("Verification failed: Some tables have fewer records than expected");
    }

    console.log("\n✅ ============================================");
    console.log("✅ MASTER DATA SEEDING COMPLETED SUCCESSFULLY!");
    console.log("✅ ============================================\n");
    
    console.log("📊 Summary:");
    console.log("   • 2 Plants (Karnataka HQ + Maharashtra)");
    console.log("   • 12 Departments (6 per plant)");
    console.log("   • 28 Work Centers (14 per plant)");
    console.log("   • 8 Warehouses with 70 storage bins");
    console.log("   • 7 Material Grades with chemistry specs");
    console.log("   • 7 HSN Codes");
    console.log("   • 10 Parties (5 Suppliers + 5 Customers)");
    console.log("   • 10 Employees");
    console.log("   • 10 Products (Enriched Forged Components with chemistry, dimensions, heat treatment)");
    console.log("   • 10 Dies");
    console.log("   • 12 BOM Lines (for 5 products)");
    console.log("   • 32 Routing Operations (5-7 ops per product for 5 products)");
    console.log("   • 39 Inspection Characteristics (6-10 per product for 5 products)");
    console.log("   • 10 Customer Product Settings (PPAP status, pricing)");
    console.log("   • 7 Equipment items for CMMS");
    console.log("   • 54 Chart of Accounts entries");
    console.log("   • 15 Document Series");
    console.log("   • 4 Currencies with 3 exchange rates");
    console.log("   • 2 Fiscal Years");
    console.log("   • 12 System Settings");
  });
}

seedMasterData()
  .then(() => {
    console.log("\n🎉 Database seeding script completed!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Error during seeding:", error);
    console.error("\n⚠️  Transaction rolled back - no partial data was saved.");
    process.exit(1);
  });
