# Customer Relationship Management (CRM) / Sales Module Specification

## Overview

The CRM Module manages all customer-facing activities for Ommi Forge, from customer onboarding through order fulfillment and post-sales support. It handles inquiries, quotations, sales orders (domestic and export), dispatch, and customer quality feedback. The system supports made-to-order (MTO) manufacturing with full heat number traceability.

**Key Characteristics:**
- Configurable master data (customers, products, pricing, terms, approval rules)
- Made-to-order (MTO) product management with customer drawings and specifications
- Multi-currency support for export customers (USD, EUR, GBP, INR)
- Blanket orders with scheduled releases (Kanban/JIT support)
- Full India GST compliance with E-Way Bill and E-Invoice
- Export documentation (Commercial Invoice, Packing List, COO, LC)
- Customer quality tracking (complaints, returns, PPM, scorecards)
- Heat number traceability from customer order to dispatch

**Design Principle:** Master data is fully configurable. Orders and dispatch follow strict audit rules with complete traceability. All quality and delivery data links back to heat numbers.

---

## 1. Master Data (Configurable)

### 1.1 Customers

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Customer code (auto or manual) |
| name | String | Legal name |
| tradeName | String | Trading name (if different) |
| customerType | Enum | OEM, TIER1, TIER2, DISTRIBUTOR, EXPORT, OTHER |
| industryId | UUID | Industry segment |
| parentCustomerId | UUID | Parent company (for hierarchy) |
| status | Enum | PROSPECT, ACTIVE, DORMANT, BLOCKED |
| lifecycleStage | Enum | PROSPECT, NEW, REGULAR, KEY_ACCOUNT, DORMANT, WIN_BACK |
| grade | Enum | A, B, C, D (volume/payment/potential) |
| gstin | String | GST registration number |
| pan | String | PAN number |
| tan | String | TAN number (for TDS) |
| iecCode | String | Import-Export Code (for exports) |
| registeredAddress | JSONB | Registered office address |
| billingAddress | JSONB | Billing address |
| primaryContactId | UUID | Primary contact person |
| paymentTermsId | UUID | Default payment terms |
| creditLimit | Decimal | Credit limit (INR) |
| creditDays | Integer | Credit period (120-160 days typical) |
| outstandingBalance | Decimal | Current outstanding |
| overdueBal | Decimal | Overdue amount |
| bankDetails | JSONB | Customer bank details |
| currency | String | Default currency (INR, USD, EUR, GBP) |
| priceListId | UUID | Assigned price list |
| salesPersonId | UUID | Assigned salesperson |
| isExportCustomer | Boolean | Export customer flag |
| defaultIncoterms | String | Default delivery terms (FOB, CIF, DDP) |
| preferredShippingMode | Enum | ROAD, RAIL, AIR, SEA |
| taxExempt | Boolean | Tax exempt status |
| taxExemptReason | String | Exemption certificate details |
| notes | Text | General notes |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

**Customer Address (JSONB):**
```json
{
  "line1": "123 Industrial Area",
  "line2": "Phase 2",
  "city": "Pune",
  "state": "Maharashtra",
  "stateCode": "27",
  "pincode": "411001",
  "country": "India"
}
```

**Customer Bank Details (JSONB):**
```json
{
  "bankName": "HDFC Bank",
  "branch": "Industrial Area",
  "accountNumber": "XXXX5678",
  "ifscCode": "HDFC0001234",
  "accountType": "CURRENT",
  "swiftCode": "HDFCINBB" 
}
```

---

### 1.2 Customer Ship-To Addresses

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer reference |
| addressCode | String | Address code (PLANT1, PLANT2, etc.) |
| name | String | Location name |
| address | JSONB | Full address |
| gstin | String | GSTIN for this location |
| contactPerson | String | Site contact |
| phone | String | Site phone |
| email | String | Site email |
| isDefault | Boolean | Default ship-to |
| deliveryInstructions | Text | Special instructions |
| leadTimeDays | Integer | Customer-specific lead time |
| isActive | Boolean | Active status |

---

### 1.3 Customer Contacts

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer reference |
| name | String | Contact name |
| designation | String | Job title |
| department | Enum | PURCHASE, QUALITY, ACCOUNTS, ENGINEERING, MANAGEMENT |
| phone | String | Phone number |
| mobile | String | Mobile number |
| email | String | Email address |
| isPrimary | Boolean | Primary contact |
| receiveOrderConfirmation | Boolean | CC on order emails |
| receiveDispatchAlerts | Boolean | CC on dispatch emails |
| receiveInvoices | Boolean | CC on invoice emails |
| isActive | Boolean | Active status |

---

### 1.4 Customer Hierarchy

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| parentCustomerId | UUID | Parent company |
| childCustomerId | UUID | Subsidiary |
| relationshipType | Enum | PARENT_SUBSIDIARY, GROUP_COMPANY, FRANCHISE |
| shareCredit | Boolean | Share credit limit |
| consolidateBilling | Boolean | Consolidated invoicing |

---

### 1.5 Industry Segments

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Segment code |
| name | String | Segment name |
| description | String | Description |
| isActive | Boolean | Active status |

**Default Industry Segments:**

| Code | Name | Examples |
|------|------|----------|
| AUTO | Automotive | OEMs, Tier 1 suppliers |
| AGRI | Agricultural Equipment | Tractor, harvester manufacturers |
| CONST | Construction Equipment | Earthmovers, cranes |
| MINING | Mining Equipment | Mining machinery |
| RAILWAY | Railways | Indian Railways, private |
| DEFENCE | Defence | Ordnance factories |
| GENERAL | General Engineering | Pumps, valves, machinery |
| EXPORT | Export Markets | International customers |

---

### 1.6 Customer Requirements

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer reference |
| requirementType | Enum | TEST, CERTIFICATION, MARKING, PACKAGING, DOCUMENTATION |
| description | String | Requirement description |
| details | JSONB | Specific requirements |
| isMandatory | Boolean | Mandatory for all orders |
| isActive | Boolean | Active status |

**Test Requirements (JSONB):**
```json
{
  "tests": [
    {"testCode": "NDT-MPI", "required": true, "frequency": "100%"},
    {"testCode": "HRD-HRC", "required": true, "frequency": "PER_LOT"},
    {"testCode": "DIM-CMM", "required": false, "frequency": "SAMPLE"}
  ],
  "certifications": ["EN10204_3.1", "MATERIAL_CERT", "DIMENSION_REPORT"]
}
```

**Marking Requirements (JSONB):**
```json
{
  "partNumberLocation": "END_FACE",
  "heatNumberRequired": true,
  "customerLogoRequired": false,
  "markingMethod": "LASER",
  "additionalMarking": ["DATE_CODE", "OMMI_LOGO"]
}
```

**Packaging Requirements (JSONB):**
```json
{
  "boxType": "WOODEN_PALLET",
  "maxWeightPerBox": 500,
  "labelFormat": "CUSTOMER_SPECIFIC",
  "barcodeRequired": true,
  "barcodeFormat": "CODE128",
  "specialInstructions": "VCI paper wrap required"
}
```

---

### 1.7 Customer Shutdowns

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer reference |
| shipToId | UUID | Specific location (optional) |
| shutdownType | Enum | ANNUAL, FESTIVAL, MAINTENANCE, OTHER |
| startDate | Date | Start date |
| endDate | Date | End date |
| description | String | Description |
| affectsDelivery | Boolean | No deliveries during period |
| createdBy | UUID | Created by |

---

### 1.8 Customer Documents

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer reference |
| documentType | Enum | PO, CONTRACT, NDA, QUALITY_AGREEMENT, RATE_CONTRACT, DRAWING, SPECIFICATION |
| documentNumber | String | Document number |
| title | String | Document title |
| issueDate | Date | Issue date |
| expiryDate | Date | Expiry date (if applicable) |
| filePath | String | Uploaded file path |
| uploadedBy | UUID | Uploaded by |
| uploadedAt | Timestamp | Upload time |
| notes | Text | Notes |

---

### 1.9 Customer Certifications

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer reference |
| certificationType | Enum | ISO_9001, IATF_16949, AS9100, ISO_14001, OHSAS_18001, OTHER |
| certificateNumber | String | Certificate number |
| issuingBody | String | Certification body |
| issueDate | Date | Issue date |
| expiryDate | Date | Expiry date |
| scope | String | Scope of certification |
| filePath | String | Certificate file |
| isActive | Boolean | Current certification |

---

## 2. Customer Products (Made-to-Order)

