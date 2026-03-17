# Customer Portal Module Specification

## Overview

**In Plain English:**
The Customer Portal is a secure web interface that allows Ommi Forge's customers to self-serve for common tasks: checking order status, downloading certificates, viewing their tooling, and submitting quality concerns. This reduces phone/email inquiries and improves customer satisfaction.

### Key Benefits

| Benefit | For Customer | For Ommi Forge |
|---------|--------------|----------------|
| 24/7 Access | Check orders anytime | Reduced support calls |
| Real-time Status | Live order tracking | Fewer status inquiries |
| Document Downloads | Get certs immediately | Less admin work |
| Quality Feedback | Easy complaint submission | Faster issue resolution |
| Tooling Visibility | Track their dies | Billing transparency |

---

## 1. Customer Portal Access

### 1.1 User Accounts

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Link to customer master |
| email | String | Login email |
| passwordHash | String | Hashed password |
| firstName | String | First name |
| lastName | String | Last name |
| role | Enum | ADMIN, PURCHASER, QUALITY, VIEWER |
| isActive | Boolean | Account active |
| lastLogin | Timestamp | Last login time |
| createdAt | Timestamp | Created date |
| createdBy | UUID | Created by (Ommi employee) |

### 1.2 Role Permissions

| Role | View Orders | Download Docs | Submit Complaints | Manage Users |
|------|-------------|---------------|-------------------|--------------|
| **ADMIN** | All | All | Yes | Yes |
| **PURCHASER** | Own orders | Packing lists, Invoices | No | No |
| **QUALITY** | All | Certs, Test reports | Yes | No |
| **VIEWER** | All | All | No | No |

### 1.3 Customer Registration

```
REGISTRATION WORKFLOW
─────────────────────
1. Ommi sales creates portal access in CRM
   - Enters customer email
   - Selects initial role
   - System generates invitation
   
2. Customer receives email invitation
   - Link valid for 7 days
   - Must set password
   
3. Customer completes registration
   - Sets password (min 8 chars, 1 number, 1 special)
   - Verifies email
   - Account activated
   
4. Customer can add additional users (if ADMIN)
   - Up to 5 users per customer (default)
   - Ommi can increase limit
```

### 1.4 Security Features

| Feature | Implementation |
|---------|----------------|
| Password Policy | Min 8 chars, complexity required |
| Session Timeout | 30 minutes inactive |
| MFA (Optional) | Email OTP or Authenticator app |
| IP Whitelisting | Optional per customer |
| Login Attempts | Lock after 5 failed attempts |
| Audit Trail | All actions logged |

---

## 2. Order Tracking

### 2.1 Order List View

| Column | Description |
|--------|-------------|
| Order Number | Ommi SO number |
| PO Number | Customer PO reference |
| Order Date | When placed |
| Delivery Date | Expected/actual delivery |
| Status | Current status |
| Value | Order value |
| Actions | View details |

### 2.2 Order Status States

| Status | Meaning | Visible to Customer |
|--------|---------|---------------------|
| CONFIRMED | Order acknowledged | Yes |
| IN_PRODUCTION | Manufacturing started | Yes |
| READY_TO_SHIP | FG ready, pending dispatch | Yes |
| DISPATCHED | Shipped | Yes |
| DELIVERED | Proof of delivery received | Yes |
| INVOICED | Invoice generated | Yes |
| PARTIAL_DELIVERY | Partial shipment made | Yes |
| ON_HOLD | Blocked (payment, etc.) | Yes (reason hidden) |

### 2.3 Order Detail View

