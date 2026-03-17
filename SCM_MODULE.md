# Supply Chain Management (SCM) - Procurement Module Specification

## Overview

The SCM Module manages all procurement activities for Ommi Forge, from purchase requisitions through supplier payments. It handles domestic and import purchases, job work (outsourced processing), rate contracts, and full India GST/TDS compliance.

**Key Characteristics:**
- Configurable master data (suppliers, categories, terms, approval rules)
- Multi-level approval workflows with anti-corruption controls
- Full India tax compliance (GST, TDS, E-Way Bill, E-Invoice)
- Supplier performance management with scorecards
- Integration with WMS, QMS, MES, and Finance

**Design Principle:** Master data is fully configurable. Transactions follow strict approval and audit rules with complete traceability.

---

## 1. Master Data (Configurable)

### 1.1 Suppliers

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Supplier code (auto or manual) |
| name | String | Legal name |
| tradeName | String | Trading name (if different) |
| supplierType | Enum | MATERIAL, SERVICE, BOTH |
| categoryId | UUID | Supplier category |
| status | Enum | ACTIVE, INACTIVE, BLOCKED, PENDING_APPROVAL |
| gstin | String | GST registration number |
| pan | String | PAN number |
| msmeNumber | String | MSME registration (if applicable) |
| msmeCategory | Enum | MICRO, SMALL, MEDIUM, NA |
| address | JSONB | Registered address |
| contactPerson | String | Primary contact |
| phone | String | Phone number |
| email | String | Email address |
| website | String | Website URL |
| paymentTermsId | UUID | Default payment terms |
| deliveryTermsId | UUID | Default delivery terms |
| currency | String | Default currency (INR) |
| creditLimit | Decimal | Credit limit |
| creditDays | Integer | Credit period (120-160 days) |
| bankDetails | JSONB | Bank account details |
| taxDeductionType | Enum | TDS_194C, TDS_194Q, NONE |
| isPreferred | Boolean | Preferred supplier flag |
| isBlacklisted | Boolean | Blacklisted flag |
| blacklistReason | Text | Reason for blacklisting |
| rating | Decimal | Overall rating (0-100) |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

**Supplier Address (JSONB):**
```json
{
  "line1": "123 Industrial Area",
  "line2": "Phase 2",
  "city": "Bangalore",
  "state": "Karnataka",
  "stateCode": "29",
  "pincode": "560001",
  "country": "India"
}
```

**Bank Details (JSONB):**
```json
{
  "bankName": "HDFC Bank",
  "branch": "MG Road",
  "accountNumber": "XXXX1234",
  "ifscCode": "HDFC0001234",
  "accountType": "CURRENT"
}
```

---

### 1.2 Supplier Categories

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Category code |
| name | String | Category name |
| description | String | Description |
| parentId | UUID | Parent category (for hierarchy) |
| approvalRuleId | UUID | Default approval rule |
| isActive | Boolean | Active status |

**Default Categories:**

| Code | Name | Examples |
|------|------|----------|
| STEEL | Steel Suppliers | Tata Steel, SAIL, JSW |
| CONSUMABLES | Consumables | Oils, lubricants, wheels |
| SERVICES | Service Providers | Heat treatment, plating |
| TOOLING | Tooling Suppliers | Die makers, fixtures |
| LOGISTICS | Logistics | Transporters |
| UTILITIES | Utilities | Electricity, water |
| CAPEX | Capital Equipment | Machines, infrastructure |

---

### 1.3 Supplier Documents

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| supplierId | UUID | Supplier reference |
| documentType | Enum | Document type |
| documentNumber | String | Document/certificate number |
| issueDate | Date | Issue date |
| expiryDate | Date | Expiry date |
| filePath | String | Uploaded file path |
| status | Enum | VALID, EXPIRED, PENDING |
| verifiedBy | UUID | Verified by user |
| verifiedAt | Timestamp | Verification date |

**Document Types:**

| Type | Required | Has Expiry |
|------|----------|------------|
| GST_CERTIFICATE | Yes | No |
| PAN_CARD | Yes | No |
| MSME_CERTIFICATE | If applicable | Yes |
| ISO_CERTIFICATE | If applicable | Yes |
| IATF_CERTIFICATE | If applicable | Yes |
| BANK_DETAILS | Yes | No |
| COMPANY_PROFILE | Optional | No |
| CANCELLED_CHEQUE | Yes | No |
| TRADE_LICENSE | Optional | Yes |

#### Document Renewal Alerts

System automatically monitors document expiry and generates alerts:

| Days Before Expiry | Alert Level | Action |
|-------------------|-------------|--------|
| 90 days | Info | Email to buyer |
| 60 days | Warning | Dashboard alert |
| 30 days | Critical | Block new POs |
| 0 days (Expired) | Block | Supplier status → INACTIVE |

**Document Renewal Workflow:**
```
Daily Job: Check Document Expiry
        ↓
FOR EACH Supplier Document:
  IF expiryDate - TODAY <= 90 days:
    Create Alert
    
  IF expiryDate - TODAY <= 30 days:
    Block new PO creation for supplier
    Alert: "Supplier [Name] has expiring/expired documents"
    
  IF expiryDate < TODAY:
    Status = EXPIRED
    Supplier status → INACTIVE (if critical doc)
    Block all transactions
        ↓
Email notification to:
├── Buyer responsible for supplier
├── Procurement Manager
└── Supplier (request updated document)
```

---

### 1.4 Payment Terms

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Term code |
| name | String | Term name |
| days | Integer | Credit days |
| description | String | Description |
| isActive | Boolean | Active status |

**Default Payment Terms:**

| Code | Name | Days |
|------|------|------|
| NET30 | Net 30 Days | 30 |
| NET60 | Net 60 Days | 60 |
| NET90 | Net 90 Days | 90 |
| NET120 | Net 120 Days | 120 |
| NET150 | Net 150 Days | 150 |
| ADVANCE | 100% Advance | 0 |
| ADV20_BAL80 | 20% Advance, 80% on Delivery | 0 |
| COD | Cash on Delivery | 0 |

---

### 1.5 Delivery Terms

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Incoterm code |
| name | String | Term name |
| description | String | Description |
| freightPaidBy | Enum | SUPPLIER, BUYER |
| insurancePaidBy | Enum | SUPPLIER, BUYER |
| isActive | Boolean | Active status |

**Default Terms:**

| Code | Name | Freight | Insurance |
|------|------|---------|-----------|
| EXW | Ex Works | BUYER | BUYER |
| FOR | Free on Road | SUPPLIER | BUYER |
| CIF | Cost Insurance Freight | SUPPLIER | SUPPLIER |
| DDP | Delivered Duty Paid | SUPPLIER | SUPPLIER |

---

### 1.6 Approval Rules

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| name | String | Rule name |
| documentType | Enum | PR, PO, RFQ |
| conditionType | Enum | AMOUNT, CATEGORY, SUPPLIER_TYPE |
| minAmount | Decimal | Minimum amount |
| maxAmount | Decimal | Maximum amount |
| categoryId | UUID | Category (if condition) |
| approverLevels | JSONB | Approval hierarchy |
| isActive | Boolean | Active status |

**Approver Levels (JSONB):**
```json
{
  "levels": [
    {"level": 1, "role": "DEPT_HEAD", "required": true},
    {"level": 2, "role": "PLANT_HEAD", "required": true, "minAmount": 500000},
    {"level": 3, "role": "DIRECTOR", "required": true, "minAmount": 1000000}
  ]
}
```

**Phase 1 Rules (Current - All to Director):**

| Document | Approver | Notes |
|----------|----------|-------|
| Purchase Requisition | Director | All PRs regardless of amount |
| RFQ | No approval | Created by buyer |
| Quote Comparison | Director | Before supplier selection |
| Purchase Order | Director | All POs regardless of amount |
| PO Amendment | Director | Any change to approved PO |
| Invoice | Director | After 3-way match |

**Phase 1 Workflow:**
```
PR Created by Requisitioner
        ↓
Routes to: DIRECTOR
        ↓
Director Approves/Rejects
        ↓
If Approved: Buyer creates RFQ/PO
        ↓
PO Created by Buyer
        ↓
Routes to: DIRECTOR
        ↓
Director Approves/Rejects
        ↓
If Approved: Send to Supplier
```

**Phase 2 Rules (Future - Amount-Based):**

| Amount Range | Approvers |
|--------------|-----------|
| < ₹50,000 | Department Head |
| ₹50,000 - ₹5,00,000 | Dept Head → Plant Head |
| > ₹5,00,000 | Dept Head → Plant Head → Director |

**Phase 2 Additional Rules:**
- Category-based routing (CAPEX always to Director)
- New supplier → Additional approval
- Emergency PO → Post-facto Director review

---

### 1.7 Rate Contracts

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| contractNumber | String | Contract number |
| supplierId | UUID | Supplier |
| itemId | UUID | Item |
| rate | Decimal | Contracted rate |
| uom | String | Unit of measure |
| minQty | Decimal | Minimum order qty |
| maxQty | Decimal | Maximum qty (contract total) |
| consumedQty | Decimal | Qty ordered so far |
| validFrom | Date | Start date |
| validTo | Date | End date |
| paymentTermsId | UUID | Payment terms |
| deliveryTermsId | UUID | Delivery terms |
| leadTimeDays | Integer | Delivery lead time |
| status | Enum | DRAFT, ACTIVE, EXPIRED, CANCELLED |
| notes | Text | Terms and conditions |
| createdBy | UUID | Created by |
| approvedBy | UUID | Approved by |
| approvedAt | Timestamp | Approval date |

**Enhanced Rate Contract Features:**

#### Price Escalation Clauses

| Field | Type | Description |
|-------|------|-------------|
| escalationEnabled | Boolean | Price can be adjusted |
| escalationType | Enum | FIXED_PERCENTAGE, INDEX_LINKED, FORMULA |
| escalationPercentage | Decimal | Fixed % increase (if FIXED_PERCENTAGE) |
| priceIndexId | UUID | Linked price index (if INDEX_LINKED) |
| escalationFormula | Text | Custom formula (if FORMULA) |
| escalationFrequency | Enum | MONTHLY, QUARTERLY, ANNUALLY |
| lastEscalationDate | Date | When last adjusted |
| maxEscalationPercent | Decimal | Cap on total escalation |
| baseIndexValue | Decimal | Index value at contract start |
| currentIndexValue | Decimal | Current index value |

