# Finance Module Specification
## Enterprise Financial Management System

**Module Code:** FIN  
**Version:** 1.0  
**Last Updated:** 2025-01-28  
**Status:** Specification Complete

---

## Table of Contents

1. [Overview](#1-overview)
2. [Master Data & Governance](#2-master-data--governance)
3. [General Ledger](#3-general-ledger)
4. [Accounts Payable](#4-accounts-payable)
5. [Accounts Receivable](#5-accounts-receivable)
6. [Fixed Assets](#6-fixed-assets)
7. [Cost Accounting](#7-cost-accounting)
8. [Treasury & Banking](#8-treasury--banking)
9. [Tax Compliance](#9-tax-compliance)
10. [Budgeting & Planning](#10-budgeting--planning)
11. [Financial Reporting](#11-financial-reporting)
12. [AI & Automation](#12-ai--automation)
13. [Integration Points](#13-integration-points)
14. [Data Models](#14-data-models)
15. [Workflows & KPIs](#15-workflows--kpis)

---

## 1. Overview

### 1.1 Purpose

The Finance module provides comprehensive financial management for Ommi Forge's manufacturing operations. It handles multi-currency transactions, India-specific tax compliance (GST, TDS, TCS), made-to-order job costing, and integration with all operational modules to provide real-time financial visibility.

### 1.2 Scope

| Area | Coverage |
|------|----------|
| Accounting | General Ledger, AP, AR, Fixed Assets |
| Costing | Job costing, standard/actual, WIP, variance |
| Treasury | Banking, LC/BG, cash flow, FX |
| Tax | GST, TDS, TCS, E-Invoice, E-Way Bill |
| Reporting | Schedule III, audit, dashboards |
| Planning | Budget, forecast, capex |

### 1.3 Key Principles

1. **India Compliance First**: Full GST, TDS, TCS, Companies Act 2013 compliance
2. **Real-Time Visibility**: Live financial data, not batch processing
3. **Multi-Currency Native**: INR, USD, EUR, GBP with automatic conversion
4. **Job Costing Focus**: Made-to-order costing with heat number traceability
5. **Audit Trail**: Complete transaction history with document attachment
6. **Integration**: Seamless data flow from all operational modules

### 1.4 Currency Support

| Currency | Code | Use Case |
|----------|------|----------|
| Indian Rupee | INR | Domestic transactions, statutory reporting |
| US Dollar | USD | Export customers (Americas, Asia) |
| Euro | EUR | Export customers (Europe) |
| British Pound | GBP | Export customers (UK) |

---

## 2. Master Data & Governance

### 2.1 Chart of Accounts

#### 2.1.1 Account Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| accountCode | String | Account code (hierarchical) |
| accountName | String | Account name |
| accountType | Enum | ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE |
| accountSubType | String | Sub-classification |
| scheduleIIIGroup | String | Companies Act Schedule III mapping |
| parentAccountId | UUID | Parent account (for hierarchy) |
| level | Integer | Hierarchy level (1-5) |
| isHeader | Boolean | Header account (no posting) |
| isControlAccount | Boolean | Control account (subledger) |
| subledgerType | Enum | CUSTOMER, SUPPLIER, BANK, ASSET, NONE |
| normalBalance | Enum | DEBIT, CREDIT |
| currencyCode | String | Account currency (null = INR) |
| isForeignCurrency | Boolean | Foreign currency account |
| costCenterRequired | Boolean | Cost center mandatory |
| taxApplicable | Boolean | Tax applicable |
| gstCategory | String | GST category if applicable |
| openingBalance | Decimal | Opening balance |
| openingBalanceDate | Date | Opening balance date |
| isBankAccount | Boolean | Bank account flag |
| bankDetails | JSONB | Bank details if applicable |
| isActive | Boolean | Active status |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 2.1.2 Schedule III Account Structure

| Level | Type | Examples |
|-------|------|----------|
| 1 | Classification | Assets, Liabilities, Equity |
| 2 | Category | Non-Current Assets, Current Assets |
| 3 | Sub-Category | Property Plant Equipment, Inventories |
| 4 | Group | Land, Buildings, Plant & Machinery |
| 5 | Detail | Specific accounts for posting |

#### 2.1.3 Standard Account Groups (Manufacturing)

**Assets:**
| Code Range | Group | Description |
|------------|-------|-------------|
| 1000-1099 | Fixed Assets | PPE, CWIP, Intangibles |
| 1100-1199 | Investments | Long-term investments |
| 1200-1299 | Inventories | RM, WIP, FG, Stores |
| 1300-1399 | Receivables | Trade, advances, deposits |
| 1400-1499 | Cash & Bank | Cash, bank accounts, FDs |
| 1500-1599 | Other Assets | Prepaid, accrued income |

**Liabilities:**
| Code Range | Group | Description |
|------------|-------|-------------|
| 2000-2099 | Share Capital | Equity, preference |
| 2100-2199 | Reserves | Retained earnings, reserves |
| 2200-2299 | Long-term Borrowings | Term loans, debentures |
| 2300-2399 | Short-term Borrowings | CC, OD, WCDL |
| 2400-2499 | Trade Payables | Supplier balances |
| 2500-2599 | Other Liabilities | Statutory, provisions |

**Revenue:**
| Code Range | Group | Description |
|------------|-------|-------------|
| 3000-3099 | Sales - Domestic | GST applicable sales |
| 3100-3199 | Sales - Export | Zero-rated exports |
| 3200-3299 | Other Income | Interest, scrap, misc |

**Expenses:**
| Code Range | Group | Description |
|------------|-------|-------------|
| 4000-4099 | Raw Materials | Steel, consumables |
| 4100-4199 | Manufacturing | Power, labor, overheads |
| 4200-4299 | Employee Cost | Salaries, benefits |
| 4300-4399 | Administrative | Rent, insurance, travel |
| 4400-4499 | Selling | Freight, commission |
| 4500-4599 | Finance Cost | Interest, bank charges |
| 4600-4699 | Depreciation | Asset depreciation |
| 4700-4799 | Other Expenses | Misc expenses |

---

### 2.2 Cost Centers & Profit Centers

#### 2.2.1 Cost Center Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| costCenterCode | String | Cost center code |
| costCenterName | String | Cost center name |
| costCenterType | Enum | PRODUCTION, SUPPORT, ADMIN, SELLING |
| parentCostCenterId | UUID | Parent (for hierarchy) |
| departmentId | UUID | Linked department |
| workCenterId | UUID | Linked work center (from APS) |
| responsiblePerson | String | Cost center manager |
| budgetEnabled | Boolean | Budget tracking enabled |
| allocationBase | Enum | DIRECT, MACHINE_HOURS, LABOR_HOURS, UNITS |
| isActive | Boolean | Active status |
| createdAt | Timestamp | Created date |

#### 2.2.2 Standard Cost Centers (Forging)

| Code | Name | Type | Allocation Base |
|------|------|------|-----------------|
| CC-CUT | Cutting | Production | Machine Hours |
| CC-FRG | Forging | Production | Machine Hours |
| CC-HT | Heat Treatment | Production | Batch Weight |
| CC-SB | Shot Blasting | Production | Machine Hours |
| CC-MCH | Machining | Production | Machine Hours |
| CC-PNT | Painting | Production | Units |
| CC-INS | Inspection | Support | Direct |
| CC-PKG | Packing | Support | Units |
| CC-WH | Warehouse | Support | Direct |
| CC-TR | Tool Room | Support | Machine Hours |
| CC-MNT | Maintenance | Support | Direct |
| CC-QA | Quality | Support | Direct |
| CC-ADM | Administration | Admin | Direct |
| CC-FIN | Finance | Admin | Direct |
| CC-HR | Human Resources | Admin | Direct |
| CC-SLS | Sales | Selling | Revenue |

#### 2.2.3 Profit Center Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| profitCenterCode | String | Profit center code |
| profitCenterName | String | Profit center name |
| profitCenterType | Enum | PRODUCT_LINE, CUSTOMER_GROUP, GEOGRAPHY |
| parentProfitCenterId | UUID | Parent (for hierarchy) |
| responsiblePerson | String | P&L owner |
| isActive | Boolean | Active status |
| createdAt | Timestamp | Created date |

---

### 2.3 Fiscal Year & Periods

#### 2.3.1 Fiscal Year Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| fiscalYearCode | String | FY code (e.g., FY2024-25) |
| startDate | Date | Year start (April 1) |
| endDate | Date | Year end (March 31) |
| status | Enum | FUTURE, OPEN, SOFT_CLOSE, HARD_CLOSE |
| isCurrent | Boolean | Current fiscal year |
| createdAt | Timestamp | Created date |

#### 2.3.2 Fiscal Period Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| fiscalYearId | UUID | Fiscal year |
| periodNumber | Integer | Period (1-12, 13 for adjustments) |
| periodName | String | Period name (Apr-24) |
| startDate | Date | Period start |
| endDate | Date | Period end |
| status | Enum | FUTURE, OPEN, SOFT_CLOSE, HARD_CLOSE |
| glStatus | Enum | OPEN, CLOSED |
| apStatus | Enum | OPEN, CLOSED |
| arStatus | Enum | OPEN, CLOSED |
| faStatus | Enum | OPEN, CLOSED |
| closedBy | UUID | Closed by |
| closedAt | Timestamp | Close timestamp |
| createdAt | Timestamp | Created date |

#### 2.3.3 Period Close Checklist

| Step | Description | Module | Validation |
|------|-------------|--------|------------|
| 1 | Complete all GRNs | WMS | No pending receipts |
| 2 | Complete production postings | MES | No pending job cards |
| 3 | Post inventory adjustments | WMS | Physical count done |
| 4 | Generate supplier invoices | SCM | All GRNs invoiced |
| 5 | Generate customer invoices | CRM | All dispatches invoiced |
| 6 | Run depreciation | FA | Depreciation posted |
| 7 | Post accruals | GL | Accruals reviewed |
| 8 | Bank reconciliation | Treasury | All accounts reconciled |
| 9 | Intercompany elimination | GL | IC balanced |
| 10 | Trial balance review | GL | TB balanced |
| 11 | Soft close | GL | Period locked for most |
| 12 | Adjusting entries | GL | Audit adjustments |
| 13 | Hard close | GL | Period permanently closed |

---

### 2.4 Currency & Exchange Rates

#### 2.4.1 Currency Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| currencyCode | String | ISO currency code |
| currencyName | String | Currency name |
| currencySymbol | String | Symbol (₹, $, €, £) |
| decimalPlaces | Integer | Decimal precision |
| isBaseCurrency | Boolean | Base currency (INR) |
| isActive | Boolean | Active status |
| createdAt | Timestamp | Created date |

#### 2.4.2 Exchange Rate Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| fromCurrency | String | From currency |
| toCurrency | String | To currency |
| rateType | Enum | BUYING, SELLING, AVERAGE, CLOSING |
| effectiveDate | Date | Effective date |
| exchangeRate | Decimal | Exchange rate |
| source | String | Rate source (RBI, bank) |
| createdAt | Timestamp | Created date |

#### 2.4.3 Exchange Rate Types

| Type | Use Case | Frequency |
|------|----------|-----------|
| Buying | Purchase payments | Daily |
| Selling | Sales receipts | Daily |
| Average | P&L translation | Monthly |
| Closing | Balance sheet | Month-end |

---

### 2.5 Tax Configuration

#### 2.5.1 GST Configuration

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| gstin | String | GSTIN number |
| legalName | String | Legal entity name |
| tradeName | String | Trade name |
| stateCode | String | State code (29 for Karnataka) |
| registrationType | Enum | REGULAR, COMPOSITION, SEZ, EOU |
| effectiveFrom | Date | Registration date |
| status | Enum | ACTIVE, CANCELLED, SUSPENDED |
| createdAt | Timestamp | Created date |

#### 2.5.2 GST Rate Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| hsnCode | String | HSN/SAC code |
| description | String | Description |
| cgstRate | Decimal | CGST rate |
| sgstRate | Decimal | SGST rate |
| igstRate | Decimal | IGST rate |
| cessRate | Decimal | Cess rate (if any) |
| effectiveFrom | Date | Effective from |
| effectiveTo | Date | Effective to |
| isRCM | Boolean | Reverse charge applicable |
| createdAt | Timestamp | Created date |

#### 2.5.3 Common GST Rates (Forging)

| HSN | Description | CGST | SGST | IGST |
|-----|-------------|------|------|------|
| 7208 | Steel plates/sheets | 9% | 9% | 18% |
| 7214 | Steel bars/rods | 9% | 9% | 18% |
| 7326 | Forged articles of iron/steel | 9% | 9% | 18% |
| 8708 | Auto parts | 14% | 14% | 28% |
| 8483 | Transmission shafts, gears | 9% | 9% | 18% |

#### 2.5.4 TDS Section Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| sectionCode | String | Section (194C, 194Q, etc.) |
| sectionName | String | Section description |
| applicableTo | Enum | RESIDENT, NON_RESIDENT, BOTH |
| thresholdAmount | Decimal | Threshold for TDS |
| rateIndividual | Decimal | Rate for individual/HUF |
| rateOthers | Decimal | Rate for others |
| surchargeApplicable | Boolean | Surcharge applicable |
| cessApplicable | Boolean | Cess applicable |
| effectiveFrom | Date | Effective from |
| effectiveTo | Date | Effective to |
| createdAt | Timestamp | Created date |

#### 2.5.5 TDS Sections (Common)

| Section | Nature | Threshold | Individual | Others |
|---------|--------|-----------|------------|--------|
| 194C | Contractor payments | ₹30,000 single / ₹1L aggregate | 1% | 2% |
| 194Q | Purchase of goods | ₹50L per year | N/A | 0.1% |
| 194J | Professional fees | ₹30,000 | 10% | 10% |
| 194I(a) | Rent - P&M | ₹2.4L per year | 2% | 2% |
| 194I(b) | Rent - Land/Building | ₹2.4L per year | 10% | 10% |
| 194H | Commission | ₹15,000 | 5% | 5% |

---

### 2.6 Document Numbering

#### 2.6.1 Document Series Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| documentType | Enum | JOURNAL, AP_INVOICE, AR_INVOICE, PAYMENT, RECEIPT |
| prefix | String | Document prefix |
| fiscalYearId | UUID | Fiscal year |
| currentNumber | Integer | Current sequence |
| numberFormat | String | Format pattern |
| isActive | Boolean | Active status |
| createdAt | Timestamp | Created date |

#### 2.6.2 Document Types & Formats

| Document | Format | Example |
|----------|--------|---------|
| Journal Entry | JV/FY/NNNNNN | JV/2425/000001 |
| Purchase Invoice | PI/FY/NNNNNN | PI/2425/000001 |
| Debit Note | DN/FY/NNNNNN | DN/2425/000001 |
| Sales Invoice | SI/FY/NNNNNN | SI/2425/000001 |
| Credit Note | CN/FY/NNNNNN | CN/2425/000001 |
| Payment Voucher | PV/FY/NNNNNN | PV/2425/000001 |
| Receipt Voucher | RV/FY/NNNNNN | RV/2425/000001 |
| Bank Transfer | BT/FY/NNNNNN | BT/2425/000001 |

---

## 3. General Ledger

### 3.1 Journal Entry

#### 3.1.1 Journal Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| journalNumber | String | Auto-generated |
| journalType | Enum | MANUAL, SYSTEM, RECURRING, REVERSING, ADJUSTMENT |
| journalDate | Date | Posting date |
| fiscalPeriodId | UUID | Fiscal period |
| reference | String | External reference |
| description | Text | Journal description |
| currencyCode | String | Transaction currency |
| exchangeRate | Decimal | Exchange rate |
| totalDebit | Decimal | Total debit (base) |
| totalCredit | Decimal | Total credit (base) |
| sourceModule | Enum | AP, AR, FA, INV, PAYROLL, MANUAL |
| sourceDocumentId | UUID | Source document |
| sourceDocumentNumber | String | Source document number |
| status | Enum | DRAFT, PENDING_APPROVAL, APPROVED, POSTED, REVERSED |
| preparedBy | UUID | Prepared by |
| approvedBy | UUID | Approved by |
| approvedAt | Timestamp | Approval time |
| postedBy | UUID | Posted by |
| postedAt | Timestamp | Posting time |
| reversalJournalId | UUID | Reversal journal (if reversed) |
| attachments | JSONB | Document attachments |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 3.1.2 Journal Line

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| journalId | UUID | Journal header |
| lineNumber | Integer | Line sequence |
| accountId | UUID | GL account |
| costCenterId | UUID | Cost center |
| profitCenterId | UUID | Profit center |
| debitAmount | Decimal | Debit (transaction currency) |
| creditAmount | Decimal | Credit (transaction currency) |
| debitAmountBase | Decimal | Debit (base currency) |
| creditAmountBase | Decimal | Credit (base currency) |
| description | String | Line description |
| subledgerId | UUID | Customer/Supplier ID |
| subledgerType | Enum | CUSTOMER, SUPPLIER, EMPLOYEE, ASSET |
| heatNumber | String | Heat number (for inventory) |
| productionOrderId | UUID | Production order |
| taxCode | String | Tax code |
| taxAmount | Decimal | Tax amount |
| dimension1 | String | Additional dimension |
| dimension2 | String | Additional dimension |
| createdAt | Timestamp | Created date |

#### 3.1.3 Journal Types

| Type | Description | Approval | Auto-Reverse |
|------|-------------|----------|--------------|
| Manual | User-created entries | Yes | No |
| System | Auto-generated (AP, AR) | No | No |
| Recurring | Template-based monthly | Yes | No |
| Reversing | Accrual reversals | Yes | Yes |
| Adjustment | Audit/period-end | Yes | No |

---

### 3.2 Recurring Entries

#### 3.2.1 Recurring Template

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| templateCode | String | Template code |
| templateName | String | Template name |
| frequency | Enum | MONTHLY, QUARTERLY, ANNUAL |
| startDate | Date | Start date |
| endDate | Date | End date (null = indefinite) |
| nextRunDate | Date | Next execution |
| autoReverse | Boolean | Auto-reverse next period |
| reversalDays | Integer | Days after which to reverse |
| journalTemplate | JSONB | Template lines |
| isActive | Boolean | Active status |
| lastRunDate | Date | Last execution |
| createdAt | Timestamp | Created date |

#### 3.2.2 Common Recurring Entries

| Entry | Frequency | Example |
|-------|-----------|---------|
| Rent provision | Monthly | Rent accrual |
| Insurance amortization | Monthly | Prepaid insurance |
| Loan interest | Monthly | Interest accrual |
| Depreciation | Monthly | Fixed asset depreciation |
| Salary provision | Monthly | Payroll accrual |
| Audit fees | Quarterly | Audit provision |

---

### 3.3 Accruals & Provisions

#### 3.3.1 Accrual Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| accrualType | Enum | EXPENSE, REVENUE, PROVISION |
| accrualCode | String | Accrual code |
| description | String | Description |
| accountId | UUID | Accrual account |
| contraAccountId | UUID | Contra account |
| costCenterId | UUID | Cost center |
| estimationMethod | Enum | FIXED, PERCENTAGE, CALCULATED |
| baseAmount | Decimal | Base for calculation |
| percentage | Decimal | Percentage if applicable |
| currentBalance | Decimal | Current provision balance |
| status | Enum | ACTIVE, CLOSED |
| createdAt | Timestamp | Created date |

#### 3.3.2 Provision Types

| Provision | Account | Estimation |
|-----------|---------|------------|
| Gratuity | Employee benefits | Actuarial |
| Leave encashment | Employee benefits | Policy-based |
| Warranty | Sales provisions | % of sales |
| Bad debts | Trade receivables | Aging-based |
| Litigation | Contingent liability | Case-by-case |
| Taxation | Current tax | Computed |

---

### 3.4 Multi-Layer GL Restrictions

#### 3.4.1 Restriction Layers

| Layer | Purpose | Example |
|-------|---------|---------|
| 1. Account | Account-level rules | Posting allowed Y/N |
| 2. Period | Period status | Open/Closed |
| 3. User | User authorization | Who can post |
| 4. Amount | Transaction limits | Max amount per entry |
| 5. Combination | Account + CC rules | Valid combinations |

#### 3.4.2 Account Restriction Rules

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| accountId | UUID | Account |
| restrictionType | Enum | POSTING, BALANCE, BUDGET |
| ruleDescription | String | Rule description |
| effectiveFrom | Date | Effective from |
| effectiveTo | Date | Effective to |
| allowedUserRoles | JSONB | Allowed roles |
| maxTransactionAmount | Decimal | Maximum amount |
| requiresApproval | Boolean | Approval required |
| approvalThreshold | Decimal | Threshold for approval |
| isActive | Boolean | Active |
| createdAt | Timestamp | Created date |

---

### 3.5 Intercompany Transactions

#### 3.5.1 Intercompany Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| companyCode | String | Company code |
| companyName | String | Company name |
| gstin | String | GSTIN |
| intercompanyAccountId | UUID | IC receivable/payable |
| isActive | Boolean | Active |
| createdAt | Timestamp | Created date |

#### 3.5.2 Intercompany Transaction

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| transactionNumber | String | IC transaction number |
| fromCompany | UUID | Initiating company |
| toCompany | UUID | Receiving company |
| transactionType | Enum | SALE, PURCHASE, TRANSFER, RECHARGE |
| transactionDate | Date | Transaction date |
| amount | Decimal | Transaction amount |
| currencyCode | String | Currency |
| description | Text | Description |
| fromJournalId | UUID | Journal in from company |
| toJournalId | UUID | Journal in to company |
| status | Enum | INITIATED, CONFIRMED, ELIMINATED |
| createdAt | Timestamp | Created date |

---

## 4. Accounts Payable

### 4.1 Supplier Invoice

#### 4.1.1 Invoice Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| invoiceNumber | String | Internal invoice number |
| supplierInvoiceNumber | String | Supplier's invoice number |
| supplierId | UUID | Supplier |
| invoiceDate | Date | Invoice date |
| receivedDate | Date | Date received |
| dueDate | Date | Payment due date |
| invoiceType | Enum | STANDARD, DEBIT_NOTE, CREDIT_NOTE, ADVANCE |
| purchaseOrderId | UUID | Linked PO |
| grnIds | JSONB | Linked GRNs |
| currencyCode | String | Invoice currency |
| exchangeRate | Decimal | Exchange rate |
| subtotal | Decimal | Subtotal before tax |
| cgstAmount | Decimal | CGST amount |
| sgstAmount | Decimal | SGST amount |
| igstAmount | Decimal | IGST amount |
| cessAmount | Decimal | Cess amount |
| tdsApplicable | Boolean | TDS applicable |
| tdsSection | String | TDS section |
| tdsAmount | Decimal | TDS amount |
| tcsAmount | Decimal | TCS amount |
| roundOff | Decimal | Round off |
| totalAmount | Decimal | Total invoice amount |
| payableAmount | Decimal | Net payable (after TDS) |
| paidAmount | Decimal | Amount paid |
| balanceAmount | Decimal | Balance outstanding |
| matchingStatus | Enum | NOT_MATCHED, PARTIAL, FULL, EXCEPTION |
| approvalStatus | Enum | DRAFT, PENDING, APPROVED, REJECTED, ON_HOLD |
| postingStatus | Enum | NOT_POSTED, POSTED |
| journalId | UUID | Posted journal |
| fiscalPeriodId | UUID | Fiscal period |
| paymentTerms | String | Payment terms |
| paymentMethod | Enum | NEFT, RTGS, CHEQUE, LC, DD |
| narration | Text | Narration |
| attachments | JSONB | Invoice documents |
| createdBy | UUID | Created by |
| approvedBy | UUID | Approved by |
| approvedAt | Timestamp | Approval time |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 4.1.2 Invoice Line

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| invoiceId | UUID | Invoice header |
| lineNumber | Integer | Line number |
| poLineId | UUID | PO line reference |
| grnLineId | UUID | GRN line reference |
| itemId | UUID | Item |
| itemDescription | String | Description |
| hsnCode | String | HSN code |
| quantity | Decimal | Quantity |
| uom | String | Unit of measure |
| unitPrice | Decimal | Unit price |
| discount | Decimal | Discount |
| lineAmount | Decimal | Line amount |
| cgstRate | Decimal | CGST % |
| cgstAmount | Decimal | CGST amount |
| sgstRate | Decimal | SGST % |
| sgstAmount | Decimal | SGST amount |
| igstRate | Decimal | IGST % |
| igstAmount | Decimal | IGST amount |
| accountId | UUID | Expense/asset account |
| costCenterId | UUID | Cost center |
| heatNumber | String | Heat number (for traceability) |
| createdAt | Timestamp | Created date |

#### 4.1.3 Three-Way Matching

```
Purchase Order (PO)
    ↓
    ├── Quantity ordered
    ├── Unit price agreed
    └── Terms & conditions
        ↓
Goods Receipt Note (GRN)
    ↓
    ├── Quantity received
    ├── Quality accepted
    └── Heat number recorded
        ↓
Supplier Invoice
    ↓
    ├── Quantity invoiced ≤ GRN
    ├── Price = PO price (tolerance ±2%)
    └── Tax calculation verified
        ↓
Matching Result
    ├── FULL MATCH → Auto-approve
    ├── PARTIAL MATCH → Review
    └── EXCEPTION → Hold for resolution
```

#### 4.1.4 Matching Tolerances

| Parameter | Tolerance | Action if Exceeded |
|-----------|-----------|-------------------|
| Quantity | ±5% of PO | Manager approval |
| Price | ±2% of PO | Buyer approval |
| Tax | ₹1 variance | Auto-adjust |
| Total | ±₹100 | Auto-adjust |

---

### 4.2 Payment Processing

#### 4.2.1 Payment Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| paymentNumber | String | Payment voucher number |
| paymentDate | Date | Payment date |
| supplierId | UUID | Supplier |
| paymentMethod | Enum | NEFT, RTGS, CHEQUE, LC, DD, CASH |
| bankAccountId | UUID | Bank account |
| currencyCode | String | Payment currency |
| exchangeRate | Decimal | Exchange rate |
| totalAmount | Decimal | Total payment |
| tdsDeducted | Decimal | TDS deducted |
| netAmount | Decimal | Net payment |
| chequeNumber | String | Cheque number (if cheque) |
| chequeDate | Date | Cheque date |
| utrNumber | String | UTR for NEFT/RTGS |
| lcNumber | String | LC number (if LC) |
| status | Enum | DRAFT, APPROVED, PROCESSED, CLEARED, CANCELLED |
| journalId | UUID | Posted journal |
| narration | Text | Payment narration |
| approvedBy | UUID | Approved by |
| processedBy | UUID | Processed by |
| clearedDate | Date | Bank clearance date |
| attachments | JSONB | Documents |
| createdAt | Timestamp | Created date |

#### 4.2.2 Payment Allocation

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| paymentId | UUID | Payment header |
| invoiceId | UUID | Invoice |
| allocatedAmount | Decimal | Amount allocated |
| discountTaken | Decimal | Early payment discount |
| tdsAmount | Decimal | TDS on this invoice |
| createdAt | Timestamp | Created date |

#### 4.2.3 Payment Methods

| Method | Use Case | Processing Time | Charges |
|--------|----------|-----------------|---------|
| NEFT | <₹2L domestic | Same day | Minimal |
| RTGS | ≥₹2L domestic | 30 mins | ₹25-50 |
| Cheque | Legacy vendors | 3-5 days | Bank charges |
| LC | Import/large | As per LC terms | 0.5-1.5% |
| DD | Government | Same day | Nominal |

---

### 4.3 TDS Management

#### 4.3.1 TDS Transaction

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| transactionNumber | String | TDS transaction number |
| supplierId | UUID | Supplier (deductee) |
| supplierPan | String | Deductee PAN |
| invoiceId | UUID | Related invoice |
| paymentId | UUID | Related payment |
| tdsSection | String | TDS section |
| transactionDate | Date | Transaction date |
| baseAmount | Decimal | Amount on which TDS |
| tdsRate | Decimal | TDS rate |
| tdsAmount | Decimal | TDS deducted |
| surcharge | Decimal | Surcharge (if any) |
| cess | Decimal | Health & edu cess |
| totalTds | Decimal | Total TDS |
| certificateNumber | String | TDS certificate number |
| certificateDate | Date | Certificate date |
| depositedChallan | String | Challan number |
| depositedDate | Date | Deposit date |
| quarter | String | FY quarter (Q1-Q4) |
| status | Enum | DEDUCTED, DEPOSITED, FILED |
| createdAt | Timestamp | Created date |

#### 4.3.2 TDS Deposit Schedule

| Deduction Month | Due Date (Govt) | Due Date (Others) |
|-----------------|-----------------|-------------------|
| April - February | 7th of next month | 7th of next month |
| March | 30th April | 30th April |

#### 4.3.3 TDS Return Filing

| Form | Deductee Type | Frequency | Due Date |
|------|--------------|-----------|----------|
| 26Q | Non-salary payments | Quarterly | 31st of next month |
| 27Q | Non-resident payments | Quarterly | 31st of next month |
| 24Q | Salary | Quarterly | 31st of next month |

---

### 4.4 GST Input Credit

#### 4.4.1 ITC Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| invoiceId | UUID | Purchase invoice |
| supplierGstin | String | Supplier GSTIN |
| invoiceNumber | String | Invoice number |
| invoiceDate | Date | Invoice date |
| invoiceValue | Decimal | Invoice value |
| taxableValue | Decimal | Taxable value |
| cgstAmount | Decimal | CGST amount |
| sgstAmount | Decimal | SGST amount |
| igstAmount | Decimal | IGST amount |
| cessAmount | Decimal | Cess amount |
| totalItc | Decimal | Total ITC |
| placeOfSupply | String | Place of supply |
| reverseCharge | Boolean | RCM applicable |
| itcEligibility | Enum | FULL, PARTIAL, BLOCKED |
| eligibleItc | Decimal | Eligible ITC |
| blockedReason | String | Reason if blocked |
| gstr2aStatus | Enum | NOT_MATCHED, MATCHED, MISMATCH |
| gstr2aMatchDate | Date | Match date |
| utilizationStatus | Enum | AVAILABLE, UTILIZED, LAPSED |
| fiscalPeriodId | UUID | Fiscal period |
| createdAt | Timestamp | Created date |

#### 4.4.2 ITC Blocked Categories (Section 17(5))

| Category | Example | ITC Status |
|----------|---------|------------|
| Motor vehicles | Cars, two-wheelers | Blocked |
| Food & beverages | Canteen expenses | Blocked |
| Health insurance | Employee medical | Blocked (can claim as CSR) |
| Club membership | Gym, club | Blocked |
| Personal use | Personal items | Blocked |
| Construction | Building construction | Blocked (except for business) |

#### 4.4.3 GSTR-2A/2B Reconciliation

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| fiscalPeriodId | UUID | Period |
| reconDate | Date | Reconciliation date |
| booksItc | Decimal | ITC as per books |
| gstr2aItc | Decimal | ITC as per GSTR-2A |
| gstr2bItc | Decimal | ITC as per GSTR-2B |
| matchedItc | Decimal | Matched amount |
| booksOnlyItc | Decimal | Only in books |
| gstrOnlyItc | Decimal | Only in GSTR |
| mismatchCount | Integer | Mismatch invoice count |
| status | Enum | PENDING, IN_PROGRESS, COMPLETED |
| reconBy | UUID | Reconciled by |
| createdAt | Timestamp | Created date |

---

### 4.5 Supplier Advances

#### 4.5.1 Advance Payment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| advanceNumber | String | Advance number |
| supplierId | UUID | Supplier |
| purchaseOrderId | UUID | Against PO (if any) |
| advanceDate | Date | Advance date |
| amount | Decimal | Advance amount |
| currencyCode | String | Currency |
| exchangeRate | Decimal | Exchange rate |
| purpose | String | Advance purpose |
| tdsApplicable | Boolean | TDS on advance |
| tdsAmount | Decimal | TDS deducted |
| netAmount | Decimal | Net advance |
| adjustedAmount | Decimal | Amount adjusted |
| balanceAmount | Decimal | Balance |
| paymentId | UUID | Payment reference |
| status | Enum | PENDING, APPROVED, PAID, ADJUSTED, REFUNDED |
| createdAt | Timestamp | Created date |

#### 4.5.2 Advance Adjustment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| advanceId | UUID | Advance |
| invoiceId | UUID | Adjusted against invoice |
| adjustmentDate | Date | Adjustment date |
| adjustedAmount | Decimal | Amount adjusted |
| journalId | UUID | Adjustment journal |
| createdAt | Timestamp | Created date |

---

### 4.6 AP Aging Analysis

#### 4.6.1 Aging Buckets

| Bucket | Days | Risk Level |
|--------|------|------------|
| Current | 0-30 | Normal |
| 31-60 days | 31-60 | Monitor |
| 61-90 days | 61-90 | Follow up |
| 91-120 days | 91-120 | Escalate |
| 121-180 days | 121-180 | Critical |
| Over 180 days | 181+ | Legal/write-off |

#### 4.6.2 Payment Calendar

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| supplierId | UUID | Supplier |
| invoiceId | UUID | Invoice |
| dueDate | Date | Due date |
| amount | Decimal | Amount due |
| priority | Enum | HIGH, MEDIUM, LOW |
| paymentStatus | Enum | SCHEDULED, APPROVED, PROCESSED |
| scheduledDate | Date | Scheduled payment date |
| createdAt | Timestamp | Created date |

---

## 5. Accounts Receivable

### 5.1 Customer Invoice

#### 5.1.1 Invoice Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| invoiceNumber | String | Invoice number |
| customerId | UUID | Customer |
| invoiceDate | Date | Invoice date |
| dueDate | Date | Payment due |
| invoiceType | Enum | TAX_INVOICE, EXPORT, CREDIT_NOTE, DEBIT_NOTE, PROFORMA |
| salesOrderId | UUID | Sales order reference |
| dispatchId | UUID | Dispatch reference |
| currencyCode | String | Invoice currency |
| exchangeRate | Decimal | Exchange rate |
| placeOfSupply | String | Place of supply (GST) |
| reverseCharge | Boolean | RCM applicable |
| exportType | Enum | DOMESTIC, WITH_IGST, WITHOUT_IGST, SEZ |
| shippingBillNumber | String | Shipping bill (export) |
| shippingBillDate | Date | Shipping bill date |
| portCode | String | Port of export |
| subtotal | Decimal | Subtotal before tax |
| discount | Decimal | Invoice discount |
| cgstAmount | Decimal | CGST amount |
| sgstAmount | Decimal | SGST amount |
| igstAmount | Decimal | IGST amount |
| cessAmount | Decimal | Cess amount |
| tcsApplicable | Boolean | TCS applicable |
| tcsAmount | Decimal | TCS amount |
| freightCharges | Decimal | Freight |
| insuranceCharges | Decimal | Insurance |
| packingCharges | Decimal | Packing |
| roundOff | Decimal | Round off |
| totalAmount | Decimal | Total amount |
| receivedAmount | Decimal | Amount received |
| balanceAmount | Decimal | Balance due |
| eInvoiceIrn | String | E-Invoice IRN |
| eInvoiceAckNumber | String | Acknowledgement number |
| eInvoiceAckDate | Timestamp | Acknowledgement date |
| eInvoiceStatus | Enum | NOT_GENERATED, GENERATED, CANCELLED |
| eWayBillNumber | String | E-Way bill number |
| eWayBillDate | Date | E-Way bill date |
| eWayBillValid | Date | E-Way bill validity |
| postingStatus | Enum | NOT_POSTED, POSTED |
| journalId | UUID | Posted journal |
| fiscalPeriodId | UUID | Fiscal period |
| lcNumber | String | LC number (export) |
| paymentTerms | String | Payment terms |
| narration | Text | Invoice narration |
| attachments | JSONB | Documents |
| createdBy | UUID | Created by |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 5.1.2 Invoice Line

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| invoiceId | UUID | Invoice header |
| lineNumber | Integer | Line number |
| salesOrderLineId | UUID | SO line reference |
| dispatchLineId | UUID | Dispatch line reference |
| productId | UUID | Product |
| productDescription | String | Description |
| hsnCode | String | HSN code |
| customerPartNumber | String | Customer part number |
| heatNumber | String | Heat number |
| quantity | Decimal | Quantity |
| uom | String | Unit of measure |
| unitPrice | Decimal | Unit price |
| discount | Decimal | Line discount |
| lineAmount | Decimal | Line amount |
| cgstRate | Decimal | CGST % |
| cgstAmount | Decimal | CGST amount |
| sgstRate | Decimal | SGST % |
| sgstAmount | Decimal | SGST amount |
| igstRate | Decimal | IGST % |
| igstAmount | Decimal | IGST amount |
| accountId | UUID | Revenue account |
| costCenterId | UUID | Cost center |
| profitCenterId | UUID | Profit center |
| createdAt | Timestamp | Created date |

---

### 5.2 E-Invoice & E-Way Bill

#### 5.2.1 E-Invoice Generation Flow

```
Sales Invoice Created
    ↓
Validate Invoice Data
    ├── GSTIN of buyer
    ├── HSN codes
    ├── Place of supply
    └── Tax calculations
        ↓
Generate E-Invoice JSON
    ↓
Call IRP (Invoice Registration Portal)
    ├── API authentication
    └── Submit invoice
        ↓
Receive IRN & QR Code
    ├── IRN (Invoice Reference Number)
    ├── Acknowledgement number
    ├── Signed QR code
    └── Signed invoice
        ↓
Store E-Invoice Data
    ↓
Auto-generate E-Way Bill (if applicable)
```

#### 5.2.2 E-Invoice Status

| Status | Description | Action |
|--------|-------------|--------|
| NOT_GENERATED | Invoice created, not submitted | Generate |
| PENDING | Submitted, awaiting response | Wait |
| GENERATED | IRN received | Print |
| ERROR | Generation failed | Fix & retry |
| CANCELLED | Invoice cancelled within 24 hrs | No action |

#### 5.2.3 E-Way Bill Requirements

| Transaction | E-Way Bill | Threshold |
|-------------|------------|-----------|
| Interstate | Mandatory | ₹50,000 |
| Intrastate (most states) | Mandatory | ₹50,000 - ₹1L |
| SEZ | Mandatory | ₹50,000 |
| Export | Mandatory | ₹50,000 |
| Job work | Mandatory | ₹50,000 |

---

### 5.3 LC/BG Management

#### 5.3.1 Letter of Credit Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| lcNumber | String | LC number |
| lcType | Enum | SIGHT, USANCE, DEFERRED, REVOLVING, STANDBY |
| customerId | UUID | Customer |
| issuingBank | String | Issuing bank |
| advisingBank | String | Advising bank |
| confirmingBank | String | Confirming bank (if any) |
| lcAmount | Decimal | LC amount |
| currencyCode | String | LC currency |
| issueDate | Date | Issue date |
| expiryDate | Date | Expiry date |
| latestShipmentDate | Date | Latest shipment |
| tolerance | Decimal | +/- tolerance % |
| partialShipment | Boolean | Partial allowed |
| transhipment | Boolean | Transhipment allowed |
| salesOrderId | UUID | Sales order |
| terms | Text | LC terms |
| documents | JSONB | Required documents |
| utilizationAmount | Decimal | Amount utilized |
| balanceAmount | Decimal | Balance available |
| status | Enum | ADVISED, CONFIRMED, PARTIALLY_UTILIZED, FULLY_UTILIZED, EXPIRED, CANCELLED |
| attachments | JSONB | LC documents |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 5.3.2 LC Utilization

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| lcId | UUID | LC reference |
| invoiceId | UUID | Invoice |
| utilizationDate | Date | Utilization date |
| invoiceAmount | Decimal | Invoice amount |
| currencyCode | String | Currency |
| documentsSubmitted | JSONB | Documents submitted |
| discrepancies | JSONB | Discrepancies noted |
| bankCharges | Decimal | Bank charges |
| realizationDate | Date | Payment received date |
| realizedAmount | Decimal | Amount realized |
| status | Enum | SUBMITTED, UNDER_NEGOTIATION, ACCEPTED, PAID, REJECTED |
| createdAt | Timestamp | Created date |

#### 5.3.3 Bank Guarantee Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| bgNumber | String | BG number |
| bgType | Enum | PERFORMANCE, ADVANCE_PAYMENT, BID_BOND, RETENTION |
| customerId | UUID | Customer (beneficiary) |
| issuingBank | String | Issuing bank |
| bgAmount | Decimal | BG amount |
| currencyCode | String | Currency |
| issueDate | Date | Issue date |
| expiryDate | Date | Expiry date |
| claimPeriod | Date | Last claim date |
| purpose | Text | Purpose |
| salesOrderId | UUID | Related order |
| marginMoney | Decimal | Margin deposited |
| bankCharges | Decimal | Bank charges |
| invocationAmount | Decimal | Invoked amount |
| status | Enum | ACTIVE, EXPIRED, INVOKED, RELEASED, CANCELLED |
| attachments | JSONB | BG documents |
| createdAt | Timestamp | Created date |

---

### 5.4 Collection Management

#### 5.4.1 Receipt Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| receiptNumber | String | Receipt number |
| customerId | UUID | Customer |
| receiptDate | Date | Receipt date |
| receiptType | Enum | AGAINST_INVOICE, ADVANCE, ON_ACCOUNT |
| paymentMode | Enum | NEFT, RTGS, CHEQUE, LC_PROCEEDS, DD, CASH |
| bankAccountId | UUID | Bank account |
| currencyCode | String | Receipt currency |
| exchangeRate | Decimal | Exchange rate |
| amount | Decimal | Receipt amount |
| tdsDeducted | Decimal | TDS deducted by customer |
| netAmount | Decimal | Net receipt |
| chequeNumber | String | Cheque/DD number |
| chequeDate | Date | Cheque date |
| utrNumber | String | UTR number |
| draweeBank | String | Drawee bank |
| lcUtilizationId | UUID | LC utilization (if LC) |
| status | Enum | DRAFT, APPROVED, DEPOSITED, CLEARED, BOUNCED, CANCELLED |
| clearanceDate | Date | Bank clearance date |
| journalId | UUID | Posted journal |
| narration | Text | Narration |
| attachments | JSONB | Documents |
| createdAt | Timestamp | Created date |

#### 5.4.2 Receipt Allocation

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| receiptId | UUID | Receipt |
| invoiceId | UUID | Invoice |
| allocatedAmount | Decimal | Amount allocated |
| discountGiven | Decimal | Discount (early payment) |
| tdsAmount | Decimal | TDS on this invoice |
| exchangeDifference | Decimal | Exchange gain/loss |
| createdAt | Timestamp | Created date |

---

### 5.5 Credit Management

#### 5.5.1 Customer Credit Profile

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| creditLimit | Decimal | Approved credit limit |
| currencyCode | String | Limit currency |
| currentExposure | Decimal | Current outstanding |
| availableCredit | Decimal | Available limit |
| paymentTerms | String | Default payment terms |
| creditDays | Integer | Credit days allowed |
| overdueDays | Integer | Current overdue days |
| averagePaymentDays | Integer | Avg collection days |
| creditRating | Enum | A, B, C, D |
| creditInsurance | Boolean | Credit insured |
| insuranceLimit | Decimal | Insured limit |
| insuranceProvider | String | Insurance company |
| lastReviewDate | Date | Last credit review |
| nextReviewDate | Date | Next review due |
| creditHold | Boolean | Credit on hold |
| holdReason | String | Hold reason |
| approvedBy | UUID | Limit approved by |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 5.5.2 Credit Check Rules

| Check | Action if Exceeded |
|-------|-------------------|
| Credit limit | Block new orders |
| Payment terms | Block shipment |
| Overdue > 30 days | Credit hold |
| Overdue > 60 days | Escalate to management |
| Overdue > 90 days | Legal action consideration |

---

### 5.6 Bad Debt Management

#### 5.6.1 Provision for Bad Debts

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| invoiceId | UUID | Invoice |
| invoiceAmount | Decimal | Invoice amount |
| provisionDate | Date | Provision date |
| provisionAmount | Decimal | Provision amount |
| provisionPercentage | Decimal | Provision % |
| provisionBasis | Enum | AGING, SPECIFIC, COLLECTIVE |
| agingBucket | String | Aging category |
| status | Enum | PROVIDED, WRITTEN_OFF, RECOVERED |
| writeOffDate | Date | Write-off date |
| writeOffAmount | Decimal | Amount written off |
| recoveredDate | Date | Recovery date (if any) |
| recoveredAmount | Decimal | Amount recovered |
| journalId | UUID | Related journal |
| notes | Text | Notes |
| createdAt | Timestamp | Created date |

#### 5.6.2 Provision Matrix (Aging-Based)

| Aging Bucket | Provision % |
|--------------|-------------|
| Current | 0% |
| 31-60 days | 5% |
| 61-90 days | 15% |
| 91-180 days | 30% |
| 181-365 days | 50% |
| Over 365 days | 100% |

---

### 5.7 AR Analytics

#### 5.7.1 DSO Calculation

```
DSO (Days Sales Outstanding) = (Average AR / Total Credit Sales) × Days

Where:
- Average AR = (Opening AR + Closing AR) / 2
- Days = Number of days in period (30/90/365)
```

#### 5.7.2 Collection Effectiveness Index (CEI)

```
CEI = (Beginning AR + Credit Sales - Ending Total AR) / (Beginning AR + Credit Sales - Ending Current AR) × 100
```

#### 5.7.3 AR KPIs

| KPI | Formula | Target |
|-----|---------|--------|
| DSO | As above | <120 days |
| Collection Rate | Collections / Beginning AR | >30% monthly |
| Bad Debt Ratio | Bad debts / Credit sales | <1% |
| Overdue % | Overdue AR / Total AR | <20% |

---

## 6. Fixed Assets

### 6.1 Asset Master

#### 6.1.1 Asset Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| assetNumber | String | Asset number (auto-generated) |
| assetName | String | Asset name |
| assetDescription | Text | Description |
| assetCategoryId | UUID | Asset category |
| assetClassId | UUID | Asset class |
| serialNumber | String | Serial number |
| manufacturer | String | Manufacturer |
| model | String | Model |
| purchaseOrderId | UUID | Purchase order |
| supplierId | UUID | Supplier |
| invoiceNumber | String | Purchase invoice |
| invoiceDate | Date | Invoice date |
| purchaseDate | Date | Purchase date |
| installationDate | Date | Installation date |
| capitalizationDate | Date | Capitalization date |
| originalCost | Decimal | Original cost |
| additionalCost | Decimal | Additional capitalized cost |
| totalCost | Decimal | Total capitalized cost |
| salvageValue | Decimal | Estimated salvage value |
| depreciableAmount | Decimal | Total - Salvage |
| usefulLifeMonths | Integer | Useful life (months) |
| depreciationMethod | Enum | SLM, WDV |
| depreciationRate | Decimal | Annual rate % |
| accumulatedDepreciation | Decimal | Accumulated dep |
| writtenDownValue | Decimal | Current WDV |
| location | String | Physical location |
| costCenterId | UUID | Cost center |
| responsiblePerson | String | Custodian |
| insurancePolicy | String | Insurance policy |
| insuranceValue | Decimal | Insured value |
| insuranceExpiry | Date | Insurance expiry |
| warrantyExpiry | Date | Warranty expiry |
| lastMaintenanceDate | Date | Last PM date |
| nextMaintenanceDate | Date | Next PM due |
| status | Enum | CWIP, ACTIVE, IDLE, UNDER_REPAIR, DISPOSED, WRITTEN_OFF |
| disposalDate | Date | Disposal date |
| disposalAmount | Decimal | Disposal proceeds |
| disposalGainLoss | Decimal | Gain/loss on disposal |
| attachments | JSONB | Documents |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 6.1.2 Asset Categories (Forging)

| Category | Class | Useful Life | Dep Rate (WDV) | Dep Rate (SLM) |
|----------|-------|-------------|----------------|----------------|
| Land | Freehold | Indefinite | 0% | 0% |
| Buildings | Factory | 30 years | 10% | 3.33% |
| Buildings | Office | 60 years | 5% | 1.67% |
| Plant & Machinery | Forging press | 15 years | 15% | 6.67% |
| Plant & Machinery | Furnace | 15 years | 15% | 6.67% |
| Plant & Machinery | CNC machines | 15 years | 15% | 6.67% |
| Electrical | Transformers | 15 years | 15% | 6.67% |
| Furniture | Office furniture | 10 years | 10% | 10% |
| Vehicles | Cars | 8 years | 15% | 12.5% |
| Vehicles | Trucks | 8 years | 15% | 12.5% |
| Computers | Hardware | 3 years | 40% | 33.33% |
| Dies & Tools | Production dies | 3 years | 25% | 33.33% |

---

### 6.2 Capitalization

#### 6.2.1 CWIP (Capital Work in Progress)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| cwipNumber | String | CWIP number |
| projectName | String | Project name |
| projectDescription | Text | Description |
| projectType | Enum | NEW_ASSET, EXPANSION, IMPROVEMENT |
| estimatedCost | Decimal | Estimated cost |
| actualCost | Decimal | Actual cost to date |
| startDate | Date | Start date |
| expectedCompletionDate | Date | Expected completion |
| actualCompletionDate | Date | Actual completion |
| costElements | JSONB | Cost breakdown |
| capitalizedAmount | Decimal | Amount capitalized |
| assetIds | JSONB | Capitalized asset IDs |
| status | Enum | IN_PROGRESS, COMPLETED, CAPITALIZED, CANCELLED |
| createdAt | Timestamp | Created date |

#### 6.2.2 CWIP Cost Elements

| Element | Examples | Treatment |
|---------|----------|-----------|
| Direct costs | Equipment, materials | Capitalize |
| Installation | Freight, erection | Capitalize |
| Testing | Trial runs, commissioning | Capitalize |
| Borrowing costs | Interest during construction | Capitalize (IND AS 23) |
| Overhead | Factory overhead % | May capitalize |
| Admin costs | General admin | Expense |

#### 6.2.3 Capitalization Workflow

```
Purchase Order for Asset
    ↓
Goods Receipt
    ↓
Invoice Booking (CWIP Account)
    ↓
Additional Costs Added
    ├── Installation
    ├── Testing
    └── Interest (if applicable)
        ↓
Asset Ready for Use
    ↓
Create Asset Master
    ↓
Capitalize CWIP to Asset
    ↓
Start Depreciation
```

---

### 6.3 Depreciation

#### 6.3.1 Depreciation Methods

**Straight Line Method (SLM):**
```
Annual Depreciation = (Cost - Salvage Value) / Useful Life
Monthly Depreciation = Annual / 12
```

**Written Down Value (WDV):**
```
Annual Depreciation = WDV at start of year × Rate %
Monthly Depreciation = (WDV at start of month × Rate %) / 12
```

#### 6.3.2 Depreciation Schedule

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| assetId | UUID | Asset |
| fiscalYearId | UUID | Fiscal year |
| fiscalPeriodId | UUID | Period |
| openingWdv | Decimal | Opening WDV |
| depreciationAmount | Decimal | Depreciation |
| closingWdv | Decimal | Closing WDV |
| accumulatedDepreciation | Decimal | Accumulated |
| journalId | UUID | Posted journal |
| status | Enum | CALCULATED, POSTED |
| createdAt | Timestamp | Created date |

#### 6.3.3 Depreciation Run

| Step | Description |
|------|-------------|
| 1 | Select period for depreciation |
| 2 | Filter active assets |
| 3 | Calculate depreciation per asset |
| 4 | Handle part-period (new/disposed) |
| 5 | Generate depreciation journal |
| 6 | Update asset WDV |
| 7 | Post to GL |

---

### 6.4 Asset Transactions

#### 6.4.1 Asset Transfer

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| assetId | UUID | Asset |
| transferDate | Date | Transfer date |
| fromLocation | String | From location |
| toLocation | String | To location |
| fromCostCenter | UUID | From cost center |
| toCostCenter | UUID | To cost center |
| reason | String | Transfer reason |
| approvedBy | UUID | Approved by |
| journalId | UUID | Transfer journal |
| createdAt | Timestamp | Created date |

#### 6.4.2 Asset Disposal

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| assetId | UUID | Asset |
| disposalDate | Date | Disposal date |
| disposalType | Enum | SALE, SCRAP, WRITE_OFF, EXCHANGE |
| disposalReason | Text | Reason |
| originalCost | Decimal | Original cost |
| accumulatedDepreciation | Decimal | Accumulated dep |
| wdvAtDisposal | Decimal | WDV at disposal |
| saleProceeds | Decimal | Sale amount |
| disposalExpenses | Decimal | Disposal costs |
| netProceeds | Decimal | Net proceeds |
| gainLoss | Decimal | Gain/(Loss) |
| buyerName | String | Buyer (if sold) |
| invoiceNumber | String | Sale invoice |
| journalId | UUID | Disposal journal |
| approvedBy | UUID | Approved by |
| attachments | JSONB | Documents |
| createdAt | Timestamp | Created date |

#### 6.4.3 Disposal Accounting

```
Disposal Entry:
    Dr. Bank/Receivable (Sale proceeds)
    Dr. Accumulated Depreciation
    Dr. Loss on Disposal (if loss)
        Cr. Asset Cost
        Cr. Gain on Disposal (if gain)
```

---

### 6.5 Die/Tooling Capitalization Policy

#### 6.5.1 Tooling Types & Treatment

| Type | Cost Threshold | Treatment | Life |
|------|---------------|-----------|------|
| Production Dies | >₹50,000 | Capitalize | 3 years or shots |
| Customer-owned Dies | Any | Off-balance (memo) | Customer life |
| Cutting Tools | <₹10,000 | Expense | N/A |
| Gauges & Fixtures | >₹25,000 | Capitalize | 5 years |
| Jigs | >₹25,000 | Capitalize | 5 years |

#### 6.5.2 Die Depreciation Options

| Method | Basis | Use Case |
|--------|-------|----------|
| SLM | Time-based | Standard approach |
| Units of Production | Shots/pieces | Variable production |
| Hybrid | Lower of time/shots | Conservative |

---

## 7. Cost Accounting

### 7.1 Standard Costing

#### 7.1.1 Standard Cost Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| productId | UUID | Product |
| fiscalYearId | UUID | Fiscal year |
| costVersion | String | Cost version |
| materialCost | Decimal | Standard material |
| laborCost | Decimal | Standard labor |
| overheadCost | Decimal | Standard overhead |
| totalCost | Decimal | Total standard cost |
| effectiveFrom | Date | Effective date |
| effectiveTo | Date | End date |
| status | Enum | DRAFT, APPROVED, ACTIVE, SUPERSEDED |
| approvedBy | UUID | Approved by |
| createdAt | Timestamp | Created date |

#### 7.1.2 Standard Cost Components

| Component | Calculation | Source |
|-----------|-------------|--------|
| Raw Material | BOM qty × Std price | BOM + price master |
| Direct Labor | Std hours × Std rate | Routing + labor rates |
| Variable OH | Std hours × OH rate | Work center rates |
| Fixed OH | Allocated per unit | Budget allocation |
| Subcontracting | Std rates | Vendor contracts |

---

### 7.2 Actual Costing

#### 7.2.1 Production Cost Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| productionOrderId | UUID | Production order |
| productId | UUID | Product |
| quantityProduced | Decimal | Quantity |
| actualMaterialCost | Decimal | Actual material |
| actualLaborCost | Decimal | Actual labor |
| actualOverheadCost | Decimal | Actual overhead |
| actualSubconCost | Decimal | Actual subcontracting |
| scrapCost | Decimal | Scrap value |
| reworkCost | Decimal | Rework cost |
| totalActualCost | Decimal | Total actual |
| unitCost | Decimal | Cost per unit |
| standardCost | Decimal | Standard comparison |
| variance | Decimal | Total variance |
| variancePercent | Decimal | Variance % |
| heatNumbers | JSONB | Heat numbers used |
| costingDate | Date | Costing date |
| createdAt | Timestamp | Created date |

#### 7.2.2 Cost Collection from Modules

| Cost Element | Source Module | Transaction |
|--------------|---------------|-------------|
| Raw material | WMS | Material issue |
| Direct labor | MES | Time booking |
| Machine time | MES | Machine hours |
| Utilities | Meters/allocation | Energy consumption |
| Tooling | Tool Room | Die usage |
| Subcontracting | SCM | PO/GRN |
| Quality costs | QMS | Inspection, rework |
| Maintenance | CMMS | Work order costs |

---

### 7.3 Variance Analysis

#### 7.3.1 Variance Types

| Variance | Formula |
|----------|---------|
| Material Price | (Actual Price - Std Price) × Actual Qty |
| Material Usage | (Actual Qty - Std Qty) × Std Price |
| Labor Rate | (Actual Rate - Std Rate) × Actual Hours |
| Labor Efficiency | (Actual Hours - Std Hours) × Std Rate |
| Overhead Spending | Actual OH - (Actual Hours × Std OH Rate) |
| Overhead Efficiency | (Actual Hours - Std Hours) × Std OH Rate |
| Overhead Volume | Budgeted OH - (Std Hours × Std OH Rate) |

#### 7.3.2 Variance Report

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| periodId | UUID | Fiscal period |
| productId | UUID | Product |
| varianceType | Enum | MATERIAL_PRICE, MATERIAL_USAGE, LABOR_RATE, LABOR_EFF, OH_SPENDING, OH_EFF, OH_VOLUME |
| standardAmount | Decimal | Standard |
| actualAmount | Decimal | Actual |
| varianceAmount | Decimal | Variance |
| variancePercent | Decimal | Variance % |
| favorable | Boolean | Favorable/unfavorable |
| rootCause | String | Cause analysis |
| correctiveAction | String | Action taken |
| createdAt | Timestamp | Created date |

---

### 7.4 WIP Valuation

#### 7.4.1 WIP Balance

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| valuationDate | Date | Valuation date |
| productionOrderId | UUID | Production order |
| productId | UUID | Product |
| quantityInProgress | Decimal | Units in WIP |
| completionPercentage | Decimal | % complete |
| materialValue | Decimal | Material in WIP |
| laborValue | Decimal | Labor absorbed |
| overheadValue | Decimal | Overhead absorbed |
| totalWipValue | Decimal | Total WIP value |
| costCenterId | UUID | Work center CC |
| createdAt | Timestamp | Created date |

#### 7.4.2 WIP Stages (Forging)

| Stage | Completion % | Cost Elements |
|-------|-------------|---------------|
| Raw material issued | 10% | Material only |
| Cutting complete | 20% | Material + cutting labor/OH |
| Heating complete | 30% | + heating costs |
| Forging complete | 50% | + forging labor/OH |
| Heat treatment | 70% | + HT costs |
| Machining complete | 85% | + machining costs |
| Inspection complete | 95% | + inspection costs |
| Packing complete | 100% | + packing costs |

---

### 7.5 Job Costing (MTO)

#### 7.5.1 Job Cost Sheet

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| jobNumber | String | Job number |
| salesOrderId | UUID | Sales order |
| customerId | UUID | Customer |
| productId | UUID | Product |
| quantity | Decimal | Order quantity |
| quotedPrice | Decimal | Quoted price |
| quotedMargin | Decimal | Quoted margin % |
| actualMaterialCost | Decimal | Actual material |
| actualLaborCost | Decimal | Actual labor |
| actualOverheadCost | Decimal | Actual overhead |
| actualSubconCost | Decimal | Actual subcon |
| qualityCost | Decimal | Rework, scrap |
| toolingCost | Decimal | Die/tool cost |
| logisticsCost | Decimal | Freight, handling |
| totalActualCost | Decimal | Total cost |
| actualUnitCost | Decimal | Cost per unit |
| actualMargin | Decimal | Actual margin |
| marginVariance | Decimal | vs quoted |
| status | Enum | IN_PROGRESS, COSTED, REVIEWED |
| createdAt | Timestamp | Created date |

#### 7.5.2 Job Cost Tracking

```
Sales Order Received
    ↓
Create Job Cost Sheet
    ↓
Production Order Created
    ├── Link to Job
    └── Track all costs
        ↓
Cost Collection (ongoing)
    ├── Material issues (with heat#)
    ├── Labor time bookings
    ├── Machine hours
    ├── Overhead absorption
    ├── Subcontracting
    └── Quality costs
        ↓
Production Complete
    ↓
Final Job Cost Calculation
    ↓
Margin Analysis
    ↓
Management Review
```

---

### 7.6 Heat Number Costing

#### 7.6.1 Inventory Valuation by Heat

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| heatNumber | String | Heat number |
| materialCode | String | Material code |
| grade | String | Steel grade |
| purchaseOrderId | UUID | PO reference |
| supplierId | UUID | Supplier |
| receivedQuantity | Decimal | Qty received (kg) |
| receivedDate | Date | Receipt date |
| purchaseRate | Decimal | Purchase rate/kg |
| landedCost | Decimal | Incl. freight, duties |
| currentStock | Decimal | Current stock (kg) |
| consumedQuantity | Decimal | Consumed (kg) |
| valuationMethod | Enum | FIFO, WEIGHTED_AVG, SPECIFIC |
| currentValue | Decimal | Inventory value |
| status | Enum | AVAILABLE, PARTIAL, CONSUMED, REJECTED |
| createdAt | Timestamp | Created date |

#### 7.6.2 Heat Traceability Cost Flow

```
Heat Number: H2024-001
    ↓
Purchase: 5,000 kg @ ₹85/kg = ₹4,25,000
    ↓
Freight & Duties: ₹25,000
    ↓
Landed Cost: ₹4,50,000 (₹90/kg)
    ↓
Issue to Production: 1,000 kg
    ↓
Finished Product: 800 kg
    ↓
Product Cost includes: ₹90/kg × 1.25 (yield factor) = ₹112.50/kg material
```

---

### 7.7 Inventory Valuation Methods

**In Plain English:**
Different materials may require different costing methods. Heat number traceability mandates specific identification, while consumables may use weighted average.

#### 7.7.1 Valuation Method Configuration

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| itemCategoryId | UUID | Item category |
| valuationMethod | Enum | FIFO, WEIGHTED_AVERAGE, SPECIFIC_ID, STANDARD |
| applicableTo | Enum | RAW_MATERIAL, WIP, FINISHED_GOODS, CONSUMABLE |
| isDefault | Boolean | Default for category |
| effectiveFrom | Date | Effective date |
| notes | Text | Configuration notes |

#### 7.7.2 Valuation Methods Explained

| Method | When to Use | Calculation |
|--------|-------------|-------------|
| **FIFO** | General raw materials | First receipt cost used first |
| **Weighted Average** | Consumables, high-volume items | Total value / Total qty |
| **Specific Identification** | Heat number tracked materials | Actual receipt cost for that heat |
| **Standard Cost** | Finished goods | Predetermined standard rates |

**Recommendation for Ommi Forge:**

| Material Type | Method | Reason |
|---------------|--------|--------|
| Steel bars/billets | SPECIFIC_ID | Heat number traceability mandatory |
| Cutting tools | WEIGHTED_AVG | Low value, high volume |
| Packaging materials | WEIGHTED_AVG | Fungible items |
| Dies and fixtures | SPECIFIC_ID | Asset tracking required |
| Finished goods | STANDARD | Standard costing with variance |

#### 7.7.3 FIFO Calculation Example

```
INVENTORY LEDGER: SAE4140 Bar (Non-Heat Tracked Consumable)
──────────────────────────────────────────────────────────
Date       Transaction    Qty    Rate    Value    Balance Qty    Balance Value
15-Oct     Receipt       500    82.00   41,000        500           41,000
22-Oct     Receipt       300    85.00   25,500        800           66,500
28-Oct     Issue        (400)   82.00  (32,800)       400           33,700
           (Uses oldest rate first)
05-Nov     Issue        (200)   82.50* (16,500)       200           17,200
           (*100 @ 82.00 + 100 @ 85.00)
```

#### 7.7.4 Weighted Average Calculation

```
INVENTORY LEDGER: Grinding Wheels
──────────────────────────────────────────────────────────
Date       Transaction    Qty    Rate      Value    Balance    Avg Rate
01-Oct     Opening        50    120.00    6,000        50       120.00
15-Oct     Receipt       100    125.00   12,500       150       123.33
20-Oct     Issue         (30)   123.33   (3,700)      120       123.33
28-Oct     Receipt        80    130.00   10,400       200       126.50
           New Avg = (14,800 + 10,400) / 200 = 126.00
```

#### 7.7.5 Specific Identification (Heat Number)

```
INVENTORY LEDGER: SAE4140 Bar (Heat Tracked)
──────────────────────────────────────────────────────────
Heat#       Receipt Date    Qty    Rate    Current Qty    Value
H2024-101   15-Oct         1000   85.00        800       68,000
H2024-102   22-Oct         1500   87.00       1500      130,500
H2024-103   28-Oct         2000   84.00       2000      168,000
                                              ────       ───────
                           Total              4300      366,500

ISSUE for Work Order WO-2024-1234:
  Heat# H2024-101: 800 kg @ ₹85.00 = ₹68,000
  (Specific heat selected for chemistry match)
```

---

### 7.8 Energy & Utility Costing

**In Plain English:**
Forging is energy-intensive. Tracking energy costs by furnace, line, and shift helps identify inefficiencies and allocate true production costs.

#### 7.8.1 Energy Master Data

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| meterCode | String | Meter identifier |
| meterName | String | Description |
| equipmentId | UUID | Linked equipment |
| workCenterId | UUID | Work center |
| energyType | Enum | ELECTRICITY, GAS, DIESEL, WATER |
| uom | String | kWh, SCM, Liters |
| ratePerUnit | Decimal | Current rate |
| allocationBasis | Enum | DIRECT, MACHINE_HOURS, PRODUCTION_QTY |
| costCenterId | UUID | Cost center |
| isActive | Boolean | Active status |

#### 7.8.2 Energy Consumption Tracking

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| meterId | UUID | Meter |
| readingDate | Date | Reading date |
| readingTime | Time | Reading time |
| shiftId | UUID | Shift |
| previousReading | Decimal | Previous reading |
| currentReading | Decimal | Current reading |
| consumption | Decimal | Units consumed |
| rate | Decimal | Rate per unit |
| cost | Decimal | Total cost |
| productionQty | Decimal | Production qty (for rate calc) |
| energyPerUnit | Decimal | Energy per kg/pc |
| equipmentId | UUID | Equipment (if direct) |
| workOrderId | UUID | Work order (if allocated) |
| recordedBy | UUID | Recorded by |

#### 7.8.3 Energy Cost Allocation

**Direct Measurement (Preferred):**
```
FURNACE FRG-01 Energy Log
─────────────────────────
Date: 28-Nov-2024
Shift: Day (6:00 AM - 2:00 PM)

Opening Reading: 45,678 kWh
Closing Reading: 46,342 kWh
Consumption: 664 kWh
Rate: ₹8.50/kWh
Energy Cost: ₹5,644

Production: 2,800 kg forgings
Energy Cost per kg: ₹2.02/kg
```

**Allocation by Machine Hours:**
```
WORK CENTER: Heat Treatment
─────────────────────────────
Total Energy Cost (Month): ₹4,50,000
Total Machine Hours: 720 hours
Energy Rate: ₹625/hour

Work Order WO-2024-1234:
  Machine Hours: 8 hours
  Allocated Energy: 8 × ₹625 = ₹5,000
```

#### 7.8.4 Energy KPIs

| Metric | Calculation | Target | Unit |
|--------|-------------|--------|------|
| Energy per kg | Total energy / Production kg | <3.5 | kWh/kg |
| Energy cost % | Energy cost / Total cost × 100 | <8% | % |
| Furnace efficiency | Actual vs rated capacity | >85% | % |
| Idle time energy | Standby consumption | <5% | % of total |
| Peak demand | Max kVA | Within contract | kVA |

#### 7.8.5 Energy Cost Integration

**Production Costing:**
```
WORK ORDER WO-2024-1234 COST BREAKDOWN
──────────────────────────────────────
Raw Material:        ₹ 85,000
Direct Labor:        ₹  8,500
Machine Time:        ₹ 12,000
Energy (Direct):     ₹  5,644  ← From meter
Energy (Allocated):  ₹  3,200  ← Shared equipment
Tooling:             ₹  2,500
Overhead:            ₹  6,000
                     ─────────
Total Cost:          ₹1,22,844
Production: 800 kg
Cost per kg: ₹153.56
Energy per kg: ₹11.06 (8.5%)
```

**Carbon Accounting Integration:**
```
ENERGY TO CARBON CONVERSION
───────────────────────────
Electricity: 664 kWh × 0.82 kg CO2/kWh = 545 kg CO2
Natural Gas: 50 SCM × 2.0 kg CO2/SCM = 100 kg CO2
Total: 645 kg CO2

Production: 2,800 kg
Carbon per kg: 0.23 kg CO2/kg product
```

---

### 7.9 Rework Cost Tracking

**In Plain English:**
When defective parts are reworked, the additional cost must be captured and either charged to the original job or treated as quality cost.

#### 7.9.1 Rework Cost Elements

| Element | Source | Allocation |
|---------|--------|------------|
| Labor | Time booking on rework WO | To original job or COPQ |
| Material | Additional material issued | To original job |
| Machine time | Rework operations | To original job or COPQ |
| Energy | Allocated from rework | To original job or COPQ |
| Tooling | Die usage for rework | To original job |

#### 7.9.2 Rework Cost Decision

```
WHEN rework completed:
  IF root cause = OPERATOR_ERROR:
    Charge to COPQ (internal failure)
  ELSE IF root cause = MATERIAL_DEFECT:
    Charge to supplier (debit note)
  ELSE IF root cause = CUSTOMER_SPEC_CHANGE:
    Charge to customer (change order)
  ELSE:
    Charge to COPQ (internal failure)
```

---

## 8. Treasury & Banking

### 8.1 Bank Accounts

#### 8.1.1 Bank Account Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| accountCode | String | Internal code |
| bankName | String | Bank name |
| branchName | String | Branch |
| accountNumber | String | Account number |
| accountType | Enum | CURRENT, CC, OD, EEFC, FIXED_DEPOSIT |
| ifscCode | String | IFSC code |
| swiftCode | String | SWIFT code |
| currencyCode | String | Account currency |
| glAccountId | UUID | GL account |
| sanctionedLimit | Decimal | CC/OD limit |
| utilizationLimit | Decimal | Utilization limit |
| interestRate | Decimal | Interest rate |
| authorizedSignatories | JSONB | Signatories |
| onlineBankingEnabled | Boolean | Net banking |
| primaryAccount | Boolean | Primary for currency |
| status | Enum | ACTIVE, DORMANT, CLOSED |
| createdAt | Timestamp | Created date |

#### 8.1.2 Account Types

| Type | Purpose | Features |
|------|---------|----------|
| Current | Daily operations | No interest, unlimited transactions |
| CC (Cash Credit) | Working capital | Interest on utilization |
| OD (Overdraft) | Short-term funding | Against FD/securities |
| EEFC | Export proceeds | Foreign currency |
| Fixed Deposit | Surplus parking | Fixed interest |

---

### 8.2 Bank Reconciliation

#### 8.2.1 Bank Statement Import

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| bankAccountId | UUID | Bank account |
| statementDate | Date | Statement date |
| openingBalance | Decimal | Opening balance |
| closingBalance | Decimal | Closing balance |
| totalDebits | Decimal | Total debits |
| totalCredits | Decimal | Total credits |
| transactionCount | Integer | Number of transactions |
| importFile | String | Import file |
| importDate | Timestamp | Import timestamp |
| status | Enum | IMPORTED, RECONCILING, RECONCILED |
| createdAt | Timestamp | Created date |

#### 8.2.2 Bank Transaction

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| statementId | UUID | Statement |
| transactionDate | Date | Transaction date |
| valueDate | Date | Value date |
| description | String | Transaction description |
| reference | String | Bank reference |
| debitAmount | Decimal | Debit |
| creditAmount | Decimal | Credit |
| balance | Decimal | Running balance |
| matchedJournalId | UUID | Matched GL entry |
| matchStatus | Enum | UNMATCHED, AUTO_MATCHED, MANUAL_MATCHED, EXCEPTION |
| matchDate | Timestamp | Match timestamp |
| matchedBy | UUID | Matched by |
| createdAt | Timestamp | Created date |

#### 8.2.3 Reconciliation Summary

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| bankAccountId | UUID | Bank account |
| reconDate | Date | Reconciliation date |
| bankBalance | Decimal | Balance per bank |
| bookBalance | Decimal | Balance per books |
| unmatchedPayments | Decimal | Payments not in bank |
| unmatchedReceipts | Decimal | Receipts not in bank |
| bankCharges | Decimal | Bank charges to book |
| interestEarned | Decimal | Interest to book |
| otherAdjustments | Decimal | Other adjustments |
| reconciledBalance | Decimal | Reconciled balance |
| difference | Decimal | Unexplained difference |
| status | Enum | IN_PROGRESS, COMPLETED, APPROVED |
| reconciledBy | UUID | Reconciled by |
| approvedBy | UUID | Approved by |
| createdAt | Timestamp | Created date |

---

### 8.3 Cash Flow Management

#### 8.3.1 Cash Flow Forecast

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| forecastDate | Date | Forecast for date |
| forecastType | Enum | DAILY, WEEKLY, MONTHLY |
| openingBalance | Decimal | Opening cash |
| projectedInflows | JSONB | Inflow categories |
| projectedOutflows | JSONB | Outflow categories |
| netCashFlow | Decimal | Net flow |
| closingBalance | Decimal | Projected closing |
| actualBalance | Decimal | Actual (if past) |
| variance | Decimal | Forecast vs actual |
| createdAt | Timestamp | Created date |

#### 8.3.2 Cash Flow Categories

**Inflows:**
| Category | Source |
|----------|--------|
| Customer collections | AR aging |
| LC proceeds | LC schedule |
| Advance received | Order advances |
| Asset sale | Disposal schedule |
| Interest income | FD maturity |
| Other income | Misc receipts |

**Outflows:**
| Category | Source |
|----------|--------|
| Supplier payments | AP aging |
| Salary & wages | Payroll |
| Statutory payments | Tax calendar |
| Loan EMI | Loan schedule |
| Capex | Capex plan |
| Interest expense | Loan interest |
| Dividends | Declaration |

---

### 8.4 FX Management

#### 8.4.1 FX Exposure Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| exposureType | Enum | RECEIVABLE, PAYABLE, COMMITTED, FORECASTED |
| currencyCode | String | Exposure currency |
| exposureAmount | Decimal | Amount in FC |
| inrEquivalent | Decimal | INR equivalent |
| exchangeRate | Decimal | Rate used |
| maturityDate | Date | Settlement date |
| customerId | UUID | Customer (if AR) |
| supplierId | UUID | Supplier (if AP) |
| documentId | UUID | Invoice/PO reference |
| hedgedAmount | Decimal | Amount hedged |
| hedgeInstrument | String | Forward/option |
| hedgeRate | Decimal | Hedge rate |
| markToMarket | Decimal | MTM gain/loss |
| status | Enum | OPEN, PARTIALLY_HEDGED, FULLY_HEDGED, SETTLED |
| createdAt | Timestamp | Created date |

#### 8.4.2 Forward Contract

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| contractNumber | String | Contract number |
| bankName | String | Bank |
| contractType | Enum | BUY, SELL |
| currencyPair | String | USD/INR, EUR/INR |
| contractAmount | Decimal | FC amount |
| forwardRate | Decimal | Contracted rate |
| spotRateAtContract | Decimal | Spot at booking |
| premium | Decimal | Forward premium |
| contractDate | Date | Booking date |
| maturityDate | Date | Settlement date |
| utilizationAmount | Decimal | Amount utilized |
| balanceAmount | Decimal | Balance |
| markToMarket | Decimal | MTM value |
| status | Enum | ACTIVE, UTILIZED, CANCELLED, EXPIRED |
| linkedExposures | JSONB | Linked exposures |
| createdAt | Timestamp | Created date |

---

### 8.5 Working Capital Analytics

#### 8.5.1 Working Capital Metrics

| Metric | Formula | Target |
|--------|---------|--------|
| DSO (Days Sales Outstanding) | AR × 365 / Sales | <120 days |
| DPO (Days Payable Outstanding) | AP × 365 / Purchases | >90 days |
| DIO (Days Inventory Outstanding) | Inventory × 365 / COGS | <60 days |
| CCC (Cash Conversion Cycle) | DSO + DIO - DPO | <90 days |
| Current Ratio | Current Assets / Current Liabilities | >1.5 |
| Quick Ratio | (CA - Inventory) / CL | >1.0 |

#### 8.5.2 Working Capital Dashboard

| Component | Current | Previous | Trend |
|-----------|---------|----------|-------|
| Trade Receivables | ₹ | ₹ | ↑/↓ |
| Inventory | ₹ | ₹ | ↑/↓ |
| Trade Payables | ₹ | ₹ | ↑/↓ |
| Net Working Capital | ₹ | ₹ | ↑/↓ |
| Cash Conversion Cycle | days | days | ↑/↓ |

---

## 9. Tax Compliance

### 9.1 GST Returns

#### 9.1.1 GSTR-1 (Outward Supplies)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| returnPeriod | String | Month (MMYYYY) |
| gstin | String | GSTIN |
| b2bInvoices | JSONB | B2B invoice summary |
| b2clInvoices | JSONB | B2C large invoices |
| b2csInvoices | JSONB | B2C small summary |
| cdnr | JSONB | Credit/debit notes (registered) |
| cdnur | JSONB | Credit/debit notes (unregistered) |
| exportInvoices | JSONB | Export invoices |
| nilRated | JSONB | Nil rated supplies |
| advances | JSONB | Advances received |
| advanceAdjustment | JSONB | Advances adjusted |
| hsnSummary | JSONB | HSN-wise summary |
| docSummary | JSONB | Document summary |
| totalTaxableValue | Decimal | Total taxable |
| totalIgst | Decimal | Total IGST |
| totalCgst | Decimal | Total CGST |
| totalSgst | Decimal | Total SGST |
| totalCess | Decimal | Total cess |
| status | Enum | NOT_FILED, DRAFT, SUBMITTED, FILED |
| filedDate | Timestamp | Filing date |
| arn | String | ARN number |
| createdAt | Timestamp | Created date |

#### 9.1.2 GSTR-3B (Monthly Summary)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| returnPeriod | String | Month |
| gstin | String | GSTIN |
| outwardTaxable | Decimal | Taxable outward |
| outwardZeroRated | Decimal | Zero-rated |
| outwardNilExempt | Decimal | Nil/exempt |
| outwardNonGst | Decimal | Non-GST |
| inwardRcm | Decimal | Inward RCM |
| interStateSupplies | JSONB | Interstate details |
| itcAvailable | JSONB | ITC available |
| itcReversed | JSONB | ITC reversed |
| itcNet | JSONB | Net ITC |
| taxPayable | JSONB | Tax liability |
| taxPaid | JSONB | Tax paid |
| lateFee | Decimal | Late fee |
| interest | Decimal | Interest |
| status | Enum | NOT_FILED, DRAFT, SUBMITTED, FILED |
| filedDate | Timestamp | Filing date |
| arn | String | ARN |
| createdAt | Timestamp | Created date |

#### 9.1.3 GST Return Calendar

| Return | Period | Due Date |
|--------|--------|----------|
| GSTR-1 | Monthly | 11th of next month |
| GSTR-3B | Monthly | 20th of next month |
| GSTR-9 | Annual | 31st December |
| GSTR-9C | Annual (if audit) | 31st December |

---

### 9.2 TDS Returns

#### 9.2.1 Quarterly TDS Return (26Q/27Q)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| formType | Enum | FORM_26Q, FORM_27Q |
| fiscalYear | String | FY |
| quarter | String | Q1-Q4 |
| tan | String | TAN number |
| deductorName | String | Deductor name |
| deductorPan | String | Deductor PAN |
| challanDetails | JSONB | Challan summary |
| deducteeDetails | JSONB | Deductee-wise detail |
| totalTdsDeducted | Decimal | Total TDS |
| totalTdsDeposited | Decimal | Total deposited |
| status | Enum | NOT_FILED, DRAFT, VALIDATED, FILED |
| filedDate | Timestamp | Filing date |
| provisionalReceiptNumber | String | PRN |
| createdAt | Timestamp | Created date |

#### 9.2.2 TDS Certificate Generation

| Certificate | Frequency | Due Date | Form |
|-------------|-----------|----------|------|
| Form 16A | Quarterly | 15 days from filing | For 194C, 194J, etc. |
| Form 16 | Annual | 15th June | For salary TDS |

---

### 9.3 Export Incentives

#### 9.3.1 RoDTEP Claim

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| claimNumber | String | Claim number |
| shippingBillNumber | String | Shipping bill |
| shippingBillDate | Date | SB date |
| portCode | String | Port |
| invoiceId | UUID | Export invoice |
| productCode | String | ITC HS code |
| fobValue | Decimal | FOB value |
| rodtepRate | Decimal | RoDTEP rate % |
| claimAmount | Decimal | Claim amount |
| scripsReceived | Decimal | Scrips received |
| scripsUtilized | Decimal | Scrips utilized |
| scripsBalance | Decimal | Scrips balance |
| status | Enum | SUBMITTED, APPROVED, SCRIPS_ISSUED, UTILIZED |
| createdAt | Timestamp | Created date |

#### 9.3.2 Duty Drawback

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| claimNumber | String | Claim number |
| shippingBillNumber | String | Shipping bill |
| shippingBillDate | Date | SB date |
| productDescription | String | Product |
| drawbackSchedule | String | DBK schedule |
| fobValue | Decimal | FOB value |
| drawbackRate | Decimal | Rate % |
| drawbackCap | Decimal | Cap per unit |
| quantity | Decimal | Quantity |
| claimAmount | Decimal | Claim amount |
| sanctionedAmount | Decimal | Sanctioned |
| creditedDate | Date | Credit date |
| bankAccount | String | Credited to |
| status | Enum | SUBMITTED, UNDER_PROCESS, SANCTIONED, CREDITED |
| createdAt | Timestamp | Created date |

---

### 9.4 Income Tax

#### 9.4.1 Advance Tax Schedule

| Quarter | Due Date | Cumulative % |
|---------|----------|--------------|
| Q1 (Jun 15) | 15th June | 15% |
| Q2 (Sep 15) | 15th September | 45% |
| Q3 (Dec 15) | 15th December | 75% |
| Q4 (Mar 15) | 15th March | 100% |

#### 9.4.2 Tax Provision

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| fiscalYearId | UUID | Fiscal year |
| provisionDate | Date | Provision date |
| profitBeforeTax | Decimal | PBT as per books |
| permanentDifferences | JSONB | Permanent differences |
| timingDifferences | JSONB | Timing differences |
| taxableIncome | Decimal | Taxable income |
| taxRate | Decimal | Applicable rate |
| currentTax | Decimal | Current tax |
| deferredTax | Decimal | Deferred tax |
| totalTaxExpense | Decimal | Total tax expense |
| advanceTaxPaid | Decimal | Advance tax paid |
| tdsCredited | Decimal | TDS credit |
| matCredit | Decimal | MAT credit |
| netTaxPayable | Decimal | Net payable |
| status | Enum | ESTIMATED, FINAL |
| createdAt | Timestamp | Created date |

---

## 10. Budgeting & Planning

### 10.1 Annual Budget

#### 10.1.1 Budget Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| budgetCode | String | Budget code |
| budgetName | String | Budget name |
| fiscalYearId | UUID | Fiscal year |
| budgetType | Enum | OPERATING, CAPITAL, CASH |
| version | Integer | Version number |
| status | Enum | DRAFT, SUBMITTED, APPROVED, ACTIVE, CLOSED |
| preparedBy | UUID | Prepared by |
| approvedBy | UUID | Approved by |
| approvalDate | Date | Approval date |
| notes | Text | Notes |
| createdAt | Timestamp | Created date |

#### 10.1.2 Budget Line

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| budgetId | UUID | Budget header |
| accountId | UUID | GL account |
| costCenterId | UUID | Cost center |
| profitCenterId | UUID | Profit center |
| period1 | Decimal | April |
| period2 | Decimal | May |
| period3 | Decimal | June |
| period4 | Decimal | July |
| period5 | Decimal | August |
| period6 | Decimal | September |
| period7 | Decimal | October |
| period8 | Decimal | November |
| period9 | Decimal | December |
| period10 | Decimal | January |
| period11 | Decimal | February |
| period12 | Decimal | March |
| annualTotal | Decimal | Annual total |
| createdAt | Timestamp | Created date |

---

### 10.2 Budget vs Actual

#### 10.2.1 Variance Report

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| fiscalPeriodId | UUID | Period |
| accountId | UUID | Account |
| costCenterId | UUID | Cost center |
| budgetAmount | Decimal | Budget |
| actualAmount | Decimal | Actual |
| variance | Decimal | Variance |
| variancePercent | Decimal | Variance % |
| ytdBudget | Decimal | YTD budget |
| ytdActual | Decimal | YTD actual |
| ytdVariance | Decimal | YTD variance |
| status | Enum | ON_TRACK, WARNING, OVERSPENT |
| createdAt | Timestamp | Created date |

#### 10.2.2 Budget Control Rules

| Variance Level | Action |
|----------------|--------|
| Within 5% | Normal |
| 5-10% over | Alert to manager |
| 10-20% over | Approval required |
| >20% over | Director approval |

---

### 10.3 Capex Planning

#### 10.3.1 Capex Request

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| requestNumber | String | Request number |
| projectName | String | Project name |
| description | Text | Description |
| justification | Text | Business justification |
| requestedBy | UUID | Requestor |
| departmentId | UUID | Department |
| assetCategoryId | UUID | Asset category |
| estimatedCost | Decimal | Estimated cost |
| currencyCode | String | Currency |
| expectedLife | Integer | Expected life (years) |
| expectedBenefits | JSONB | ROI, payback, NPV |
| startDate | Date | Expected start |
| completionDate | Date | Expected completion |
| budgetYear | String | Budget year |
| budgetAllocation | Decimal | Allocated budget |
| approvalStatus | Enum | DRAFT, SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED |
| approvalLevel | Integer | Current approval level |
| approvers | JSONB | Approval chain |
| actualCost | Decimal | Actual cost (post) |
| actualCompletion | Date | Actual completion |
| attachments | JSONB | Documents |
| createdAt | Timestamp | Created date |

#### 10.3.2 Capex Approval Matrix

| Amount Range | Approver |
|--------------|----------|
| <₹5L | Plant Manager |
| ₹5L - ₹25L | CFO |
| ₹25L - ₹1Cr | MD |
| >₹1Cr | Board |

---

## 11. Financial Reporting

### 11.1 Balance Sheet (Schedule III)

#### 11.1.1 Balance Sheet Structure

```
EQUITY AND LIABILITIES

1. Shareholders' Funds
   (a) Share Capital
   (b) Reserves and Surplus
   (c) Money received against share warrants

2. Share Application Money pending allotment

3. Non-Current Liabilities
   (a) Long-term borrowings
   (b) Deferred tax liabilities (Net)
   (c) Other Long-term liabilities
   (d) Long-term provisions

4. Current Liabilities
   (a) Short-term borrowings
   (b) Trade payables
       - MSME
       - Others
   (c) Other current liabilities
   (d) Short-term provisions

ASSETS

1. Non-Current Assets
   (a) Fixed Assets
       (i) Tangible assets
       (ii) Intangible assets
       (iii) Capital work-in-progress
       (iv) Intangible assets under development
   (b) Non-current investments
   (c) Deferred tax assets (Net)
   (d) Long-term loans and advances
   (e) Other non-current assets

2. Current Assets
   (a) Current investments
   (b) Inventories
   (c) Trade receivables
   (d) Cash and cash equivalents
   (e) Short-term loans and advances
   (f) Other current assets
```

---

### 11.2 Profit & Loss Statement

#### 11.2.1 P&L Structure (Schedule III)

```
I. Revenue from operations
   (a) Sale of products
   (b) Sale of services
   (c) Other operating revenues

II. Other income

III. Total Revenue (I + II)

IV. Expenses:
   (a) Cost of materials consumed
   (b) Purchases of Stock-in-Trade
   (c) Changes in inventories of FG, WIP, Stock-in-Trade
   (d) Employee benefits expense
   (e) Finance costs
   (f) Depreciation and amortization expense
   (g) Other expenses

V. Total Expenses

VI. Profit before exceptional items and tax (III - V)

VII. Exceptional items

VIII. Profit before tax (VI + VII)

IX. Tax expense:
    (1) Current tax
    (2) Deferred tax

X. Profit for the period (VIII - IX)

XI. Earnings per equity share:
    (1) Basic
    (2) Diluted
```

---

### 11.3 Cash Flow Statement

#### 11.3.1 Cash Flow Structure (Indirect Method)

```
A. Cash Flow from Operating Activities
   Profit before tax
   Adjustments for:
   - Depreciation
   - Interest expense
   - Interest income
   - (Gain)/Loss on sale of assets
   - Provision for doubtful debts
   Operating profit before working capital changes
   Adjustments for:
   - (Increase)/Decrease in trade receivables
   - (Increase)/Decrease in inventories
   - (Increase)/Decrease in other assets
   - Increase/(Decrease) in trade payables
   - Increase/(Decrease) in other liabilities
   Cash generated from operations
   - Income taxes paid
   Net cash from operating activities

B. Cash Flow from Investing Activities
   - Purchase of fixed assets
   - Sale of fixed assets
   - Purchase of investments
   - Sale of investments
   - Interest received
   Net cash from investing activities

C. Cash Flow from Financing Activities
   - Proceeds from issue of shares
   - Proceeds from borrowings
   - Repayment of borrowings
   - Interest paid
   - Dividends paid
   Net cash from financing activities

Net increase/(decrease) in cash (A+B+C)
Cash at beginning of period
Cash at end of period
```

---

### 11.4 Management Dashboards

#### 11.4.1 Financial KPI Dashboard

| KPI | Formula | Target |
|-----|---------|--------|
| Revenue Growth | (Current - Previous) / Previous | >10% YoY |
| Gross Margin | Gross Profit / Revenue | >25% |
| EBITDA Margin | EBITDA / Revenue | >15% |
| Net Profit Margin | PAT / Revenue | >8% |
| ROCE | EBIT / Capital Employed | >15% |
| ROE | PAT / Equity | >12% |
| Current Ratio | CA / CL | >1.5 |
| Debt/Equity | Total Debt / Equity | <1.0 |
| Interest Coverage | EBIT / Interest | >3x |
| Asset Turnover | Revenue / Total Assets | >1.5x |

#### 11.4.2 Drill-Down Capability

```
Revenue Dashboard
    ↓
By Customer Type (Domestic/Export)
    ↓
By Customer
    ↓
By Product Category
    ↓
By Product
    ↓
By Invoice
```

---

## 12. AI & Automation

### 12.1 Anomaly Detection

#### 12.1.1 Transaction Anomalies

| Check | Rule | Action |
|-------|------|--------|
| Duplicate invoice | Same vendor + number + amount | Block |
| Unusual amount | >3σ from mean | Alert |
| Unusual vendor | New vendor >₹5L | Review |
| Round amount | Exact round number >₹1L | Flag |
| Weekend posting | Saturday/Sunday | Alert |
| Unusual account | Rarely used account | Review |
| Missing approval | High value no approval | Block |

#### 12.1.2 Pattern Detection

| Pattern | Indicator | Response |
|---------|-----------|----------|
| Fraud risk | Multiple vendors, same bank | Investigate |
| Split orders | Orders just below threshold | Alert |
| Timing patterns | Month-end spikes | Review |
| Vendor concentration | >50% to one vendor | Report |

---

### 12.2 Predictive Analytics

#### 12.2.1 Cash Flow Prediction

| Input | Model | Output |
|-------|-------|--------|
| Historical collections | Time series | Expected collections |
| Customer payment patterns | ML classification | Collection probability |
| Seasonal factors | Regression | Seasonal adjustment |
| Outstanding AR | Aging analysis | Collection forecast |

#### 12.2.2 Working Capital Optimization

| Analysis | Algorithm | Recommendation |
|----------|-----------|----------------|
| Optimal inventory | EOQ + demand forecast | Reorder levels |
| Payment prioritization | Cash flow + vendor terms | Payment schedule |
| Collection focus | Customer scoring | Priority list |

---

### 12.3 Financial Close Automation

#### 12.3.1 Automated Close Tasks

| Task | Automation Level | Manual Override |
|------|------------------|-----------------|
| Bank reconciliation | 80% auto-match | Review exceptions |
| Depreciation | 100% auto | N/A |
| Accruals | Template-based | Review amounts |
| Intercompany | Auto-elimination | Review |
| Consolidation | Auto-aggregate | Adjustments |
| Report generation | 100% auto | N/A |

---

## 13. Integration Points

### 13.1 SCM Integration

| Flow | Data | Trigger |
|------|------|---------|
| SCM → Finance | Purchase invoice | GRN + vendor invoice |
| SCM → Finance | TDS deduction | Payment processing |
| SCM → Finance | Advance payment | PO advance |
| Finance → SCM | Payment status | Payment cleared |
| SCM → Finance | Supplier aging | Ledger update |
| Finance → SCM | Credit hold | Limit exceeded |

---

### 13.2 CRM Integration

| Flow | Data | Trigger |
|------|------|---------|
| CRM → Finance | Sales invoice | Dispatch complete |
| CRM → Finance | Credit note | Return/rejection |
| CRM → Finance | LC details | Order with LC |
| Finance → CRM | Collection | Receipt |
| Finance → CRM | Credit status | Credit check |
| CRM → Finance | Customer advance | Order advance |

---

### 13.3 WMS Integration

| Flow | Data | Trigger |
|------|------|---------|
| WMS → Finance | Inventory value | Stock movement |
| WMS → Finance | Material consumption | Issue to production |
| WMS → Finance | Heat number costing | GRN |
| Finance → WMS | Standard cost | Cost update |
| WMS → Finance | Stock adjustment | Physical count |
| WMS → Finance | Scrap value | Scrap disposal |

---

### 13.4 MES Integration

| Flow | Data | Trigger |
|------|------|---------|
| MES → Finance | Labor cost | Time booking |
| MES → Finance | Machine cost | Machine hours |
| MES → Finance | WIP value | Production progress |
| MES → Finance | Overhead absorption | Job completion |
| MES → Finance | Scrap/rework | Quality rejection |
| Finance → MES | Standard rates | Rate master |

---

### 13.5 Other Module Integration

| Module | To Finance | From Finance |
|--------|------------|--------------|
| APS | Capacity costs | Budget constraints |
| QMS | Quality costs | Cost allocation |
| CMMS | Maintenance costs | Expense budget |
| Tool Room | Die costs | Capitalization |
| EHS | Compliance costs | CSR budget |

---

## 14. Data Models

### 14.1 Entity Relationship Summary

```
ChartOfAccounts ──┬── JournalLine
                  ├── BudgetLine
                  └── TrialBalance

Supplier ──┬── SupplierInvoice ── InvoiceLine
           ├── Payment ── PaymentAllocation
           ├── TdsTransaction
           └── SupplierAdvance

Customer ──┬── CustomerInvoice ── InvoiceLine
           ├── Receipt ── ReceiptAllocation
           ├── LetterOfCredit ── LCUtilization
           ├── BankGuarantee
           └── CreditProfile

Asset ──┬── DepreciationSchedule
        ├── AssetTransfer
        └── AssetDisposal

CostCenter ──┬── JournalLine
             ├── BudgetLine
             └── ProductionCost

FiscalPeriod ──┬── JournalEntry
               ├── PeriodClose
               └── GstReturn
```

### 14.2 Enumerations

```typescript
// Account Types
enum AccountType {
  ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE
}

// Invoice Types
enum InvoiceType {
  STANDARD, CREDIT_NOTE, DEBIT_NOTE, ADVANCE, PROFORMA
}

// Payment Methods
enum PaymentMethod {
  NEFT, RTGS, CHEQUE, LC, DD, CASH
}

// GST Types
enum GstType {
  CGST, SGST, IGST, CESS
}

// TDS Sections
enum TdsSection {
  SECTION_194C, SECTION_194Q, SECTION_194J, SECTION_194I_A, SECTION_194I_B
}

// Asset Status
enum AssetStatus {
  CWIP, ACTIVE, IDLE, UNDER_REPAIR, DISPOSED, WRITTEN_OFF
}

// Document Status
enum DocumentStatus {
  DRAFT, PENDING_APPROVAL, APPROVED, POSTED, CANCELLED
}

// Budget Status
enum BudgetStatus {
  DRAFT, SUBMITTED, APPROVED, ACTIVE, CLOSED
}
```

---

## 15. Workflows & KPIs

### 15.1 Key Workflows

#### 15.1.1 Procure-to-Pay

```
Purchase Requisition
    ↓
Purchase Order (SCM)
    ↓
Goods Receipt (WMS)
    ↓
Invoice Receipt (Finance AP)
    ↓
3-Way Matching
    ↓
Invoice Approval
    ↓
TDS Calculation
    ↓
Payment Processing
    ↓
Bank Reconciliation
```

#### 15.1.2 Order-to-Cash

```
Sales Order (CRM)
    ↓
Production (MES)
    ↓
Dispatch (WMS)
    ↓
Invoice Generation (Finance AR)
    ↓
E-Invoice & E-Way Bill
    ↓
LC Negotiation (if export)
    ↓
Collection
    ↓
Receipt Posting
    ↓
Bank Reconciliation
```

---

### 15.2 Finance KPIs

| Category | KPI | Target | Frequency |
|----------|-----|--------|-----------|
| **Efficiency** | | | |
| | Days to close | <5 days | Monthly |
| | Invoice processing time | <24 hours | Daily |
| | Payment on time | >95% | Weekly |
| **Accuracy** | | | |
| | Journal error rate | <1% | Monthly |
| | Recon variance | <0.1% | Weekly |
| | Budget accuracy | ±5% | Monthly |
| **Compliance** | | | |
| | GST filing on time | 100% | Monthly |
| | TDS deposit on time | 100% | Monthly |
| | Audit observations | <5 | Annual |
| **Working Capital** | | | |
| | DSO | <120 days | Monthly |
| | DPO | >90 days | Monthly |
| | DIO | <60 days | Monthly |

---

## 16. Appendices

### Appendix A: GST Rate Reference

| HSN | Description | Rate |
|-----|-------------|------|
| 7208 | Steel flat products | 18% |
| 7214 | Steel bars/rods | 18% |
| 7326 | Forged articles | 18% |
| 8483 | Transmission parts | 18% |
| 8708 | Auto parts | 28% |

### Appendix B: TDS Quick Reference

| Section | Nature | Rate (Others) |
|---------|--------|---------------|
| 194C | Contractor | 2% |
| 194Q | Purchase >₹50L | 0.1% |
| 194J | Professional | 10% |
| 194I(a) | Rent - P&M | 2% |
| 194I(b) | Rent - Land/Bldg | 10% |

### Appendix C: Depreciation Rates

| Asset | WDV % | SLM % |
|-------|-------|-------|
| Buildings (factory) | 10% | 3.33% |
| Plant & Machinery | 15% | 6.33% |
| Furniture | 10% | 9.5% |
| Vehicles | 15% | 11.88% |
| Computers | 40% | 31.67% |
| Dies/Tools | 25% | 25% |

---

**End of Finance Module Specification**
