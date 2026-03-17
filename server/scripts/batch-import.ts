import { db } from "../db";
import { parties, materialGrades, products } from "@shared/schema";
import {
  getVB6Customers,
  getVB6Grades,
  getVB6Products,
  mapCustomerToParty,
  mapGradeToMaterialGrade,
  mapProductToProduct,
} from "../lib/legacy-import";

async function batchImport() {
  console.log("=== VB6 Legacy Data Batch Import ===\n");

  // Step 1: Import Customers
  console.log("Step 1: Importing customers/parties...");
  const vb6Customers = getVB6Customers();
  console.log(`  Found ${vb6Customers.length} customers in VB6 database`);

  let partyImported = 0;
  let partySkipped = 0;
  let partyErrors: string[] = [];
  const seenPartyCodes = new Set<string>();

  const partyBatch: any[] = [];
  for (const customer of vb6Customers) {
    try {
      const partyData = mapCustomerToParty(customer);
      if (!partyData.partyCode || !partyData.partyName) {
        partySkipped++;
        continue;
      }
      if (seenPartyCodes.has(partyData.partyCode)) {
        partySkipped++;
        continue;
      }
      seenPartyCodes.add(partyData.partyCode);
      partyBatch.push(partyData);
    } catch (e: any) {
      partyErrors.push(`${customer.cf_custcode}: ${e.message}`);
    }
  }

  // Insert in batches of 100
  for (let i = 0; i < partyBatch.length; i += 100) {
    const batch = partyBatch.slice(i, i + 100);
    try {
      await db.insert(parties).values(batch);
      partyImported += batch.length;
    } catch (e: any) {
      // Try one by one for this batch
      for (const item of batch) {
        try {
          await db.insert(parties).values(item);
          partyImported++;
        } catch (e2: any) {
          partyErrors.push(`${item.partyCode}: ${e2.message}`);
        }
      }
    }
    if ((i + 100) % 500 === 0) {
      console.log(`  ...inserted ${Math.min(i + 100, partyBatch.length)}/${partyBatch.length}`);
    }
  }
  console.log(`  Imported: ${partyImported}, Skipped: ${partySkipped}, Errors: ${partyErrors.length}`);
  if (partyErrors.length > 0) {
    console.log(`  First 5 errors: ${partyErrors.slice(0, 5).join("; ")}`);
  }

  // Step 2: Import Material Grades
  console.log("\nStep 2: Importing material grades...");
  const vb6Grades = getVB6Grades();
  console.log(`  Found ${vb6Grades.length} grades in VB6 database`);

  let gradeImported = 0;
  let gradeSkipped = 0;
  let gradeErrors: string[] = [];
  const seenGradeCodes = new Set<string>();

  const gradeBatch: any[] = [];
  for (const grade of vb6Grades) {
    try {
      const gradeData = mapGradeToMaterialGrade(grade);
      if (!gradeData.gradeCode || !gradeData.gradeName) {
        gradeSkipped++;
        continue;
      }
      if (seenGradeCodes.has(gradeData.gradeCode)) {
        gradeSkipped++;
        continue;
      }
      seenGradeCodes.add(gradeData.gradeCode);
      gradeBatch.push(gradeData);
    } catch (e: any) {
      gradeErrors.push(`${grade.CF_GRADE}: ${e.message}`);
    }
  }

  for (let i = 0; i < gradeBatch.length; i += 100) {
    const batch = gradeBatch.slice(i, i + 100);
    try {
      await db.insert(materialGrades).values(batch);
      gradeImported += batch.length;
    } catch (e: any) {
      for (const item of batch) {
        try {
          await db.insert(materialGrades).values(item);
          gradeImported++;
        } catch (e2: any) {
          gradeErrors.push(`${item.gradeCode}: ${e2.message}`);
        }
      }
    }
  }
  console.log(`  Imported: ${gradeImported}, Skipped: ${gradeSkipped}, Errors: ${gradeErrors.length}`);
  if (gradeErrors.length > 0) {
    console.log(`  First 5 errors: ${gradeErrors.slice(0, 5).join("; ")}`);
  }

  // Step 3: Import Products
  console.log("\nStep 3: Importing products...");
  const vb6Products = getVB6Products();
  console.log(`  Found ${vb6Products.length} products in VB6 database`);

  // Build lookup maps from the just-imported data
  const allParties = await db.select({ id: parties.id, partyCode: parties.partyCode, legacyCode: parties.legacyCode }).from(parties);
  const allGrades = await db.select({ id: materialGrades.id, gradeCode: materialGrades.gradeCode, legacyGradeCode: materialGrades.legacyGradeCode }).from(materialGrades);

  const partyLookup = new Map<string, string>();
  for (const p of allParties) {
    if (p.legacyCode) partyLookup.set(p.legacyCode, p.id);
    partyLookup.set(p.partyCode, p.id);
  }

  const gradeLookup = new Map<string, string>();
  for (const g of allGrades) {
    if (g.legacyGradeCode) gradeLookup.set(g.legacyGradeCode, g.id);
    gradeLookup.set(g.gradeCode, g.id);
  }

  let productImported = 0;
  let productSkipped = 0;
  let productErrors: string[] = [];
  const seenPartNumbers = new Set<string>();

  const productBatch: any[] = [];
  for (const product of vb6Products) {
    try {
      const productData = mapProductToProduct(product, partyLookup, gradeLookup);
      if (!productData.partNumber || !productData.partName) {
        productSkipped++;
        continue;
      }
      if (seenPartNumbers.has(productData.partNumber)) {
        productSkipped++;
        continue;
      }
      seenPartNumbers.add(productData.partNumber);
      productBatch.push(productData);
    } catch (e: any) {
      productErrors.push(`${product.CF_PARTNO}: ${e.message}`);
    }
  }

  console.log(`  Prepared ${productBatch.length} unique products for import`);

  for (let i = 0; i < productBatch.length; i += 200) {
    const batch = productBatch.slice(i, i + 200);
    try {
      await db.insert(products).values(batch);
      productImported += batch.length;
    } catch (e: any) {
      for (const item of batch) {
        try {
          await db.insert(products).values(item);
          productImported++;
        } catch (e2: any) {
          productErrors.push(`${item.partNumber}: ${e2.message}`);
        }
      }
    }
    if ((i + 200) % 2000 === 0 || i + 200 >= productBatch.length) {
      console.log(`  ...inserted ${Math.min(i + 200, productBatch.length)}/${productBatch.length}`);
    }
  }
  console.log(`  Imported: ${productImported}, Skipped: ${productSkipped}, Errors: ${productErrors.length}`);
  if (productErrors.length > 0) {
    console.log(`  First 10 errors: ${productErrors.slice(0, 10).join("; ")}`);
  }

  console.log("\n=== Import Complete ===");
  console.log(`Parties: ${partyImported}`);
  console.log(`Material Grades: ${gradeImported}`);
  console.log(`Products: ${productImported}`);
}

batchImport()
  .then(() => {
    console.log("\nDone!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Import failed:", err);
    process.exit(1);
  });
