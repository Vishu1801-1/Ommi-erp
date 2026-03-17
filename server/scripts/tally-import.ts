import { db } from "../db";
import { parties } from "@shared/schema";
import { eq } from "drizzle-orm";
import {
  getTallyCustomers,
  getTallySuppliers,
  mapTallyCustomerToParty,
  mapTallySupplierToParty,
} from "../lib/legacy-import";

async function tallyImport() {
  console.log("=== Tally Data Import ===\n");

  const existingParties = await db.select({
    id: parties.id,
    partyName: parties.partyName,
    partyCode: parties.partyCode,
    gstin: parties.gstin,
    isCustomer: parties.isCustomer,
    isSupplier: parties.isSupplier,
  }).from(parties);

  const gstinMap = new Map<string, typeof existingParties[0]>();
  const nameMap = new Map<string, typeof existingParties[0]>();
  const existingCodes = new Set(existingParties.map(p => p.partyCode));

  for (const party of existingParties) {
    if (party.gstin) gstinMap.set(party.gstin, party);
    nameMap.set(party.partyName.toLowerCase(), party);
  }

  // Step 1: Tally Sales (Customers)
  console.log("Step 1: Importing Tally Sales Register customers...");
  const tallyCustomers = getTallyCustomers();
  console.log(`  Found ${tallyCustomers.length} unique customers in Tally Sales Register`);

  let newCustomers = 0;
  let updatedCustomers = 0;
  let skipped = 0;

  for (const customer of tallyCustomers) {
    if (!customer.name) { skipped++; continue; }

    let existing = customer.gstin ? gstinMap.get(customer.gstin) : undefined;
    if (!existing) existing = nameMap.get(customer.name.toLowerCase());

    if (existing) {
      // Update with GSTIN/PAN if missing
      const updates: any = {};
      if (!existing.gstin && customer.gstin) updates.gstin = customer.gstin;
      if (Object.keys(updates).length > 0) {
        await db.update(parties).set(updates).where(eq(parties.id, existing.id));
        updatedCustomers++;
      } else {
        skipped++;
      }
    } else {
      const partyData = mapTallyCustomerToParty(customer, existingCodes);
      try {
        await db.insert(parties).values(partyData);
        newCustomers++;
      } catch (e: any) {
        console.log(`  Error: ${customer.name}: ${e.message}`);
      }
    }
  }
  console.log(`  New: ${newCustomers}, Updated: ${updatedCustomers}, Skipped: ${skipped}`);

  // Step 2: Tally Purchase (Suppliers)
  console.log("\nStep 2: Importing Tally Purchase Register suppliers...");
  const tallySuppliers = getTallySuppliers();
  console.log(`  Found ${tallySuppliers.length} unique suppliers in Tally Purchase Register`);

  // Refresh lookup maps
  const refreshedParties = await db.select({
    id: parties.id,
    partyName: parties.partyName,
    partyCode: parties.partyCode,
    gstin: parties.gstin,
    isSupplier: parties.isSupplier,
  }).from(parties);
  
  const gstinMap2 = new Map<string, typeof refreshedParties[0]>();
  const nameMap2 = new Map<string, typeof refreshedParties[0]>();
  const existingCodes2 = new Set(refreshedParties.map(p => p.partyCode));

  for (const party of refreshedParties) {
    if (party.gstin) gstinMap2.set(party.gstin, party);
    nameMap2.set(party.partyName.toLowerCase(), party);
  }

  let newSuppliers = 0;
  let updatedSuppliers = 0;
  let skippedSuppliers = 0;

  for (const supplier of tallySuppliers) {
    if (!supplier.name) { skippedSuppliers++; continue; }

    let existing = supplier.gstin ? gstinMap2.get(supplier.gstin) : undefined;
    if (!existing) existing = nameMap2.get(supplier.name.toLowerCase());

    if (existing) {
      const updates: any = {};
      if (!existing.gstin && supplier.gstin) updates.gstin = supplier.gstin;
      if (!existing.isSupplier) updates.isSupplier = true;
      if (Object.keys(updates).length > 0) {
        await db.update(parties).set(updates).where(eq(parties.id, existing.id));
        updatedSuppliers++;
      } else {
        skippedSuppliers++;
      }
    } else {
      const partyData = mapTallySupplierToParty(supplier, existingCodes2);
      try {
        await db.insert(parties).values(partyData);
        newSuppliers++;
      } catch (e: any) {
        console.log(`  Error: ${supplier.name}: ${e.message}`);
      }
    }
  }
  console.log(`  New: ${newSuppliers}, Updated: ${updatedSuppliers}, Skipped: ${skippedSuppliers}`);

  // Final count
  const finalCount = await db.select({ id: parties.id }).from(parties);
  console.log(`\n=== Tally Import Complete ===`);
  console.log(`Total parties in database: ${finalCount.length}`);
}

tallyImport()
  .then(() => { console.log("\nDone!"); process.exit(0); })
  .catch((err) => { console.error("Tally import failed:", err); process.exit(1); });