```
ORDER DETAIL SCREEN
───────────────────
Order Number: SO/2425/00123
PO Number: ABC-PO-45678
Order Date: 15-Oct-2024
Expected Delivery: 30-Nov-2024

STATUS: IN_PRODUCTION [============>........] 65%

┌────────────────────────────────────────────────────────┐
│ ITEMS                                                   │
├──────────────────────────────────────────────────────────┤
│ # │ Part No      │ Description        │ Qty  │ Status   │
│ 1 │ PRD-SFT-001  │ Shift Fork Type A  │ 500  │ Complete │
│ 2 │ PRD-SFT-002  │ Shift Fork Type B  │ 300  │ In Prog  │
│ 3 │ PRD-SFT-003  │ Shift Fork Type C  │ 200  │ Pending  │
├──────────────────────────────────────────────────────────┤
│ TIMELINE                                                │
│ • 15-Oct: Order confirmed                              │
│ • 20-Oct: Production started                           │
│ • 28-Oct: Item 1 completed                             │
│ • 25-Nov: Expected completion                          │
├──────────────────────────────────────────────────────────┤
│ DOCUMENTS                                               │
│ [📄 Order Acknowledgment] [📄 Packing List - Partial]  │
└──────────────────────────────────────────────────────────┘
```

### 2.4 Line Item Status

| Status | Meaning |
|--------|---------|
| PENDING | Not yet started |
| IN_PROGRESS | Currently in production |
| COMPLETE | Finished, in FG stock |
| PARTIALLY_SHIPPED | Some qty dispatched |
| SHIPPED | Fully dispatched |

---

## 3. Document Downloads

### 3.1 Available Documents

| Document Type | When Available | Auto-Share | Format |
|---------------|----------------|------------|--------|
| Order Acknowledgment | On confirmation | Yes | PDF |
| Packing List | On dispatch | Yes | PDF |
| Tax Invoice | On invoice approval | Yes | PDF |
| E-Invoice (IRN) | On E-Invoice generation | Yes | PDF |
| E-Way Bill | On E-Way Bill generation | Yes | PDF |
| Material Test Certificate | On FQC approval | Yes | PDF |
| Inspection Report | On FQC approval | Optional | PDF |
| Certificate of Conformance | On dispatch | Optional | PDF |
| PPAP Documents | On PPAP approval | Yes | ZIP |

### 3.2 Document Access Control

| Document | ADMIN | PURCHASER | QUALITY | VIEWER |
|----------|-------|-----------|---------|--------|
| Order Acknowledgment | Yes | Yes | Yes | Yes |
| Packing List | Yes | Yes | Yes | Yes |
| Tax Invoice | Yes | Yes | No | Yes |
| Test Certificate | Yes | No | Yes | Yes |
| Inspection Report | Yes | No | Yes | Yes |
| PPAP Documents | Yes | No | Yes | No |

### 3.3 Download History

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Portal user |
| documentType | String | Document type |
| documentId | UUID | Document reference |
| downloadedAt | Timestamp | When downloaded |
| ipAddress | String | User IP |

---

## 4. Test Certificates & Quality Records

### 4.1 Certificate Search

| Filter | Options |
|--------|---------|
| Date Range | From/To dates |
| Heat Number | Specific heat |
| Product | Product code |
| Dispatch | Dispatch number |
| Order | Order number |

### 4.2 Certificate Display

```
MATERIAL TEST CERTIFICATE
─────────────────────────
Certificate No: MTC/2425/00456
Date: 28-Nov-2024

PRODUCT: PRD-SFT-001 (Shift Fork Type A)
HEAT NUMBER: H2024-103
DISPATCH: DSP/2425/00089
QUANTITY: 500 pcs

CHEMISTRY (Weight %)
Element │ Specification │ Actual │ Status
────────┼───────────────┼────────┼────────
C       │ 0.38 - 0.43   │ 0.41   │ ✓ Pass
Mn      │ 0.75 - 1.00   │ 0.88   │ ✓ Pass
Cr      │ 0.80 - 1.10   │ 0.95   │ ✓ Pass
Mo      │ 0.15 - 0.25   │ 0.20   │ ✓ Pass
S       │ 0.040 max     │ 0.018  │ ✓ Pass
P       │ 0.035 max     │ 0.012  │ ✓ Pass

MECHANICAL PROPERTIES
Property      │ Specification │ Actual │ Status
──────────────┼───────────────┼────────┼────────
Hardness (HRC)│ 28 - 34       │ 31     │ ✓ Pass
Tensile (MPa) │ 850 min       │ 920    │ ✓ Pass

INSPECTION RESULT: PASSED
Approved By: QC Manager
Date: 28-Nov-2024

[📥 Download PDF]
```