**Price Index Master:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| indexCode | String | Index identifier |
| indexName | String | Index name |
| indexSource | String | LME, SAIL, NMDC, Custom |
| commodity | String | Steel, Iron Ore, etc. |
| isActive | Boolean | Active status |

**Price Index Values:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| indexId | UUID | Price index |
| effectiveDate | Date | Date of value |
| indexValue | Decimal | Index value |
| percentChange | Decimal | Change from previous |
| source | String | Source document |

**Escalation Example:**
```
Contract Base Rate: ₹85/kg for SAE4140 bar
Escalation Type: INDEX_LINKED to SAIL Alloy Steel Index
Frequency: QUARTERLY
Base Index: 142.5 (contract start)
Current Index: 148.3
Escalation: (148.3 - 142.5) / 142.5 = 4.07%
Adjusted Rate: ₹85 × 1.0407 = ₹88.46/kg
```

#### Quantity-Based Pricing Tiers

| Field | Type | Description |
|-------|------|-------------|
| tierPricingEnabled | Boolean | Volume discounts apply |
| tiers | JSONB | Tier definitions |

**Tier Structure (JSONB):**
```json
{
  "tiers": [
    { "minQty": 0, "maxQty": 1000, "rate": 90.00, "discountPercent": 0 },
    { "minQty": 1001, "maxQty": 5000, "rate": 87.00, "discountPercent": 3.33 },
    { "minQty": 5001, "maxQty": 10000, "rate": 85.00, "discountPercent": 5.55 },
    { "minQty": 10001, "maxQty": null, "rate": 82.00, "discountPercent": 8.89 }
  ],
  "tierBasis": "CUMULATIVE" // or "PER_ORDER"
}
```

| Tier Basis | Meaning |
|------------|---------|
| CUMULATIVE | Discount based on total ordered since contract start |
| PER_ORDER | Discount based on quantity in current order |

#### Minimum Order Quantity Enforcement

| Field | Type | Description |
|-------|------|-------------|
| moqEnforced | Boolean | Block orders below MOQ |
| moqValue | Decimal | Minimum order quantity |
| moqUom | String | UOM for MOQ |
| moqWarningOnly | Boolean | Warn but allow (vs. block) |
| moqExceptionApprover | UUID | Who can override |

**MOQ Validation Rules:**
```
WHEN placing order against Rate Contract:
  IF orderQty < moqValue:
    IF moqEnforced AND NOT moqWarningOnly:
      BLOCK order, show error
    ELSE IF moqWarningOnly:
      SHOW warning, require acknowledgment
    ELSE:
      Allow with exception approval
```

#### Performance-Based Bonus/Penalty Clauses

| Field | Type | Description |
|-------|------|-------------|
| performanceClausesEnabled | Boolean | Bonus/penalty active |
| performanceClauses | JSONB | Clause definitions |

**Performance Clauses (JSONB):**
```json
{
  "onTimeDelivery": {
    "targetPercent": 95,
    "measurementPeriod": "QUARTERLY",
    "bonusRate": 2.0,
    "penaltyRate": 2.5,
    "bonusThreshold": 98,
    "penaltyThreshold": 90,
    "maxBonusPercent": 5.0,
    "maxPenaltyPercent": 10.0
  },
  "qualityRejection": {
    "targetPPM": 500,
    "measurementPeriod": "QUARTERLY",
    "penaltyPerPPM": 0.01,
    "penaltyThreshold": 1000,
    "maxPenaltyPercent": 5.0
  },
  "quantityCommitment": {
    "minQuarterlyQty": 5000,
    "shortfallPenaltyPercent": 3.0,
    "excessBonusPercent": 1.0
  }
}
```

**Performance Settlement:**

| Metric | Target | Actual | Variance | Settlement |
|--------|--------|--------|----------|------------|
| OTD | 95% | 92% | -3% | Penalty 2.5% on contract value |
| Quality | <500 PPM | 750 PPM | +250 PPM | Penalty 2.5% |
| Quantity | 5,000 kg | 4,200 kg | -800 kg | Penalty 3% |

---

### 1.10 Job Work / Subcontracting Master

**In Plain English:**
When Ommi Forge sends material to an external party for processing (heat treatment, surface coating, machining), we need to track the material sent, process done, and material returned - maintaining full heat number traceability.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| jobWorkerId | UUID | Subcontractor (from Suppliers with type=JOB_WORKER) |
| processType | Enum | HEAT_TREATMENT, SURFACE_COATING, MACHINING, TESTING, OTHER |
| processName | String | Specific process name |
| rate | Decimal | Rate per unit |
| rateUom | Enum | PER_KG, PER_PIECE, PER_LOT |
| typicalLeadDays | Integer | Normal turnaround time |
| qualityCertRequired | Boolean | Supplier must provide TC |
| reInspectionRequired | Boolean | QC check on return |
| isActive | Boolean | Active status |

**Job Worker Capabilities:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| jobWorkerId | UUID | Job worker supplier |
| processType | Enum | Process type |
| materialGrades | Text[] | Grades they can handle |
| maxLoadKg | Decimal | Max batch size |
| certifications | Text[] | NABL, ISO, etc. |
| approvalStatus | Enum | APPROVED, CONDITIONAL, PENDING |

---

### 1.8 Item Master (for Procurement)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Item code |
| name | String | Item name |
| description | Text | Description |
| categoryId | UUID | Item category |
| itemType | Enum | RAW_MATERIAL, CONSUMABLE, SERVICE, SPARE, CAPEX |
| hsnCode | String | HSN/SAC code |
| uom | String | Default UOM |
| gstRate | Decimal | GST rate (5, 12, 18, 28) |
| reorderLevel | Decimal | Reorder point |
| safetyStock | Decimal | Safety stock |
| leadTimeDays | Integer | Procurement lead time |
| preferredSupplierId | UUID | Preferred supplier |
| isActive | Boolean | Active status |

---

### 1.9 Reason Codes

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Reason code |
| name | String | Reason name |
| reasonType | Enum | REJECTION, AMENDMENT, CANCELLATION, RETURN |
| requiresApproval | Boolean | Needs approval |
| isActive | Boolean | Active status |

**Default Reason Codes:**

| Code | Name | Type |
|------|------|------|
| PRICE_HIGH | Price too high | REJECTION |
| QUALITY_ISSUE | Quality concerns | REJECTION |
| LEAD_TIME | Lead time not acceptable | REJECTION |
| QTY_CHANGE | Quantity requirement changed | AMENDMENT |
| RATE_CHANGE | Rate renegotiation | AMENDMENT |
| PROJECT_CANCEL | Project cancelled | CANCELLATION |
| DUPLICATE | Duplicate order | CANCELLATION |
| DEFECTIVE | Defective goods | RETURN |
| WRONG_ITEM | Wrong item received | RETURN |

---

## 2. Transaction Documents

### 2.1 Purchase Requisition (PR)

**Header:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| prNumber | String | PR number (auto) |
| prDate | Date | Requisition date |
| requestedBy | UUID | Requester |
| departmentId | UUID | Department |
| requiredDate | Date | Required by date |
| priority | Enum | NORMAL, URGENT, CRITICAL |
| status | Enum | DRAFT, PENDING_APPROVAL, APPROVED, REJECTED, CONVERTED |
| totalAmount | Decimal | Estimated total |
| notes | Text | Notes/justification |
| approvalHistory | JSONB | Approval trail |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Updated date |

**Lines:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| prId | UUID | Header reference |
| lineNumber | Integer | Line sequence |
| itemId | UUID | Item |
| description | String | Item description |
| quantity | Decimal | Required quantity |
| uom | String | Unit of measure |
| estimatedRate | Decimal | Estimated rate |
| estimatedAmount | Decimal | Estimated amount |
| suggestedSupplierId | UUID | Suggested supplier |
| productId | UUID | For which product (if MTO) |
| gradeId | UUID | Required material grade |
| chemistrySpecRequired | Boolean | Chemistry must match product spec |
| chemistrySpec | JSONB | Copy of product chemistry specification |
| notes | Text | Line notes |

**Chemistry Specification in PR (JSONB):**
```json
{
  "gradeCode": "SAE4140",
  "forProduct": "PRD-SFT-001",
  "elements": [
    {"code": "C", "min": 0.38, "max": 0.43, "mandatory": true},
    {"code": "Mn", "min": 0.75, "max": 1.00, "mandatory": true},
    {"code": "Cr", "min": 0.80, "max": 1.10, "mandatory": true},
    {"code": "Mo", "min": 0.15, "max": 0.25, "mandatory": true},
    {"code": "S", "min": null, "max": 0.040, "mandatory": true},
    {"code": "P", "min": null, "max": 0.035, "mandatory": true}
  ]
}
```

**Note:** When PR is generated from MRP for a specific product, the chemistry spec is automatically copied from the product's required chemistry. Procurement must source material that meets these specifications.

---

### 2.2 Request for Quotation (RFQ)

**Header:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| rfqNumber | String | RFQ number |
| rfqDate | Date | RFQ date |
| prId | UUID | Source PR (optional) |
| title | String | RFQ title |
| description | Text | Description/scope |
| responseDeadline | Timestamp | Quote submission deadline |
| status | Enum | DRAFT, SENT, CLOSED, CANCELLED |
| isBlindBidding | Boolean | Hide supplier names from approver |
| minimumQuotes | Integer | Minimum quotes required |
| createdBy | UUID | Created by |
| closedBy | UUID | Closed by |
| closedAt | Timestamp | Closed date |

**Lines:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| rfqId | UUID | Header reference |
| lineNumber | Integer | Line sequence |
| itemId | UUID | Item |
| description | String | Description |
| quantity | Decimal | Required quantity |
| uom | String | Unit of measure |
| specifications | Text | Technical specs |

**RFQ Suppliers:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| rfqId | UUID | RFQ reference |
| supplierId | UUID | Supplier |
| sentAt | Timestamp | When sent |
| respondedAt | Timestamp | When responded |
| status | Enum | SENT, RECEIVED, NO_RESPONSE, DECLINED |

---

### 2.3 Supplier Quotation

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| quotationNumber | String | Supplier's quote number |
| rfqId | UUID | RFQ reference |
| supplierId | UUID | Supplier |
| quotationDate | Date | Quote date |
| validUntil | Date | Quote validity |
| deliveryDays | Integer | Delivery lead time |
| paymentTermsId | UUID | Payment terms offered |
| deliveryTermsId | UUID | Delivery terms |
| totalAmount | Decimal | Total quoted amount |
| gstAmount | Decimal | GST amount |
| grandTotal | Decimal | Grand total |
| notes | Text | Terms and conditions |
| status | Enum | RECEIVED, UNDER_REVIEW, SELECTED, REJECTED |
| receivedBy | UUID | Received by |
| receivedAt | Timestamp | Received time |