### 2.1 Customer Products Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer reference |
| customerPartNumber | String | Customer's part number |
| ommiPartNumber | String | Ommi's internal part number |
| productName | String | Product name/description |
| revision | String | Current revision |
| status | Enum | DEVELOPMENT, SAMPLE, PPAP, PRODUCTION, OBSOLETE |
| materialGrade | String | Steel grade |
| forgingWeight | Decimal | Forged weight (kg) |
| finishedWeight | Decimal | Finished weight (kg) |
| annualVolume | Decimal | Annual estimated volume |
| leadTimeDays | Integer | Standard lead time |
| moq | Decimal | Minimum order quantity |
| hsnCode | String | HSN code |
| drawingNumber | String | Drawing number |
| drawingRevision | String | Drawing revision |
| drawingFilePath | String | Drawing file path |
| specification | JSONB | Technical specifications |
| markingRequirements | JSONB | Part marking requirements |
| packagingRequirements | JSONB | Packaging requirements |
| testRequirements | JSONB | Testing requirements |
| routingId | UUID | Manufacturing routing (from APS) |
| toolingId | UUID | Associated tooling/die |
| toolingOwnership | Enum | OMMI_OWNED, CUSTOMER_OWNED, SHARED |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

**Specification (JSONB):**
```json
{
  "material": {
    "grade": "EN8",
    "specification": "IS 1570",
    "alternateGrades": ["C45", "1045"]
  },
  "dimensions": {
    "od": {"nominal": 85, "tolerance": "+0/-0.5"},
    "id": {"nominal": 45, "tolerance": "+0.5/-0"},
    "length": {"nominal": 120, "tolerance": "±0.5"}
  },
  "hardness": {
    "type": "HRC",
    "min": 28,
    "max": 32
  },
  "surfaceFinish": {
    "Ra": 3.2,
    "unit": "microns"
  },
  "treatments": ["NORMALIZING", "SHOT_BLAST"]
}
```

---

### 2.2 Product Revision History

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerProductId | UUID | Product reference |
| revisionNumber | String | Revision number |
| changeDate | Date | Change date |
| changeDescription | Text | What changed |
| changeReason | String | Why changed |
| previousDrawing | String | Previous drawing path |
| newDrawing | String | New drawing path |
| toolingImpact | Boolean | Tooling modification needed |
| priceImpact | Boolean | Price change needed |
| approvedBy | UUID | Customer approval |
| effectiveDate | Date | When effective |

---

### 2.3 Product Development Stages

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerProductId | UUID | Product reference |
| stage | Enum | INQUIRY, FEASIBILITY, TOOLING, SAMPLE, PPAP, APPROVED |
| status | Enum | IN_PROGRESS, COMPLETED, ON_HOLD, CANCELLED |
| startDate | Date | Stage start |
| targetDate | Date | Target completion |
| actualDate | Date | Actual completion |
| notes | Text | Notes |
| createdBy | UUID | Created by |

---

### 2.4 Feasibility Study

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerProductId | UUID | Product reference |
| studyNumber | String | Study number |
| studyDate | Date | Study date |
| requestedBy | String | Customer contact |
| estimatedVolume | Decimal | Annual volume |
| technicalFeasibility | Enum | YES, NO, WITH_MODIFICATION |
| technicalRemarks | Text | Technical comments |
| estimatedWeight | Decimal | Estimated forging weight |
| estimatedMaterial | String | Suggested material |
| estimatedProcess | Text | Suggested process route |
| toolingRequired | Boolean | New tooling needed |
| toolingCost | Decimal | Estimated tooling cost |
| estimatedPiecePrice | Decimal | Estimated piece price |
| nreCost | Decimal | Non-recurring engineering cost |
| leadTimeForSample | Integer | Days to first sample |
| leadTimeForProduction | Integer | Days for production orders |
| studiedBy | UUID | Engineer |
| approvedBy | UUID | Approved by |
| status | Enum | DRAFT, SUBMITTED, APPROVED, REJECTED |
| customerResponse | Text | Customer feedback |

---

### 2.5 Sample Orders

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| sampleNumber | String | Sample order number |
| customerProductId | UUID | Product reference |
| customerId | UUID | Customer |
| sampleType | Enum | DEVELOPMENT, PPAP, RE_QUALIFICATION |
| quantity | Decimal | Sample quantity |
| requiredDate | Date | Required by date |
| status | Enum | PENDING, IN_PRODUCTION, READY, DISPATCHED, APPROVED, REJECTED |
| toolingId | UUID | Die used |
| productionBatchId | UUID | MES batch reference |
| heatNumber | String | Heat number used |
| dispatchDate | Date | When dispatched |
| customerApproval | Enum | PENDING, APPROVED, CONDITIONAL, REJECTED |
| approvalDate | Date | Customer approval date |
| approvalRemarks | Text | Customer comments |
| deviations | JSONB | Accepted deviations |

---

### 2.6 PPAP (Production Part Approval Process)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| ppapNumber | String | PPAP submission number |
| customerProductId | UUID | Product reference |
| customerId | UUID | Customer |
| ppapLevel | Enum | LEVEL_1, LEVEL_2, LEVEL_3, LEVEL_4, LEVEL_5 |
| submissionDate | Date | Submission date |
| status | Enum | DRAFT, SUBMITTED, APPROVED, INTERIM, REJECTED |
| elements | JSONB | PPAP elements checklist |
| pswStatus | Enum | PENDING, SUBMITTED, APPROVED |
| pswNumber | String | Part Submission Warrant number |
| pswSignedBy | String | Customer signatory |
| approvalDate | Date | Approval date |
| expiryDate | Date | Approval expiry (if any) |
| conditions | Text | Conditional approval conditions |
| documents | JSONB | Document list with paths |

**PPAP Elements (JSONB):**
```json
{
  "elements": [
    {"element": "Design Records", "required": true, "submitted": true, "filePath": "/ppap/design.pdf"},
    {"element": "Engineering Change Documents", "required": false, "submitted": false},
    {"element": "Customer Engineering Approval", "required": true, "submitted": true},
    {"element": "Design FMEA", "required": true, "submitted": true},
    {"element": "Process Flow Diagram", "required": true, "submitted": true},
    {"element": "Process FMEA", "required": true, "submitted": true},
    {"element": "Control Plan", "required": true, "submitted": true},
    {"element": "MSA Studies", "required": true, "submitted": true},
    {"element": "Dimensional Results", "required": true, "submitted": true},
    {"element": "Material Test Results", "required": true, "submitted": true},
    {"element": "Initial Process Studies", "required": true, "submitted": true},
    {"element": "Qualified Lab Documentation", "required": true, "submitted": true},
    {"element": "Appearance Approval Report", "required": false, "submitted": false},
    {"element": "Sample Production Parts", "required": true, "submitted": true},
    {"element": "Master Sample", "required": true, "submitted": true},
    {"element": "Checking Aids", "required": false, "submitted": false},
    {"element": "Customer Specific Requirements", "required": true, "submitted": true},
    {"element": "Part Submission Warrant", "required": true, "submitted": true}
  ]
}
```

---

### 2.7 Product Chemical Specification

**Purpose:** Define the required chemical composition for each product. This is used to verify that raw material stock meets the product's chemistry requirements before allocation and cutting.

#### Chemical Elements Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Element code (C, Mn, Si, Cr, Mo, Ni, V, S, P, etc.) |
| name | String | Element name (Carbon, Manganese, etc.) |
| unit | String | Unit of measure (%, ppm) |
| isActive | Boolean | Active element |

**Default Chemical Elements:**

| Code | Name | Typical Unit |
|------|------|--------------|
| C | Carbon | % |
| Mn | Manganese | % |
| Si | Silicon | % |
| Cr | Chromium | % |
| Mo | Molybdenum | % |
| Ni | Nickel | % |
| V | Vanadium | % |
| S | Sulphur | % (max) |
| P | Phosphorus | % (max) |
| Cu | Copper | % |
| Al | Aluminium | % |
| Ti | Titanium | % |
| B | Boron | ppm |
| N | Nitrogen | ppm |

---

#### Material Grade Specifications

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| gradeCode | String | Grade code (EN8, SAE4140, 42CrMo4, etc.) |
| gradeName | String | Full grade name |
| specification | String | Standard (IS 1570, SAE, DIN, etc.) |
| description | Text | Grade description |
| isActive | Boolean | Active grade |

---

#### Grade Chemistry Specification (Template)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| gradeId | UUID | Material grade reference |
| elementId | UUID | Chemical element |
| minPercent | Decimal | Minimum % (null if no min) |
| maxPercent | Decimal | Maximum % (null if no max) |
| targetPercent | Decimal | Target/nominal % (optional) |
| isMandatory | Boolean | Must verify this element |

**Example: EN8 (C45) Chemistry Specification:**

| Element | Min % | Max % | Target % |
|---------|-------|-------|----------|
| C | 0.40 | 0.50 | 0.45 |
| Mn | 0.60 | 0.90 | 0.75 |
| Si | 0.10 | 0.35 | 0.25 |
| S | - | 0.050 | - |
| P | - | 0.050 | - |

**Example: SAE4140 (42CrMo4) Chemistry Specification:**

| Element | Min % | Max % | Target % |
|---------|-------|-------|----------|
| C | 0.38 | 0.43 | 0.40 |
| Mn | 0.75 | 1.00 | 0.87 |
| Si | 0.15 | 0.35 | 0.25 |
| Cr | 0.80 | 1.10 | 0.95 |
| Mo | 0.15 | 0.25 | 0.20 |
| S | - | 0.040 | - |
| P | - | 0.035 | - |