### 4.3 Batch/Lot Traceability

Customers can enter a heat number and see:
- Original purchase details (supplier, date)
- Production records (when forged, which machine)
- Inspection results
- Dispatch details (when shipped, to where)

---

## 5. Customer Tooling (Dies)

### 5.1 Tooling Dashboard

| Column | Description |
|--------|-------------|
| Die Code | Unique identifier |
| Product | Which product it makes |
| Ownership | CUSTOMER or OMMI |
| Current Shots | Total shots to date |
| Expected Life | Total expected shots |
| Life Remaining | % remaining |
| Status | ACTIVE, REPAIR, SCRAP |
| Location | Where stored/in use |

### 5.2 Die Life Visualization

```
CUSTOMER TOOLING SUMMARY
────────────────────────
Customer: Tata Motors Ltd

Die Code: DIE-TML-001 (Shift Fork Type A)
├── Ownership: Customer-Owned
├── Total Shots: 35,000
├── Expected Life: 50,000
├── Life Remaining: 30%
├── Status: ACTIVE
└── Next Maintenance: ~5,000 shots

[████████████████░░░░░░░░░░] 70% Used

⚠️ Alert: Consider ordering replacement die

───────────────────────────────────────
Monthly Usage:
Oct: 8,500 shots
Nov: 7,200 shots (MTD)
Avg: 8,000 shots/month
Predicted End of Life: Feb 2025
```

### 5.3 Die Activity Log

| Date | Activity | Details |
|------|----------|---------|
| 28-Nov | Production | 500 shots, Product A |
| 25-Nov | Maintenance | Routine cleaning |
| 20-Nov | Production | 480 shots, Product A |
| 15-Nov | Setup | Mounted on Press FRG-02 |

### 5.4 Customer-Owned Die Billing

| Billing Item | Rate | Frequency |
|--------------|------|-----------|
| Storage Charges | ₹500/die/month | Monthly |
| Maintenance | Actual cost | Per service |
| Die Repair | Actual + 10% | Per repair |
| First Article | ₹2,000/setup | Per product change |

---

## 6. Quality Complaints

### 6.1 Submit Complaint

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| Dispatch Reference | Lookup | Yes | Which dispatch |
| Heat Number | String | No | Affected heat (if known) |
| Quantity Affected | Number | Yes | How many pieces |
| Defect Type | Dropdown | Yes | Category of defect |
| Description | Text | Yes | Detailed description |
| Photos | Upload | No | Up to 5 images |
| Customer Ref | String | No | Internal reference |
| Contact Person | Text | Yes | Who to contact |

### 6.2 Defect Categories (Customer View)

| Category | Examples |
|----------|----------|
| Dimensional | Out of tolerance, wrong size |
| Surface | Cracks, pits, rough finish |
| Hardness | Too hard, too soft |
| Visual | Appearance defects |
| Packaging | Damaged in transit |
| Documentation | Wrong/missing paperwork |
| Mix-up | Wrong product received |

### 6.3 Complaint Tracking

```
COMPLAINT STATUS
────────────────
Complaint No: CMP/2425/00012
Submitted: 25-Nov-2024
Status: UNDER INVESTIGATION

TIMELINE
• 25-Nov 10:30 AM: Complaint submitted
• 25-Nov 11:00 AM: Acknowledged by QA
• 25-Nov 02:00 PM: Investigation started
• 26-Nov 09:00 AM: Sample requested
• [Awaiting sample receipt]

COMMUNICATION
[💬 Add Comment]

Last Update: 26-Nov 09:15 AM
"We've requested a sample of the affected parts. 
Please ship 5 pieces to our QA lab for analysis."
- QA Manager, Ommi Forge
```