**Quotation Lines:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| quotationId | UUID | Header reference |
| rfqLineId | UUID | RFQ line reference |
| lineNumber | Integer | Line sequence |
| itemId | UUID | Item |
| quantity | Decimal | Quoted quantity |
| uom | String | Unit of measure |
| unitRate | Decimal | Rate per unit |
| gstRate | Decimal | GST % |
| gstAmount | Decimal | GST amount |
| totalAmount | Decimal | Line total |
| deliveryDays | Integer | Delivery for this item |
| notes | Text | Line notes |

---

### 2.4 Quote Comparison

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| rfqId | UUID | RFQ reference |
| comparisonDate | Date | Comparison date |
| preparedBy | UUID | Prepared by |
| recommendation | Text | Recommendation notes |
| selectedQuotationId | UUID | Selected quotation |
| selectionReason | Text | Reason for selection |
| approvalStatus | Enum | PENDING, APPROVED, REJECTED |
| approvedBy | UUID | Approved by |
| approvedAt | Timestamp | Approval time |

---

### 2.5 Purchase Order (PO)

**Header:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| poNumber | String | PO number (auto) |
| poDate | Date | PO date |
| poType | Enum | STANDARD, SERVICE, IMPORT, JOB_WORK |
| supplierId | UUID | Supplier |
| supplierAddress | JSONB | Supplier address snapshot |
| prId | UUID | Source PR (optional) |
| rfqId | UUID | Source RFQ (optional) |
| quotationId | UUID | Source quotation (optional) |
| rateContractId | UUID | Rate contract (if applicable) |
| deliveryAddress | JSONB | Delivery address |
| paymentTermsId | UUID | Payment terms |
| deliveryTermsId | UUID | Delivery terms |
| expectedDeliveryDate | Date | Expected delivery |
| currency | String | Currency (INR) |
| exchangeRate | Decimal | Exchange rate (for import) |
| subtotal | Decimal | Before tax |
| cgstAmount | Decimal | CGST amount |
| sgstAmount | Decimal | SGST amount |
| igstAmount | Decimal | IGST amount |
| totalTax | Decimal | Total tax |
| freightCharges | Decimal | Freight |
| otherCharges | Decimal | Other charges |
| roundOff | Decimal | Round off |
| grandTotal | Decimal | Grand total |
| advanceAmount | Decimal | Advance payment |
| advancePercent | Decimal | Advance % |
| tdsApplicable | Boolean | TDS applicable |
| tdsSection | Enum | TDS_194C, TDS_194Q |
| tdsRate | Decimal | TDS rate |
| tdsAmount | Decimal | TDS amount |
| status | Enum | DRAFT, PENDING_APPROVAL, APPROVED, SENT, PARTIALLY_RECEIVED, RECEIVED, CLOSED, CANCELLED |
| revisionNumber | Integer | Revision number |
| originalPoId | UUID | Original PO (if amendment) |
| notes | Text | Terms and conditions |
| internalNotes | Text | Internal notes |
| approvalHistory | JSONB | Approval trail |
| createdBy | UUID | Created by |
| approvedBy | UUID | Approved by |
| approvedAt | Timestamp | Approval time |
| sentAt | Timestamp | Sent to supplier |
| createdAt | Timestamp | Created time |
| updatedAt | Timestamp | Updated time |

**PO Lines:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| poId | UUID | Header reference |
| lineNumber | Integer | Line sequence |
| itemId | UUID | Item |
| itemCode | String | Item code |
| itemName | String | Item name |
| description | String | Description |
| hsnCode | String | HSN/SAC code |
| quantity | Decimal | Order quantity |
| uom | String | Unit of measure |
| unitRate | Decimal | Rate per unit |
| discountPercent | Decimal | Discount % |
| discountAmount | Decimal | Discount amount |
| taxableAmount | Decimal | Taxable amount |
| gstRate | Decimal | GST % |
| cgstRate | Decimal | CGST % |
| cgstAmount | Decimal | CGST amount |
| sgstRate | Decimal | SGST % |
| sgstAmount | Decimal | SGST amount |
| igstRate | Decimal | IGST % |
| igstAmount | Decimal | IGST amount |
| totalAmount | Decimal | Line total |
| receivedQty | Decimal | Qty received so far |
| productId | UUID | For which product (if MTO) |
| gradeId | UUID | Required material grade |
| chemistrySpecRequired | Boolean | Chemistry must match product spec |
| chemistrySpec | JSONB | Copy of product chemistry specification |
| invoicedQty | Decimal | Qty invoiced |
| status | Enum | OPEN, PARTIALLY_RECEIVED, RECEIVED, CLOSED, CANCELLED |
| notes | Text | Line notes |

**Chemistry Specification in PO Line (JSONB):**
```json
{
  "gradeCode": "SAE4140",
  "forProduct": "PRD-SFT-001",
  "elements": [
    {"code": "C", "min": 0.38, "max": 0.43, "mandatory": true},
    {"code": "Mn", "min": 0.75, "max": 1.00, "mandatory": true},
    {"code": "Cr", "min": 0.80, "max": 1.10, "mandatory": true},
    {"code": "Mo", "min": 0.15, "max": 0.25, "mandatory": true},
    {"code": "S", "min": null, "max": 0.040, "mandatory": true},
    {"code": "P", "min": null, "max": 0.035, "mandatory": true}
  ]
}
```

**Chemistry Flow in Procurement:**
```
Product Chemistry Spec → PR (from MRP) → PO → GRN → IQC Verification
         ↓                    ↓          ↓      ↓           ↓
   Required limits     Copy to PR   Copy to PO  Record TC   Match check
                                                Chemistry   vs spec
```

**Business Rules:**
- When PR is created for a product, chemistry spec is copied from Product Master
- When PO is created from PR, chemistry spec flows to PO
- PO sent to supplier indicates chemistry requirements
- At GRN, IQC verifies actual chemistry from supplier Test Certificate against spec
- Only material passing chemistry verification becomes available for allocation

---

### 2.6 Service PO (Job Work)

Uses same PO structure with additional fields:

| Field | Type | Description |
|-------|------|-------------|
| jobWorkType | Enum | HEAT_TREATMENT, PLATING, MACHINING, OTHER |
| materialIssueRequired | Boolean | Issue material to supplier |
| issuedMaterialQty | Decimal | Qty issued |
| issuedMaterialLotId | UUID | Heat number issued |
| expectedReturnDate | Date | Expected return |
| returnedQty | Decimal | Qty returned |
| processLoss | Decimal | Allowed process loss % |
| actualLoss | Decimal | Actual loss |

---

### 2.7 PO Amendment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| poId | UUID | Original PO |
| amendmentNumber | Integer | Amendment sequence |
| amendmentDate | Date | Amendment date |
| changeType | Enum | QTY_CHANGE, RATE_CHANGE, DATE_CHANGE, ADD_LINE, CANCEL_LINE |
| reasonId | UUID | Reason code |
| description | Text | Change description |
| oldValue | JSONB | Before change |
| newValue | JSONB | After change |
| requiresApproval | Boolean | Needs approval |
| status | Enum | PENDING, APPROVED, REJECTED |
| requestedBy | UUID | Requested by |
| approvedBy | UUID | Approved by |
| approvedAt | Timestamp | Approval time |

---

### 2.8 Goods Receipt Note (GRN)

Linked to WMS. Created when material received.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| grnNumber | String | GRN number |
| grnDate | Date | Receipt date |
| poId | UUID | PO reference |
| supplierId | UUID | Supplier |
| challanNumber | String | Supplier challan |
| challanDate | Date | Challan date |
| vehicleNumber | String | Vehicle number |
| transporterName | String | Transporter |
| ewaybillNumber | String | E-Way Bill number |
| warehouseId | UUID | Receiving warehouse |
| status | Enum | DRAFT, QC_PENDING, ACCEPTED, REJECTED, PARTIAL |
| receivedBy | UUID | Received by |
| notes | Text | Notes |

**GRN Lines:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| grnId | UUID | Header reference |
| poLineId | UUID | PO line reference |
| lineNumber | Integer | Line sequence |
| itemId | UUID | Item |
| orderedQty | Decimal | PO quantity |
| receivedQty | Decimal | Received quantity |
| acceptedQty | Decimal | Accepted after QC |
| rejectedQty | Decimal | Rejected |
| uom | String | Unit of measure |
| lotNumber | String | Heat/Lot number |
| locationId | UUID | Storage location |
| qcStatus | Enum | PENDING, PASSED, FAILED |
| notes | Text | Notes |

---

### 2.9 Supplier Invoice

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| invoiceNumber | String | Supplier invoice number |
| invoiceDate | Date | Invoice date |
| supplierId | UUID | Supplier |
| poId | UUID | PO reference |
| grnId | UUID | GRN reference |
| invoiceType | Enum | TAX_INVOICE, BILL_OF_SUPPLY, DEBIT_NOTE, CREDIT_NOTE |
| gstin | String | Supplier GSTIN |
| subtotal | Decimal | Before tax |
| cgstAmount | Decimal | CGST |
| sgstAmount | Decimal | SGST |
| igstAmount | Decimal | IGST |
| totalTax | Decimal | Total tax |
| tdsAmount | Decimal | TDS deducted |
| grandTotal | Decimal | Grand total |
| amountPayable | Decimal | After TDS |
| dueDate | Date | Payment due date |
| matchStatus | Enum | MATCHED, PARTIAL_MATCH, MISMATCH |
| matchDetails | JSONB | Match details |
| status | Enum | DRAFT, VERIFIED, APPROVED, PAID, DISPUTED |
| verifiedBy | UUID | Verified by |
| approvedBy | UUID | Approved by |
| paidAt | Timestamp | Payment date |
| paymentReference | String | Payment reference |

---

### 2.10 Job Work Issue (Material Sent Out)

**In Plain English:**
When material is sent to a subcontractor for processing, we create a Job Work Issue document. This tracks exactly what heat numbers went out, maintains GST compliance (Challan under GST rules for job work), and ensures we get the same material back.