---

#### Product Chemistry Specification

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerProductId | UUID | Customer product reference |
| gradeId | UUID | Base material grade |
| elementId | UUID | Chemical element |
| minPercent | Decimal | Minimum % allowed |
| maxPercent | Decimal | Maximum % allowed |
| overrideReason | Text | Why different from grade spec |
| isMandatory | Boolean | Must check this element |
| createdAt | Timestamp | Created date |
| updatedBy | UUID | Last updated by |

**Note:** Product chemistry can:
1. Use grade template directly (copy from grade spec)
2. Override grade spec (customer requires tighter limits)
3. Add additional elements (customer requires extra checks)

**Business Rules:**
- When a product is created with a material grade, chemistry spec is copied from grade template
- Customer can request tighter tolerances (e.g., C: 0.40-0.43 instead of 0.38-0.45)
- Product chemistry is verified against raw material stock during APS allocation
- Only stock with matching chemistry can be allocated/issued for production

---

#### Chemistry Verification in Order Flow

```
Product Created → Chemistry Spec Defined → Sales Order Placed
                         ↓
              APS Allocates Material
                         ↓
         Check Stock Lot Chemistry vs Product Spec
                         ↓
         ┌───────────────┴───────────────┐
         ↓                               ↓
     MATCH                           NO MATCH
         ↓                               ↓
   Allocate Lot                    Mark Unavailable
   Proceed to Cut                  Generate PR for
                                   New Material
```

---

## 3. Tooling Management

### 3.1 Tooling Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| toolingCode | String | Tooling/die code |
| toolingType | Enum | FORGING_DIE, TRIMMING_DIE, FIXTURE, GAUGE |
| name | String | Tooling name |
| customerProductId | UUID | For which product |
| ownership | Enum | OMMI_OWNED, CUSTOMER_OWNED, SHARED |
| customerId | UUID | Customer (if customer-owned) |
| status | Enum | DEVELOPMENT, ACTIVE, UNDER_REPAIR, RETIRED |
| currentLocation | String | Physical location |
| expectedLife | Integer | Expected life (pieces) |
| currentLife | Integer | Pieces produced |
| remainingLife | Integer | Calculated remaining |
| lastMaintenanceDate | Date | Last maintenance |
| nextMaintenanceDue | Date | Next due |
| acquisitionCost | Decimal | Original cost |
| customerContribution | Decimal | Customer paid amount |
| createdAt | Timestamp | Created date |

---

### 3.2 Tooling Life Tracking

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| toolingId | UUID | Tooling reference |
| productionBatchId | UUID | MES batch |
| quantity | Decimal | Pieces produced |
| recordDate | Date | Production date |
| cumulative | Integer | Cumulative count |

---

### 3.3 Tooling Maintenance

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| toolingId | UUID | Tooling reference |
| maintenanceType | Enum | ROUTINE, REPAIR, REFURBISHMENT |
| workOrderId | UUID | Tool room work order |
| startDate | Date | Start date |
| completionDate | Date | Completion date |
| cost | Decimal | Maintenance cost |
| lifeExtension | Integer | Life extended by (pieces) |
| remarks | Text | Notes |

---

## 4. Inquiries & RFQs

### 4.1 Customer Inquiry

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inquiryNumber | String | Inquiry number (auto) |
| inquiryDate | Date | Received date |
| customerId | UUID | Customer |
| contactId | UUID | Customer contact |
| inquirySource | Enum | DIRECT, EMAIL, WEBSITE, REFERRAL, EXHIBITION |
| status | Enum | NEW, IN_REVIEW, QUOTED, WON, LOST, CANCELLED |
| priority | Enum | NORMAL, HIGH, URGENT |
| responseDeadline | Date | Response due date |
| estimatedValue | Decimal | Estimated annual value |
| currency | String | Currency |
| notes | Text | Notes |
| assignedTo | UUID | Assigned salesperson |
| createdAt | Timestamp | Created date |

---

### 4.2 Inquiry Items

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inquiryId | UUID | Inquiry reference |
| lineNumber | Integer | Line number |
| customerPartNumber | String | Customer part number |
| description | String | Description |
| annualVolume | Decimal | Annual requirement |
| uom | String | Unit of measure |
| drawingFilePath | String | Drawing file |
| targetPrice | Decimal | Customer target price |
| existingSupplier | String | Current supplier (if any) |
| remarks | Text | Notes |
| feasibilityStatus | Enum | PENDING, FEASIBLE, NOT_FEASIBLE |

---

### 4.3 Lost Order Analysis

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inquiryId | UUID | Inquiry reference |
| analysisDate | Date | Analysis date |
| lostReason | Enum | PRICE, DELIVERY, QUALITY, CAPACITY, COMPETITION, CUSTOMER_DECISION |
| competitorName | String | Winning competitor |
| competitorPrice | Decimal | Competitor's price |
| priceGap | Decimal | Gap percentage |
| detailAnalysis | Text | Detailed analysis |
| lessonsLearned | Text | What we learned |
| futureActions | Text | Actions for future |
| analyzedBy | UUID | Analyzed by |

---

### 4.4 Competitor Tracking

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer reference |
| competitorName | String | Competitor name |
| productsSupplied | Text | What they supply |
| strengths | Text | Their strengths |
| weaknesses | Text | Their weaknesses |
| pricePosition | Enum | LOWER, SIMILAR, HIGHER |
| qualityPosition | Enum | LOWER, SIMILAR, HIGHER |
| marketShare | Decimal | Estimated share % |
| notes | Text | Intelligence notes |
| lastUpdated | Date | Last updated |

---

## 5. Quotations

### 5.1 Quotation Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| quotationNumber | String | Quote number (auto) |
| revisionNumber | Integer | Revision (1, 2, 3...) |
| quotationDate | Date | Quote date |
| customerId | UUID | Customer |
| shipToId | UUID | Ship-to address |
| inquiryId | UUID | Source inquiry (optional) |
| currency | String | Currency (INR, USD, EUR, GBP) |
| exchangeRate | Decimal | Exchange rate to INR |
| validityDays | Integer | Quote validity (days) |
| validUntil | Date | Valid until date |
| paymentTermsId | UUID | Payment terms |
| deliveryTermsId | UUID | Delivery terms (Incoterms) |
| leadTimeDays | Integer | Delivery lead time |
| subtotal | Decimal | Before tax |
| toolingTotal | Decimal | Tooling charges |
| discountPercent | Decimal | Overall discount % |
| discountAmount | Decimal | Discount amount |
| taxableAmount | Decimal | Taxable amount |
| cgstAmount | Decimal | CGST (if same state) |
| sgstAmount | Decimal | SGST (if same state) |
| igstAmount | Decimal | IGST (if different state) |
| totalTax | Decimal | Total tax |
| grandTotal | Decimal | Grand total |
| status | Enum | DRAFT, PENDING_APPROVAL, SENT, ACCEPTED, REJECTED, EXPIRED, REVISED |
| approvalStatus | Enum | PENDING, APPROVED, REJECTED |
| approvalHistory | JSONB | Approval trail |
| sentAt | Timestamp | Sent to customer |
| respondedAt | Timestamp | Customer response time |
| customerPoNumber | String | Customer PO (if accepted) |
| rejectionReason | String | If rejected |
| termsAndConditions | Text | T&C |
| notes | Text | Internal notes |
| createdBy | UUID | Created by |
| approvedBy | UUID | Approved by |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Updated date |

---

### 5.2 Quotation Lines

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| quotationId | UUID | Header reference |
| lineNumber | Integer | Line number |
| customerProductId | UUID | Customer product (if existing) |
| customerPartNumber | String | Customer part number |
| ommiPartNumber | String | Ommi part number |
| description | String | Description |
| quantity | Decimal | Quoted quantity |
| uom | String | Unit of measure |
| unitPrice | Decimal | Price per unit |
| discountPercent | Decimal | Line discount % |
| netPrice | Decimal | Net price per unit |
| lineTotal | Decimal | Line total |
| hsnCode | String | HSN code |
| gstRate | Decimal | GST rate % |
| leadTimeDays | Integer | Delivery time for this item |
| toolingRequired | Boolean | New tooling needed |
| toolingCost | Decimal | Tooling charge |
| nreCost | Decimal | NRE charge |
| moq | Decimal | Minimum order qty |
| remarks | Text | Line remarks |

---

### 5.3 Quotation Revision History

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| quotationId | UUID | Current quotation |
| previousQuotationId | UUID | Previous version |
| revisionNumber | Integer | Revision number |
| revisionDate | Date | Revision date |
| changeReason | String | Why revised |
| changesummary | Text | What changed |
| revisedBy | UUID | Revised by |

---