### 6.4 Complaint Resolution

| Resolution | Action Required |
|------------|-----------------|
| ACCEPTED | Credit note or replacement |
| REJECTED | Reason provided |
| SHARED | Responsibility shared |
| UNDER_REVIEW | Pending decision |

---

## 7. Customer Scorecards

### 7.1 Supplier Performance View

Customers can see how Ommi Forge is performing:

```
OMMI FORGE PERFORMANCE SCORECARD
────────────────────────────────
Customer: Tata Motors Ltd
Period: November 2024

DELIVERY PERFORMANCE
On-Time Delivery: 96.5%
Target: 95%
Status: ✅ ACHIEVED

QUALITY PERFORMANCE
PPM (Rejected/Million): 450
Target: 500
Status: ✅ ACHIEVED

Complaints Resolved: 100%
Avg Resolution Time: 4 days

DOCUMENT ACCURACY
Invoice Accuracy: 99.8%
Certificate Accuracy: 100%

OVERALL RATING: A (Preferred Supplier)
```

### 7.2 Trend Charts

- Monthly OTD trend (12 months)
- Monthly PPM trend (12 months)
- Complaint count and resolution time
- Order volume trend

---

## 8. Notifications

### 8.1 Email Notifications

| Event | Recipient | Email Content |
|-------|-----------|---------------|
| Order Confirmed | PURCHASER | Order acknowledgment attached |
| Ready to Ship | PURCHASER | Expected dispatch date |
| Dispatched | PURCHASER | Tracking details, packing list |
| Invoice Generated | PURCHASER | Invoice attached |
| Certificate Available | QUALITY | Link to download |
| Complaint Update | Submitter | Status change details |
| Die Life Alert | ADMIN | Replacement recommendation |

### 8.2 In-App Notifications

| Icon | Type | Description |
|------|------|-------------|
| 📦 | Order | Order status change |
| 📄 | Document | New document available |
| 🔧 | Tooling | Die life alert |
| 💬 | Complaint | Response received |
| ⚠️ | Alert | Action required |

---

## 9. Mobile Responsiveness

### 9.1 Mobile-First Features

| Feature | Mobile Support |
|---------|----------------|
| Order list | Yes (card view) |
| Order details | Yes |
| Document download | Yes |
| Certificate view | Yes (simplified) |
| Complaint submission | Yes |
| Photo upload | Yes (camera integration) |
| Notifications | Push notifications |

### 9.2 Offline Capabilities

| Feature | Offline |
|---------|---------|
| View cached orders | Yes |
| Download documents | Pre-downloaded only |
| Submit complaints | Queue for sync |
| View certificates | Pre-downloaded only |

---

## 10. Integration Points

### 10.1 Internal Systems

| Module | Data Flow |
|--------|-----------|
| CRM | Customer master, orders, contacts |
| WMS | Dispatch status, packing lists |
| QMS | Test certificates, inspection reports |
| Tool Room | Die status, life tracking |
| Finance | Invoices, credit notes |

### 10.2 API Endpoints (For Customer Integration)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/portal/orders` | GET | List orders |
| `/api/portal/orders/:id` | GET | Order details |
| `/api/portal/documents` | GET | List documents |
| `/api/portal/documents/:id/download` | GET | Download document |
| `/api/portal/complaints` | POST | Submit complaint |
| `/api/portal/tooling` | GET | List customer dies |

### 10.3 Webhook Notifications (Optional)

Customers with technical capability can receive webhooks:

| Event | Payload |
|-------|---------|
| order.status_changed | Order ID, new status, timestamp |
| dispatch.created | Dispatch ID, tracking, documents |
| certificate.available | Certificate ID, heat number, link |
| complaint.updated | Complaint ID, new status, comments |