**Header:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| jwIssueNumber | String | Auto-generated (JWI/2425/00001) |
| issueDate | Date | Dispatch date |
| jobWorkerId | UUID | Subcontractor |
| processType | Enum | HEAT_TREATMENT, SURFACE_COATING, MACHINING, TESTING |
| processDescription | String | Specific process details |
| workOrderId | UUID | Linked work order (if for specific job) |
| expectedReturnDate | Date | When material should come back |
| vehicleNumber | String | Transport vehicle |
| transporterName | String | Transporter |
| ewaybillNumber | String | E-Way Bill (required if value > ₹50,000) |
| deliveryChallanNumber | String | Challan number for job work |
| status | Enum | DRAFT, DISPATCHED, PARTIALLY_RECEIVED, FULLY_RECEIVED, OVERDUE |
| notes | Text | Special instructions |
| issuedBy | UUID | Issued by |
| approvedBy | UUID | Approved by |

**Lines:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| jwIssueId | UUID | Header reference |
| lineNumber | Integer | Line sequence |
| itemId | UUID | Material item |
| description | String | Description |
| heatNumber | String | **CRITICAL: Heat number being sent** |
| issuedQty | Decimal | Quantity sent |
| issuedWeight | Decimal | Weight in kg |
| uom | String | Unit of measure |
| productId | UUID | For which product |
| batchId | UUID | Inventory batch |
| estimatedReturnQty | Decimal | Expected quantity back |
| actualReturnQty | Decimal | Quantity received (updated on return) |
| returnVarianceQty | Decimal | Shortage/excess |
| varianceReason | Text | Reason for variance |
| status | Enum | ISSUED, PARTIAL_RETURN, FULLY_RETURNED, LOSS_RECORDED |

**GST Compliance for Job Work:**

| Scenario | Document | GST Treatment |
|----------|----------|---------------|
| Sending material | Delivery Challan | No GST (principal retains ownership) |
| Receiving back | Return Challan | No GST on material |
| Processing charges | Job Work Invoice | GST on processing fee |
| Material not returned within 1 year | Deemed Sale | GST applicable |

**Heat Number Tracking Rules:**
```
WHEN issuing material:
  1. Select inventory by heat number
  2. Record exact heat numbers on JW Issue
  3. Block issued qty in inventory (status: SENT_FOR_JOB_WORK)
  
WHEN receiving back:
  1. Match heat numbers (MUST match issued)
  2. If quantity variance:
     - Record variance
     - If loss > 2%: Require explanation
     - If loss > 5%: Escalate to Director
  3. Return to inventory with same heat number
```

---

### 2.11 Job Work Return (Material Received Back)

**Header:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| jwReturnNumber | String | Auto-generated (JWR/2425/00001) |
| returnDate | Date | Receipt date |
| jwIssueId | UUID | Link to original issue |
| jobWorkerId | UUID | Subcontractor |
| returnChallanNumber | String | Supplier's challan |
| returnChallanDate | Date | Challan date |
| vehicleNumber | String | Transport vehicle |
| status | Enum | DRAFT, QC_PENDING, ACCEPTED, REJECTED, PARTIAL |
| receivedBy | UUID | Received by |
| qcInspectionId | UUID | Link to QC inspection |
| notes | Text | Notes |

**Lines:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| jwReturnId | UUID | Header reference |
| jwIssueLineId | UUID | Link to issue line |
| lineNumber | Integer | Line sequence |
| itemId | UUID | Material item |
| heatNumber | String | **CRITICAL: Must match issue heat number** |
| expectedQty | Decimal | Expected quantity |
| receivedQty | Decimal | Actual received |
| acceptedQty | Decimal | After QC |
| rejectedQty | Decimal | QC rejected |
| shortageQty | Decimal | Not returned |
| uom | String | Unit of measure |
| locationId | UUID | Storage location |
| qcStatus | Enum | PENDING, PASSED, FAILED |
| qcRemarks | Text | QC notes |

**Return Validation Rules:**
```
ON Job Work Return:
  1. Validate heat number matches issue
  2. Calculate variance:
     varianceQty = receivedQty - expectedQty
     variancePercent = (varianceQty / expectedQty) × 100
  
  3. If variancePercent > -2%:
     - Record as acceptable loss
  4. If variancePercent between -2% and -5%:
     - Require written explanation
     - Debit note to job worker
  5. If variancePercent > -5%:
     - Escalate to Director
     - Create NCR for investigation
     - Hold payment
```

**Job Work Invoice Processing:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| jwInvoiceNumber | String | Job worker's invoice number |
| jwReturnId | UUID | Link to return |
| invoiceDate | Date | Invoice date |
| processedQty | Decimal | Quantity processed |
| processedWeight | Decimal | Weight processed |
| rateType | Enum | PER_KG, PER_PIECE, PER_LOT |
| rate | Decimal | Processing rate |
| subtotal | Decimal | Before tax |
| cgstAmount | Decimal | CGST |
| sgstAmount | Decimal | SGST |
| igstAmount | Decimal | IGST |
| grandTotal | Decimal | Total payable |
| varianceDeduction | Decimal | Deduction for shortage |
| netPayable | Decimal | After deductions |
| status | Enum | DRAFT, VERIFIED, APPROVED, PAID |

**Job Work Cycle Time Tracking:**

| Metric | Calculation | Target | Alert |
|--------|-------------|--------|-------|
| Cycle Time | returnDate - issueDate | Per process type | If > target + 2 days |
| On-Time Return | % within expected date | 95% | If < 90% |
| Yield Loss | (issued - returned) / issued | < 2% | If > 3% |

**Integration with WMS:**
```
JW Issue Created → Inventory reduced (status: SENT_FOR_JOB_WORK)
JW Return Accepted → Inventory increased (same heat number)
JW Return Rejected → NCR created, inventory in quarantine
```

**Integration with QMS:**
```
IF reInspectionRequired = true:
  JW Return → Auto-create Inspection Request
  Inspection PASSED → Release to inventory
  Inspection FAILED → NCR, reject, possible SCAR to job worker
```

---

## 3. Three-Way Matching

### 3.1 Matching Rules

| Check | Tolerance | Action on Mismatch |
|-------|-----------|-------------------|
| Quantity (GRN vs PO) | ±2% | Auto-accept within tolerance |
| Rate (Invoice vs PO) | 0% | Must match exactly |
| Amount (Invoice vs PO) | ±₹100 | Auto-accept within tolerance |
| GST Rate | 0% | Must match exactly |
| HSN Code | 0% | Must match exactly |

### 3.2 Match Status

| Status | Meaning | Action |
|--------|---------|--------|
| MATCHED | All checks passed | Auto-approve for payment |
| PARTIAL_MATCH | Minor variances | Review and approve |
| MISMATCH | Major variance | Block payment, investigate |

### 3.3 Matching Process

```
PO: Item A, 1000 kg @ ₹75/kg = ₹75,000
              ↓
GRN: Received 980 kg (within 2%)
              ↓
Invoice: 980 kg @ ₹75/kg = ₹73,500
              ↓
Match Check:
  Qty: 980/1000 = 98% ✅ (within tolerance)
  Rate: ₹75 = ₹75 ✅
  Amount: ₹73,500 ✅
              ↓
Status: MATCHED → Ready for payment
```

---

## 4. Supplier Performance Scorecard

### 4.1 Scorecard Structure

| Dimension | Weight | KPIs |
|-----------|--------|------|
| Quality | 40% | Defect rate, NCRs, Returns |
| Delivery | 30% | On-time %, Lead time accuracy |
| Price | 20% | Variance from contract |
| Service | 10% | Response time, Flexibility |

### 4.2 Score Calculation

```
Quality Score = ((Accepted Qty / Total Received Qty) × 100) × 0.4
Delivery Score = ((On-Time Deliveries / Total Deliveries) × 100) × 0.3
Price Score = (Contracted Rate / Average PO Rate) × 100 × 0.2
Service Score = Manual Rating (0-100) × 0.1

Overall = Quality + Delivery + Price + Service
```

### 4.3 Rating Classification

| Score | Rating | Status | Action |
|-------|--------|--------|--------|
| 90-100 | ⭐⭐⭐ Preferred | Green | Eligible for rate contracts |
| 70-89 | ⭐⭐ Approved | Yellow | Normal purchasing |
| 50-69 | ⭐ Conditional | Orange | Improvement plan required |
| <50 | 🚫 Blacklisted | Red | Block new POs |

### 4.4 Scorecard Table

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| supplierId | UUID | Supplier |
| periodStart | Date | Period start |
| periodEnd | Date | Period end |
| totalPOs | Integer | PO count |
| totalValue | Decimal | Total PO value |
| totalDeliveries | Integer | Deliveries count |
| onTimeDeliveries | Integer | On-time count |
| totalReceived | Decimal | Qty received |
| totalAccepted | Decimal | Qty accepted |
| totalRejected | Decimal | Qty rejected |
| ncrCount | Integer | NCRs raised |
| qualityScore | Decimal | Quality score |
| deliveryScore | Decimal | Delivery score |
| priceScore | Decimal | Price score |
| serviceScore | Decimal | Service score |
| overallScore | Decimal | Overall score |
| rating | Enum | PREFERRED, APPROVED, CONDITIONAL, BLACKLISTED |
| calculatedAt | Timestamp | Last calculated |
| notes | Text | Notes |

---

## 5. Anti-Corruption Controls

### 5.1 Segregation of Duties

| Role | Can | Cannot |
|------|-----|--------|
| Requisitioner | Create PR | Approve own PR, Create PO |
| Buyer | Create RFQ, Create PO | Approve PO, Receive goods |
| Approver | Approve PR/PO | Create PR/PO/RFQ |
| Receiver | Receive goods, Create GRN | Create PO, Approve invoice |
| AP Clerk | Verify invoice, Process payment | Approve PO, Receive goods |

### 5.2 Approval Controls

| Control | Implementation |
|---------|----------------|
| Threshold-based | Auto-route by amount |
| 4-Eye Principle | High value needs 2 approvers |
| No Self-Approval | Cannot approve own requests |
| Delegation | Explicit delegation only |
| Time Limit | Escalate after 48 hours |

### 5.3 Blind Bidding

When RFQ has `isBlindBidding = true`:
- Quote comparison shows amounts only
- Supplier names hidden until selection approved
- Prevents approver bias

### 5.4 Price Variance Alerts

| Variance | Alert Level | Action |
|----------|-------------|--------|
| > 5% above contract | Warning | Notification to buyer |
| > 10% above contract | Critical | Requires justification |
| > 15% above contract | Block | Higher approval needed |

### 5.5 Supplier Bank Change Control

#### 5.5.1 Auto-Freeze Mechanism

When supplier bank details are modified:

```
Bank Change Request Initiated
        ↓
System Captures:
├── Old Bank Details (snapshot)
├── New Bank Details
├── Changed By (user)
├── Changed At (timestamp)
├── IP Address
└── Reason for change
        ↓
IMMEDIATE ACTIONS:
├── supplierBankChangeStatus = PENDING_VERIFICATION
├── paymentBlocked = TRUE
├── All pending payments PAUSED
└── Alert generated
        ↓
Verification Required:
├── Finance Director must verify
├── Must call supplier to confirm
├── Document new bank proof
└── Record verification call details
        ↓
IF Verified:
├── paymentBlocked = FALSE
├── Resume payments
└── Log approval
        ↓
IF Rejected:
├── Revert to old bank details
├── Flag for investigation
└── Log rejection reason
```

#### 5.5.2 Bank Change Alert

```
🚨 CRITICAL SECURITY ALERT

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SUPPLIER BANK ACCOUNT CHANGE DETECTED

Supplier: ABC Steel Pvt Ltd (SUP-001)
GSTIN: 29AAACT1234A1Z5

PREVIOUS BANK DETAILS:
├── Bank: HDFC Bank
├── Branch: MG Road, Bangalore
├── Account: XXXX1234
└── IFSC: HDFC0001234

NEW BANK DETAILS:
├── Bank: ICICI Bank
├── Branch: Koramangala, Bangalore
├── Account: XXXX5678
└── IFSC: ICIC0005678

Changed by: [User Name] (user@ommiforge.com)
Changed at: 2024-11-28 14:30:00
IP Address: 192.168.1.100

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ ALL PAYMENTS TO THIS SUPPLIER ARE PAUSED
   
Pending Payments Affected:
├── INV-2024-5000: ₹86,656 (Due: Dec 15)
├── INV-2024-5100: ₹45,000 (Due: Dec 20)
└── Total Blocked: ₹1,31,656

REQUIRED ACTIONS:
1. Call supplier at registered phone to verify change
2. Request new cancelled cheque / bank letter
3. Upload verification document
4. Record verification call details

[✓ Verify & Approve]  [✗ Reject & Revert]  [🔍 Investigate]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

#### 5.5.3 Bank Change Verification Log

| Field | Description |
|-------|-------------|
| id | UUID |
| supplierId | Supplier reference |
| oldBankDetails | Previous bank (JSONB) |
| newBankDetails | New bank (JSONB) |
| changeRequestedBy | User who made change |
| changeRequestedAt | Timestamp |
| ipAddress | IP of requestor |
| reason | Stated reason |
| verificationStatus | PENDING, VERIFIED, REJECTED |
| verifiedBy | Verifier (must be different user) |
| verifiedAt | Verification timestamp |
| verificationMethod | PHONE_CALL, DOCUMENT, IN_PERSON |
| verificationNotes | Call details, document ref |
| documentPath | Uploaded proof |

### 5.6 Duplicate Detection

#### 5.6.1 Detection Rules

| Check | Action |
|-------|--------|
| Same invoice number from supplier | Block |
| Same amount within 7 days | Alert |
| Same PO billed twice | Block |
| Supplier bank = employee bank | Block |
| Supplier address = employee address | Alert |

#### 5.6.2 Duplicate Detection Workflow

```
Invoice Submitted for Verification
        ↓
System Checks:
├── 1. Invoice Number Duplicate Check
│   └── SELECT * FROM invoices WHERE supplierId = X AND invoiceNumber = Y
│       IF EXISTS → BLOCK: "Duplicate invoice number"
│
├── 2. Amount Pattern Check
│   └── SELECT * FROM invoices WHERE supplierId = X 
│       AND amount = Y AND createdAt > (TODAY - 7 days)
│       IF EXISTS → ALERT: "Similar amount within 7 days"
│
├── 3. PO Already Invoiced Check
│   └── FOR EACH poId in invoice:
│       IF invoicedQty + newQty > orderedQty → BLOCK: "Over-invoicing"
│
├── 4. Bank Match Employee Check
│   └── SELECT * FROM employees WHERE bankAccount = supplier.bankAccount
│       IF EXISTS → BLOCK: "Supplier bank matches employee"
│
└── 5. Address Match Employee Check
    └── SELECT * FROM employees WHERE address LIKE supplier.address
        IF EXISTS → ALERT: "Address similarity detected"
        ↓
IF BLOCK: Reject invoice, create investigation ticket
IF ALERT: Allow with director notification
        ↓
Finance Cross-Check:
├── Log all checks in audit trail
├── Flag for monthly internal audit
└── Report to Director dashboard
```

#### 5.6.3 Finance Alignment

| Detection | Finance Action |
|-----------|----------------|
| Duplicate invoice blocked | AP ledger not updated |
| Over-billing detected | Short-pay authorized |
| Bank-employee match | Fraud investigation |
| Pattern alert | Director review before payment |

### 5.7 Concentration Alert

```
⚠️ SUPPLIER CONCENTRATION WARNING

Category: Steel Suppliers
Supplier: Tata Steel
Share: 85% of category spend

Recommendation: Consider diversifying suppliers
```

### 5.8 Random Audit Flag

- System randomly marks 5% of POs for director review
- Flagged POs require additional approval regardless of amount
- Pattern unpredictable

### 5.9 Emergency PO Control

| Control | Implementation |
|---------|----------------|
| Emergency PO allowed | Only for production critical |
| Limit per month | Max 3 emergency POs per buyer |
| Post-facto approval | Within 48 hours |
| Full justification | Mandatory |
| Director visibility | All emergency POs reported |

---

## 6. India Tax Compliance (Detailed)

### 6.1 GST Handling

#### 6.1.1 Tax Type Determination

```
┌─────────────────────────────────────────────────────────────┐
│                GST TAX TYPE DETERMINATION                    │
└─────────────────────────────────────────────────────────────┘

INPUT:
├── Supplier GSTIN: 29AAACT1234A1Z5 (State Code: 29 = Karnataka)
├── Delivery Address State Code: 29 (Karnataka)
└── GST Rate for Item: 18%

LOGIC:
IF Supplier State Code = Delivery State Code THEN
    Tax Type = INTRA-STATE
    CGST = GST Rate / 2 = 9%
    SGST = GST Rate / 2 = 9%
    IGST = 0%
ELSE
    Tax Type = INTER-STATE
    CGST = 0%
    SGST = 0%
    IGST = GST Rate = 18%
END IF

OUTPUT (Same State - Karnataka to Karnataka):
├── Taxable Amount: ₹1,00,000
├── CGST @ 9%: ₹9,000
├── SGST @ 9%: ₹9,000
└── Total: ₹1,18,000

OUTPUT (Different State - Maharashtra to Karnataka):
├── Taxable Amount: ₹1,00,000
├── IGST @ 18%: ₹18,000
└── Total: ₹1,18,000
```

#### 6.1.2 GSTIN Validation Algorithm

```
FUNCTION validateGSTIN(gstin):
    // Step 1: Format Check
    IF LENGTH(gstin) != 15:
        RETURN ERROR: "GSTIN must be 15 characters"
    
    // Step 2: State Code (First 2 digits)
    stateCode = SUBSTRING(gstin, 1, 2)
    IF stateCode NOT IN validStateCodes:
        RETURN ERROR: "Invalid state code"
    
    // Step 3: PAN Format (Characters 3-12)
    pan = SUBSTRING(gstin, 3, 10)
    IF NOT MATCHES(pan, "[A-Z]{5}[0-9]{4}[A-Z]{1}"):
        RETURN ERROR: "Invalid PAN format in GSTIN"
    
    // Step 4: Entity Code (Character 13)
    entityCode = SUBSTRING(gstin, 13, 1)
    // 1-9, A-Z valid entity numbers
    
    // Step 5: Default 'Z' (Character 14)
    IF SUBSTRING(gstin, 14, 1) != 'Z':
        RETURN WARNING: "Non-standard GSTIN format"
    
    // Step 6: Checksum (Character 15)
    IF NOT validateChecksum(gstin):
        RETURN ERROR: "Invalid GSTIN checksum"
    
    // Step 7: Active Check (API call to GST portal)
    gstStatus = callGSTPortalAPI(gstin)
    IF gstStatus.status != "Active":
        RETURN WARNING: "GSTIN is " + gstStatus.status
    
    RETURN VALID

EXAMPLE:
GSTIN: 29AAACT1234A1Z5
├── State Code: 29 (Karnataka) ✅
├── PAN: AAACT1234A ✅
├── Entity: 1 ✅
├── Default: Z ✅
├── Checksum: 5 ✅
└── Status: Active ✅
```

#### 6.1.3 GST Validation Rules

| Validation | Rule | Action on Failure |
|------------|------|-------------------|
| GSTIN Format | 15 characters, valid checksum | Block PO |
| GSTIN Active | Verify on GST portal | Alert buyer |
| HSN Code | 4-8 digits, valid for item | Block line |
| State Code Match | GSTIN prefix matches address | Alert |
| Rate Validation | Rate matches HSN master | Alert |

#### 6.1.4 GST Rates by HSN

| HSN Chapter | Description | Rate | CGST | SGST |
|-------------|-------------|------|------|------|
| 72 | Iron and steel | 18% | 9% | 9% |
| 7318 | Screws, bolts, nuts | 18% | 9% | 9% |
| 8482 | Bearings | 18% | 9% | 9% |
| 8483 | Gears, shafts | 18% | 9% | 9% |
| 2710 | Lubricating oils | 18% | 9% | 9% |
| 6804 | Grinding wheels | 18% | 9% | 9% |
| 9987 | Job work services | 12%/18% | 6%/9% | 6%/9% |

#### 6.1.4 Input Tax Credit (ITC) Tracking

| Field | Description |
|-------|-------------|
| invoiceNumber | Supplier invoice |
| gstin | Supplier GSTIN |
| invoiceDate | Date of invoice |
| taxableValue | Amount before tax |
| cgstAmount | CGST paid |
| sgstAmount | SGST paid |
| igstAmount | IGST paid |
| itcEligible | Eligible for credit |
| itcClaimed | Claimed in return |
| gstr2aMatched | Matched in GSTR-2A |
| gstr2aMatchDate | Match date |
| discrepancy | Mismatch details |

**ITC Reconciliation Workflow:**
```
Invoice Received
      ↓
Post to Purchase Register
      ↓
Monthly: Download GSTR-2A from GST Portal
      ↓
Match Invoices:
├── MATCHED: Mark as reconciled
├── PARTIAL: Flag for review (amount mismatch)
└── NOT FOUND: Alert - supplier hasn't filed
      ↓