### 5.4 Pricing Approval

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| quotationId | UUID | Quotation reference |
| approvalType | Enum | DISCOUNT, SPECIAL_PRICE, CREDIT_TERMS |
| requestedValue | Decimal | Requested value |
| standardValue | Decimal | Standard value |
| variance | Decimal | Variance % |
| justification | Text | Reason for request |
| status | Enum | PENDING, APPROVED, REJECTED |
| approverLevel | Integer | Approval level |
| approvedBy | UUID | Approver |
| approvedAt | Timestamp | Approval time |
| remarks | Text | Approver remarks |

**Approval Matrix:**

| Discount % | Approver |
|------------|----------|
| Up to 5% | Sales Manager |
| 5-10% | Sales Head |
| 10-15% | Plant Head |
| Above 15% | Director |

---

## 6. Pricing Engine

### 6.1 Price Lists

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Price list code |
| name | String | Price list name |
| currency | String | Currency |
| effectiveFrom | Date | Effective from |
| effectiveTo | Date | Effective to |
| status | Enum | ACTIVE, INACTIVE |
| isDefault | Boolean | Default price list |

---

### 6.2 Product Prices

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| priceListId | UUID | Price list reference |
| customerProductId | UUID | Product |
| basePrice | Decimal | Base price per unit |
| currency | String | Currency |
| uom | String | Unit of measure |
| minQty | Decimal | Minimum quantity |
| effectiveFrom | Date | Effective from |
| effectiveTo | Date | Effective to |
| notes | Text | Notes |

---

### 6.3 Customer-Specific Pricing

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| customerProductId | UUID | Product |
| specialPrice | Decimal | Special price |
| discountPercent | Decimal | Discount % from standard |
| currency | String | Currency |
| validFrom | Date | Valid from |
| validTo | Date | Valid to |
| approvedBy | UUID | Approved by |
| approvalDate | Date | Approval date |
| reason | String | Reason for special price |

---

### 6.4 Volume Discounts

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerProductId | UUID | Product (or null for all) |
| customerId | UUID | Customer (or null for all) |
| minQty | Decimal | Minimum quantity |
| maxQty | Decimal | Maximum quantity |
| discountPercent | Decimal | Discount % |
| discountAmount | Decimal | Fixed discount amount |
| effectiveFrom | Date | Effective from |
| effectiveTo | Date | Effective to |

---

### 6.5 Exchange Rates

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| fromCurrency | String | From currency |
| toCurrency | String | To currency (usually INR) |
| rate | Decimal | Exchange rate |
| effectiveDate | Date | Effective date |
| source | String | Rate source |
| enteredBy | UUID | Entered by |

---

### 6.6 Incoterms

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Incoterm code |
| name | String | Full name |
| description | Text | Description |
| freightResponsibility | Enum | SELLER, BUYER |
| insuranceResponsibility | Enum | SELLER, BUYER |
| riskTransferPoint | String | Where risk transfers |
| applicableTo | Enum | SEA, AIR, ANY |
| isActive | Boolean | Active status |

**Default Incoterms:**

| Code | Name | Freight | Insurance | Risk Transfer |
|------|------|---------|-----------|---------------|
| EXW | Ex Works | BUYER | BUYER | Seller's premises |
| FOB | Free on Board | SELLER | BUYER | Ship's rail |
| CIF | Cost, Insurance, Freight | SELLER | SELLER | Ship's rail |
| DAP | Delivered at Place | SELLER | SELLER | Destination |
| DDP | Delivered Duty Paid | SELLER | SELLER | Destination (duties paid) |

---

## 7. Sales Orders

### 7.1 Sales Order Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| orderNumber | String | Sales order number (auto) |
| orderDate | Date | Order date |
| orderType | Enum | STANDARD, BLANKET, SAMPLE, REPLACEMENT |
| customerId | UUID | Customer |
| customerPoNumber | String | Customer PO number |
| customerPoDate | Date | Customer PO date |
| quotationId | UUID | Source quotation (optional) |
| rateContractId | UUID | Rate contract (optional) |
| blanketOrderId | UUID | Parent blanket order (if release) |
| shipToId | UUID | Ship-to address |
| billToAddress | JSONB | Billing address |
| shipToAddress | JSONB | Shipping address |
| currency | String | Currency |
| exchangeRate | Decimal | Exchange rate |
| paymentTermsId | UUID | Payment terms |
| deliveryTermsId | UUID | Delivery terms |
| promiseDate | Date | Promised delivery date |
| promiseDateSource | Enum | MANUAL, APS_ATP, APS_CTP |
| subtotal | Decimal | Before tax |
| discountAmount | Decimal | Discount |
| taxableAmount | Decimal | Taxable amount |
| cgstAmount | Decimal | CGST |
| sgstAmount | Decimal | SGST |
| igstAmount | Decimal | IGST |
| totalTax | Decimal | Total tax |
| freightCharges | Decimal | Freight charges |
| packagingCharges | Decimal | Packaging charges |
| roundOff | Decimal | Round off |
| grandTotal | Decimal | Grand total |
| advanceReceived | Decimal | Advance received |
| balanceDue | Decimal | Balance due |
| status | Enum | DRAFT, CONFIRMED, IN_PRODUCTION, PARTIALLY_DISPATCHED, DISPATCHED, INVOICED, CLOSED, CANCELLED |
| priority | Enum | NORMAL, HIGH, URGENT |
| approvalStatus | Enum | PENDING, APPROVED |
| creditCheckStatus | Enum | PASSED, FAILED, OVERRIDE |
| approvedBy | UUID | Approved by |
| termsAndConditions | Text | T&C |
| internalNotes | Text | Internal notes |
| createdBy | UUID | Created by |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Updated date |

---

### 7.2 Sales Order Lines

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| orderId | UUID | Header reference |
| lineNumber | Integer | Line number |
| customerProductId | UUID | Product |
| customerPartNumber | String | Customer part number |
| ommiPartNumber | String | Ommi part number |
| description | String | Description |
| quantity | Decimal | Order quantity |
| uom | String | Unit of measure |
| unitPrice | Decimal | Unit price |
| discountPercent | Decimal | Discount % |
| netPrice | Decimal | Net price |
| lineTotal | Decimal | Line total |
| hsnCode | String | HSN code |
| gstRate | Decimal | GST rate |
| requestedDate | Date | Customer requested date |
| promisedDate | Date | Promised delivery date |
| scheduledDate | Date | Scheduled in APS |
| producedQty | Decimal | Qty produced |
| dispatchedQty | Decimal | Qty dispatched |
| invoicedQty | Decimal | Qty invoiced |
| openQty | Decimal | Open quantity |
| status | Enum | OPEN, PARTIAL, COMPLETE, CANCELLED |
| apsBatchId | UUID | APS batch reference |
| mesBatchId | UUID | MES batch reference |
| remarks | Text | Line remarks |

---

### 7.3 Sales Order Workflow

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SALES ORDER WORKFLOW                              │
└─────────────────────────────────────────────────────────────────────┘

STEP 1: ORDER ENTRY
┌─────────────────────────────────────────────────────────────────────┐
│ Customer PO received                                                 │
│ ├── Manual entry OR                                                 │
│ ├── Convert from quotation OR                                       │
│ └── Release from blanket order                                      │
│                                                                      │
│ System checks:                                                       │
│ ├── Customer credit limit                                           │
│ ├── Product exists and active                                       │
│ └── Price validity                                                  │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 2: PROMISE DATE
┌─────────────────────────────────────────────────────────────────────┐
│ Call APS for Promise Date:                                          │
│ ├── ATP (Available to Promise) - from existing stock               │
│ ├── CTP (Capable to Promise) - considering production capacity      │
│                                                                      │
│ If cannot meet requested date:                                       │
│ ├── Show earliest possible date                                     │
│ └── Require manual override with reason                             │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 3: CREDIT CHECK
┌─────────────────────────────────────────────────────────────────────┐
│ Check: Outstanding + This Order ≤ Credit Limit                       │
│                                                                      │
│ IF PASS → Proceed                                                    │
│ IF FAIL → Block, require credit override by Finance                  │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 4: ORDER CONFIRMATION
┌─────────────────────────────────────────────────────────────────────┐
│ Status → CONFIRMED                                                   │
│ Generate Order Acknowledgment                                        │
│ Send to customer (auto-notification if enabled)                      │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 5: PLANNING
┌─────────────────────────────────────────────────────────────────────┐
│ Release to APS for scheduling                                        │
│ APS creates production batches                                       │
│ MES receives work orders                                             │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 6: PRODUCTION
┌─────────────────────────────────────────────────────────────────────┐
│ MES tracks production with heat number                               │
│ QMS performs inspections                                             │
│ Finished goods moved to WMS                                          │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 7: DISPATCH
┌─────────────────────────────────────────────────────────────────────┐
│ Dispatch planning against order                                      │
│ Create packing list                                                  │
│ Generate E-Way Bill                                                  │
│ Ship to customer                                                     │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 8: INVOICING
┌─────────────────────────────────────────────────────────────────────┐
│ Generate sales invoice                                               │
│ E-Invoice generation (if applicable)                                 │
│ Update AR                                                            │
│ Order status → INVOICED (or CLOSED if complete)                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 8. Blanket Orders