---

## 11. Data Models

### 11.1 Portal Users

```typescript
portalUsers = pgTable("portal_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  customerId: uuid("customer_id").references(() => customers.id),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }),
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  role: portalRoleEnum("role").default("VIEWER"),
  isActive: boolean("is_active").default(true),
  lastLoginAt: timestamp("last_login_at"),
  invitedBy: uuid("invited_by").references(() => employees.id),
  invitedAt: timestamp("invited_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
```

### 11.2 Portal Sessions

```typescript
portalSessions = pgTable("portal_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => portalUsers.id),
  token: varchar("token", { length: 255 }).notNull(),
  ipAddress: varchar("ip_address", { length: 50 }),
  userAgent: text("user_agent"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});
```

### 11.3 Portal Audit Log

```typescript
portalAuditLog = pgTable("portal_audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => portalUsers.id),
  action: varchar("action", { length: 100 }),
  entityType: varchar("entity_type", { length: 50 }),
  entityId: uuid("entity_id"),
  details: jsonb("details"),
  ipAddress: varchar("ip_address", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow(),
});
```

---

## 12. Security & Compliance

### 12.1 Data Visibility Rules

| Data Type | Visibility |
|-----------|------------|
| Orders | Only customer's own orders |
| Invoices | Only customer's own invoices |
| Certificates | Only for customer's dispatches |
| Dies | Only customer's owned/linked dies |
| Complaints | Only customer's own complaints |

### 12.2 Audit Requirements

| Action | Logged |
|--------|--------|
| Login/Logout | Yes |
| Document download | Yes |
| Complaint submission | Yes |
| Profile changes | Yes |
| Failed login attempts | Yes |

### 12.3 Data Protection

| Measure | Implementation |
|---------|----------------|
| Encryption in transit | TLS 1.3 |
| Encryption at rest | AES-256 |
| Password storage | bcrypt |
| Session tokens | Secure, HttpOnly cookies |
| API authentication | JWT with short expiry |

---

## 13. Configuration

### 13.1 Customer-Level Settings

| Setting | Default | Configurable By |
|---------|---------|-----------------|
| Max users | 5 | Ommi Admin |
| MFA required | No | Customer Admin |
| IP whitelist | Disabled | Customer Admin |
| Notification preferences | All enabled | User |
| API access | Disabled | Ommi Admin |

### 13.2 System Settings

| Setting | Default | Description |
|---------|---------|-------------|
| Session timeout | 30 min | Inactivity timeout |
| Password expiry | 90 days | Force password change |
| Login attempts | 5 | Before lockout |
| Lockout duration | 30 min | Account lock time |
| Invitation expiry | 7 days | Registration link validity |

---

## 14. Reports

### 14.1 Customer Reports (Self-Service)

| Report | Content |
|--------|---------|
| Order Summary | All orders with status, value |
| Dispatch History | All dispatches with tracking |
| Certificate Bundle | All certs for date range |
| Tooling Report | Die usage and life summary |
| Quality Summary | Complaints and resolutions |

### 14.2 Ommi Admin Reports

| Report | Content |
|--------|---------|
| Portal Usage | Login frequency, active users |
| Document Downloads | Most downloaded documents |
| Complaint Analysis | By customer, by type |
| User Activity | Actions per user |
| API Usage | Endpoint calls (if enabled) |

---

## 15. Future Enhancements

| Feature | Description | Phase |
|---------|-------------|-------|
| RFQ Submission | Customer can submit RFQs | Phase 2 |
| Online Payments | Pay invoices online | Phase 2 |
| Forecast Sharing | Customer uploads demand forecast | Phase 2 |
| VMI Dashboard | Consignment stock visibility | Phase 3 |
| EDI Integration | Automated order/invoice exchange | Phase 3 |
| Mobile App | Native iOS/Android app | Phase 3 |

---

**End of Customer Portal Module Specification**