Generate ITC Report for GSTR-3B filing
```

---

### 6.2 TDS Compliance (Detailed)

#### 6.2.1 Section 194Q - TDS on Purchase of Goods

**Applicability Check:**
```
IF Ommi Forge Turnover > ₹10 Crores (previous FY) THEN
    194Q Applicable
    
    FOR EACH Supplier:
        IF Annual Purchase from Supplier > ₹50 Lakhs THEN
            TDS @ 0.1% on amount exceeding ₹50 Lakhs
            
            IF Supplier PAN not available THEN
                TDS @ 5%
            END IF
        END IF
END IF
```

**194Q Calculation Example:**
```
Supplier: Tata Steel
Annual Purchase: ₹80,00,000
Threshold: ₹50,00,000
Taxable for TDS: ₹30,00,000 (80L - 50L)
TDS Rate: 0.1%
TDS Amount: ₹3,000
```

#### 6.2.2 Section 194C - TDS on Contractors

**Applicability:**
```
Applies to:
├── Job Work (heat treatment, plating, machining)
├── Works Contracts
├── Transportation
└── Any service contract

Threshold:
├── Single payment > ₹30,000 OR
└── Aggregate payments > ₹1,00,000 in FY
```

**194C Rates:**

| Payee Type | With PAN | Without PAN |
|------------|----------|-------------|
| Individual/HUF | 1% | 20% |
| Company/Firm/Others | 2% | 20% |

**194C Calculation Example:**
```
Supplier: XYZ Heat Treatment Pvt Ltd
Service PO Value: ₹2,00,000
Payee Type: Company
TDS Rate: 2%
TDS Amount: ₹4,000
Net Payable: ₹1,96,000
```

#### 6.2.3 TDS Certificate Issuance

| Certificate | Form | Frequency | Due Date |
|-------------|------|-----------|----------|
| 194Q TDS | Form 16A | Quarterly | 15 days after quarter |
| 194C TDS | Form 16A | Quarterly | 15 days after quarter |

**TDS Certificate Data:**

| Field | Description |
|-------|-------------|
| deductorName | Ommi Forge name |
| deductorTan | TAN number |
| deducteeName | Supplier name |
| deducteePan | Supplier PAN |
| section | 194Q or 194C |
| amountPaid | Total payment |
| tdsDeducted | TDS amount |
| tdsDeposited | Deposited with govt |
| challanNumber | Challan reference |
| depositDate | Deposit date |
| certificateNumber | Form 16A number |

#### 6.2.4 TDS Statutory Timelines

**TDS Deposit Due Dates:**

| Month of Deduction | Deposit Due | Challan Form |
|-------------------|-------------|--------------|
| April to February | 7th of next month | ITNS 281 |
| March | 30th April | ITNS 281 |

**Example Timeline for Q3 (Oct-Dec):**
```
October 2024:
├── TDS deducted in October
├── Deposit by: 7th November 2024
└── Challan: ITNS 281

November 2024:
├── TDS deducted in November
├── Deposit by: 7th December 2024
└── Challan: ITNS 281

December 2024:
├── TDS deducted in December
├── Deposit by: 7th January 2025
└── Challan: ITNS 281

Quarter End Tasks:
├── Form 26Q preparation: By 15th January 2025
├── Form 26Q filing: By 31st January 2025
├── Form 16A download: After 26Q processed
└── Form 16A issue to suppliers: By 15th February 2025
```

**TDS Return Filing Schedule:**

| Quarter | Period | 26Q Due Date | 16A Due Date |
|---------|--------|--------------|--------------|
| Q1 | Apr-Jun | 31st July | 15th August |
| Q2 | Jul-Sep | 31st October | 15th November |
| Q3 | Oct-Dec | 31st January | 15th February |
| Q4 | Jan-Mar | 31st May | 15th June |

**Quarterly Filing Checklist:**
- [ ] All TDS deducted during quarter
- [ ] All TDS deposited to government
- [ ] Challan numbers collected
- [ ] Form 26Q prepared
- [ ] Filed on TRACES portal
- [ ] Acknowledgement number recorded
- [ ] Form 16A generated for suppliers
- [ ] Form 16A emailed to all suppliers

#### 6.2.5 TDS Priority Rules

When both 194Q and 194C may apply:
```
Rule: Section 194C takes precedence over 194Q

Example: Job Work PO with material supply
├── If primarily service contract → 194C applies
├── If primarily goods purchase → 194Q applies
└── Mixed: Bifurcate if possible, else 194C
```

---

### 6.3 E-Way Bill (Detailed)

#### 6.3.1 When Required

| Condition | E-Way Bill |
|-----------|------------|
| Consignment value > ₹50,000 | Mandatory |
| Inter-state any value | Check state rules |
| Intra-state < ₹50,000 | Not required |
| Job work (any value) | Required |

#### 6.3.2 E-Way Bill Data Capture

| Field | Source | Description |
|-------|--------|-------------|
| ewaybillNumber | Supplier/Transporter | 12-digit EWB number |
| generatedDate | Portal | Generation timestamp |
| validFrom | Portal | Validity start |
| validUntil | Portal | Validity end (distance-based) |
| fromGstin | PO | Supplier GSTIN |
| fromAddress | PO | Dispatch address |
| toGstin | System | Ommi Forge GSTIN |
| toAddress | PO | Delivery address |
| transporterGstin | GRN | Transporter GSTIN |
| vehicleNumber | GRN | Vehicle registration |
| transportMode | GRN | Road/Rail/Air/Ship |
| documentNumber | PO | PO or invoice number |
| documentDate | PO | Document date |

#### 6.3.3 E-Way Bill Validity

| Distance | Validity |
|----------|----------|
| Up to 200 km | 1 day |
| 200-400 km | 2 days |
| 400-600 km | 3 days |
| Every additional 200 km | +1 day |

#### 6.3.4 E-Way Bill Workflow

```
PO Sent to Supplier
        ↓
Supplier generates E-Way Bill before dispatch
        ↓
Supplier shares EWB number with dispatch details
        ↓
Material in transit (EWB must be valid)
        ↓
At Receipt:
├── Verify EWB number on portal
├── Check validity (not expired)
├── Confirm vehicle number matches
└── Record in GRN
        ↓
If Part B not updated by supplier:
└── Buyer can update Part B (vehicle details)
```

---

### 6.4 E-Invoice (Detailed)

#### 6.4.1 When Required

| Supplier Turnover | E-Invoice |
|-------------------|-----------|
| > ₹5 Crores | Mandatory |
| < ₹5 Crores | Optional |

**Note:** E-Invoice requirement is on supplier, but buyer must validate.

#### 6.4.2 E-Invoice Data Capture

| Field | Description |
|-------|-------------|
| irn | Invoice Reference Number (64 char hash) |
| ackNumber | Acknowledgement number from IRP |
| ackDate | Acknowledgement timestamp |
| signedInvoice | Digitally signed JSON |
| qrCode | QR code data |
| irnStatus | ACTIVE, CANCELLED |

#### 6.4.3 E-Invoice Validation at Receipt

```
Supplier Invoice Received
        ↓
Check if Supplier turnover > ₹5 Cr
        ↓
IF E-Invoice required:
├── IRN present? 
│   ├── YES: Validate on IRP portal
│   └── NO: Reject invoice
├── QR Code present?
│   ├── YES: Scan and verify
│   └── NO: Alert
└── Ack Date within valid period?
        ↓
IF Valid: Process for payment
IF Invalid: Return to supplier
```

#### 6.4.4 E-Invoice Exception Handling

| Issue | Action |
|-------|--------|
| Missing IRN | Reject invoice, request e-invoice |
| Invalid IRN | Verify on portal, reject if fake |
| Cancelled IRN | Do not process, request new invoice |
| IRN generated after 30 days | Alert - compliance issue |

---

## 7. Integration Points (Detailed)

### 7.1 WMS Integration

#### 7.1.1 PO to WMS Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    PO → WMS INTEGRATION                      │
└─────────────────────────────────────────────────────────────┘

STEP 1: PO APPROVED
SCM:
├── PO Status: APPROVED → SENT
├── Expected Delivery Date: Nov 30
└── Create Expected Receipt in WMS

WMS Action:
├── Create Inbound ASN (Advance Shipment Notice)
├── Reserve putaway location (optional)
└── Alert warehouse team

Data Sent to WMS:
{
  poNumber: "PO-2024-0500",
  supplierId: "SUP-001",
  expectedDate: "2024-11-30",
  lines: [
    {
      itemId: "ITEM-001",
      itemCode: "EN8-50",
      description: "EN8 Steel Bar Ø50mm",
      orderedQty: 5000,
      uom: "KG"
    }
  ]
}

─────────────────────────────────────────────────────────────

STEP 2: MATERIAL ARRIVES (GRN Creation)
WMS:
├── Material at gate
├── Match to expected PO
├── Create GRN

SCM Receives from WMS:
{
  grnNumber: "GRN-2024-1200",
  grnDate: "2024-11-28",
  poNumber: "PO-2024-0500",
  lines: [
    {
      poLineId: "POL-001",
      receivedQty: 4900,
      lotNumber: "H2024-1128",  // Heat number from supplier
      locationId: "RM-A-03-01",
      qcStatus: "PENDING"
    }
  ]
}

SCM Action:
├── Update PO line: receivedQty = 4900
├── PO Status: PARTIALLY_RECEIVED or RECEIVED
└── Link heat number to PO for traceability

─────────────────────────────────────────────────────────────

STEP 3: QC RESULT
WMS → QMS → SCM:

IF QC PASSED:
├── WMS: Stock status → AVAILABLE
├── SCM: GRN status → ACCEPTED
└── SCM: Update supplier quality score (positive)

IF QC FAILED:
├── WMS: Stock status → BLOCKED
├── QMS: Create NCR
├── SCM: GRN status → REJECTED
├── SCM: Update supplier quality score (negative)
└── SCM: Trigger RTV (Return to Vendor) or Scrap decision
```

#### 7.1.2 Job Work Material Issue Flow