### 8.1 Blanket Order Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| blanketNumber | String | Blanket order number |
| customerId | UUID | Customer |
| customerPoNumber | String | Customer blanket PO |
| customerPoDate | Date | PO date |
| rateContractId | UUID | Rate contract reference |
| validFrom | Date | Valid from |
| validTo | Date | Valid to |
| currency | String | Currency |
| totalValue | Decimal | Total blanket value |
| consumedValue | Decimal | Value consumed |
| remainingValue | Decimal | Remaining value |
| status | Enum | ACTIVE, FULLY_RELEASED, EXPIRED, CANCELLED |
| deliverySchedule | Enum | WEEKLY, BI_WEEKLY, MONTHLY, ON_CALL |
| notes | Text | Notes |
| createdBy | UUID | Created by |

---

### 8.2 Blanket Order Lines

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| blanketOrderId | UUID | Header reference |
| lineNumber | Integer | Line number |
| customerProductId | UUID | Product |
| totalQty | Decimal | Total blanket quantity |
| releasedQty | Decimal | Qty released so far |
| remainingQty | Decimal | Remaining quantity |
| unitPrice | Decimal | Fixed unit price |
| monthlyQty | Decimal | Typical monthly quantity |

---

### 8.3 Blanket Order Schedule

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| blanketLineId | UUID | Blanket line reference |
| scheduleDate | Date | Scheduled delivery date |
| scheduledQty | Decimal | Scheduled quantity |
| releaseOrderId | UUID | Actual release order |
| status | Enum | SCHEDULED, RELEASED, DELIVERED, CANCELLED |

---

### 8.4 Kanban/JIT Deliveries

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| shipToId | UUID | Delivery location |
| customerProductId | UUID | Product |
| kanbanQty | Decimal | Kanban lot size |
| safetyStock | Decimal | Min stock at customer |
| maxStock | Decimal | Max stock at customer |
| deliveryFrequency | Enum | DAILY, TWICE_WEEKLY, WEEKLY |
| leadTimeHours | Integer | Delivery lead time |
| isActive | Boolean | Active kanban |

---

## 9. Rate Contracts

### 9.1 Customer Rate Contract

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| contractNumber | String | Contract number |
| customerId | UUID | Customer |
| title | String | Contract title |
| validFrom | Date | Start date |
| validTo | Date | End date |
| currency | String | Currency |
| paymentTermsId | UUID | Payment terms |
| deliveryTermsId | UUID | Delivery terms |
| priceEscalation | JSONB | Price escalation clause |
| volumeCommitment | Decimal | Committed volume |
| penaltyClause | Text | Penalty for non-performance |
| status | Enum | DRAFT, ACTIVE, EXPIRED, TERMINATED |
| documentPath | String | Contract document |
| signedDate | Date | Signing date |
| createdBy | UUID | Created by |
| approvedBy | UUID | Approved by |

**Price Escalation (JSONB):**
```json
{
  "type": "MATERIAL_LINKED",
  "baseMaterial": "EN8",
  "basePrice": 65000,
  "formula": "If steel price changes by more than 5%, price adjusts proportionally",
  "reviewFrequency": "QUARTERLY",
  "lastReviewDate": "2025-01-01",
  "nextReviewDate": "2025-04-01"
}
```

---

### 9.2 Rate Contract Items

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| contractId | UUID | Contract reference |
| customerProductId | UUID | Product |
| unitPrice | Decimal | Contracted price |
| minQtyPerRelease | Decimal | Minimum release qty |
| maxQtyPerMonth | Decimal | Maximum monthly qty |
| leadTimeDays | Integer | Agreed lead time |

---

## 10. Sales Forecasting

### 10.1 Customer Forecast

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| forecastPeriod | String | Period (2025-Q1) |
| periodType | Enum | MONTHLY, QUARTERLY |
| status | Enum | DRAFT, SUBMITTED, APPROVED |
| submittedBy | UUID | Submitted by |
| submittedAt | Timestamp | Submission time |
| approvedBy | UUID | Approved by |
| approvedAt | Timestamp | Approval time |
| notes | Text | Notes |

---

### 10.2 Forecast Lines

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| forecastId | UUID | Forecast reference |
| customerProductId | UUID | Product |
| forecastQty | Decimal | Forecasted quantity |
| forecastValue | Decimal | Forecasted value |
| previousActual | Decimal | Previous period actual |
| variance | Decimal | Variance % |
| confidence | Enum | HIGH, MEDIUM, LOW |

---

### 10.3 Forecast vs Actual

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| customerProductId | UUID | Product |
| period | String | Period |
| forecastQty | Decimal | Forecasted |
| actualQty | Decimal | Actual ordered |
| variance | Decimal | Variance % |
| varianceReason | String | Reason if significant |

---

## 11. Dispatch Planning

### 11.1 Dispatch Plan

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| planNumber | String | Plan number |
| planDate | Date | Plan date |
| dispatchDate | Date | Planned dispatch date |
| customerId | UUID | Customer |
| shipToId | UUID | Ship-to address |
| vehicleType | Enum | TRUCK, CONTAINER, COURIER, CUSTOMER_PICKUP |
| transporterId | UUID | Transporter |
| status | Enum | PLANNED, PICKING, PACKED, DISPATCHED, DELIVERED |
| createdBy | UUID | Created by |

---

### 11.2 Dispatch Plan Lines

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| planId | UUID | Plan reference |
| orderLineId | UUID | Sales order line |
| wmsBatchId | UUID | WMS batch to pick |
| heatNumber | String | Heat number |
| quantity | Decimal | Quantity to dispatch |
| pickedQty | Decimal | Quantity picked |
| packedQty | Decimal | Quantity packed |

---

## 12. Packing & Shipping

### 12.1 Packing List

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| packingListNumber | String | Packing list number |
| packingDate | Date | Packing date |
| dispatchPlanId | UUID | Dispatch plan reference |
| customerId | UUID | Customer |
| shipToId | UUID | Ship-to address |
| totalPackages | Integer | Number of packages |
| totalGrossWeight | Decimal | Gross weight (kg) |
| totalNetWeight | Decimal | Net weight (kg) |
| dimensions | JSONB | Package dimensions |
| status | Enum | DRAFT, CONFIRMED, DISPATCHED |
| packedBy | UUID | Packed by |

---

### 12.2 Packing List Lines

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| packingListId | UUID | Header reference |
| lineNumber | Integer | Line number |
| orderLineId | UUID | Sales order line |
| customerPartNumber | String | Part number |
| description | String | Description |
| quantity | Decimal | Quantity |
| uom | String | UOM |
| heatNumber | String | Heat number |
| lotNumber | String | Lot number |
| packageNumber | String | Package number |
| grossWeight | Decimal | Gross weight |
| netWeight | Decimal | Net weight |

---

### 12.3 Shipment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| shipmentNumber | String | Shipment number |
| shipmentDate | Date | Dispatch date |
| packingListId | UUID | Packing list |
| transporterId | UUID | Transporter |
| transporterName | String | Transporter name |
| vehicleNumber | String | Vehicle number |
| driverName | String | Driver name |
| driverPhone | String | Driver phone |
| ewayBillNumber | String | E-Way Bill number |
| ewayBillDate | Date | E-Way Bill date |
| ewayBillValidUntil | Date | E-Way Bill validity |
| lrNumber | String | Lorry receipt number |
| lrDate | Date | LR date |
| freightAmount | Decimal | Freight amount |
| freightPaidBy | Enum | OMMI, CUSTOMER |
| insuranceAmount | Decimal | Insurance amount |
| expectedDeliveryDate | Date | Expected arrival |
| actualDeliveryDate | Date | Actual delivery |
| deliveryStatus | Enum | IN_TRANSIT, DELIVERED, ISSUE |
| podNumber | String | Proof of delivery |
| podDate | Date | POD date |
| podFilePath | String | POD document |
| receivedBy | String | Received by at customer |
| remarks | Text | Remarks |

---

### 12.4 E-Way Bill

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| shipmentId | UUID | Shipment reference |
| ewayBillNumber | String | 12-digit E-Way Bill number |
| generatedAt | Timestamp | Generation time |
| validUntil | Timestamp | Validity |
| status | Enum | ACTIVE, CANCELLED, EXPIRED |
| transactionType | Enum | OUTWARD, INWARD |
| supplyType | Enum | SALE, EXPORT, JOB_WORK |
| subSupplyType | String | Sub-type |
| documentType | Enum | TAX_INVOICE, DELIVERY_CHALLAN |
| documentNumber | String | Invoice/Challan number |
| documentDate | Date | Document date |
| fromGstin | String | Ommi GSTIN |
| fromAddress | JSONB | From address |
| toGstin | String | Customer GSTIN |
| toAddress | JSONB | To address |
| totalValue | Decimal | Total value |
| hsnCodes | JSONB | HSN codes and values |
| vehicleNumber | String | Vehicle number |
| transporterId | String | Transporter GSTIN |
| transporterName | String | Transporter name |
| distanceKm | Integer | Distance in km |
| vehicleType | Enum | REGULAR, ODC |
| transMode | Enum | ROAD, RAIL, AIR, SHIP |