```
┌─────────────────────────────────────────────────────────────┐
│               JOB WORK → WMS INTEGRATION                     │
└─────────────────────────────────────────────────────────────┘

STEP 1: SERVICE PO APPROVED
SCM:
├── PO Type: JOB_WORK
├── materialIssueRequired: true
└── Request WMS to issue material

WMS Action:
├── Create Goods Issue (GI)
├── Pick material from location
├── Generate Delivery Challan
├── Update stock (reduce inventory)

Data to WMS:
{
  servicePO: "SPO-2024-0100",
  supplierId: "SUP-HT-001",
  issueRequest: {
    itemId: "ITEM-002",
    quantity: 500,
    uom: "PCS",
    lotNumber: "H2024-1128"  // Specific heat to send
  }
}

WMS Returns:
{
  giNumber: "GI-2024-0500",
  issuedQty: 500,
  lotNumber: "H2024-1128",
  challanNumber: "DC-2024-0500",
  dispatchDate: "2024-11-25"
}

SCM Updates:
├── Service PO: issuedMaterialQty = 500
├── Service PO: issuedMaterialLotId = "H2024-1128"
└── Track material at supplier

─────────────────────────────────────────────────────────────

STEP 2: JOB WORK RETURN
WMS:
├── Treated material returns
├── Create GRN against Service PO
├── Verify lot number (same heat)
├── Check quantity vs allowed loss

WMS to SCM:
{
  grnNumber: "GRN-2024-1250",
  servicePO: "SPO-2024-0100",
  returnedQty: 490,
  lotNumber: "H2024-1128",
  processLoss: 10,
  lossPercent: 2.0
}

SCM Validation:
├── Allowed loss: 2%
├── Actual loss: 2%
├── Status: WITHIN_TOLERANCE ✅
└── Update Service PO: returnedQty = 490
```

---

### 7.2 QMS Integration

#### 7.2.1 Inspection Trigger Flow

```
┌─────────────────────────────────────────────────────────────┐
│               GRN → QMS INSPECTION FLOW                      │
└─────────────────────────────────────────────────────────────┘

GRN Created (Material Received)
        ↓
SCM → QMS: Request Inspection
{
  inspectionType: "INCOMING",
  grnNumber: "GRN-2024-1200",
  supplierId: "SUP-001",
  supplierName: "Tata Steel",
  itemId: "ITEM-001",
  itemCode: "EN8-50",
  lotNumber: "H2024-1128",
  quantity: 4900,
  millCertificate: "MC-TT-2024-1128.pdf"
}
        ↓
QMS Creates Inspection Record
├── Visual inspection
├── Dimensional check
├── Verify mill certificate chemistry
├── Hardness test (if required)
        ↓
QMS → SCM: Inspection Result
{
  grnNumber: "GRN-2024-1200",
  inspectionId: "INS-2024-0500",
  result: "PASS" | "FAIL" | "CONDITIONAL",
  acceptedQty: 4900,
  rejectedQty: 0,
  remarks: "All parameters within spec",
  inspectedBy: "QC-001",
  inspectedAt: "2024-11-28T14:30:00"
}
        ↓
SCM Actions:
├── Update GRN qcStatus
├── Update supplier quality score
└── If FAIL: Trigger NCR process
```

#### 7.2.2 NCR Impact on Supplier Score

```
QMS: NCR Raised against Supplier
{
  ncrNumber: "NCR-2024-0100",
  supplierId: "SUP-001",
  severity: "MAJOR" | "MINOR" | "CRITICAL",
  rootCause: "Material composition out of spec",
  disposition: "RETURN" | "SCRAP" | "USE_AS_IS" | "REWORK"
}
        ↓
SCM Updates:
├── Increment supplier NCR count
├── Recalculate quality score
├── If CRITICAL: Flag supplier for review
└── If 3+ NCRs in quarter: Auto-downgrade rating
        ↓
If disposition = RETURN:
├── SCM: Create RTV (Return to Vendor)
└── WMS: Ship back to supplier
```

---

### 7.3 MES Integration

#### 7.3.1 Auto-PR from Material Shortage

```
┌─────────────────────────────────────────────────────────────┐
│               MES → SCM AUTO REQUISITION                     │
└─────────────────────────────────────────────────────────────┘

MES: Work Order Released
├── WO-2024-0892
├── Item: Gear Blank
├── Qty: 1000 pcs
├── BOM requires: EN8 Steel 5000 kg
        ↓
MES → WMS: Check Material Availability
{
  itemId: "ITEM-001",
  requiredQty: 5000,
  uom: "KG"
}
        ↓
WMS Response:
{
  availableQty: 2000,
  reservedQty: 0,
  shortfall: 3000
}
        ↓
IF shortfall > 0:
  MES → SCM: Auto-Create PR
  {
    source: "MES_AUTO",
    workOrderId: "WO-2024-0892",
    priority: "URGENT",
    lines: [
      {
        itemId: "ITEM-001",
        itemCode: "EN8-50",
        requiredQty: 3000,
        uom: "KG",
        requiredDate: "2024-12-05"
      }
    ]
  }
        ↓
SCM:
├── Create PR with priority URGENT
├── Auto-route to approver
└── Flag: "Auto-generated from MES shortage"
```

#### 7.3.2 Heat Number Traceability

```
Full Trace: Heat → Finished Goods
─────────────────────────────────

SCM: PO-2024-0500 (Steel Purchase)
        ↓
WMS: GRN-2024-1200
├── Lot: H2024-1128
├── Qty: 5000 kg
└── Location: RM-A-03-01
        ↓
MES: Issue to WO-2024-0892
├── Consumed: 500 kg of H2024-1128
└── Cutting → Forging → Heat Treatment
        ↓
MES: Production Complete
├── Output: 480 pcs Gear Blank
├── Inherited Lot: H2024-1128
└── Scrap: 20 pcs
        ↓
WMS: FG Receipt
├── Item: Gear Blank P-1001
├── Qty: 480 pcs
├── Lot: H2024-1128
└── Location: FG-B-02-01
        ↓
SALES: Ship to Customer
├── SO-2024-0345
├── Customer: ABC Manufacturing
├── Qty: 480 pcs
├── Heat Certificate: H2024-1128
└── Full traceability maintained
```

---

### 7.4 Finance Integration

#### 7.4.1 AP (Accounts Payable) Flow

```
┌─────────────────────────────────────────────────────────────┐
│               SCM → FINANCE AP INTEGRATION                   │
└─────────────────────────────────────────────────────────────┘

STEP 1: GRN POSTED
SCM → Finance:
{
  documentType: "GRN",
  grnNumber: "GRN-2024-1200",
  poNumber: "PO-2024-0500",
  supplierId: "SUP-001",
  amount: 73500,
  gstAmount: 13230,
  totalAmount: 86730
}

Finance Journal Entry:
├── DR: Inventory Asset (Stock) ₹73,500
├── DR: GST Input Credit ₹13,230
└── CR: GRN Accrual (Liability) ₹86,730

─────────────────────────────────────────────────────────────

STEP 2: INVOICE VERIFIED
SCM → Finance:
{
  documentType: "INVOICE",
  invoiceNumber: "INV-TT-2024-5000",
  grnNumber: "GRN-2024-1200",
  poNumber: "PO-2024-0500",
  supplierId: "SUP-001",
  invoiceAmount: 86730,
  tdsApplicable: true,
  tdsSection: "194Q",
  tdsAmount: 74,
  netPayable: 86656,
  dueDate: "2025-03-28"  // 120 days
}

Finance Journal Entry:
├── DR: GRN Accrual ₹86,730
├── CR: Accounts Payable ₹86,656
└── CR: TDS Payable (194Q) ₹74

─────────────────────────────────────────────────────────────

STEP 3: PAYMENT MADE
SCM → Finance:
{
  documentType: "PAYMENT",
  paymentRef: "PAY-2024-0500",
  invoiceNumber: "INV-TT-2024-5000",
  supplierId: "SUP-001",
  amount: 86656,
  paymentMode: "NEFT",
  bankAccount: "HDFC-001"
}

Finance Journal Entry:
├── DR: Accounts Payable ₹86,656
└── CR: Bank Account ₹86,656

TDS Handling:
├── TDS deposited to government by 7th of next month
├── Form 26Q filed quarterly
└── Form 16A issued to supplier
```

#### 7.4.2 TDS Deposit & Return

```
Monthly TDS Deposit Workflow:
─────────────────────────────

Month End (e.g., Nov 30)
        ↓
SCM: Generate TDS Summary
├── Section 194Q deductions: ₹5,000
├── Section 194C deductions: ₹15,000
└── Total: ₹20,000
        ↓
Finance: Deposit to Government
├── Due Date: Dec 7
├── Challan: ITNS 281
├── Challan Number: 12345678
└── Deposit Date: Dec 5
        ↓
SCM: Update TDS records with challan

Quarterly Return Filing:
─────────────────────────────

Quarter End (e.g., Dec 31)
        ↓
SCM: Generate 26Q Data
├── All deductions in quarter
├── All deposits made
├── Supplier-wise breakup
        ↓
Finance: File Form 26Q
├── Due Date: Jan 31
├── File on TRACES
└── Get acknowledgement
        ↓
SCM: Generate Form 16A
├── For each supplier
├── Issue within 15 days
└── Email to supplier
```

#### 7.4.3 GST Return Support

```
Monthly GSTR-3B Support:
─────────────────────────

SCM Provides:
├── Input Tax Credit Summary
│   ├── CGST: ₹X
│   ├── SGST: ₹X
│   └── IGST: ₹X
├── RCM (Reverse Charge) if any
└── Invoice-wise details

GSTR-2A Reconciliation:
├── SCM downloads GSTR-2A from portal
├── Match with purchase register
├── Flag mismatches:
│   ├── Invoice in our books, not in GSTR-2A
│   ├── Invoice in GSTR-2A, not in our books
│   └── Amount/tax mismatch
└── Report for ITC claim decision
```

---

### 7.5 MRP Integration (Auto-Reorder)

```
┌─────────────────────────────────────────────────────────────┐
│               MRP → SCM AUTO REORDER                         │
└─────────────────────────────────────────────────────────────┘

Item Master Settings:
├── Item: EN8 Steel Bar Ø50mm
├── Reorder Level: 5000 kg
├── Safety Stock: 1000 kg
├── Economic Order Qty: 10000 kg
├── Lead Time: 14 days
└── Preferred Supplier: Tata Steel

Daily MRP Check:
─────────────────
Current Stock: 4500 kg
Open PO Qty: 0 kg
Available: 4500 kg
Reorder Level: 5000 kg

4500 < 5000 → TRIGGER REORDER

Auto-PR Creation:
├── PR Type: MRP_AUTO
├── Item: EN8 Steel Bar Ø50mm
├── Qty: EOQ = 10000 kg
├── Required Date: Today + Lead Time = +14 days
├── Suggested Supplier: Tata Steel (preferred)
├── Estimated Rate: ₹75/kg (from rate contract)
└── Priority: NORMAL

PR Routes to Approver:
├── Director reviews (Phase 1)
├── Approves or adjusts qty
└── Converts to PO
```
| Payment Made | Bank reduced, AP cleared |