---

## 13. Export Documentation

### 13.1 Commercial Invoice (Export)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| invoiceNumber | String | Invoice number |
| invoiceDate | Date | Invoice date |
| shipmentId | UUID | Shipment reference |
| orderId | UUID | Sales order |
| customerId | UUID | Customer |
| buyerName | String | Buyer name |
| buyerAddress | JSONB | Buyer address |
| buyerCountry | String | Country |
| consigneeName | String | Consignee (if different) |
| consigneeAddress | JSONB | Consignee address |
| notifyParty | String | Notify party |
| currency | String | Currency |
| exchangeRate | Decimal | Exchange rate |
| incoterms | String | Delivery terms |
| portOfLoading | String | Port of loading |
| portOfDischarge | String | Port of discharge |
| finalDestination | String | Final destination |
| countryOfOrigin | String | Country of origin |
| paymentTerms | String | Payment terms |
| lcNumber | String | LC number (if applicable) |
| lcDate | Date | LC date |
| lcBank | String | LC issuing bank |
| totalFobValue | Decimal | FOB value |
| freightCharges | Decimal | Freight |
| insuranceCharges | Decimal | Insurance |
| totalCifValue | Decimal | CIF value |
| totalPackages | Integer | Number of packages |
| grossWeight | Decimal | Gross weight |
| netWeight | Decimal | Net weight |
| status | Enum | DRAFT, FINAL, CANCELLED |

---

### 13.2 Export Invoice Lines

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| invoiceId | UUID | Invoice reference |
| lineNumber | Integer | Line number |
| description | String | Description of goods |
| hsCode | String | HS code |
| countryOfOrigin | String | Origin country |
| quantity | Decimal | Quantity |
| uom | String | UOM |
| unitPrice | Decimal | Unit price |
| amount | Decimal | Line amount |
| heatNumber | String | Heat number |

---

### 13.3 Certificate of Origin

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| certificateNumber | String | COO number |
| shipmentId | UUID | Shipment |
| invoiceId | UUID | Invoice reference |
| issuingAuthority | String | Chamber of commerce |
| issueDate | Date | Issue date |
| countryOfOrigin | String | Origin country |
| destinationCountry | String | Destination |
| filePath | String | Scanned COO |
| status | Enum | APPLIED, ISSUED, DISPATCHED |

---

## 14. Trade Finance

### 14.1 Letter of Credit (LC)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| lcNumber | String | LC number |
| customerId | UUID | Customer |
| orderId | UUID | Sales order |
| lcType | Enum | SIGHT, USANCE, DEFERRED |
| issuingBank | String | Issuing bank |
| advisingBank | String | Advising bank |
| lcAmount | Decimal | LC amount |
| currency | String | Currency |
| issueDate | Date | Issue date |
| expiryDate | Date | Expiry date |
| latestShipmentDate | Date | Latest shipment date |
| portOfLoading | String | Port of loading |
| portOfDischarge | String | Port of discharge |
| incoterms | String | Incoterms |
| documentsRequired | JSONB | Required documents |
| partialShipment | Boolean | Partial allowed |
| transshipment | Boolean | Transshipment allowed |
| lcConditions | Text | Special conditions |
| status | Enum | RECEIVED, ACCEPTED, AMENDMENT_PENDING, UTILIZED, EXPIRED |
| amendmentHistory | JSONB | Amendments |
| utilizedAmount | Decimal | Amount utilized |
| balanceAmount | Decimal | Balance |
| filePath | String | LC document |

---

### 14.2 Bank Guarantee (Received)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| bgNumber | String | BG number |
| customerId | UUID | Customer |
| orderId | UUID | Order reference |
| bgType | Enum | PERFORMANCE, ADVANCE, EMD |
| issuingBank | String | Bank name |
| bgAmount | Decimal | Guarantee amount |
| currency | String | Currency |
| issueDate | Date | Issue date |
| expiryDate | Date | Expiry date |
| claimPeriod | Date | Claim deadline |
| purpose | String | Purpose |
| status | Enum | ACTIVE, EXPIRED, INVOKED, RETURNED |
| filePath | String | BG document |

---

### 14.3 Customer Advances

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| orderId | UUID | Order reference |
| advanceNumber | String | Receipt number |
| advanceDate | Date | Receipt date |
| amount | Decimal | Amount received |
| currency | String | Currency |
| paymentMode | Enum | BANK_TRANSFER, CHEQUE, DD |
| referenceNumber | String | Bank reference |
| utilizedAmount | Decimal | Amount adjusted |
| balanceAmount | Decimal | Balance |
| status | Enum | RECEIVED, PARTIALLY_ADJUSTED, FULLY_ADJUSTED |
| adjustments | JSONB | Adjustment details |

---

### 14.4 Duty Drawback

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| shipmentId | UUID | Export shipment |
| invoiceId | UUID | Export invoice |
| shippingBillNumber | String | Shipping bill number |
| shippingBillDate | Date | Shipping bill date |
| dbkAmount | Decimal | Drawback amount |
| dbkRate | Decimal | Drawback rate % |
| claimDate | Date | Claim filed date |
| sanctionDate | Date | Sanction date |
| creditDate | Date | Amount credited |
| status | Enum | PENDING, FILED, SANCTIONED, CREDITED |
| remarks | Text | Remarks |

---

## 15. Debit/Credit Notes

### 15.1 Debit Note (To Customer)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| debitNoteNumber | String | DN number |
| debitNoteDate | Date | DN date |
| customerId | UUID | Customer |
| invoiceId | UUID | Original invoice |
| reason | Enum | PRICE_DIFFERENCE, FREIGHT_RECOVERY, SHORTAGE_CLAIM, OTHER |
| subtotal | Decimal | Amount |
| gstAmount | Decimal | GST |
| totalAmount | Decimal | Total |
| status | Enum | DRAFT, ISSUED, ACKNOWLEDGED, COLLECTED |
| notes | Text | Reason details |

---

### 15.2 Credit Note (To Customer)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| creditNoteNumber | String | CN number |
| creditNoteDate | Date | CN date |
| customerId | UUID | Customer |
| invoiceId | UUID | Original invoice |
| reason | Enum | RETURN, PRICE_CORRECTION, QUALITY_CLAIM, DISCOUNT |
| subtotal | Decimal | Amount |
| gstAmount | Decimal | GST |
| totalAmount | Decimal | Total |
| status | Enum | DRAFT, ISSUED, ADJUSTED |
| returnId | UUID | If against return |
| notes | Text | Reason details |

---

## 16. Customer Quality

### 16.1 Customer Complaint

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| complaintNumber | String | Complaint number |
| complaintDate | Date | Received date |
| customerId | UUID | Customer |
| orderId | UUID | Order reference |
| invoiceId | UUID | Invoice reference |
| heatNumber | String | Heat number |
| customerPartNumber | String | Part number |
| complaintType | Enum | QUALITY, QUANTITY_SHORT, DAMAGE, DOCUMENTATION, DELIVERY |
| severity | Enum | CRITICAL, MAJOR, MINOR |
| quantity | Decimal | Affected quantity |
| description | Text | Complaint details |
| customerContact | String | Customer contact |
| status | Enum | NEW, ACKNOWLEDGED, INVESTIGATING, RESOLVED, CLOSED |
| targetResolutionDate | Date | Target closure |
| actualResolutionDate | Date | Actual closure |
| responsiblePerson | UUID | Owner |
| rootCause | Text | Root cause |
| correctiveAction | Text | Corrective action |
| preventiveAction | Text | Preventive action |
| costOfQuality | Decimal | Total cost incurred |
| qmsNcrId | UUID | Link to QMS NCR |
| qmsCapaId | UUID | Link to QMS CAPA |
| customerSatisfaction | Enum | SATISFIED, NOT_SATISFIED |
| feedbackNotes | Text | Customer feedback |

---

### 16.2 Customer Returns (RMA)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| rmaNumber | String | RMA number |
| rmaDate | Date | RMA date |
| complaintId | UUID | Complaint reference |
| customerId | UUID | Customer |
| returnType | Enum | DEFECTIVE, WRONG_ITEM, EXCESS, OTHER |
| status | Enum | REQUESTED, APPROVED, RECEIVED, INSPECTED, CLOSED |
| approvedBy | UUID | Approved by |
| approvalDate | Date | Approval date |
| expectedReturnDate | Date | Expected return |
| actualReturnDate | Date | Actual return |
| grnId | UUID | Return GRN |
| inspectionResult | Enum | CONFIRMED_DEFECTIVE, NOT_DEFECTIVE, PARTIAL |
| disposition | Enum | REPLACE, CREDIT, REPAIR, SCRAP |
| replacementOrderId | UUID | Replacement order |
| creditNoteId | UUID | Credit note issued |
| notes | Text | Notes |

---

### 16.3 Customer Returns Lines

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| rmaId | UUID | RMA reference |
| orderLineId | UUID | Original order line |
| customerPartNumber | String | Part number |
| returnQty | Decimal | Return quantity |
| heatNumber | String | Heat number |
| defectCode | String | Defect code |
| receivedQty | Decimal | Qty received |
| acceptedQty | Decimal | Qty accepted as defective |
| rejectedQty | Decimal | Qty not defective |

---

### 16.4 Customer PPM Tracking

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| customerProductId | UUID | Product |
| period | String | Period (2025-01) |
| deliveredQty | Decimal | Qty delivered |
| rejectedQty | Decimal | Qty rejected |
| ppmValue | Decimal | PPM value |
| target | Decimal | Target PPM |
| status | Enum | GREEN, YELLOW, RED |

---

### 16.5 Customer Audit

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| auditType | Enum | INITIAL, SURVEILLANCE, RE_CERTIFICATION, PROCESS |
| auditDate | Date | Audit date |
| auditorName | String | Customer auditor |
| auditScope | Text | Scope |
| findingsCount | Integer | Number of findings |
| majorNc | Integer | Major NCs |
| minorNc | Integer | Minor NCs |
| observations | Integer | Observations |
| overallResult | Enum | APPROVED, CONDITIONAL, NOT_APPROVED |
| reportFilePath | String | Audit report |
| actionPlanDue | Date | Action plan due |
| closureDate | Date | All findings closed |
| status | Enum | SCHEDULED, COMPLETED, CLOSED |

---

### 16.6 Customer Scorecard

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| period | String | Period (2025-Q1) |
| onTimeDelivery | Decimal | OTD % |
| qualityPpm | Decimal | PPM |
| responseTime | Decimal | Avg response days |
| documentationAccuracy | Decimal | % |
| overallScore | Decimal | Weighted score |
| customerRating | Enum | A, B, C, D |
| customerFeedback | Text | Feedback received |
| improvementAreas | Text | Areas to improve |
| recordedBy | UUID | Recorded by |
| recordedAt | Timestamp | Record date |

---

## 17. Communication & Visits

### 17.1 Customer Visit

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| visitNumber | String | Visit number |
| customerId | UUID | Customer |
| visitDate | Date | Visit date |
| visitType | Enum | SALES, TECHNICAL, QUALITY, RELATIONSHIP |
| visitPurpose | Text | Purpose |
| visitors | JSONB | Ommi team members |
| customerContacts | JSONB | Customer attendees |
| keyDiscussions | Text | Discussion points |
| outcomes | Text | Outcomes |
| actionItems | JSONB | Action items |
| followUpDate | Date | Follow-up date |
| followUpOwner | UUID | Responsible person |
| nextVisitDate | Date | Next visit |
| status | Enum | PLANNED, COMPLETED, CANCELLED |
| createdBy | UUID | Created by |

---

### 17.2 Customer Communication Log

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| contactId | UUID | Contact person |
| communicationType | Enum | EMAIL, PHONE, MEETING, VIDEO_CALL |
| subject | String | Subject |
| summary | Text | Summary |
| attachments | JSONB | File paths |
| communicationDate | Timestamp | Date/time |
| direction | Enum | INBOUND, OUTBOUND |
| relatedTo | Enum | INQUIRY, QUOTATION, ORDER, COMPLAINT, GENERAL |
| relatedId | UUID | Related record ID |
| loggedBy | UUID | Logged by |

---

### 17.3 Email Integration

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| emailId | String | External email ID |
| from | String | From address |
| to | String | To address |
| cc | String | CC |
| subject | String | Subject |
| body | Text | Body (plain text) |
| htmlBody | Text | Body (HTML) |
| attachments | JSONB | Attachments |
| sentAt | Timestamp | Sent time |
| direction | Enum | INBOUND, OUTBOUND |
| linkedToType | String | Linked record type |
| linkedToId | UUID | Linked record ID |
| syncedAt | Timestamp | Sync time |

---

## 18. Reminders & Follow-ups

### 18.1 Reminder

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| reminderType | Enum | QUOTE_FOLLOWUP, ORDER_PENDING, CONTRACT_EXPIRY, VISIT_DUE, PAYMENT_DUE, CUSTOM |
| title | String | Title |
| description | Text | Description |
| dueDate | Date | Due date |
| priority | Enum | LOW, MEDIUM, HIGH |
| status | Enum | PENDING, SNOOZED, COMPLETED, CANCELLED |
| assignedTo | UUID | Assigned to |
| customerId | UUID | Customer |
| relatedToType | String | Related record type |
| relatedToId | UUID | Related record ID |
| createdBy | UUID | Created by |
| createdAt | Timestamp | Created at |
| completedAt | Timestamp | Completed at |
| snoozeUntil | Date | Snoozed until |

---

### 18.2 Auto-Notification Rules

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| notificationType | Enum | ORDER_CONFIRMATION, DISPATCH_ALERT, INVOICE, PAYMENT_REMINDER |
| triggerEvent | String | Triggering event |
| recipients | Enum | CUSTOMER_PRIMARY, CUSTOMER_ACCOUNTS, CUSTOMER_QA, ALL_CONTACTS |
| channel | Enum | EMAIL, SMS, WHATSAPP |
| templateId | UUID | Email template |
| isActive | Boolean | Active status |

---

### 18.3 Notification Template

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| templateCode | String | Template code |
| templateName | String | Name |
| channel | Enum | EMAIL, SMS, WHATSAPP |
| subject | String | Subject line |
| body | Text | Body with placeholders |
| placeholders | JSONB | Available placeholders |
| isActive | Boolean | Active status |

**Default Templates:**

| Code | Name | Channel | Trigger |
|------|------|---------|---------|
| ORDER_CONFIRM | Order Confirmation | EMAIL | Order confirmed |
| DISPATCH_ALERT | Dispatch Notification | EMAIL, SMS | Shipment dispatched |
| INVOICE_SEND | Invoice Email | EMAIL | Invoice generated |
| PAYMENT_REMINDER | Payment Reminder | EMAIL | 7 days before due |
| PAYMENT_OVERDUE | Overdue Notice | EMAIL | Payment overdue |

---

## 19. Customer Feedback

### 19.1 Feedback Survey

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| surveyNumber | String | Survey number |
| customerId | UUID | Customer |
| contactId | UUID | Respondent |
| surveyType | Enum | DELIVERY, QUALITY, ANNUAL, NPS |
| orderId | UUID | Order reference (if delivery survey) |
| sentDate | Date | Sent date |
| responseDate | Date | Response date |
| status | Enum | SENT, RESPONDED, EXPIRED |
| expiryDate | Date | Survey expiry |

---

### 19.2 Feedback Responses

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| surveyId | UUID | Survey reference |
| question | String | Question text |
| questionType | Enum | RATING, TEXT, CHOICE |
| rating | Integer | Rating (1-5 or 1-10) |
| textResponse | Text | Text answer |
| choiceResponse | String | Selected choice |

---

### 19.3 NPS Score

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| surveyId | UUID | Survey reference |
| score | Integer | NPS score (0-10) |
| category | Enum | PROMOTER, PASSIVE, DETRACTOR |
| reason | Text | Reason for score |
| surveyDate | Date | Survey date |

---

## 20. Document Generation

### 20.1 Document Templates

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| templateCode | String | Template code |
| templateName | String | Name |
| documentType | Enum | QUOTATION, ORDER_ACK, INVOICE, PACKING_LIST, COMMERCIAL_INVOICE, COO |
| templateFilePath | String | Template file |
| isDefault | Boolean | Default template |
| isActive | Boolean | Active status |

---

### 20.2 Generated Documents

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| documentType | Enum | Document type |
| documentNumber | String | Document number |
| relatedToType | String | Related record type |
| relatedToId | UUID | Related record ID |
| generatedFilePath | String | Generated PDF path |
| generatedAt | Timestamp | Generation time |
| generatedBy | UUID | Generated by |
| sentToCustomer | Boolean | Sent to customer |
| sentAt | Timestamp | Sent time |

---

## 21. Bulk Operations

### 21.1 Import Log

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| importType | Enum | CUSTOMERS, PRODUCTS, PRICES, ORDERS |
| fileName | String | Import file name |
| filePath | String | File path |
| totalRecords | Integer | Total in file |
| successCount | Integer | Successfully imported |
| errorCount | Integer | Errors |
| status | Enum | PROCESSING, COMPLETED, FAILED |
| errorLog | Text | Error details |
| importedBy | UUID | Imported by |
| importedAt | Timestamp | Import time |

---

### 21.2 Export Log

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| exportType | Enum | CUSTOMERS, ORDERS, INVOICES, COMPLAINTS |
| filters | JSONB | Applied filters |
| recordCount | Integer | Records exported |
| filePath | String | Generated file |
| format | Enum | EXCEL, CSV, PDF |
| exportedBy | UUID | Exported by |
| exportedAt | Timestamp | Export time |