### 7.5 MRP Integration (Auto-Reorder)

```
Stock Level: 200 kg
Reorder Point: 500 kg
Safety Stock: 100 kg
Lead Time: 14 days

System Check:
  Current Stock (200) < Reorder Point (500)
  
Action:
  Auto-create PR for:
  Qty = Reorder Point + Safety Stock - Current Stock
  Qty = 500 + 100 - 200 = 400 kg
```

---

## 8. Workflows

### 8.1 Standard Procurement Flow

```
┌─────────────────────────────────────────────────────────────┐
│             STANDARD PROCUREMENT WORKFLOW                    │
└─────────────────────────────────────────────────────────────┘

STEP 1: REQUISITION
┌─────────────────────────────────────────────────────────────┐
│ Department identifies need                                   │
│ Creates Purchase Requisition (PR)                           │
│   - Item, Qty, Required date                                │
│   - Estimated cost                                          │
│   - Justification                                           │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 2: PR APPROVAL
┌─────────────────────────────────────────────────────────────┐
│ Routes to approver based on amount                          │
│ Approver reviews:                                           │
│   - Budget availability                                     │
│   - Business need                                           │
│ Action: Approve / Reject / Request clarification            │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 3: SOURCING (if value > threshold)
┌─────────────────────────────────────────────────────────────┐
│ Buyer creates RFQ                                           │
│ Sends to 3+ suppliers                                       │
│ Receives quotations                                         │
│ Prepares comparison (blind if enabled)                      │
│ Recommends supplier                                         │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 4: PO CREATION
┌─────────────────────────────────────────────────────────────┐
│ Buyer creates PO from:                                      │
│   - PR (direct) or                                          │
│   - Selected quotation                                      │
│ System applies:                                             │
│   - Rate contract (if exists)                               │
│   - GST calculation                                         │
│   - TDS calculation (if applicable)                         │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 5: PO APPROVAL
┌─────────────────────────────────────────────────────────────┐
│ Routes based on amount/category                             │
│ Approver checks:                                            │
│   - Price variance                                          │
│   - Quote attached (if required)                            │
│   - Supplier rating                                         │
│ Action: Approve / Reject                                    │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 6: SEND TO SUPPLIER
┌─────────────────────────────────────────────────────────────┐
│ PO sent via email/portal                                    │
│ Supplier acknowledges                                       │
│ Confirms delivery date                                      │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 7: GOODS RECEIPT
┌─────────────────────────────────────────────────────────────┐
│ Material arrives at gate                                    │
│ Warehouse creates GRN                                       │
│   - Capture heat number                                     │
│   - Check quantity                                          │
│   - E-Way Bill verification                                 │
│ Material put on QC Hold                                     │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 8: QUALITY CHECK
┌─────────────────────────────────────────────────────────────┐
│ QC inspects material                                        │
│ Verify mill certificate                                     │
│ Pass: Release to inventory                                  │
│ Fail: Reject, create NCR                                    │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 9: INVOICE PROCESSING
┌─────────────────────────────────────────────────────────────┐
│ Receive supplier invoice                                    │
│ 3-Way Match: PO ↔ GRN ↔ Invoice                            │
│ Calculate TDS (if applicable)                               │
│ Verify GST details                                          │
│ Approve for payment                                         │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 10: PAYMENT
┌─────────────────────────────────────────────────────────────┐
│ Schedule per payment terms (120-160 days)                   │
│ Deduct advance (if paid)                                    │
│ Deduct TDS                                                  │
│ Release payment                                             │
│ Update supplier scorecard                                   │
└─────────────────────────────────────────────────────────────┘
```

---

### 8.2 Job Work (Service PO) Flow

```
┌─────────────────────────────────────────────────────────────┐
│                 JOB WORK WORKFLOW                            │
└─────────────────────────────────────────────────────────────┘

STEP 1: CREATE SERVICE PO
┌─────────────────────────────────────────────────────────────┐
│ PO Type: JOB_WORK                                           │
│ Job Work Type: HEAT_TREATMENT                               │
│ Service: Hardening + Tempering                              │
│ Material: 500 pcs Gear Blanks                               │
│ Process Loss Allowed: 2%                                    │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 2: MATERIAL ISSUE
┌─────────────────────────────────────────────────────────────┐
│ WMS issues material to supplier                             │
│ Goods Issue: GI-2024-0100                                   │
│   - Item: Gear Blank P-1001                                 │
│   - Qty: 500 pcs                                            │
│   - Heat#: H2024-1128                                       │
│ Challan generated for transport                             │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 3: PROCESSING AT SUPPLIER
┌─────────────────────────────────────────────────────────────┐
│ Supplier performs heat treatment                            │
│ Expected: 7 days                                            │
│ System tracks material at supplier                          │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 4: MATERIAL RETURN
┌─────────────────────────────────────────────────────────────┐
│ Material received back                                      │
│ GRN created against Service PO                              │
│   - Received: 490 pcs                                       │
│   - Loss: 10 pcs (2%)                                       │
│   - Within tolerance: ✅                                    │
│ Same heat# maintained                                       │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 5: QUALITY CHECK
┌─────────────────────────────────────────────────────────────┐
│ QC checks hardness, microstructure                          │
│ Pass: Release to WIP                                        │
│ Fail: NCR against supplier                                  │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 6: INVOICE & PAYMENT
┌─────────────────────────────────────────────────────────────┐
│ Service invoice from supplier                               │
│ For processing charges only                                 │
│ TDS under Section 194C                                      │
│ Payment per terms                                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 9. Reports

### 9.1 Transaction Reports

| Report | Purpose |
|--------|---------|
| PR Register | All purchase requisitions |
| PO Register | All purchase orders |
| PO Pending Delivery | Open PO tracking |
| GRN Register | All goods receipts |
| Invoice Register | All supplier invoices |
| Payment Register | All payments made |

### 9.2 Analysis Reports

| Report | Purpose |
|--------|---------|
| Spend Analysis | Spend by category/supplier |
| Supplier Performance | Scorecard summary |
| Price Variance | PO vs contract analysis |
| Lead Time Analysis | Delivery performance |
| PO Cycle Time | Requisition to PO time |

### 9.3 Compliance Reports

| Report | Purpose |
|--------|---------|
| GST Summary | Tax paid by rate |
| TDS Summary | TDS deducted by section |
| Rate Contract Utilization | Contract usage tracking |
| Pending Approvals | Bottleneck analysis |
| Emergency PO Report | Exception tracking |

### 9.4 Director Dashboard

| Metric | Description |
|--------|-------------|
| Total Spend | Period spend |
| Open POs | Pending delivery |
| Pending Approvals | Awaiting action |
| Supplier Concentration | Top 5 suppliers % |
| Price Variances | Deviations flagged |
| Emergency POs | Exception count |
| Maverick Spend | Without PO |
| Supplier Ratings | Rating distribution |

---

## 10. Screen Designs

### 10.1 Supplier 360° View

| Section | Content |
|---------|---------|
| Header | Supplier name, code, rating badge |
| Tab 1: Profile | Contact, address, bank, documents |
| Tab 2: Orders | PO history, GRNs |
| Tab 3: Performance | Scorecard, trend chart |
| Tab 4: Quality | NCRs, inspections |
| Tab 5: Contracts | Rate contracts |
| Tab 6: Payments | Invoice, payment history |

### 10.2 PO Creation Screen

| Section | Fields |
|---------|--------|
| Header | PO type, Supplier, Delivery address |
| Terms | Payment, Delivery, Currency |
| Lines | Item, Qty, Rate, GST, Amount |
| Totals | Subtotal, Tax, Freight, Grand total |
| Notes | Terms, Internal notes |
| Attachments | Quote, drawings |

### 10.3 Quote Comparison Screen

| Column | Per Supplier |
|--------|--------------|
| Supplier Name | (Hidden if blind) |
| Item | Rate quoted |
| Delivery | Days offered |
| Payment Terms | Terms offered |
| Total Amount | Quote total |
| L1 Indicator | Lowest bidder flag |

### 10.4 Approval Inbox

| Column | Description |
|--------|-------------|
| Document | PR/PO number |
| Requester | Who raised |
| Amount | Value |
| Age | Days pending |
| Priority | Normal/Urgent |
| Actions | Approve/Reject/Query |

---

## 11. Audit Trail

### 11.1 Tracked Actions

Every action logged with:
- Who (User ID)
- When (Timestamp)
- Where (IP Address)
- What (Action type)
- Before (Previous value)
- After (New value)
- Why (Reason if applicable)

### 11.2 Immutable Log

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| documentType | Enum | PR, RFQ, PO, GRN, INVOICE |
| documentId | UUID | Document reference |
| action | Enum | CREATE, UPDATE, DELETE, APPROVE, REJECT |
| fieldChanged | String | Field name |
| oldValue | Text | Previous value |
| newValue | Text | New value |
| reason | Text | Reason for change |
| userId | UUID | User |
| userName | String | User name snapshot |
| ipAddress | String | IP address |
| userAgent | String | Browser/device |
| timestamp | Timestamp | Action time |

**Note:** This log is append-only. No updates or deletes allowed.

---

## 12. Supplier Portal (Future Phase)

### 12.1 Supplier Self-Service

| Feature | Description |
|---------|-------------|
| View POs | See orders placed |
| Acknowledge | Confirm acceptance |
| Update Delivery | Expected dispatch date |
| Submit Invoice | Upload invoice |
| View Payments | Check payment status |
| Upload Documents | Certificates, challans |
| Update Profile | Contact, bank details |

### 12.2 Portal Security

| Control | Implementation |
|---------|----------------|
| Bank Change | Requires buyer verification |
| Document Upload | Virus scan |
| Login | 2FA required |
| Session | Auto-logout 30 mins |

---

## 13. Configuration Summary

**Easily Add/Remove:**
- Suppliers and categories
- Items and HSN codes
- Payment and delivery terms
- Approval rules
- Reason codes
- Rate contracts

**Fixed (Not Configurable):**
- Audit trail structure
- 3-way matching logic
- GST/TDS calculations
- Segregation of duties
- Core approval workflow

---

This specification provides a complete SCM module designed for Ommi Forge's procurement operations with full India tax compliance, anti-corruption controls, and integration with WMS, QMS, MES, and Finance modules.