---

## 22. Audit Trail

### 22.1 Change Log

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| tableName | String | Table name |
| recordId | UUID | Record ID |
| action | Enum | CREATE, UPDATE, DELETE |
| changedFields | JSONB | Fields changed |
| oldValues | JSONB | Previous values |
| newValues | JSONB | New values |
| changedBy | UUID | Changed by |
| changedAt | Timestamp | Change time |
| ipAddress | String | IP address |
| reason | String | Change reason |

---

## 23. Customer Profitability

### 23.1 Customer Profitability Analysis

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| period | String | Period |
| revenue | Decimal | Total revenue |
| materialCost | Decimal | Material cost |
| manufacturingCost | Decimal | Manufacturing cost |
| grossMargin | Decimal | Gross margin |
| freightCost | Decimal | Freight cost |
| salesCost | Decimal | Sales cost (visits, samples) |
| qualityCost | Decimal | Quality cost (returns, complaints) |
| netMargin | Decimal | Net margin |
| marginPercent | Decimal | Margin % |
| calculatedAt | Timestamp | Calculation date |

---

## 24. Reports & Dashboards

### 24.1 Standard Reports

| Report | Description | Frequency |
|--------|-------------|-----------|
| Order Book | Open orders by customer/product | Daily |
| Dispatch Schedule | Planned dispatches | Daily |
| Invoice Register | Invoices generated | Daily |
| Outstanding Report | Customer-wise outstanding | Weekly |
| Aging Report | AR aging by bucket | Weekly |
| Sales Summary | Customer/product-wise sales | Monthly |
| Quote Conversion | Quote to order analysis | Monthly |
| OTD Report | On-time delivery performance | Monthly |
| Customer PPM | Quality performance by customer | Monthly |
| Forecast vs Actual | Demand accuracy | Quarterly |

---

### 24.2 Dashboard KPIs

| KPI | Description | Target |
|-----|-------------|--------|
| Order Value (MTD) | Orders received this month | - |
| Dispatch Value (MTD) | Dispatched this month | - |
| Quote Conversion Rate | % quotes converted to orders | >40% |
| On-Time Delivery | % orders delivered on time | >95% |
| Customer PPM | Average PPM across customers | <500 |
| Outstanding Value | Total AR outstanding | - |
| Overdue Value | Overdue AR | - |
| DSO | Days Sales Outstanding | <90 days |
| Customer Complaints | Open complaints count | - |
| Quote Response Time | Avg days to respond to RFQ | <3 days |

---

## 25. Integration Points

### 25.1 APS Integration

| Flow | Data | Trigger |
|------|------|---------|
| CRM → APS | Promise date request | Order entry |
| APS → CRM | Promise date response | Real-time |
| CRM → APS | Order confirmation | Order confirmed |
| APS → CRM | Production schedule | Schedule published |

### 25.2 WMS Integration

| Flow | Data | Trigger |
|------|------|---------|
| CRM → WMS | Dispatch request | Dispatch plan created |
| WMS → CRM | Stock availability | Real-time |
| WMS → CRM | Dispatch confirmation | Shipment dispatched |
| WMS → CRM | Return GRN | Customer return received |

### 25.3 MES Integration

| Flow | Data | Trigger |
|------|------|---------|
| CRM → MES | Order details | Via APS |
| MES → CRM | Production progress | Real-time |
| MES → CRM | Heat number | Production start |

### 25.4 QMS Integration

| Flow | Data | Trigger |
|------|------|---------|
| CRM → QMS | Customer complaint | Complaint logged |
| QMS → CRM | NCR/CAPA status | Status change |
| QMS → CRM | Test certificates | Inspection complete |
| QMS → CRM | Customer PPM | Monthly calculation |

### 25.5 SCM Integration

| Flow | Data | Trigger |
|------|------|---------|
| CRM → SCM | Customer forecast | Forecast approved |
| SCM → CRM | Material availability | For promise date |

### 25.6 Finance Integration

| Flow | Data | Trigger |
|------|------|---------|
| CRM → Finance | Sales invoice | Invoice generated |
| Finance → CRM | Payment received | Payment posted |
| CRM → Finance | Credit/Debit note | Note issued |
| Finance → CRM | Credit limit update | Limit changed |

### 25.7 Tool Room Integration

| Flow | Data | Trigger |
|------|------|---------|
| CRM → Tool Room | Tooling request | New product development |
| Tool Room → CRM | Tooling status | Status change |
| Tool Room → CRM | Die life update | Production run |

---

## 26. Approval Workflows

### 26.1 Approval Matrix

| Document | Condition | Approvers |
|----------|-----------|-----------|
| Quotation | Any | Sales Head |
| Quotation | Discount >10% | Director |
| Special Price | Any | Director |
| Credit Override | Any | Finance Head → Director |
| Sales Order | Any | Auto-approved if credit OK |
| Sales Order | Credit exceeded | Finance Head |
| Credit Note | Any | Director |
| Customer Return | Any | QC Manager → Director |

### 26.2 Approval Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| documentType | String | Document type |
| documentId | UUID | Document ID |
| currentLevel | Integer | Current approval level |
| totalLevels | Integer | Total levels |
| status | Enum | PENDING, APPROVED, REJECTED |
| history | JSONB | Approval history |

---

## 27. Future Enhancements

### Phase 2 Features

| Feature | Description | Priority |
|---------|-------------|----------|
| Customer Portal | Self-service order/quote status | High |
| Mobile App | Sales rep mobile access | High |
| EDI Integration | Electronic data interchange | Medium |
| E-Signature | Digital contract signing | Medium |
| Calendar Sync | Outlook/Google calendar | Low |
| Geo-Tagging | Visit location verification | Low |
| Multi-Language | Regional language support | Low |
| AI Forecasting | Demand prediction | Future |
| Chatbot | Customer query handling | Future |

---

## 28. UI Requirements

### 28.1 Customer 360 View

Single page showing:
- Customer header (name, grade, status, credit)
- Contact list
- Ship-to addresses
- Products supplied
- Open orders
- Recent dispatches
- Outstanding balance
- Quality metrics (PPM, complaints)
- Recent communications
- Key documents

### 28.2 Order Entry Screen

- Customer selection with credit check indicator
- Product catalog filtered by customer
- Real-time pricing
- Promise date calculator (ATP/CTP)
- Line-level scheduling
- Document attachment
- Approval status

### 28.3 Dispatch Planning Board

- Calendar view of planned dispatches
- Drag-drop scheduling
- Vehicle assignment
- Route optimization
- E-Way Bill generation
- Packing list printing

### 28.4 Quote Builder

- Product configuration
- Pricing calculator
- Margin analysis
- Revision comparison
- One-click send to customer
- Conversion to order

### 28.5 Dashboard

- KPI tiles (orders, dispatch, outstanding)
- Charts (trend, comparison)
- Pending actions list
- Alerts (overdue, expiring)
- Quick links

---

## Appendix A: Default Payment Terms

| Code | Name | Days | Description |
|------|------|------|-------------|
| ADVANCE | 100% Advance | 0 | Full payment before production |
| PDC_30 | PDC 30 Days | 30 | Post-dated cheque |
| NET30 | Net 30 Days | 30 | Credit 30 days |
| NET60 | Net 60 Days | 60 | Credit 60 days |
| NET90 | Net 90 Days | 90 | Credit 90 days |
| NET120 | Net 120 Days | 120 | Credit 120 days |
| NET150 | Net 150 Days | 150 | Credit 150 days |
| LC_AT_SIGHT | LC at Sight | 0 | Letter of credit sight |
| LC_60 | LC 60 Days | 60 | LC usance 60 days |
| LC_90 | LC 90 Days | 90 | LC usance 90 days |

---

## Appendix B: Currencies Supported

| Code | Name | Symbol |
|------|------|--------|
| INR | Indian Rupee | ₹ |
| USD | US Dollar | $ |
| EUR | Euro | € |
| GBP | British Pound | £ |
| AED | UAE Dirham | د.إ |
| JPY | Japanese Yen | ¥ |

---

## Appendix C: Document Numbering

| Document | Format | Example |
|----------|--------|---------|
| Customer | CUST-NNNN | CUST-0001 |
| Inquiry | INQ-YYMMNN | INQ-250100001 |
| Quotation | QT-YYMMNN | QT-250100001 |
| Sales Order | SO-YYMMNN | SO-250100001 |
| Blanket Order | BO-YYMMNN | BO-250100001 |
| Packing List | PL-YYMMNN | PL-250100001 |
| Shipment | SHP-YYMMNN | SHP-250100001 |
| Invoice | INV-YYMMNN | INV-250100001 |
| Credit Note | CN-YYMMNN | CN-250100001 |
| Debit Note | DN-YYMMNN | DN-250100001 |
| Complaint | CMP-YYMMNN | CMP-250100001 |
| RMA | RMA-YYMMNN | RMA-250100001 |
