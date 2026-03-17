# EHS Module Specification
## Environment, Health & Safety Management System

**Module Code:** EHS  
**Version:** 1.0  
**Last Updated:** 2025-01-28  
**Status:** Specification Complete

---

## Table of Contents

1. [Overview](#1-overview)
2. [Safety Management](#2-safety-management)
3. [Health Management](#3-health-management)
4. [Environmental Management](#4-environmental-management)
5. [Compliance Frameworks](#5-compliance-frameworks)
6. [Forging-Specific Safety](#6-forging-specific-safety)
7. [Social & Governance](#7-social--governance)
8. [Contractor & Visitor Management](#8-contractor--visitor-management)
9. [Training & Competency](#9-training--competency)
10. [Audit & Inspection](#10-audit--inspection)
11. [Emergency Preparedness](#11-emergency-preparedness)
12. [Export Compliance](#12-export-compliance)
13. [ESG Reporting](#13-esg-reporting)
14. [Reports & Dashboards](#14-reports--dashboards)
15. [Integration Points](#15-integration-points)
16. [Data Models](#16-data-models)

---

## 1. Overview

### 1.1 Purpose

The EHS module provides comprehensive Environment, Health & Safety management with global compliance support. It integrates ISO 45001 (Occupational Health & Safety), ISO 14001 (Environmental Management), India's Factories Act compliance, BRSR ESG reporting, and forging-specific safety requirements.

### 1.2 Scope

| Area | Coverage |
|------|----------|
| Safety | Incidents, near-misses, PTW, JSA, LOTO, PPE, fire safety, MOC, PSM |
| Health | Occupational health, heat stress, noise, chemical exposure, mental health |
| Environment | Emissions, waste, water, energy, carbon footprint, climate risk |
| Compliance | India (Factories Act, CPCB/SPCB), ISO 45001/14001, BRSR, GRI, TCFD |
| ESG | Scope 1/2/3 emissions, sustainability reporting, value chain |

### 1.3 Key Principles

1. **Prevention First**: Proactive hazard identification over reactive incident response
2. **Worker Participation**: Consultation and engagement per ISO 45001
3. **Continuous Improvement**: PDCA cycle for all EHS processes
4. **Legal Compliance**: Real-time regulatory tracking and updates
5. **Integration**: Seamless data flow with other ERP modules
6. **Global Standards**: Support for international frameworks and customer requirements

---

## 2. Safety Management

### 2.1 Incident/Accident Management

#### 2.1.1 Incident Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| incidentNumber | String | Auto-generated (INC-YYYY-NNNN) |
| incidentType | Enum | FATALITY, LTI, MTI, FIRST_AID, NEAR_MISS, PROPERTY_DAMAGE, ENVIRONMENTAL |
| incidentDate | Timestamp | Date and time of incident |
| reportedDate | Timestamp | Date reported |
| reportedBy | UUID | Reporter employee |
| location | String | Incident location |
| departmentId | UUID | Department |
| workCenterId | UUID | Work center (from APS) |
| machineId | UUID | Machine involved (if any) |
| shiftId | UUID | Shift |
| description | Text | Incident description |
| immediateAction | Text | Immediate actions taken |
| injuredPersons | JSONB | Array of injured person details |
| witnesses | JSONB | Array of witness details |
| severity | Enum | CATASTROPHIC, CRITICAL, SERIOUS, MINOR, NEGLIGIBLE |
| probability | Enum | FREQUENT, LIKELY, OCCASIONAL, SELDOM, UNLIKELY |
| riskScore | Integer | Calculated risk score |
| status | Enum | REPORTED, UNDER_INVESTIGATION, CLOSED, REOPENED |
| rootCauseCategory | Enum | HUMAN, MACHINE, MATERIAL, METHOD, ENVIRONMENT, MANAGEMENT |
| rootCauseDetails | Text | Detailed root cause analysis |
| correctiveActions | JSONB | Array of corrective actions |
| preventiveActions | JSONB | Array of preventive actions |
| lostDays | Integer | Lost workdays (for LTI) |
| restrictedDays | Integer | Restricted duty days |
| medicalCost | Decimal | Medical treatment cost |
| propertyCost | Decimal | Property damage cost |
| oshaRecordable | Boolean | OSHA recordable incident |
| reportedToAuthority | Boolean | Reported to authorities |
| authorityReportDate | Date | Date reported to authority |
| closedBy | UUID | Closed by |
| closedAt | Timestamp | Closure date |
| attachments | JSONB | Photos, documents |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 2.1.2 Incident Classification (India Factories Act)

| Type | Definition | Reporting Requirement |
|------|------------|----------------------|
| Fatal | Death of worker | Immediate to Inspector + Form 18A |
| Serious Bodily Injury | Fracture, amputation, loss of sight | Within 12 hours + Form 18A |
| Dangerous Occurrence | Near-miss with potential for serious harm | Within 12 hours |
| Occupational Disease | Listed disease (Form 21) | As per schedule |
| Minor Injury | First aid only | Internal register only |

#### 2.1.3 Investigation Workflow

```
Incident Reported
    ↓
Immediate Response (First Aid, Secure Scene)
    ↓
Initial Classification (within 4 hours)
    ├── Minor → Supervisor Investigation
    └── Serious/Fatal → Investigation Team
            ↓
        Evidence Collection
            - Witness statements
            - Photos/videos
            - Equipment inspection
            - Document review
            ↓
        Root Cause Analysis (5-Why, Fishbone, FTA)
            ↓
        Corrective Actions Identified
            ↓
        CAPA Implementation
            ↓
        Effectiveness Verification
            ↓
        Closure & Lessons Learned
```

#### 2.1.4 Root Cause Categories (6M+1)

| Category | Examples |
|----------|----------|
| Man (Human) | Training gap, fatigue, procedural violation |
| Machine | Equipment failure, missing guard, malfunction |
| Material | Defective material, wrong specification |
| Method | Inadequate procedure, missing SOP |
| Measurement | Faulty gauge, wrong reading |
| Mother Nature (Environment) | Poor lighting, extreme heat, noise |
| Management | Inadequate supervision, resource constraints |

---

### 2.2 Near-Miss & Hazard Observations

#### 2.2.1 Near-Miss Report

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| reportNumber | String | Auto-generated (NM-YYYY-NNNN) |
| reportDate | Timestamp | Report date |
| reportedBy | UUID | Reporter |
| isAnonymous | Boolean | Anonymous report |
| location | String | Location |
| departmentId | UUID | Department |
| hazardType | Enum | UNSAFE_ACT, UNSAFE_CONDITION, NEAR_MISS_EVENT |
| hazardCategory | Enum | FALL, STRUCK_BY, CAUGHT_IN, ELECTRICAL, FIRE, CHEMICAL, ERGONOMIC, OTHER |
| description | Text | Description |
| potentialConsequence | Enum | FATALITY, SERIOUS_INJURY, MINOR_INJURY, PROPERTY_DAMAGE |
| immediateAction | Text | Action taken |
| status | Enum | OPEN, UNDER_REVIEW, ACTION_ASSIGNED, CLOSED |
| assignedTo | UUID | Assigned for action |
| actionTaken | Text | Corrective action |
| closedBy | UUID | Closed by |
| closedAt | Timestamp | Closure date |
| photos | JSONB | Photo attachments |
| createdAt | Timestamp | Created date |

#### 2.2.2 Behavior-Based Safety (BBS)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| observationNumber | String | Auto-generated |
| observationDate | Timestamp | Observation date |
| observerId | UUID | Observer |
| departmentId | UUID | Department observed |
| taskObserved | String | Task being performed |
| safeActsCount | Integer | Count of safe behaviors |
| unsafeActsCount | Integer | Count of unsafe behaviors |
| safeConditionsCount | Integer | Safe conditions |
| unsafeConditionsCount | Integer | Unsafe conditions |
| observations | JSONB | Detailed observations |
| coachingProvided | Boolean | On-the-spot coaching |
| coachingNotes | Text | Coaching details |
| followUpRequired | Boolean | Follow-up needed |
| status | Enum | COMPLETED, FOLLOW_UP_PENDING, CLOSED |
| createdAt | Timestamp | Created date |

**BBS Observation Categories:**

| Category | Safe Behaviors | Unsafe Behaviors |
|----------|---------------|------------------|
| PPE | Correct PPE worn | Missing/improper PPE |
| Body Position | Ergonomic posture | Awkward position, line of fire |
| Tools/Equipment | Correct tool, good condition | Wrong tool, damaged |
| Procedures | Following SOP | Shortcutting, deviation |
| Housekeeping | Clean, organized | Cluttered, obstructions |
| Communication | Clear signals, warnings | No communication |

---

### 2.3 Permit to Work (PTW)

#### 2.3.1 Permit Types

| Permit Type | Hazards | Duration | Approver Level |
|-------------|---------|----------|----------------|
| Hot Work | Fire, explosion | Max 8 hours | Safety Officer |
| Confined Space Entry | Oxygen deficiency, toxic gases | Per entry | Safety Manager |
| Work at Height | Falls | Max 8 hours | Supervisor |
| Electrical Work | Electrocution | Per task | Electrical Engineer |
| Excavation | Cave-in, underground utilities | Per project | Safety Manager |
| Cold Work | General hazards | Max 24 hours | Supervisor |
| Radiography | Radiation exposure | Per shot | Radiation Safety Officer |

#### 2.3.2 PTW Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| permitNumber | String | Auto-generated (PTW-TYPE-YYYY-NNNN) |
| permitType | Enum | HOT_WORK, CONFINED_SPACE, HEIGHT, ELECTRICAL, EXCAVATION, COLD_WORK, RADIOGRAPHY |
| jobDescription | Text | Work description |
| location | String | Work location |
| equipmentId | UUID | Equipment involved |
| startDateTime | Timestamp | Valid from |
| endDateTime | Timestamp | Valid until |
| requestedBy | UUID | Requestor |
| requestedFor | JSONB | Workers covered |
| hazardsIdentified | JSONB | Identified hazards |
| precautions | JSONB | Required precautions |
| ppeRequired | JSONB | Required PPE |
| isolationsRequired | JSONB | Energy isolations needed |
| gasTestRequired | Boolean | Gas testing needed |
| gasTestResults | JSONB | Gas test readings |
| fireWatchRequired | Boolean | Fire watch needed |
| fireWatchPerson | UUID | Fire watch assigned |
| standbyPersonRequired | Boolean | Standby person needed |
| standbyPerson | UUID | Standby assigned |
| emergencyProcedure | Text | Emergency response |
| status | Enum | DRAFT, PENDING_APPROVAL, APPROVED, ACTIVE, SUSPENDED, CLOSED, CANCELLED |
| approvedBy | UUID | Approver |
| approvedAt | Timestamp | Approval time |
| issuedBy | UUID | Issuer (area owner) |
| issuedAt | Timestamp | Issue time |
| closedBy | UUID | Closed by |
| closedAt | Timestamp | Closure time |
| closureChecks | JSONB | Closure verification |
| extensions | JSONB | Extension history |
| attachments | JSONB | Documents, photos |
| createdAt | Timestamp | Created date |

#### 2.3.3 PTW Workflow

```
Work Request
    ↓
Hazard Assessment (JSA)
    ↓
PTW Application
    ↓
Area Owner Review
    ├── Reject → Back to Requestor
    └── Recommend → Safety Review
            ↓
        Safety Officer Approval
            ├── Reject → Back with Comments
            └── Approve → PTW Issued
                    ↓
                Pre-Work Briefing (Toolbox Talk)
                    ↓
                Isolations & Precautions Verified
                    ↓
                Work Execution
                    ↓
                Periodic Monitoring
                    ↓
                Work Complete
                    ↓
                Site Restoration
                    ↓
                Closure Verification
                    ↓
                PTW Closed
```

---

### 2.4 Job Safety Analysis (JSA)

#### 2.4.1 JSA Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| jsaNumber | String | Auto-generated |
| jobTitle | String | Job/task name |
| departmentId | UUID | Department |
| workCenterId | UUID | Work center |
| operationId | UUID | Operation (from routing) |
| version | Integer | Version number |
| status | Enum | DRAFT, UNDER_REVIEW, APPROVED, OBSOLETE |
| preparedBy | UUID | Prepared by |
| reviewedBy | UUID | Reviewed by |
| approvedBy | UUID | Approved by |
| approvedAt | Timestamp | Approval date |
| reviewDate | Date | Next review date |
| steps | JSONB | Job steps with hazards and controls |
| ppeRequired | JSONB | Required PPE |
| trainingRequired | JSONB | Required training |
| permitRequired | Boolean | PTW required |
| permitType | Enum | Type of permit if required |
| attachments | JSONB | Documents, photos |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 2.4.2 JSA Step Detail (JSONB Structure)

```json
{
  "stepNumber": 1,
  "stepDescription": "Position raw material on furnace charging table",
  "hazards": [
    {
      "hazardId": "H1",
      "hazardDescription": "Heavy lifting - back strain",
      "hazardCategory": "ERGONOMIC",
      "riskLevel": "MEDIUM"
    },
    {
      "hazardId": "H2",
      "hazardDescription": "Pinch points - finger injury",
      "hazardCategory": "MECHANICAL",
      "riskLevel": "HIGH"
    }
  ],
  "controls": [
    {
      "controlId": "C1",
      "controlType": "ENGINEERING",
      "description": "Use mechanical lifting device for items >15kg"
    },
    {
      "controlId": "C2",
      "controlType": "PPE",
      "description": "Wear cut-resistant gloves"
    }
  ],
  "residualRisk": "LOW"
}
```

#### 2.4.3 Risk Matrix

| Probability ↓ / Severity → | Negligible | Minor | Serious | Critical | Catastrophic |
|----------------------------|------------|-------|---------|----------|--------------|
| Frequent | Medium | High | High | Extreme | Extreme |
| Likely | Low | Medium | High | High | Extreme |
| Occasional | Low | Medium | Medium | High | High |
| Seldom | Low | Low | Medium | Medium | High |
| Unlikely | Low | Low | Low | Medium | Medium |

---

### 2.5 LOTO (Lock Out Tag Out)

#### 2.5.1 Energy Isolation Procedure

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| procedureNumber | String | Auto-generated |
| equipmentId | UUID | Equipment |
| equipmentName | String | Equipment name |
| location | String | Location |
| energySources | JSONB | Energy sources to isolate |
| isolationPoints | JSONB | Isolation point details |
| lockoutSequence | JSONB | Step-by-step lockout |
| tagoutSequence | JSONB | Step-by-step tagout |
| verificationSteps | JSONB | Energy verification |
| restorationSequence | JSONB | Restoration steps |
| authorizedPersonnel | JSONB | Authorized users |
| reviewDate | Date | Next review |
| status | Enum | ACTIVE, UNDER_REVIEW, OBSOLETE |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 2.5.2 Energy Source Types

| Energy Type | Examples | Isolation Method |
|-------------|----------|------------------|
| Electrical | Motors, control panels | Breaker lockout, disconnect |
| Pneumatic | Air lines, cylinders | Valve lockout, bleed |
| Hydraulic | Presses, cylinders | Valve lockout, bleed, block |
| Mechanical | Springs, gravity | Blocking, restraining |
| Thermal | Steam, hot surfaces | Valve lockout, cool down |
| Chemical | Process fluids | Valve lockout, drain, purge |
| Stored Energy | Capacitors, flywheels | Discharge, block |

#### 2.5.3 LOTO Session Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| sessionNumber | String | Auto-generated |
| procedureId | UUID | LOTO procedure |
| equipmentId | UUID | Equipment |
| workDescription | Text | Work to be performed |
| ptwId | UUID | Related permit (if any) |
| startTime | Timestamp | Lockout start |
| endTime | Timestamp | Lockout end |
| authorizedBy | UUID | Authorized person |
| locksApplied | JSONB | Lock details (lock#, person, point) |
| tagsApplied | JSONB | Tag details |
| verificationDone | Boolean | Zero energy verified |
| verifiedBy | UUID | Verified by |
| verifiedAt | Timestamp | Verification time |
| status | Enum | ACTIVE, TEMPORARILY_REMOVED, COMPLETED, CANCELLED |
| completedBy | UUID | Completed by |
| completedAt | Timestamp | Completion time |
| notes | Text | Session notes |
| createdAt | Timestamp | Created date |

---

### 2.6 PPE Management

#### 2.6.1 PPE Category Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| categoryCode | String | Category code |
| categoryName | String | Category name |
| description | Text | Description |
| bodyPart | Enum | HEAD, EYE, EAR, RESPIRATORY, HAND, BODY, FOOT, FALL_PROTECTION |
| inspectionFrequency | Integer | Inspection frequency (days) |
| maxLifespan | Integer | Maximum lifespan (months) |
| trainingRequired | Boolean | Training required |
| certificationRequired | Boolean | Certification required |
| status | Enum | ACTIVE, INACTIVE |
| createdAt | Timestamp | Created date |

#### 2.6.2 PPE Inventory

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| ppeCode | String | Unique code |
| categoryId | UUID | Category |
| itemName | String | Item name |
| manufacturer | String | Manufacturer |
| modelNumber | String | Model |
| standard | String | Certification standard (EN, ANSI, IS) |
| size | String | Size |
| serialNumber | String | Serial number (if applicable) |
| purchaseDate | Date | Purchase date |
| expiryDate | Date | Expiry date |
| lastInspectionDate | Date | Last inspection |
| nextInspectionDate | Date | Next inspection due |
| condition | Enum | NEW, GOOD, FAIR, POOR, CONDEMNED |
| location | String | Storage location |
| assignedTo | UUID | Assigned employee (if personal) |
| isPooled | Boolean | Pool item (shared) |
| status | Enum | AVAILABLE, ISSUED, UNDER_INSPECTION, CONDEMNED, DISPOSED |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 2.6.3 PPE Issuance

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| ppeId | UUID | PPE item |
| employeeId | UUID | Employee |
| issueDate | Date | Issue date |
| issuedBy | UUID | Issued by |
| quantity | Integer | Quantity (for consumables) |
| reason | Enum | NEW_ISSUE, REPLACEMENT, LOST, DAMAGED |
| acknowledgement | Boolean | Employee acknowledged |
| returnDate | Date | Return date |
| returnCondition | Enum | Condition at return |
| notes | String | Notes |
| createdAt | Timestamp | Created date |

#### 2.6.4 PPE Matrix by Work Area

| Work Area | Head | Eye | Ear | Respiratory | Hand | Body | Foot |
|-----------|------|-----|-----|-------------|------|------|------|
| Forging | Hard hat | Safety glasses + face shield | Earplugs | N/A | Heat-resistant gloves | Aluminized apron | Safety shoes |
| Heat Treatment | Hard hat | Safety glasses | Earplugs | N/A | Heat gloves | Heat-resistant jacket | Safety shoes |
| Machining | Hard hat | Safety glasses | Earplugs | N/A | Cut-resistant gloves | Coverall | Safety shoes |
| Shot Blasting | Hard hat | Goggles | Earplugs | Dust mask | Leather gloves | Coverall | Safety shoes |
| Painting | Hard hat | Goggles | N/A | Respirator | Chemical gloves | Coverall | Safety shoes |
| Maintenance | Hard hat | Safety glasses | As needed | As needed | Work gloves | Coverall | Safety shoes |

---

### 2.7 Management of Change (MOC)

#### 2.7.1 MOC Request

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| mocNumber | String | Auto-generated (MOC-YYYY-NNNN) |
| changeType | Enum | PROCESS, EQUIPMENT, MATERIAL, PROCEDURE, ORGANIZATION, TEMPORARY |
| changeTitle | String | Change title |
| description | Text | Detailed description |
| justification | Text | Business justification |
| requestedBy | UUID | Requestor |
| requestDate | Timestamp | Request date |
| affectedAreas | JSONB | Affected departments/areas |
| affectedEquipment | JSONB | Affected equipment |
| affectedProcesses | JSONB | Affected processes |
| isTemporary | Boolean | Temporary change |
| temporaryEndDate | Date | End date if temporary |
| hazardAssessment | JSONB | Identified hazards |
| riskLevel | Enum | HIGH, MEDIUM, LOW |
| mitigationMeasures | JSONB | Risk mitigation |
| trainingRequired | Boolean | Training needed |
| documentationUpdates | JSONB | Documents to update |
| status | Enum | DRAFT, SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, IMPLEMENTED, CLOSED |
| reviewers | JSONB | Review team |
| approvedBy | UUID | Final approver |
| approvedAt | Timestamp | Approval date |
| implementedBy | UUID | Implemented by |
| implementedAt | Timestamp | Implementation date |
| postImplementationReview | Text | Post-implementation notes |
| closedBy | UUID | Closed by |
| closedAt | Timestamp | Closure date |
| attachments | JSONB | Documents |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 2.7.2 MOC Categories for Forging

| Category | Examples | Review Level |
|----------|----------|--------------|
| Process | Temperature change, cycle time, material grade | Safety + Quality |
| Equipment | New press, modified tooling, control system | Safety + Engineering + Maintenance |
| Material | New steel supplier, changed lubricant | Quality + Safety |
| Procedure | Modified SOP, new work instruction | Safety + Operations |
| Organization | Shift pattern, reporting structure | HR + Safety |
| Temporary | Bypass, workaround (max 90 days) | Safety Manager |

---

### 2.8 Process Safety Management (PSM)

#### 2.8.1 PSM Elements (OSHA 1910.119 / India MSIHC)

| Element | Applicability | Frequency |
|---------|---------------|-----------|
| Process Hazard Analysis (PHA) | Heat treatment (gas), painting (solvents) | Every 5 years |
| Operating Procedures | All hazardous processes | Annual review |
| Training | Operators, maintenance | Initial + refresher |
| Mechanical Integrity | Pressure vessels, furnaces | Per schedule |
| Pre-Startup Safety Review | After modification | Before startup |
| Hot Work Permit | All hot work | Per task |
| Management of Change | Process changes | Per change |
| Incident Investigation | All PSM incidents | Within 48 hours |
| Emergency Planning | Site-wide | Annual drill |
| Compliance Audits | All elements | Every 3 years |
| Contractor Management | All contractors | Per contract |
| Trade Secrets | N/A for forging | N/A |

#### 2.8.2 Process Hazard Analysis Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| phaNumber | String | PHA number |
| processName | String | Process analyzed |
| methodology | Enum | HAZOP, WHAT_IF, CHECKLIST, FMEA, FTA |
| teamMembers | JSONB | Analysis team |
| analysisDate | Date | Analysis date |
| findings | JSONB | Findings and recommendations |
| riskRanking | JSONB | Risk rankings |
| recommendations | JSONB | Recommendations |
| actionItems | JSONB | Action items |
| resolutionStatus | Enum | OPEN, IN_PROGRESS, CLOSED |
| nextReviewDate | Date | Next review due |
| status | Enum | DRAFT, COMPLETED, UNDER_REVIEW |
| approvedBy | UUID | Approved by |
| attachments | JSONB | Documents |
| createdAt | Timestamp | Created date |

---

### 2.9 Fire Safety

#### 2.9.1 Fire Risk Assessment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| assessmentNumber | String | Assessment number |
| areaId | UUID | Area assessed |
| areaName | String | Area name |
| assessmentDate | Date | Assessment date |
| assessedBy | UUID | Assessor |
| fireHazards | JSONB | Identified fire hazards |
| ignitionSources | JSONB | Ignition sources |
| fuelSources | JSONB | Fuel sources |
| personsAtRisk | JSONB | Persons at risk |
| existingControls | JSONB | Current controls |
| riskLevel | Enum | HIGH, MEDIUM, LOW |
| recommendations | JSONB | Recommendations |
| reviewDate | Date | Next review |
| status | Enum | ACTIVE, UNDER_REVIEW, OBSOLETE |
| createdAt | Timestamp | Created date |

#### 2.9.2 Fire Equipment Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| equipmentCode | String | Equipment code |
| equipmentType | Enum | EXTINGUISHER, HYDRANT, HOSE_REEL, SPRINKLER, DETECTOR, ALARM, SUPPRESSION |
| subType | String | Subtype (CO2, DCP, Foam, etc.) |
| location | String | Location |
| capacity | String | Capacity/rating |
| manufacturer | String | Manufacturer |
| serialNumber | String | Serial number |
| installDate | Date | Installation date |
| expiryDate | Date | Expiry date |
| lastInspectionDate | Date | Last inspection |
| nextInspectionDate | Date | Next inspection |
| lastServiceDate | Date | Last service |
| nextServiceDate | Date | Next service |
| condition | Enum | GOOD, NEEDS_SERVICE, EXPIRED, DAMAGED |
| status | Enum | ACTIVE, UNDER_SERVICE, CONDEMNED |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 2.9.3 Fire Drill Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| drillNumber | String | Drill number |
| drillType | Enum | EVACUATION, FIREFIGHTING, COMBINED, TABLETOP |
| drillDate | Date | Drill date |
| scenario | Text | Drill scenario |
| participatingAreas | JSONB | Areas participating |
| alarmActivationTime | Time | Alarm activation |
| evacuationCompleteTime | Time | Evacuation complete |
| totalEvacuationTime | Integer | Total time (seconds) |
| assemblyPointCheck | JSONB | Assembly point verification |
| headCountResult | JSONB | Head count results |
| fireTeamResponse | JSONB | Fire team performance |
| observations | Text | Observations |
| areasForImprovement | JSONB | Improvements needed |
| conductedBy | UUID | Conducted by |
| attendees | Integer | Number of participants |
| status | Enum | COMPLETED, CANCELLED |
| createdAt | Timestamp | Created date |

---

### 2.10 Ergonomics

#### 2.10.1 Manual Handling Assessment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| assessmentNumber | String | Assessment number |
| taskDescription | String | Task description |
| departmentId | UUID | Department |
| assessmentDate | Date | Assessment date |
| assessedBy | UUID | Assessor |
| loadWeight | Decimal | Weight (kg) |
| liftingFrequency | Integer | Lifts per hour |
| liftingDistance | Decimal | Vertical distance (cm) |
| horizontalReach | Decimal | Horizontal reach (cm) |
| asymmetricLifting | Boolean | Twisting involved |
| couplingQuality | Enum | GOOD, FAIR, POOR |
| workingPosture | Enum | STANDING, SITTING, KNEELING, OTHER |
| environmentalFactors | JSONB | Heat, humidity, lighting |
| riskScore | Integer | Calculated risk score |
| riskLevel | Enum | LOW, MEDIUM, HIGH, VERY_HIGH |
| recommendations | JSONB | Control measures |
| controlsImplemented | JSONB | Implemented controls |
| residualRisk | Enum | Risk after controls |
| reviewDate | Date | Next review |
| status | Enum | ACTIVE, UNDER_REVIEW, CLOSED |
| createdAt | Timestamp | Created date |

#### 2.10.2 Forging Ergonomic Risks

| Task | Hazard | Control |
|------|--------|---------|
| Billet handling | Heavy lifting | Mechanical handling, team lift |
| Die loading | Awkward posture, weight | Crane/hoist, die cart |
| Inspection | Repetitive motion | Job rotation, tools |
| Packing | Repetitive bending | Adjustable tables, conveyors |
| Maintenance | Overhead work | Platforms, scaffolding |

---

### 2.11 Confined Space Entry

#### 2.11.1 Confined Space Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| spaceCode | String | Space code |
| spaceName | String | Space name |
| location | String | Location |
| spaceType | Enum | TANK, PIT, VESSEL, DUCT, SEWER, OTHER |
| hazards | JSONB | Identified hazards |
| atmosphericHazards | Boolean | Atmospheric hazards present |
| engulfmentHazard | Boolean | Engulfment risk |
| entrapmentHazard | Boolean | Entrapment risk |
| otherHazards | JSONB | Other hazards |
| entryRequirements | JSONB | Entry requirements |
| rescueProcedure | Text | Rescue procedure |
| lastEntryDate | Date | Last entry |
| status | Enum | ACTIVE, INACTIVE |
| createdAt | Timestamp | Created date |

#### 2.11.2 Confined Space Entry Permit

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| permitNumber | String | Permit number |
| spaceId | UUID | Confined space |
| entryDate | Date | Entry date |
| startTime | Time | Start time |
| endTime | Time | End time |
| workDescription | Text | Work to be done |
| entrants | JSONB | Authorized entrants |
| attendant | UUID | Attendant/hole watch |
| entrySupervisor | UUID | Entry supervisor |
| gasTestResults | JSONB | Gas test readings |
| ventilationMethod | String | Ventilation type |
| rescueEquipment | JSONB | Rescue equipment available |
| communicationMethod | String | Communication method |
| ppeRequired | JSONB | Required PPE |
| isolationsComplete | Boolean | Isolations verified |
| status | Enum | APPROVED, ACTIVE, CLOSED, CANCELLED |
| emergencyContact | String | Emergency contact |
| closedBy | UUID | Closed by |
| closedAt | Timestamp | Closure time |
| createdAt | Timestamp | Created date |

**Gas Test Parameters:**

| Parameter | Acceptable Range | Action Level |
|-----------|------------------|--------------|
| Oxygen (O2) | 19.5% - 23.5% | <19.5% or >23.5% - Do not enter |
| LEL (Combustible) | <10% | >10% - Do not enter |
| H2S | <10 ppm | >10 ppm - Evacuate |
| CO | <25 ppm | >25 ppm - Evacuate |

---

## 3. Health Management

### 3.1 Occupational Health

#### 3.1.1 Medical Surveillance Program

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| programCode | String | Program code |
| programName | String | Program name |
| hazardType | Enum | NOISE, CHEMICAL, HEAT, DUST, RADIATION, ERGONOMIC |
| targetPopulation | Text | Who is covered |
| preEmployment | JSONB | Pre-employment tests |
| periodicExams | JSONB | Periodic examinations |
| frequency | String | Examination frequency |
| biologicalMonitoring | JSONB | Biological tests |
| fitnessAssessment | Boolean | Fitness for work |
| referralCriteria | JSONB | Referral criteria |
| recordRetention | Integer | Record retention (years) |
| status | Enum | ACTIVE, INACTIVE |
| createdAt | Timestamp | Created date |

#### 3.1.2 Employee Health Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| employeeId | UUID | Employee |
| bloodGroup | String | Blood group |
| allergies | JSONB | Known allergies |
| chronicConditions | JSONB | Chronic conditions |
| currentMedications | JSONB | Current medications |
| emergencyContact | JSONB | Emergency contact |
| lastMedicalDate | Date | Last medical exam |
| nextMedicalDate | Date | Next medical due |
| fitnessStatus | Enum | FIT, FIT_WITH_RESTRICTIONS, TEMPORARILY_UNFIT, PERMANENTLY_UNFIT |
| restrictions | Text | Work restrictions |
| exposureHistory | JSONB | Occupational exposures |
| vaccinationRecord | JSONB | Vaccinations |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 3.1.3 Medical Examination Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| employeeId | UUID | Employee |
| examinationType | Enum | PRE_EMPLOYMENT, PERIODIC, RETURN_TO_WORK, EXIT, SPECIAL |
| examinationDate | Date | Examination date |
| conductedBy | String | Examining physician |
| facility | String | Medical facility |
| programId | UUID | Surveillance program |
| clinicalFindings | JSONB | Clinical findings |
| laboratoryResults | JSONB | Lab results |
| audiometryResult | JSONB | Hearing test results |
| spirometryResult | JSONB | Lung function results |
| visionTestResult | JSONB | Vision test results |
| fitnessDecision | Enum | FIT, FIT_WITH_RESTRICTIONS, UNFIT |
| restrictions | Text | Restrictions if any |
| followUpRequired | Boolean | Follow-up needed |
| followUpDate | Date | Follow-up date |
| referralNeeded | Boolean | Specialist referral |
| referralDetails | Text | Referral information |
| confidential | Boolean | Confidential record |
| attachments | JSONB | Medical documents |
| createdAt | Timestamp | Created date |

---

### 3.2 Heat Stress Monitoring

#### 3.2.1 Heat Stress Assessment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| areaId | UUID | Work area |
| assessmentDate | Date | Assessment date |
| assessedBy | UUID | Assessor |
| wbgtReading | Decimal | Wet Bulb Globe Temperature (°C) |
| dryBulbTemp | Decimal | Dry bulb temperature |
| wetBulbTemp | Decimal | Wet bulb temperature |
| globeTemp | Decimal | Globe temperature |
| relativeHumidity | Decimal | Relative humidity (%) |
| airVelocity | Decimal | Air velocity (m/s) |
| metabolicRate | Enum | LIGHT, MODERATE, HEAVY, VERY_HEAVY |
| clothingFactor | Decimal | Clothing adjustment factor |
| adjustedWBGT | Decimal | Adjusted WBGT |
| actionLevel | Enum | GREEN, YELLOW, RED, BLACK |
| controlMeasures | JSONB | Required controls |
| workRestSchedule | JSONB | Work-rest cycle |
| createdAt | Timestamp | Created date |

#### 3.2.2 WBGT Action Levels (ACGIH TLV)

| WBGT (°C) | Light Work | Moderate Work | Heavy Work | Controls |
|-----------|------------|---------------|------------|----------|
| <25.0 | Green | Green | Green | Normal work |
| 25.0-27.9 | Green | Green | Yellow | Monitor |
| 28.0-29.9 | Green | Yellow | Yellow | Rest breaks |
| 30.0-31.9 | Yellow | Yellow | Red | 50/50 work-rest |
| 32.0-33.9 | Yellow | Red | Red | 25/75 work-rest |
| ≥34.0 | Red | Red | Black | Stop work |

#### 3.2.3 Heat Illness Symptoms Tracking

| Condition | Symptoms | Response |
|-----------|----------|----------|
| Heat Rash | Red bumps, itching | Move to cool area, dry skin |
| Heat Cramps | Muscle spasms | Rest, water, electrolytes |
| Heat Exhaustion | Heavy sweating, weakness, nausea | Cool area, fluids, medical if needed |
| Heat Stroke | High temp, confusion, no sweating | EMERGENCY - Call EMS, cool rapidly |

---

### 3.3 Noise Exposure

#### 3.3.1 Noise Survey Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| surveyNumber | String | Survey number |
| surveyDate | Date | Survey date |
| surveyedBy | UUID | Surveyor |
| instrument | String | Sound level meter used |
| calibrationDate | Date | Instrument calibration |
| areas | JSONB | Areas surveyed with readings |
| mappingAttachment | String | Noise map document |
| recommendations | JSONB | Control recommendations |
| createdAt | Timestamp | Created date |

#### 3.3.2 Noise Exposure Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| employeeId | UUID | Employee |
| jobTitle | String | Job title |
| workArea | String | Primary work area |
| measurementDate | Date | Measurement date |
| dosimeterReading | Decimal | Personal dosimeter (dB) |
| twaExposure | Decimal | 8-hour TWA (dB) |
| peakLevel | Decimal | Peak level (dB) |
| exposureDuration | Decimal | Exposure duration (hours) |
| hearingProtection | String | HPD used |
| nrr | Integer | Noise Reduction Rating |
| protectedExposure | Decimal | Protected exposure level |
| actionRequired | Boolean | Action level exceeded |
| recommendations | JSONB | Recommendations |
| createdAt | Timestamp | Created date |

#### 3.3.3 Hearing Conservation Program

| Component | Frequency | Record |
|-----------|-----------|--------|
| Noise Survey | Annual | Noise map, readings |
| Dosimetry | Annual for exposed | Personal exposure records |
| Audiometry | Annual | Baseline + annual tests |
| HPD Training | Initial + annual | Training records |
| HPD Fit Testing | Annual | Fit test results |
| Engineering Controls | Ongoing | Control implementation |

**Forging Noise Levels (Typical):**

| Area | Noise Level (dBA) | Hearing Protection |
|------|-------------------|-------------------|
| Hammers | 100-115 | Double protection (plugs + muffs) |
| Presses | 85-95 | Earplugs mandatory |
| Shot Blasting | 95-105 | Double protection |
| Machining | 80-90 | Earplugs recommended |
| Heat Treatment | 75-85 | As needed |

---

### 3.4 Chemical Exposure

#### 3.4.1 Chemical Inventory

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| chemicalCode | String | Chemical code |
| chemicalName | String | Chemical name |
| casNumber | String | CAS number |
| category | Enum | LUBRICANT, COOLANT, SOLVENT, PAINT, GAS, ACID, ALKALI, OTHER |
| hazardClass | JSONB | GHS hazard classes |
| physicalForm | Enum | SOLID, LIQUID, GAS, AEROSOL |
| storageLocation | String | Storage location |
| quantity | Decimal | Quantity on hand |
| unit | String | Unit of measure |
| sdsDate | Date | SDS date |
| sdsAttachment | String | SDS document |
| oelTwa | Decimal | OEL TWA (ppm or mg/m³) |
| oelStel | Decimal | OEL STEL |
| oelCeiling | Decimal | Ceiling limit |
| biologicalLimit | Decimal | Biological exposure limit |
| ppe Required | JSONB | Required PPE |
| firstAid | Text | First aid measures |
| spillProcedure | Text | Spill response |
| disposalMethod | Text | Disposal method |
| approvedUse | JSONB | Approved uses/areas |
| status | Enum | APPROVED, PENDING_APPROVAL, RESTRICTED, BANNED |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 3.4.2 Chemical Exposure Monitoring

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| employeeId | UUID | Employee |
| chemicalId | UUID | Chemical |
| monitoringDate | Date | Monitoring date |
| monitoringType | Enum | PERSONAL, AREA, BIOLOGICAL |
| sampleDuration | Decimal | Sample duration (minutes) |
| measuredConcentration | Decimal | Measured level |
| unit | String | Unit (ppm, mg/m³) |
| oel | Decimal | Applicable OEL |
| percentOfOel | Decimal | Percentage of OEL |
| exceedance | Boolean | OEL exceeded |
| controlsInPlace | JSONB | Controls during sampling |
| recommendations | JSONB | Recommendations |
| labReport | String | Lab report attachment |
| createdAt | Timestamp | Created date |

#### 3.4.3 Biological Monitoring Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| employeeId | UUID | Employee |
| chemicalId | UUID | Chemical/substance |
| sampleDate | Date | Sample date |
| sampleType | Enum | BLOOD, URINE, EXHALED_AIR, HAIR |
| biomarker | String | Biomarker tested |
| result | Decimal | Result value |
| unit | String | Unit |
| bei | Decimal | Biological Exposure Index |
| percentOfBei | Decimal | Percentage of BEI |
| interpretation | Enum | NORMAL, ELEVATED, HIGH |
| followUp | Text | Follow-up action |
| createdAt | Timestamp | Created date |

---

### 3.5 Mental Health & Wellbeing

#### 3.5.1 Psychosocial Risk Assessment (ISO 45003)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| assessmentNumber | String | Assessment number |
| departmentId | UUID | Department |
| assessmentDate | Date | Assessment date |
| assessedBy | UUID | Assessor |
| workDemands | JSONB | Workload, time pressure |
| workControl | JSONB | Autonomy, decision-making |
| support | JSONB | Manager/peer support |
| relationships | JSONB | Conflict, bullying |
| role | JSONB | Role clarity, conflict |
| change | JSONB | Change management |
| overallRisk | Enum | LOW, MEDIUM, HIGH |
| actionPlan | JSONB | Improvement actions |
| status | Enum | COMPLETED, ACTION_PENDING |
| createdAt | Timestamp | Created date |

#### 3.5.2 Employee Assistance Program (EAP)

| Service | Description | Access |
|---------|-------------|--------|
| Counseling | Confidential counseling | 24/7 helpline |
| Stress Management | Workshops, resources | On-site/online |
| Financial Advice | Financial counseling | Phone/in-person |
| Legal Support | Basic legal guidance | Phone |
| Crisis Support | Emergency mental health | 24/7 |

---

### 3.6 Fatigue Management

#### 3.6.1 Fatigue Risk Factors

| Factor | Monitoring | Limit |
|--------|------------|-------|
| Shift Duration | Time records | Max 12 hours |
| Consecutive Shifts | Roster tracking | Max 6 consecutive |
| Night Shifts | Roster tracking | Max 4 consecutive nights |
| Weekly Hours | Time records | Max 60 hours |
| Rest Between Shifts | Roster tracking | Min 11 hours |
| Break Frequency | Work pattern | 30 min every 4 hours |

#### 3.6.2 Fatigue Assessment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| employeeId | UUID | Employee |
| assessmentDate | Date | Assessment date |
| hoursWorkedThisWeek | Decimal | Hours this week |
| consecutiveShifts | Integer | Consecutive shifts |
| lastRestPeriod | Decimal | Hours since last rest |
| nightShiftsThisMonth | Integer | Night shifts this month |
| fatigueScore | Integer | Calculated score |
| riskLevel | Enum | LOW, MEDIUM, HIGH |
| action | Text | Required action |
| createdAt | Timestamp | Created date |

---

### 3.7 First Aid & Emergency Medical

#### 3.7.1 First Aid Station

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| stationCode | String | Station code |
| stationName | String | Station name |
| location | String | Location |
| equipmentList | JSONB | Equipment inventory |
| lastInspectionDate | Date | Last inspection |
| nextInspectionDate | Date | Next inspection |
| responsiblePerson | UUID | Responsible person |
| status | Enum | ACTIVE, NEEDS_RESTOCK, INACTIVE |
| createdAt | Timestamp | Created date |

#### 3.7.2 First Aider Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| employeeId | UUID | Employee |
| certificationLevel | Enum | BASIC, ADVANCED, OCCUPATIONAL |
| certificationDate | Date | Certification date |
| expiryDate | Date | Expiry date |
| certifyingBody | String | Certification provider |
| certificateNumber | String | Certificate number |
| assignedArea | String | Assigned coverage area |
| shift | String | Shift coverage |
| status | Enum | ACTIVE, EXPIRED, INACTIVE |
| createdAt | Timestamp | Created date |

#### 3.7.3 First Aid Case Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| caseNumber | String | Case number |
| dateTime | Timestamp | Date and time |
| injuredPerson | String | Person treated |
| employeeId | UUID | Employee ID (if employee) |
| injuryType | Enum | CUT, BURN, SPRAIN, EYE, HEAT, OTHER |
| injuryDescription | Text | Description |
| causeOfInjury | Text | How it happened |
| location | String | Location of injury |
| treatmentGiven | Text | Treatment provided |
| treatedBy | UUID | First aider |
| referredToMedical | Boolean | Referred for medical |
| hospitalVisit | Boolean | Hospital required |
| workRestriction | Boolean | Work restriction needed |
| followUp | Text | Follow-up notes |
| incidentId | UUID | Linked incident (if any) |
| createdAt | Timestamp | Created date |

---

### 3.8 Return-to-Work Program

#### 3.8.1 Return-to-Work Case

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| caseNumber | String | Case number |
| employeeId | UUID | Employee |
| injuryDate | Date | Original injury date |
| incidentId | UUID | Related incident |
| diagnosis | Text | Medical diagnosis |
| expectedAbsence | Integer | Expected absence (days) |
| actualAbsenceStart | Date | Absence start |
| actualAbsenceEnd | Date | Absence end |
| medicalClearance | Date | Medical clearance date |
| clearanceType | Enum | FULL_DUTIES, RESTRICTED_DUTIES, PHASED_RETURN |
| restrictions | JSONB | Work restrictions |
| modifiedDuties | JSONB | Modified duties assigned |
| progressReviews | JSONB | Review dates and notes |
| fullDutiesDate | Date | Full duties resumed |
| caseManager | UUID | Case manager |
| status | Enum | ABSENT, RESTRICTED_DUTIES, PHASED_RETURN, FULL_DUTIES, CLOSED |
| notes | Text | Case notes |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

---

## 4. Environmental Management

### 4.1 Emissions Monitoring

#### 4.1.1 Emission Source Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| sourceCode | String | Source code |
| sourceName | String | Source name |
| sourceType | Enum | STACK, FUGITIVE, MOBILE, PROCESS |
| location | String | Location |
| equipmentId | UUID | Related equipment |
| processDescription | Text | Process generating emissions |
| pollutants | JSONB | Pollutants emitted |
| controlDevice | String | Emission control device |
| stackHeight | Decimal | Stack height (meters) |
| stackDiameter | Decimal | Stack diameter (meters) |
| exhaustTemp | Decimal | Exhaust temperature (°C) |
| flowRate | Decimal | Flow rate (m³/hr) |
| operatingHours | Integer | Annual operating hours |
| monitoringType | Enum | CEMS, PERIODIC, CALCULATED |
| permitLimits | JSONB | Permit limits |
| status | Enum | ACTIVE, INACTIVE, DECOMMISSIONED |
| createdAt | Timestamp | Created date |

#### 4.1.2 CEMS Data (Continuous Emission Monitoring)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| sourceId | UUID | Emission source |
| readingDateTime | Timestamp | Reading time |
| parameter | Enum | PM, SO2, NOX, CO, O2, FLOW, TEMP |
| value | Decimal | Measured value |
| unit | String | Unit |
| permitLimit | Decimal | Permit limit |
| exceedance | Boolean | Limit exceeded |
| dataQuality | Enum | VALID, SUSPECT, INVALID |
| createdAt | Timestamp | Created date |

#### 4.1.3 Stack Monitoring Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| sourceId | UUID | Emission source |
| monitoringDate | Date | Monitoring date |
| monitoredBy | String | Monitoring agency |
| labName | String | Analysis laboratory |
| operatingConditions | JSONB | Operating conditions during test |
| results | JSONB | Test results by parameter |
| complianceStatus | Enum | COMPLIANT, NON_COMPLIANT |
| observations | Text | Observations |
| reportAttachment | String | Report document |
| submittedToSpcb | Boolean | Submitted to SPCB |
| submissionDate | Date | Submission date |
| createdAt | Timestamp | Created date |

#### 4.1.4 CPCB/SPCB Emission Standards (Forging)

| Parameter | Unit | Limit | Frequency |
|-----------|------|-------|-----------|
| PM (Particulate Matter) | mg/Nm³ | 100 | Quarterly |
| SO₂ | mg/Nm³ | Per fuel type | Quarterly |
| NOₓ | mg/Nm³ | Per equipment | Quarterly |
| CO | mg/Nm³ | Equipment specific | Quarterly |

---

### 4.2 Waste Management

#### 4.2.1 Waste Category Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| wasteCode | String | Waste code (HW schedule) |
| wasteName | String | Waste description |
| wasteType | Enum | HAZARDOUS, NON_HAZARDOUS, E_WASTE, BIOMEDICAL |
| category | String | HW category (if hazardous) |
| source | String | Generation source |
| characteristics | JSONB | Physical/chemical characteristics |
| storageRequirements | Text | Storage requirements |
| maxStorageDays | Integer | Max storage period |
| disposalMethod | Enum | TSDF, RECYCLING, INCINERATION, LANDFILL |
| authorizedDisposer | String | Authorized disposal facility |
| status | Enum | ACTIVE, INACTIVE |
| createdAt | Timestamp | Created date |

#### 4.2.2 Waste Generation Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| wasteId | UUID | Waste category |
| generationDate | Date | Generation date |
| departmentId | UUID | Source department |
| quantity | Decimal | Quantity generated |
| unit | Enum | KG, MT, LITERS, NUMBERS |
| storageLocation | String | Storage location |
| containerType | String | Container type |
| containerCount | Integer | Number of containers |
| batchNumber | String | Batch/lot number |
| processSource | String | Generation process |
| createdAt | Timestamp | Created date |

#### 4.2.3 Hazardous Waste Manifest (Form 10)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| manifestNumber | String | Manifest number |
| wasteId | UUID | Waste category |
| generatorName | String | Generator details |
| generatorAuthNumber | String | Generator authorization |
| transporterName | String | Transporter name |
| transporterAuthNumber | String | Transporter authorization |
| vehicleNumber | String | Vehicle registration |
| driverName | String | Driver name |
| dispatchDate | Date | Dispatch date |
| dispatchQuantity | Decimal | Quantity dispatched |
| unit | Enum | Unit |
| receiverName | String | TSDF/Recycler name |
| receiverAuthNumber | String | Receiver authorization |
| receivedDate | Date | Receipt date |
| receivedQuantity | Decimal | Quantity received |
| discrepancy | Boolean | Quantity discrepancy |
| discrepancyReason | Text | Reason if discrepancy |
| generatorCopy | String | Generator copy attachment |
| transporterCopy | String | Transporter copy |
| receiverCopy | String | Receiver copy |
| spcbCopy | String | SPCB copy |
| status | Enum | DISPATCHED, IN_TRANSIT, RECEIVED, VERIFIED |
| createdAt | Timestamp | Created date |

#### 4.2.4 Forging Waste Streams

| Waste Type | HW Category | Disposal |
|------------|-------------|----------|
| Used lubricating oil | HW 5.1 | Authorized recycler |
| Hydraulic oil | HW 5.1 | Authorized recycler |
| Paint sludge/waste | HW 14.1 | TSDF incineration |
| Scale (iron oxide) | Non-hazardous | Recycling |
| Empty chemical drums | Depends on content | Drum reconditioner |
| Grinding wheel dust | Non-hazardous | Landfill |
| Oil-contaminated rags | HW 5.2 | TSDF incineration |
| Battery waste | HW 16.1 | Authorized recycler |
| E-waste | E-waste rules | Authorized recycler |

---

### 4.3 Effluent/Water Management

#### 4.3.1 Water Source Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| sourceCode | String | Source code |
| sourceName | String | Source name |
| sourceType | Enum | MUNICIPAL, GROUNDWATER, TANKER, RECYCLED, RAINWATER |
| meterNumber | String | Meter number |
| dailyAllocation | Decimal | Permitted daily (KLD) |
| annualAllocation | Decimal | Permitted annual (KL) |
| purpose | JSONB | Use purposes |
| status | Enum | ACTIVE, INACTIVE |
| createdAt | Timestamp | Created date |

#### 4.3.2 Water Consumption Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| sourceId | UUID | Water source |
| recordDate | Date | Record date |
| meterReading | Decimal | Meter reading |
| consumption | Decimal | Consumption (KL) |
| purpose | Enum | PROCESS, DOMESTIC, COOLING, GARDENING |
| departmentId | UUID | Department |
| createdAt | Timestamp | Created date |

#### 4.3.3 ETP Monitoring Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| recordDate | Date | Record date |
| influentFlow | Decimal | Influent flow (KLD) |
| effluentFlow | Decimal | Effluent flow (KLD) |
| influentParameters | JSONB | Inlet water quality |
| effluentParameters | JSONB | Outlet water quality |
| chemicalsUsed | JSONB | Chemicals and dosage |
| sludgeGenerated | Decimal | Sludge quantity (kg) |
| recycleQuantity | Decimal | Water recycled (KL) |
| recyclePercentage | Decimal | Recycling percentage |
| complianceStatus | Enum | COMPLIANT, NON_COMPLIANT |
| observations | Text | Observations |
| testedBy | UUID | Tested by |
| createdAt | Timestamp | Created date |

#### 4.3.4 CPCB Effluent Standards

| Parameter | Unit | Limit (Discharge to Surface Water) |
|-----------|------|-------------------------------------|
| pH | - | 5.5 - 9.0 |
| BOD | mg/L | 30 |
| COD | mg/L | 250 |
| TSS | mg/L | 100 |
| Oil & Grease | mg/L | 10 |
| Total Chromium | mg/L | 2.0 |
| Iron | mg/L | 3.0 |

---

### 4.4 Energy Management

#### 4.4.1 Energy Source Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| sourceCode | String | Source code |
| sourceName | String | Source name |
| energyType | Enum | ELECTRICITY, DIESEL, LPG, PNG, FURNACE_OIL, COAL, SOLAR, WIND |
| scope | Enum | SCOPE_1, SCOPE_2 |
| supplier | String | Supplier name |
| contractNumber | String | Contract number |
| meterNumber | String | Meter number |
| unitOfMeasure | Enum | KWH, LITERS, KG, MT, SCM |
| emissionFactor | Decimal | CO2 emission factor |
| emissionFactorUnit | String | e.g., kgCO2/kWh |
| emissionFactorSource | String | Source of factor |
| status | Enum | ACTIVE, INACTIVE |
| createdAt | Timestamp | Created date |

#### 4.4.2 Energy Consumption Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| sourceId | UUID | Energy source |
| recordMonth | String | Month (YYYY-MM) |
| openingReading | Decimal | Opening meter reading |
| closingReading | Decimal | Closing meter reading |
| consumption | Decimal | Consumption |
| unit | String | Unit |
| cost | Decimal | Cost (INR) |
| productionQuantity | Decimal | Production (MT) |
| energyIntensity | Decimal | Energy per MT |
| co2Emissions | Decimal | CO2 emissions (tCO2e) |
| peakDemand | Decimal | Peak demand (kVA) |
| powerFactor | Decimal | Power factor |
| createdAt | Timestamp | Created date |

#### 4.4.3 Energy Intensity Targets

| Parameter | Baseline | Target | Unit |
|-----------|----------|--------|------|
| Electricity | - | -5% YoY | kWh/MT |
| Fuel | - | -3% YoY | GJ/MT |
| Renewable Mix | 0% | 25% by 2030 | % of total |
| Peak Demand | - | <85% contract | kVA |

---

### 4.5 Carbon Accounting

#### 4.5.1 GHG Emissions Inventory

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inventoryYear | Integer | Reporting year |
| scope | Enum | SCOPE_1, SCOPE_2, SCOPE_3 |
| category | String | Category (for Scope 3) |
| sourceDescription | String | Emission source |
| activityData | Decimal | Activity data |
| activityUnit | String | Unit |
| emissionFactor | Decimal | Emission factor |
| efSource | String | EF source (IPCC, national) |
| gwp | Decimal | Global Warming Potential |
| co2Emissions | Decimal | CO2 (tCO2e) |
| ch4Emissions | Decimal | CH4 (tCO2e) |
| n2oEmissions | Decimal | N2O (tCO2e) |
| totalEmissions | Decimal | Total (tCO2e) |
| dataQuality | Enum | MEASURED, CALCULATED, ESTIMATED |
| verificationStatus | Enum | UNVERIFIED, VERIFIED |
| verifiedBy | String | Verification body |
| createdAt | Timestamp | Created date |

#### 4.5.2 Scope Categories

**Scope 1 (Direct):**
| Source | Activity Data | Emission Factor |
|--------|--------------|-----------------|
| Furnaces (diesel/LPG/PNG) | Fuel consumption | National grid factors |
| DG Sets | Diesel consumption | IPCC factors |
| Company vehicles | Fuel consumption | IPCC mobile factors |
| Fire suppression | Gas refills | GWP of gas |

**Scope 2 (Indirect - Energy):**
| Source | Activity Data | Emission Factor |
|--------|--------------|-----------------|
| Purchased electricity | kWh consumed | Grid emission factor (CEA India) |
| Purchased steam (if any) | GJ consumed | Steam emission factor |

**Scope 3 (Value Chain):**
| Category | Relevance | Data Source |
|----------|-----------|-------------|
| 1. Purchased goods | High (steel) | Supplier data, LCA |
| 3. Fuel/energy activities | Medium | Grid factors |
| 4. Upstream transport | Medium | Logistics data |
| 5. Waste | Low | Waste records |
| 6. Business travel | Low | Travel records |
| 7. Employee commuting | Low | Survey |
| 9. Downstream transport | Medium | Logistics data |

#### 4.5.3 Carbon Reduction Targets

| Metric | Baseline Year | Target | Timeline |
|--------|---------------|--------|----------|
| Scope 1+2 Intensity | FY2024 | -30% | By 2030 |
| Scope 3 Intensity | FY2025 | -15% | By 2030 |
| Renewable Energy | 0% | 50% | By 2030 |
| Net Zero | - | Net Zero | By 2050 |

---

### 4.6 Climate Risk (TCFD)

#### 4.6.1 Climate Risk Assessment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| assessmentYear | Integer | Assessment year |
| riskType | Enum | PHYSICAL, TRANSITION |
| riskCategory | String | Category |
| riskDescription | Text | Risk description |
| timeHorizon | Enum | SHORT (0-1yr), MEDIUM (1-5yr), LONG (5-30yr) |
| likelihood | Enum | VERY_LOW, LOW, MEDIUM, HIGH, VERY_HIGH |
| impact | Enum | MINIMAL, MINOR, MODERATE, SIGNIFICANT, SEVERE |
| financialImpact | Decimal | Estimated financial impact |
| affectedAssets | JSONB | Assets/operations affected |
| currentControls | JSONB | Current mitigations |
| plannedActions | JSONB | Planned actions |
| residualRisk | Enum | Risk after controls |
| owner | UUID | Risk owner |
| reviewDate | Date | Next review |
| status | Enum | ACTIVE, MITIGATED, CLOSED |
| createdAt | Timestamp | Created date |

#### 4.6.2 Physical Risks (Forging Operations)

| Risk | Type | Impact | Mitigation |
|------|------|--------|------------|
| Extreme heat | Acute | Worker productivity, cooling costs | Heat management, cooling systems |
| Flooding | Acute | Production disruption, asset damage | Drainage, elevated storage |
| Water scarcity | Chronic | Process water shortage | Recycling, rainwater harvesting |
| Cyclones | Acute | Building damage, supply chain | Structural reinforcement |

#### 4.6.3 Transition Risks

| Risk | Category | Impact | Response |
|------|----------|--------|----------|
| Carbon pricing | Policy | Increased operating cost | Energy efficiency, renewables |
| Emission standards | Policy | Compliance cost | Technology upgrade |
| Customer requirements | Market | Contract conditions | Carbon reduction program |
| Steel decarbonization | Technology | Raw material cost | Low-carbon steel sourcing |

---

### 4.7 Science-Based Targets

#### 4.7.1 Target Registration

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| targetType | Enum | NEAR_TERM, LONG_TERM, NET_ZERO |
| scope | Enum | SCOPE_1_2, SCOPE_3, ALL |
| baselineYear | Integer | Baseline year |
| baselineEmissions | Decimal | Baseline emissions (tCO2e) |
| targetYear | Integer | Target year |
| targetReduction | Decimal | Target reduction (%) |
| absoluteOrIntensity | Enum | ABSOLUTE, INTENSITY |
| intensityMetric | String | Metric if intensity |
| sbtiStatus | Enum | COMMITTED, SUBMITTED, VALIDATED, APPROVED |
| validationDate | Date | SBTi validation date |
| status | Enum | ON_TRACK, AT_RISK, OFF_TRACK |
| createdAt | Timestamp | Created date |

#### 4.7.2 Target Progress Tracking

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| targetId | UUID | Target reference |
| reportingYear | Integer | Reporting year |
| actualEmissions | Decimal | Actual emissions |
| expectedEmissions | Decimal | Expected trajectory |
| variancePercent | Decimal | Variance from target |
| progressStatus | Enum | ON_TRACK, BEHIND, AHEAD |
| keyActions | JSONB | Actions taken |
| challenges | JSONB | Challenges faced |
| nextSteps | JSONB | Planned actions |
| createdAt | Timestamp | Created date |

---

### 4.8 Water Stewardship

#### 4.8.1 Water Risk Assessment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| siteId | UUID | Site/facility |
| assessmentDate | Date | Assessment date |
| waterStressLevel | Enum | LOW, LOW_MEDIUM, MEDIUM_HIGH, HIGH, EXTREMELY_HIGH |
| dataSource | String | Source (WRI Aqueduct, etc.) |
| basinName | String | Water basin name |
| aquiferStatus | Enum | Status of groundwater |
| regulatoryRisk | Enum | LOW, MEDIUM, HIGH |
| qualityRisk | Enum | LOW, MEDIUM, HIGH |
| physicalRisk | JSONB | Physical water risks |
| regulatoryRequirements | JSONB | Regulatory requirements |
| waterWithdrawalLimit | Decimal | Permitted withdrawal |
| dischargeLimit | Decimal | Permitted discharge |
| recommendations | JSONB | Recommendations |
| createdAt | Timestamp | Created date |

#### 4.8.2 Water Balance

| Category | Measurement | Target |
|----------|-------------|--------|
| Total Water Withdrawal | KL/month | Reduce 10% by 2025 |
| Groundwater | KL/month | Reduce 20% by 2025 |
| Municipal/Third-party | KL/month | - |
| Rainwater Harvested | KL/year | Increase capacity |
| Water Recycled | KL/month | 40% recycling rate |
| Water Discharged | KL/month | ZLD target areas |
| Water Consumed | KL/month | - |

---

### 4.9 Circular Economy

#### 4.9.1 Material Circularity

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| materialId | UUID | Material/product |
| materialName | String | Material name |
| reportingPeriod | String | Period (YYYY-MM) |
| virginMaterialInput | Decimal | Virgin material (MT) |
| recycledInput | Decimal | Recycled input (MT) |
| totalInput | Decimal | Total input (MT) |
| recycledInputPercent | Decimal | % recycled input |
| productOutput | Decimal | Product output (MT) |
| wasteGenerated | Decimal | Waste generated (MT) |
| wasteRecycled | Decimal | Waste recycled (MT) |
| wasteRecoveryRate | Decimal | Recovery rate (%) |
| circularityIndex | Decimal | Calculated index |
| createdAt | Timestamp | Created date |

#### 4.9.2 Forging Circularity Metrics

| Material Flow | Current | Target |
|---------------|---------|--------|
| Scrap steel in raw material | 30% | 50% |
| Scale recycling | 100% | 100% |
| Lubricant recycling | 50% | 80% |
| Water recycling | 30% | 60% |
| Packaging reuse | 40% | 70% |

---

### 4.10 Biodiversity

#### 4.10.1 Biodiversity Assessment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| siteId | UUID | Site |
| assessmentDate | Date | Assessment date |
| siteArea | Decimal | Total site area (ha) |
| builtUpArea | Decimal | Built-up area (ha) |
| greenCoverArea | Decimal | Green cover (ha) |
| greenCoverPercent | Decimal | Green cover % |
| proximityToProtectedAreas | Text | Nearby protected areas |
| sensitiveHabitats | JSONB | Sensitive habitats |
| speciesIdentified | JSONB | Species identified |
| impactAssessment | Text | Impact assessment |
| mitigationMeasures | JSONB | Mitigation measures |
| enhancementActions | JSONB | Enhancement actions |
| monitoringPlan | Text | Monitoring approach |
| createdAt | Timestamp | Created date |

#### 4.10.2 Green Cover Management

| Action | Target | Status |
|--------|--------|--------|
| Tree plantation | 500 trees/year | Ongoing |
| Green belt width | 10m perimeter | Compliant |
| Native species | 80% of plantation | 75% |
| Bird/insect habitat | Install structures | Planned |

---

## 5. Compliance Frameworks

### 5.1 India Regulatory Compliance

#### 5.1.1 Factories Act 1948 Compliance

| Section | Requirement | Compliance Record |
|---------|-------------|-------------------|
| Section 7 | Factory registration/license | License renewal tracking |
| Section 11 | Cleanliness | Housekeeping audits |
| Section 12 | Waste disposal | Waste records |
| Section 13 | Ventilation & temperature | WBGT monitoring |
| Section 14 | Dust & fumes | Air monitoring |
| Section 17 | Lighting | Lux surveys |
| Section 18 | Drinking water | Water testing |
| Section 19 | Latrines & urinals | Sanitation audits |
| Section 21 | Fencing of machinery | Guard inspection |
| Section 22 | Moving machinery | Guard inspection |
| Section 27 | Pressure vessels | Inspection certificates |
| Section 36A | Dangerous operations | JSA, training records |
| Section 41A | Hazardous process | Safety audit, on-site plan |
| Section 45 | First aid | First aider register |
| Section 46 | Canteens | Canteen inspection |
| Section 88 | Accident notice | Incident reporting |

#### 5.1.2 Factories Act Forms

| Form | Purpose | Frequency |
|------|---------|-----------|
| Form 1 | Application for registration | Initial |
| Form 2 | License/renewal | Annual |
| Form 3 | Register of adult workers | Continuous |
| Form 17 | Health register | Continuous |
| Form 18A | Accident report | Per incident |
| Form 19 | Medical examination | Per schedule |
| Form 20 | Dangerous operation register | Continuous |
| Form 21 | Report of occupational disease | Per case |
| Form 32 | Annual return | Annual |

#### 5.1.3 CPCB/SPCB Compliance Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| consentType | Enum | CTE, CTO |
| consentNumber | String | Consent number |
| issueDate | Date | Issue date |
| validFrom | Date | Valid from |
| validUntil | Date | Valid until |
| conditions | JSONB | Consent conditions |
| emissionLimits | JSONB | Emission limits |
| effluentLimits | JSONB | Effluent limits |
| waterAllocation | Decimal | Water allocation (KLD) |
| hazWasteAuth | String | Hazardous waste authorization |
| renewalStatus | Enum | VALID, DUE_FOR_RENEWAL, EXPIRED |
| complianceStatus | Enum | COMPLIANT, NON_COMPLIANT, PARTIAL |
| lastInspectionDate | Date | Last SPCB inspection |
| showCauseNotices | JSONB | Show cause history |
| attachments | JSONB | Documents |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

---

### 5.2 ISO 45001:2018 Compliance

#### 5.2.1 Clause Mapping

| Clause | Requirement | EHS Module Feature |
|--------|-------------|-------------------|
| 4.1 | Context of organization | Strategic risk register |
| 4.2 | Interested parties | Stakeholder register |
| 4.3 | Scope | Scope document |
| 4.4 | OH&S management system | System documentation |
| 5.1 | Leadership & commitment | Policy, objectives |
| 5.2 | OH&S policy | Policy document |
| 5.3 | Roles & responsibilities | RACI matrix |
| 5.4 | Worker participation | Consultation records |
| 6.1 | Actions for risks & opportunities | Risk assessment |
| 6.1.2 | Hazard identification | JSA, risk register |
| 6.1.3 | Legal requirements | Legal register |
| 6.2 | OH&S objectives | Objectives tracking |
| 7.1 | Resources | Resource planning |
| 7.2 | Competence | Training matrix |
| 7.3 | Awareness | Training records |
| 7.4 | Communication | Communication log |
| 7.5 | Documented information | Document control |
| 8.1 | Operational planning & control | SOPs, PTW, MOC |
| 8.1.2 | Eliminating hazards | Hierarchy of controls |
| 8.1.4 | Procurement | Contractor management |
| 8.2 | Emergency preparedness | Emergency plans, drills |
| 9.1 | Monitoring & measurement | KPIs, monitoring records |
| 9.2 | Internal audit | Audit program |
| 9.3 | Management review | MRM records |
| 10.1 | Continual improvement | CAPA, improvement projects |
| 10.2 | Incident, nonconformity | Incident management |
| 10.3 | Continual improvement | Improvement tracking |

---

### 5.3 ISO 14001:2015 Compliance

#### 5.3.1 Clause Mapping

| Clause | Requirement | EHS Module Feature |
|--------|-------------|-------------------|
| 4.1 | Context | Strategic environmental factors |
| 4.2 | Interested parties | Environmental stakeholders |
| 4.3 | Scope | EMS scope document |
| 6.1.2 | Environmental aspects | Aspect-impact register |
| 6.1.3 | Compliance obligations | Environmental legal register |
| 6.2 | Environmental objectives | Objectives tracking |
| 7.2 | Competence | Environmental training |
| 8.1 | Operational control | Environmental procedures |
| 8.2 | Emergency preparedness | Spill response, etc. |
| 9.1.1 | Monitoring | Emissions, effluent monitoring |
| 9.1.2 | Compliance evaluation | Compliance audit |
| 9.2 | Internal audit | EMS audit |
| 9.3 | Management review | Environmental MRM |
| 10.2 | Nonconformity | Environmental incidents |

#### 5.3.2 Environmental Aspect Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| aspectCode | String | Aspect code |
| activity | String | Activity/process |
| aspect | String | Environmental aspect |
| impact | String | Environmental impact |
| condition | Enum | NORMAL, ABNORMAL, EMERGENCY |
| boundary | Enum | DIRECT, INDIRECT |
| significanceCriteria | JSONB | Scoring criteria |
| significanceScore | Integer | Total score |
| isSignificant | Boolean | Significant aspect |
| legalRequirements | JSONB | Applicable regulations |
| controls | JSONB | Current controls |
| objectives | JSONB | Related objectives |
| reviewDate | Date | Next review |
| status | Enum | ACTIVE, INACTIVE |
| createdAt | Timestamp | Created date |

---

### 5.4 BRSR Core Compliance

#### 5.4.1 BRSR Disclosure Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| reportingYear | String | FY (e.g., FY2024-25) |
| principle | Integer | Principle number (1-9) |
| indicatorType | Enum | ESSENTIAL, LEADERSHIP |
| indicatorCode | String | Indicator code |
| indicatorDescription | Text | Indicator description |
| response | Text | Response/disclosure |
| quantitativeData | JSONB | Numerical data |
| unit | String | Unit if applicable |
| dataSource | String | Data source |
| verificationStatus | Enum | UNVERIFIED, INTERNALLY_VERIFIED, EXTERNALLY_ASSURED |
| assuranceProvider | String | Assurance provider |
| status | Enum | DRAFT, REVIEW, APPROVED, PUBLISHED |
| lastUpdated | Timestamp | Last update |
| createdAt | Timestamp | Created date |

#### 5.4.2 BRSR Key Metrics (Manufacturing)

| Metric | Unit | Data Source |
|--------|------|-------------|
| Scope 1 emissions | tCO2e | Energy records |
| Scope 2 emissions | tCO2e | Electricity bills |
| Scope 3 emissions | tCO2e | Supply chain data |
| Energy intensity | GJ/MT or GJ/₹Cr | Energy + production |
| Water intensity | KL/MT or KL/₹Cr | Water + production |
| Waste intensity | MT/₹Cr | Waste + revenue |
| Safety incidents | Number | Incident records |
| Employee training hours | Hours | Training records |
| Diversity (women %) | % | HR records |
| Supplier ESG assessment | % covered | SCM data |

---

### 5.5 GRI Standards

#### 5.5.1 GRI Disclosures (Material Topics)

| Topic | GRI Standard | Disclosures |
|-------|-------------|-------------|
| Occupational H&S | GRI 403 | 403-1 to 403-10 |
| Emissions | GRI 305 | 305-1 to 305-7 |
| Energy | GRI 302 | 302-1 to 302-5 |
| Water | GRI 303 | 303-1 to 303-5 |
| Waste | GRI 306 | 306-1 to 306-5 |
| Training | GRI 404 | 404-1 to 404-3 |
| Supplier Assessment | GRI 308, 414 | Environmental/Social |

---

### 5.6 POSH Act Compliance

#### 5.6.1 Internal Committee (IC)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| committeeName | String | Committee name |
| formationDate | Date | Formation date |
| presiding Officer | UUID | Presiding officer (woman) |
| members | JSONB | Committee members |
| externalMember | JSONB | External member (NGO) |
| tenure | Integer | Tenure (years) |
| meetingFrequency | String | Meeting frequency |
| status | Enum | ACTIVE, RECONSTITUTING |
| createdAt | Timestamp | Created date |

#### 5.6.2 POSH Complaint Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| complaintNumber | String | Complaint number |
| complaintDate | Date | Complaint date |
| complainant | String | Complainant (confidential) |
| respondent | String | Respondent (confidential) |
| natureOfComplaint | Text | Nature of complaint |
| dateOfIncident | Date | Incident date |
| inquiryStartDate | Date | Inquiry start |
| inquiryEndDate | Date | Inquiry end |
| finding | Enum | SUBSTANTIATED, NOT_SUBSTANTIATED, INCONCLUSIVE |
| recommendation | Text | IC recommendation |
| actionTaken | Text | Action taken by employer |
| appealFiled | Boolean | Appeal filed |
| status | Enum | RECEIVED, UNDER_INQUIRY, CLOSED |
| createdAt | Timestamp | Created date |

---

## 6. Forging-Specific Safety

### 6.1 OSHA 1910.218 Compliance

#### 6.1.1 Forging Machine Inspection Checklist

| Equipment Type | Inspection Items | Frequency |
|----------------|------------------|-----------|
| Steam Hammer | Safety cylinder, ram blocking, controls | Monthly |
| Air Hammer | Air system, ram blocking, controls | Monthly |
| Hydraulic Press | Pressure system, guards, controls | Monthly |
| Mechanical Press | Clutch/brake, guards, point of operation | Monthly |
| Board Drop Hammer | Enclosure, foot controls, ram | Monthly |
| Upsetters | Die closure, guarding, controls | Monthly |
| Trimmers | Point of operation guards | Monthly |

#### 6.1.2 Forging Safety Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| machineId | UUID | Machine |
| inspectionDate | Date | Inspection date |
| inspectedBy | UUID | Inspector |
| checklistItems | JSONB | Checklist results |
| overallResult | Enum | PASS, CONDITIONAL, FAIL |
| findings | JSONB | Findings/defects |
| correctiveActions | JSONB | Required actions |
| nextInspectionDate | Date | Next inspection |
| status | Enum | COMPLIANT, NON_COMPLIANT, CORRECTIVE_ACTION_PENDING |
| createdAt | Timestamp | Created date |

---

### 6.2 Die Handling Safety

#### 6.2.1 Die Handling Procedure

| Step | Hazards | Controls |
|------|---------|----------|
| Die transport | Heavy weight, tip-over | Die cart, fork truck, overhead crane |
| Die preheating | Burns, fire | Gloves, oven controls, temperature monitoring |
| Die mounting | Crush, pinch | LOTO, proper tools, two-person operation |
| Die alignment | Finger trap | Alignment tools, not hands |
| Die removal | Burns, weight | Cool-down period, crane/cart |
| Die storage | Falling | Proper racking, weight limits |

#### 6.2.2 Die Temperature Safety

| Die Type | Preheat Temp | Max Operating | PPE Required |
|----------|--------------|---------------|--------------|
| Hot forging | 150-200°C | 350-450°C | Aluminized gloves, face shield |
| Warm forging | 100-150°C | 200-300°C | Heat gloves, safety glasses |
| Cold forging | Ambient | <100°C | Standard gloves |

---

### 6.3 High-Temperature Hazards

#### 6.3.1 Burn Prevention Measures

| Source | Temperature | Prevention |
|--------|-------------|------------|
| Billets (hot) | 1000-1250°C | Tongs, PPE, barriers |
| Dies (hot) | 200-450°C | Gloves, cool-down, signage |
| Furnaces | 1200°C+ | Guards, interlocks, PPE |
| Scale | 800°C+ | Face shield, apron |
| Flash/trim | 600-900°C | Barriers, conveyor |

#### 6.3.2 Radiant Heat Protection

| Control | Description |
|---------|-------------|
| Shielding | Reflective screens between heat source and workers |
| Distance | Maintain maximum practical distance |
| Rotation | Job rotation to limit exposure time |
| Ventilation | Spot cooling at work stations |
| PPE | Aluminized clothing, face shields |
| Hydration | Water stations, electrolyte drinks |

---

### 6.4 Scale/Dust Exposure

#### 6.4.1 Dust Sources in Forging

| Source | Type | Controls |
|--------|------|----------|
| Scale removal | Iron oxide | LEV, wet methods, RPE |
| Shot blasting | Metallic/abrasive | Enclosed system, LEV, RPE |
| Grinding | Metalite | LEV, RPE |
| Die coating | Graphite/lubricant | LEV, RPE |

#### 6.4.2 Respiratory Protection Matrix

| Hazard | APF Needed | RPE Type |
|--------|------------|----------|
| Nuisance dust | 10 | Filtering facepiece (FFP2) |
| Metal fumes | 10-20 | FFP3 or half-mask with P3 |
| Heavy dust | 20 | Half-mask with P3 |
| Spray painting | 50-1000 | Full face with A2P3 or PAPR |

---

## 7. Social & Governance

### 7.1 Human Rights Due Diligence

#### 7.1.1 Human Rights Risk Assessment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| assessmentYear | Integer | Assessment year |
| scope | Enum | OWN_OPERATIONS, TIER_1_SUPPLIERS, FULL_VALUE_CHAIN |
| riskArea | String | Risk area |
| rightsConcerned | JSONB | Human rights potentially impacted |
| stakeholdersAffected | JSONB | Affected stakeholders |
| riskLevel | Enum | LOW, MEDIUM, HIGH |
| existingControls | JSONB | Current measures |
| gaps | JSONB | Identified gaps |
| actionPlan | JSONB | Remediation plan |
| status | Enum | ASSESSED, ACTION_IN_PROGRESS, MONITORED |
| createdAt | Timestamp | Created date |

#### 7.1.2 Modern Slavery Statement

| Element | Requirement | Evidence |
|---------|-------------|----------|
| Organization structure | Description of business | Company profile |
| Supply chains | Description of supply chain | SCM module data |
| Policies | Slavery/trafficking policies | Policy document |
| Due diligence | Assessment processes | Risk assessments |
| Risk assessment | Slavery/trafficking risks | Supply chain audits |
| Effectiveness | KPIs and metrics | Audit results |
| Training | Staff training | Training records |

---

### 7.2 Stakeholder Consultation

#### 7.2.1 Worker Consultation Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| consultationType | Enum | SAFETY_COMMITTEE, TOOLBOX_TALK, SURVEY, SUGGESTION_BOX |
| consultationDate | Date | Date |
| topic | String | Topic discussed |
| participants | JSONB | Participants |
| issuesRaised | JSONB | Issues raised |
| decisionsReached | JSONB | Decisions/actions |
| responsiblePerson | UUID | Action owner |
| targetDate | Date | Target completion |
| status | Enum | OPEN, IN_PROGRESS, CLOSED |
| createdAt | Timestamp | Created date |

#### 7.2.2 Safety Committee

| Requirement | Details |
|-------------|---------|
| Composition | Equal employer/worker representatives |
| Frequency | Monthly meetings |
| Agenda | Incidents, inspections, training, improvements |
| Records | Minutes, action tracking |
| Authority | Recommendations to management |

---

### 7.3 Grievance Mechanisms

#### 7.3.1 Grievance Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| grievanceNumber | String | Grievance number |
| receivedDate | Date | Date received |
| source | Enum | WORKER, COMMUNITY, SUPPLIER, ANONYMOUS |
| category | Enum | SAFETY, ENVIRONMENT, HARASSMENT, WAGES, OTHER |
| description | Text | Grievance description |
| isAnonymous | Boolean | Anonymous submission |
| priorityLevel | Enum | LOW, MEDIUM, HIGH, CRITICAL |
| assignedTo | UUID | Assigned investigator |
| investigationNotes | Text | Investigation notes |
| resolution | Text | Resolution provided |
| satisfactionLevel | Enum | SATISFIED, PARTIALLY_SATISFIED, NOT_SATISFIED |
| escalated | Boolean | Escalated to higher level |
| status | Enum | RECEIVED, UNDER_INVESTIGATION, RESOLVED, CLOSED, ESCALATED |
| closedDate | Date | Closure date |
| createdAt | Timestamp | Created date |

---

### 7.4 Community Relations

#### 7.4.1 CSR Activity Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| activityCode | String | Activity code |
| activityName | String | Activity name |
| category | Enum | EDUCATION, HEALTH, ENVIRONMENT, LIVELIHOOD, INFRASTRUCTURE |
| description | Text | Description |
| location | String | Location |
| beneficiaries | Integer | Number of beneficiaries |
| startDate | Date | Start date |
| endDate | Date | End date |
| budget | Decimal | Budget (INR) |
| actualSpend | Decimal | Actual spend |
| implementingPartner | String | NGO/partner |
| outcomes | JSONB | Outcomes achieved |
| attachments | JSONB | Photos, reports |
| status | Enum | PLANNED, ONGOING, COMPLETED |
| createdAt | Timestamp | Created date |

---

## 8. Contractor & Visitor Management

### 8.1 Contractor Safety

#### 8.1.1 Contractor Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| contractorCode | String | Contractor code |
| companyName | String | Company name |
| registrationNumber | String | Registration number |
| contactPerson | String | Contact person |
| contactPhone | String | Phone |
| contactEmail | String | Email |
| address | Text | Address |
| workCategories | JSONB | Types of work |
| insurancePolicyNumber | String | Insurance policy |
| insuranceExpiry | Date | Insurance expiry |
| licenseNumber | String | Trade license |
| licenseExpiry | Date | License expiry |
| safetyPerformance | JSONB | Safety metrics |
| trir | Decimal | TRIR |
| prequalificationStatus | Enum | APPROVED, CONDITIONAL, REJECTED, PENDING |
| prequalificationDate | Date | Prequalification date |
| status | Enum | ACTIVE, SUSPENDED, BLACKLISTED |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 8.1.2 Contractor Safety Orientation

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| contractorId | UUID | Contractor |
| workerName | String | Worker name |
| identificationNumber | String | ID number |
| orientationDate | Date | Orientation date |
| conductedBy | UUID | Conducted by |
| topicsCovered | JSONB | Topics covered |
| assessmentScore | Integer | Test score |
| passStatus | Boolean | Passed/failed |
| badgeIssued | String | Badge number |
| validUntil | Date | Badge validity |
| status | Enum | ACTIVE, EXPIRED, REVOKED |
| createdAt | Timestamp | Created date |

#### 8.1.3 Contractor Safety Topics

| Topic | Duration | Assessment |
|-------|----------|------------|
| Site hazards overview | 15 min | Yes |
| Emergency procedures | 10 min | Yes |
| PPE requirements | 10 min | Yes |
| PTW system | 15 min | Yes |
| Incident reporting | 5 min | Yes |
| Environmental rules | 10 min | Yes |
| Site rules & restrictions | 10 min | Yes |

---

### 8.2 Visitor Management

#### 8.2.1 Visitor Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| visitorName | String | Visitor name |
| company | String | Company |
| purpose | String | Visit purpose |
| hostEmployee | UUID | Host employee |
| visitDate | Date | Visit date |
| timeIn | Time | Entry time |
| timeOut | Time | Exit time |
| badgeNumber | String | Visitor badge |
| safetyBriefing | Boolean | Briefing completed |
| briefingBy | UUID | Briefed by |
| areasVisited | JSONB | Areas permitted |
| ppeIssued | JSONB | PPE issued |
| escortRequired | Boolean | Escort required |
| escort | UUID | Escort person |
| vehicleNumber | String | Vehicle if applicable |
| photographTaken | Boolean | Photo captured |
| createdAt | Timestamp | Created date |

---

## 9. Training & Competency

### 9.1 Training Management

#### 9.1.1 Training Course Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| courseCode | String | Course code |
| courseName | String | Course name |
| category | Enum | SAFETY, ENVIRONMENT, HEALTH, TECHNICAL, COMPLIANCE |
| description | Text | Description |
| duration | Integer | Duration (hours) |
| targetAudience | JSONB | Target roles/departments |
| prerequisites | JSONB | Prerequisites |
| deliveryMethod | Enum | CLASSROOM, E_LEARNING, OJT, PRACTICAL |
| assessmentRequired | Boolean | Assessment needed |
| passingScore | Integer | Passing score (%) |
| validityPeriod | Integer | Validity (months) |
| refresherRequired | Boolean | Refresher needed |
| refresherFrequency | Integer | Refresher frequency (months) |
| isMandatory | Boolean | Mandatory training |
| regulatoryRequirement | String | Regulatory basis |
| trainingMaterials | JSONB | Material attachments |
| status | Enum | ACTIVE, INACTIVE |
| createdAt | Timestamp | Created date |

#### 9.1.2 Training Schedule

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| courseId | UUID | Course |
| scheduledDate | Date | Training date |
| startTime | Time | Start time |
| endTime | Time | End time |
| venue | String | Venue |
| trainer | String | Trainer name |
| maxParticipants | Integer | Maximum capacity |
| enrolledParticipants | JSONB | Enrolled employees |
| status | Enum | SCHEDULED, COMPLETED, CANCELLED |
| createdAt | Timestamp | Created date |

#### 9.1.3 Training Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| employeeId | UUID | Employee |
| courseId | UUID | Course |
| scheduleId | UUID | Schedule (if scheduled) |
| completionDate | Date | Completion date |
| trainingType | Enum | SCHEDULED, AD_HOC, EXTERNAL, E_LEARNING |
| trainer | String | Trainer |
| durationActual | Decimal | Actual hours |
| assessmentScore | Integer | Score (if assessed) |
| result | Enum | PASS, FAIL, NA |
| certificateNumber | String | Certificate number |
| expiryDate | Date | Expiry date |
| refresherDueDate | Date | Refresher due |
| attachments | JSONB | Certificates, materials |
| status | Enum | COMPLETED, EXPIRED, REFRESHER_DUE |
| createdAt | Timestamp | Created date |

#### 9.1.4 Mandatory Training Matrix (Forging)

| Role | Safety Induction | Fire Safety | First Aid | LOTO | PTW | Crane/Hoist | Forklift | Hazmat |
|------|-----------------|-------------|-----------|------|-----|-------------|----------|--------|
| Forging Operator | Yes | Yes | - | Yes | - | - | - | - |
| Heat Treatment Op | Yes | Yes | - | Yes | - | - | - | Yes |
| Maintenance Tech | Yes | Yes | Yes | Yes | Yes | Yes | - | Yes |
| Quality Inspector | Yes | Yes | - | - | - | - | - | - |
| Warehouse Staff | Yes | Yes | - | - | - | Yes | Yes | Yes |
| Supervisor | Yes | Yes | Yes | Yes | Yes | - | - | Yes |
| Safety Officer | Yes | Yes | Yes | Yes | Yes | - | - | Yes |

---

### 9.2 Competency Matrix

#### 9.2.1 Competency Definition

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| competencyCode | String | Competency code |
| competencyName | String | Competency name |
| category | Enum | TECHNICAL, SAFETY, ENVIRONMENTAL, BEHAVIORAL |
| description | Text | Description |
| proficiencyLevels | JSONB | Level definitions (1-5) |
| assessmentMethod | Enum | TEST, OBSERVATION, CERTIFICATION, SELF_ASSESSMENT |
| relatedTraining | JSONB | Related training courses |
| status | Enum | ACTIVE, INACTIVE |
| createdAt | Timestamp | Created date |

#### 9.2.2 Role Competency Requirement

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| roleId | UUID | Role/position |
| competencyId | UUID | Competency |
| requiredLevel | Integer | Required proficiency (1-5) |
| isMandatory | Boolean | Mandatory competency |
| createdAt | Timestamp | Created date |

#### 9.2.3 Employee Competency Assessment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| employeeId | UUID | Employee |
| competencyId | UUID | Competency |
| currentLevel | Integer | Current proficiency (1-5) |
| assessmentDate | Date | Assessment date |
| assessedBy | UUID | Assessor |
| assessmentMethod | Enum | Assessment method used |
| evidence | JSONB | Evidence/records |
| gap | Integer | Gap vs requirement |
| developmentPlan | Text | Development actions |
| targetDate | Date | Target achievement date |
| status | Enum | ASSESSED, GAP_IDENTIFIED, DEVELOPMENT_PLANNED, COMPETENT |
| createdAt | Timestamp | Created date |

---

## 10. Audit & Inspection

### 10.1 Internal Audits

#### 10.1.1 Audit Program

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| programYear | Integer | Program year |
| programName | String | Program name |
| auditType | Enum | ISO_45001, ISO_14001, REGULATORY, INTEGRATED, SAFETY_WALK |
| scope | Text | Audit scope |
| frequency | Enum | ANNUAL, SEMI_ANNUAL, QUARTERLY, MONTHLY |
| auditSchedule | JSONB | Planned audits |
| leadAuditor | UUID | Lead auditor |
| auditTeam | JSONB | Audit team |
| status | Enum | PLANNED, IN_PROGRESS, COMPLETED |
| createdAt | Timestamp | Created date |

#### 10.1.2 Audit Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| programId | UUID | Audit program |
| auditNumber | String | Audit number |
| auditType | Enum | Audit type |
| auditDate | Date | Audit date |
| area | String | Area/department audited |
| auditors | JSONB | Auditors |
| auditees | JSONB | Auditees |
| checklistUsed | UUID | Checklist reference |
| findings | JSONB | Findings |
| ncCount | Integer | Non-conformities found |
| obsCount | Integer | Observations |
| ofiCount | Integer | Opportunities for improvement |
| positiveFindings | JSONB | Positive findings |
| auditConclusion | Text | Conclusion |
| auditScore | Integer | Score (if applicable) |
| reportAttachment | String | Audit report |
| status | Enum | SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED |
| createdAt | Timestamp | Created date |

#### 10.1.3 Audit Finding

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| auditId | UUID | Audit reference |
| findingNumber | String | Finding number |
| findingType | Enum | MAJOR_NC, MINOR_NC, OBSERVATION, OFI, POSITIVE |
| clauseReference | String | ISO clause / regulation |
| findingDescription | Text | Description |
| evidence | Text | Objective evidence |
| riskLevel | Enum | HIGH, MEDIUM, LOW |
| assignedTo | UUID | Responsible person |
| targetDate | Date | Target closure date |
| rootCause | Text | Root cause (for NCs) |
| correctiveAction | Text | Corrective action |
| preventiveAction | Text | Preventive action |
| verifiedBy | UUID | Verified by |
| verifiedDate | Date | Verification date |
| effectivenessCheck | Boolean | Effectiveness verified |
| status | Enum | OPEN, ACTION_TAKEN, VERIFIED, CLOSED |
| createdAt | Timestamp | Created date |

---

### 10.2 External Audits

#### 10.2.1 External Audit Register

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| auditNumber | String | Audit number |
| auditType | Enum | CERTIFICATION, SURVEILLANCE, RECERTIFICATION, REGULATORY, CUSTOMER |
| auditingBody | String | Auditing organization |
| standard | String | Standard/regulation |
| auditDates | JSONB | Audit dates |
| leadAuditor | String | External lead auditor |
| auditTeam | JSONB | Audit team |
| scope | Text | Audit scope |
| findings | JSONB | Findings summary |
| majorNCs | Integer | Major NCs |
| minorNCs | Integer | Minor NCs |
| observations | Integer | Observations |
| recommendation | Enum | CERTIFIED, CONDITIONAL, NOT_CERTIFIED |
| certificateNumber | String | Certificate number |
| certificateValidity | Date | Certificate validity |
| nextAuditDate | Date | Next audit date |
| reportAttachment | String | Audit report |
| status | Enum | SCHEDULED, COMPLETED, FOLLOW_UP_PENDING |
| createdAt | Timestamp | Created date |

---

### 10.3 CAPA Management

#### 10.3.1 CAPA Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| capaNumber | String | CAPA number |
| capaType | Enum | CORRECTIVE, PREVENTIVE |
| source | Enum | INCIDENT, AUDIT, COMPLAINT, INSPECTION, NEAR_MISS, MANAGEMENT_REVIEW |
| sourceReference | String | Source document number |
| problemStatement | Text | Problem statement |
| immediateAction | Text | Immediate containment |
| immediateActionDate | Date | Containment date |
| rootCauseAnalysis | JSONB | RCA details |
| rcaMethod | Enum | FIVE_WHY, FISHBONE, FTA, PARETO |
| rootCause | Text | Root cause statement |
| correctiveAction | Text | Corrective action plan |
| preventiveAction | Text | Preventive action plan |
| responsiblePerson | UUID | Responsible person |
| targetDate | Date | Target completion |
| actualCompletionDate | Date | Actual completion |
| resourcesRequired | Text | Resources needed |
| effectivenessCriteria | Text | How to measure effectiveness |
| effectivenessReview | Text | Effectiveness review result |
| effectivenessDate | Date | Effectiveness review date |
| reviewedBy | UUID | Reviewed by |
| status | Enum | OPEN, IN_PROGRESS, COMPLETED, EFFECTIVENESS_PENDING, CLOSED |
| priority | Enum | HIGH, MEDIUM, LOW |
| attachments | JSONB | Documents |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

---

## 11. Emergency Preparedness

### 11.1 Emergency Response Plans

#### 11.1.1 Emergency Plan Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| planCode | String | Plan code |
| planName | String | Plan name |
| emergencyType | Enum | FIRE, CHEMICAL_SPILL, MEDICAL, NATURAL_DISASTER, EXPLOSION, UTILITY_FAILURE |
| scope | Text | Plan scope |
| objectives | JSONB | Plan objectives |
| responseTeam | JSONB | Response team members |
| commandStructure | JSONB | Incident command structure |
| procedures | JSONB | Step-by-step procedures |
| communicationPlan | JSONB | Communication procedures |
| evacuationRoutes | JSONB | Evacuation routes |
| assemblyPoints | JSONB | Assembly points |
| externalContacts | JSONB | Emergency services, hospitals |
| resources | JSONB | Emergency equipment/resources |
| reviewDate | Date | Next review date |
| approvedBy | UUID | Approved by |
| approvalDate | Date | Approval date |
| version | Integer | Version number |
| status | Enum | DRAFT, APPROVED, OBSOLETE |
| attachments | JSONB | Maps, diagrams |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

#### 11.1.2 Emergency Types (Forging Facility)

| Emergency | Response Priority | Key Actions |
|-----------|-------------------|-------------|
| Fire (general) | Life safety | Alarm, evacuate, fight if safe |
| Furnace fire | Life safety + containment | Shutdown, gas isolation, evacuate |
| Chemical spill | Containment | Isolate, contain, ventilate |
| Medical emergency | Life safety | First aid, EMS |
| LPG/gas leak | Life safety | Evacuate, isolate, ventilate |
| Press malfunction | Equipment safety | E-stop, LOTO, assess |
| Earthquake | Life safety | Drop/cover, evacuate after |
| Flood | Asset protection | Elevate equipment, evacuate |

---

### 11.2 Drill Management

#### 11.2.1 Drill Schedule

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| drillType | Enum | EVACUATION, FIRE, SPILL, MEDICAL, FULL_SCALE, TABLETOP |
| planId | UUID | Related emergency plan |
| scheduledDate | Date | Scheduled date |
| area | String | Area/department |
| scenario | Text | Drill scenario |
| objectives | JSONB | Drill objectives |
| coordinator | UUID | Drill coordinator |
| observers | JSONB | Observers |
| notificationPlan | Text | Notification approach |
| status | Enum | SCHEDULED, COMPLETED, POSTPONED, CANCELLED |
| createdAt | Timestamp | Created date |

#### 11.2.2 Drill Evaluation

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| drillId | UUID | Drill reference |
| evaluationDate | Date | Evaluation date |
| evaluatedBy | UUID | Evaluator |
| participantCount | Integer | Participants |
| responseTime | Integer | Response time (seconds) |
| evacuationTime | Integer | Evacuation time (seconds) |
| objectivesMet | JSONB | Objectives assessment |
| strengths | JSONB | What went well |
| weaknesses | JSONB | Areas for improvement |
| lessonsLearned | JSONB | Lessons learned |
| actionItems | JSONB | Follow-up actions |
| overallRating | Enum | EXCELLENT, SATISFACTORY, NEEDS_IMPROVEMENT, UNSATISFACTORY |
| reportAttachment | String | Evaluation report |
| createdAt | Timestamp | Created date |

---

### 11.3 Crisis Communication

#### 11.3.1 Emergency Contact Directory

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| contactType | Enum | INTERNAL, EXTERNAL, REGULATORY, MEDICAL, UTILITY |
| organizationName | String | Organization |
| contactPerson | String | Contact person |
| role | String | Role/designation |
| phoneNumbers | JSONB | Phone numbers |
| email | String | Email |
| address | Text | Address |
| availability | String | Availability (24/7, etc.) |
| responseTime | String | Expected response time |
| specialNotes | Text | Special instructions |
| status | Enum | ACTIVE, INACTIVE |
| lastVerified | Date | Last verification |
| createdAt | Timestamp | Created date |

#### 11.3.2 Key Emergency Contacts (India)

| Contact | Phone | Purpose |
|---------|-------|---------|
| Police | 100 | Law enforcement |
| Fire | 101 | Fire emergency |
| Ambulance | 102/108 | Medical emergency |
| National Disaster | 1078 | Disaster response |
| Poison Control | 1800-116-117 | Poisoning |
| Women Helpline | 1091 | POSH emergencies |
| SPCB | State-specific | Environmental |
| Factory Inspector | District-specific | Factories Act |

---

## 12. Export Compliance

### 12.1 REACH/RoHS Compliance

#### 12.1.1 Substance Compliance Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| productId | UUID | Product |
| regulation | Enum | REACH, ROHS, CONFLICT_MINERALS, CALIFORNIA_PROP65 |
| substanceName | String | Substance name |
| casNumber | String | CAS number |
| concentration | Decimal | Concentration (ppm or %) |
| threshold | Decimal | Regulatory threshold |
| complianceStatus | Enum | COMPLIANT, NON_COMPLIANT, UNDER_REVIEW |
| evidence | JSONB | Test reports, declarations |
| lastTestDate | Date | Last testing date |
| validUntil | Date | Validity |
| supplierId | UUID | Material supplier |
| supplierDeclaration | String | Supplier declaration doc |
| createdAt | Timestamp | Created date |

#### 12.1.2 REACH Substances of Very High Concern (SVHC)

| Substance | CAS | Threshold | Relevance to Forging |
|-----------|-----|-----------|----------------------|
| Chromium VI | Various | 0.1% | Surface treatments |
| Lead | 7439-92-1 | 0.1% | Free-machining steels |
| Cadmium | 7440-43-9 | 0.01% | Plating |
| Nickel | 7440-02-0 | Release limit | Alloy steels |

---

### 12.2 Conflict Minerals

#### 12.2.1 Conflict Minerals Due Diligence

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| reportingYear | Integer | Reporting year |
| mineral | Enum | TIN, TANTALUM, TUNGSTEN, GOLD |
| sourceCountry | String | Country of origin |
| smelterName | String | Smelter/refiner |
| smelterCountry | String | Smelter country |
| rmiStatus | Enum | CONFORMANT, ACTIVE, NOT_LISTED |
| dueDiligenceLevel | Enum | REASONABLE, ENHANCED |
| findings | JSONB | Due diligence findings |
| attachments | JSONB | CMRT, declarations |
| status | Enum | COMPLIANT, NON_COMPLIANT, IN_PROGRESS |
| createdAt | Timestamp | Created date |

---

### 12.3 Customer Sustainability Audits

#### 12.3.1 Customer Audit Schedule

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| auditType | Enum | EHS, ENVIRONMENTAL, SOCIAL, QUALITY, INTEGRATED |
| auditStandard | String | Audit standard (EcoVadis, CDP, custom) |
| scheduledDate | Date | Scheduled date |
| auditorName | String | Auditor name |
| auditorOrganization | String | Auditing organization |
| scope | Text | Audit scope |
| preAuditDocuments | JSONB | Documents submitted |
| status | Enum | SCHEDULED, COMPLETED, POSTPONED |
| createdAt | Timestamp | Created date |

#### 12.3.2 Customer Audit Response

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| auditId | UUID | Audit reference |
| auditDate | Date | Actual audit date |
| findings | JSONB | Audit findings |
| score | Decimal | Audit score |
| rating | String | Rating (if applicable) |
| ncCount | Integer | Non-conformities |
| capaRequired | Boolean | CAPA required |
| capaDeadline | Date | CAPA deadline |
| capaSubmitted | Date | CAPA submission date |
| followUpAudit | Boolean | Follow-up needed |
| followUpDate | Date | Follow-up date |
| reportAttachment | String | Audit report |
| status | Enum | COMPLETED, CAPA_PENDING, CLOSED |
| createdAt | Timestamp | Created date |

---

## 13. ESG Reporting

### 13.1 ESG Data Aggregation

#### 13.1.1 ESG Metric Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| metricCode | String | Metric code |
| metricName | String | Metric name |
| category | Enum | ENVIRONMENTAL, SOCIAL, GOVERNANCE |
| subCategory | String | Sub-category |
| unit | String | Unit of measure |
| dataSource | String | Data source module |
| calculationMethod | Text | Calculation formula |
| frameworks | JSONB | Applicable frameworks (BRSR, GRI, etc.) |
| frequency | Enum | MONTHLY, QUARTERLY, ANNUAL |
| isIntensity | Boolean | Intensity metric |
| intensityDenominator | String | Denominator for intensity |
| status | Enum | ACTIVE, INACTIVE |
| createdAt | Timestamp | Created date |

#### 13.1.2 ESG Data Collection

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| metricId | UUID | Metric |
| reportingPeriod | String | Period (YYYY-MM or YYYY-Q#) |
| value | Decimal | Value |
| unit | String | Unit |
| intensityValue | Decimal | Intensity value (if applicable) |
| dataQuality | Enum | ACTUAL, ESTIMATED, CALCULATED |
| verificationStatus | Enum | UNVERIFIED, INTERNALLY_VERIFIED, EXTERNALLY_ASSURED |
| verifier | String | Verifier name |
| notes | Text | Notes |
| attachments | JSONB | Supporting documents |
| status | Enum | DRAFT, APPROVED, PUBLISHED |
| createdAt | Timestamp | Created date |

---

### 13.2 Sustainability Scorecard

#### 13.2.1 ESG Performance Dashboard

| Metric | Current | Target | Trend |
|--------|---------|--------|-------|
| **Environmental** | | | |
| GHG Intensity (Scope 1+2) | tCO2e/MT | -5% YoY | ↓ |
| Energy Intensity | GJ/MT | -3% YoY | ↓ |
| Water Intensity | KL/MT | -5% YoY | ↓ |
| Waste Recycling Rate | % | 80% | ↑ |
| Renewable Energy | % | 25% | ↑ |
| **Social** | | | |
| TRIR | Rate | <1.0 | ↓ |
| Lost Time Injury Rate | Rate | <0.5 | ↓ |
| Training Hours/Employee | Hours | 40 | ↑ |
| Women in Workforce | % | 10% | ↑ |
| Employee Turnover | % | <15% | ↓ |
| **Governance** | | | |
| Compliance Rate | % | 100% | → |
| Audit NC Closure | % | 100% | ↑ |
| Supplier ESG Assessment | % | 80% | ↑ |

---

## 14. Reports & Dashboards

### 14.1 Safety KPIs

#### 14.1.1 Lagging Indicators

| KPI | Formula | Target |
|-----|---------|--------|
| TRIR (Total Recordable Incident Rate) | (Recordable incidents × 200,000) / Hours worked | <1.0 |
| LTIR (Lost Time Injury Rate) | (LTIs × 200,000) / Hours worked | <0.5 |
| DART Rate | (Days Away/Restricted/Transfer × 200,000) / Hours worked | <0.3 |
| Severity Rate | Lost days / Hours worked × 200,000 | <10 |
| Fatality Rate | Fatalities × 200,000 / Hours worked | 0 |

#### 14.1.2 Leading Indicators

| KPI | Measure | Target |
|-----|---------|--------|
| Near-miss Reporting Rate | Near-misses per 100 employees/month | >5 |
| Safety Observation Rate | BBS observations per 100 employees/month | >10 |
| Training Completion | % employees trained on time | 100% |
| PTW Compliance | % permits properly closed | 100% |
| Safety Audit Findings Closure | % closed on time | 95% |
| JSA Compliance | % jobs with current JSA | 100% |
| PPE Compliance | % compliance in observations | >95% |

---

### 14.2 Environmental KPIs

| KPI | Unit | Monitoring | Target |
|-----|------|------------|--------|
| Total GHG Emissions | tCO2e | Monthly | Reduce 5% YoY |
| GHG Intensity | tCO2e/MT | Monthly | Reduce 5% YoY |
| Energy Consumption | GJ | Monthly | Reduce 3% YoY |
| Renewable Energy % | % | Monthly | 25% by 2030 |
| Water Withdrawal | KL | Monthly | Reduce 10% by 2025 |
| Water Recycling Rate | % | Monthly | >40% |
| Waste Generation | MT | Monthly | Reduce intensity |
| Waste Recycling Rate | % | Monthly | >80% |
| Environmental Incidents | Number | Monthly | 0 |
| Regulatory Compliance | % | Monthly | 100% |

---

### 14.3 Compliance Dashboard

| Compliance Area | Status | Next Due | Owner |
|-----------------|--------|----------|-------|
| Factory License | Valid until [date] | Renewal date | HR |
| CTO | Valid until [date] | Renewal date | EHS |
| Hazardous Waste Auth | Valid until [date] | Renewal date | EHS |
| ISO 45001 | Certified until [date] | Surveillance | EHS |
| ISO 14001 | Certified until [date] | Surveillance | EHS |
| Fire NOC | Valid until [date] | Renewal date | Admin |
| Boiler License | Valid until [date] | Renewal date | Maint |
| Pressure Vessel | Valid until [date] | Inspection | Maint |

---

### 14.4 Regulatory Reports

| Report | Regulation | Frequency | Due Date |
|--------|------------|-----------|----------|
| Form 32 (Annual Return) | Factories Act | Annual | Jan 31 |
| Form V (Environmental) | EP Rules | Annual | March 31 |
| Hazardous Waste Annual | HW Rules | Annual | June 30 |
| BRSR | SEBI | Annual | With Annual Report |
| Energy Audit | EC Act | Every 3 years | Per schedule |
| Safety Audit | Factories Act | Annual (50+ workers) | Per schedule |

---

## 15. Integration Points

### 15.1 CMMS Integration

| Flow | Data | Trigger |
|------|------|---------|
| EHS → CMMS | LOTO requirements | Equipment work |
| EHS → CMMS | Safety inspections | PM schedule |
| CMMS → EHS | Equipment incidents | Failure event |
| CMMS → EHS | Contractor work | WO creation |
| EHS → CMMS | PTW for equipment | Maintenance start |
| CMMS → EHS | Equipment condition | Safety impact |

---

### 15.2 MES Integration

| Flow | Data | Trigger |
|------|------|---------|
| MES → EHS | Production floor incidents | Incident report |
| MES → EHS | Machine guards status | Real-time |
| MES → EHS | Operating conditions | Process deviation |
| EHS → MES | Work restrictions | Employee fitness |
| MES → EHS | Shift hours worked | Shift end |
| EHS → MES | Safety lockouts | Safety intervention |

---

### 15.3 WMS Integration

| Flow | Data | Trigger |
|------|------|---------|
| WMS → EHS | Hazmat receipts | GRN |
| WMS → EHS | Chemical movements | Stock transfer |
| EHS → WMS | SDS requirements | Chemical approval |
| WMS → EHS | Storage conditions | Monitoring alert |
| EHS → WMS | PPE for handling | Material type |

---

### 15.4 SCM Integration

| Flow | Data | Trigger |
|------|------|---------|
| EHS → SCM | Supplier EHS requirements | Supplier approval |
| SCM → EHS | Supplier audit results | Audit completion |
| EHS → SCM | Contractor prequalification | Contractor onboarding |
| SCM → EHS | Hazmat procurement | PO creation |
| EHS → SCM | Environmental specifications | RFQ |

---

### 15.5 QMS Integration

| Flow | Data | Trigger |
|------|------|---------|
| EHS → QMS | REACH/RoHS compliance | Product certification |
| QMS → EHS | Quality incidents | NC creation |
| EHS → QMS | Environmental test results | Product release |
| QMS → EHS | Customer EHS requirements | Order entry |
| EHS → QMS | Calibration (gas monitors) | Calibration due |

---

### 15.6 Finance Integration

| Flow | Data | Trigger |
|------|------|---------|
| EHS → Finance | Compliance costs | Cost accrual |
| EHS → Finance | Incident costs | Claim processing |
| EHS → Finance | CSR expenses | Payment |
| Finance → EHS | EHS budget | Annual planning |
| EHS → Finance | Asset disposal (scrap) | Disposal approval |
| EHS → Finance | Carbon credits/offsets | Purchase/sale |

---

### 15.7 CRM Integration

| Flow | Data | Trigger |
|------|------|---------|
| CRM → EHS | Customer EHS requirements | Contract |
| EHS → CRM | Compliance certificates | Customer request |
| CRM → EHS | Customer audit schedule | Audit notification |
| EHS → CRM | Sustainability data | Customer questionnaire |
| CRM → EHS | Product environmental specs | Order entry |

---

## 16. Data Models

### 16.1 Enumerations Summary

```
IncidentType: FATALITY, LTI, MTI, FIRST_AID, NEAR_MISS, PROPERTY_DAMAGE, ENVIRONMENTAL
Severity: CATASTROPHIC, CRITICAL, SERIOUS, MINOR, NEGLIGIBLE
RiskLevel: EXTREME, HIGH, MEDIUM, LOW
Status: OPEN, IN_PROGRESS, CLOSED
PermitType: HOT_WORK, CONFINED_SPACE, HEIGHT, ELECTRICAL, EXCAVATION, COLD_WORK
EnergyType: ELECTRICAL, PNEUMATIC, HYDRAULIC, MECHANICAL, THERMAL, CHEMICAL
PPEBodyPart: HEAD, EYE, EAR, RESPIRATORY, HAND, BODY, FOOT, FALL_PROTECTION
WasteType: HAZARDOUS, NON_HAZARDOUS, E_WASTE, BIOMEDICAL
EmissionScope: SCOPE_1, SCOPE_2, SCOPE_3
ComplianceStatus: COMPLIANT, NON_COMPLIANT, PARTIAL
AuditFindingType: MAJOR_NC, MINOR_NC, OBSERVATION, OFI, POSITIVE
TrainingDelivery: CLASSROOM, E_LEARNING, OJT, PRACTICAL
ESGCategory: ENVIRONMENTAL, SOCIAL, GOVERNANCE
```

---

## 17. Appendices

### Appendix A: Regulatory Quick Reference

| Regulation | Authority | Key Requirements |
|------------|-----------|------------------|
| Factories Act 1948 | State Factory Inspector | Registration, safety provisions, welfare |
| EP Act 1986 | CPCB/SPCB | Environmental protection |
| Water Act 1974 | SPCB | Effluent discharge consent |
| Air Act 1981 | SPCB | Emission consent |
| HW Rules 2016 | CPCB/SPCB | Hazardous waste management |
| E-Waste Rules 2016 | CPCB | E-waste handling |
| POSH Act 2013 | IC/LC | Sexual harassment prevention |
| ISO 45001:2018 | Certification Body | OH&S management system |
| ISO 14001:2015 | Certification Body | Environmental management system |
| BRSR | SEBI | Sustainability reporting |

### Appendix B: Emergency Contact Template

| Contact | Name | Phone | Alternate |
|---------|------|-------|-----------|
| Plant Manager | | | |
| EHS Manager | | | |
| Production Manager | | | |
| Maintenance Manager | | | |
| Security Head | | | |
| HR Manager | | | |
| Nearest Hospital | | | |
| Fire Station | | | |
| Police Station | | | |
| SPCB Office | | | |

---

## 18. Energy & Utility Monitoring

**In Plain English:**
Tracking energy consumption in real-time helps identify waste, optimize operations, and support environmental reporting. Forging is energy-intensive, so this is critical for both cost and sustainability.

### 18.1 Energy Monitoring System

#### 18.1.1 Meter Network

| Meter Type | Location | Parameters |
|------------|----------|------------|
| Main Incomer | Power substation | kWh, kVA, PF, kVARh |
| Furnace Meters | Each forging furnace | kWh, temperature correlation |
| Compressor | Compressed air system | kWh, CFM, pressure |
| Heat Treatment | Each HT furnace | kWh, temperature, atmosphere |
| Lighting | Building sections | kWh, hours |
| HVAC | Offices, control rooms | kWh, temperature |
| Water Meters | Incoming, ETP, cooling | Flow (m³/hr), pressure |

#### 18.1.2 Real-Time Monitoring

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| meterId | UUID | Meter reference |
| timestamp | Timestamp | Reading time |
| kW | Decimal | Instantaneous power |
| kWh | Decimal | Cumulative energy |
| kVA | Decimal | Apparent power |
| powerFactor | Decimal | Power factor |
| voltage | Decimal | Voltage (V) |
| current | Decimal | Current (A) |
| frequency | Decimal | Frequency (Hz) |
| temperature | Decimal | Associated temperature |
| productionQty | Decimal | Production correlation |
| alertTriggered | Boolean | Any alert |

### 18.2 Energy KPIs & Dashboards

#### 18.2.1 Specific Energy Consumption (SEC)

| Metric | Formula | Target | Unit |
|--------|---------|--------|------|
| SEC - Forging | kWh / kg forged | < 0.8 | kWh/kg |
| SEC - Heat Treatment | kWh / kg treated | < 0.5 | kWh/kg |
| SEC - Machining | kWh / machine hour | < 15 | kWh/hr |
| SEC - Overall | Total kWh / Total kg | < 2.0 | kWh/kg |

#### 18.2.2 Power Factor Management

| Status | PF Range | Penalty | Action |
|--------|----------|---------|--------|
| Excellent | > 0.95 | None | Maintain |
| Good | 0.90 - 0.95 | None | Monitor |
| Acceptable | 0.85 - 0.90 | 1% surcharge | Add capacitors |
| Poor | < 0.85 | 2% surcharge | Urgent correction |

#### 18.2.3 Demand Management

| Parameter | Target | Alert | Action |
|-----------|--------|-------|--------|
| Maximum Demand | < 2,000 kVA | > 1,800 kVA | Stagger loads |
| Peak Demand Time | Off-peak | During peak | Shift scheduling |
| Load Factor | > 60% | < 50% | Optimize baseload |

### 18.3 Energy Analytics

#### 18.3.1 Energy Trends

```
ENERGY TREND DASHBOARD
──────────────────────
                 Nov-24    Oct-24    Sep-24    Trend
Total kWh        125,000   118,500   122,300    ↑5.5%
Production (kg)   62,500    59,250    61,150    ↑5.5%
SEC (kWh/kg)       2.00      2.00      2.00      →
Peak Demand (kVA)  1,850     1,780     1,820    ↑3.9%
Power Factor       0.92      0.91      0.91      ↑
Energy Cost (₹)   10,62,500 10,07,250 10,39,550 ↑5.5%
Cost/kg (₹)        17.00     17.00     17.00     →
```

#### 18.3.2 Equipment-wise Analysis

| Equipment | Monthly kWh | % of Total | SEC | Target | Status |
|-----------|-------------|------------|-----|--------|--------|
| Forging Furnace 1 | 35,000 | 28% | 0.70 | 0.80 | Green |
| Forging Furnace 2 | 32,000 | 26% | 0.75 | 0.80 | Green |
| Heat Treatment | 25,000 | 20% | 0.52 | 0.50 | Yellow |
| Compressors | 15,000 | 12% | N/A | N/A | Monitor |
| Machining | 10,000 | 8% | 14.5 | 15.0 | Green |
| Other | 8,000 | 6% | N/A | N/A | - |

#### 18.3.3 Shift-wise Comparison

| Shift | kWh | Production | SEC | Variance |
|-------|-----|------------|-----|----------|
| Day (A) | 45,000 | 22,500 | 2.00 | Baseline |
| Evening (B) | 43,500 | 21,250 | 2.05 | +2.5% |
| Night (C) | 36,500 | 18,750 | 1.95 | -2.5% |

### 18.4 Carbon Accounting

#### 18.4.1 Emission Factors

| Source | Factor | Unit | Scope |
|--------|--------|------|-------|
| Grid Electricity | 0.82 | kg CO2/kWh | Scope 2 |
| Natural Gas | 2.00 | kg CO2/SCM | Scope 1 |
| Diesel (DG) | 2.68 | kg CO2/liter | Scope 1 |
| LPG | 1.52 | kg CO2/kg | Scope 1 |

#### 18.4.2 Monthly Carbon Report

```
CARBON FOOTPRINT REPORT - November 2024
────────────────────────────────────────
SCOPE 1 (Direct Emissions)
  Natural Gas:  5,000 SCM × 2.00 = 10,000 kg CO2
  Diesel (DG):    500 L × 2.68 =  1,340 kg CO2
  LPG:            200 kg × 1.52 =    304 kg CO2
  ────────────────────────────────────────────
  Total Scope 1:                  11,644 kg CO2

SCOPE 2 (Indirect - Electricity)
  Grid Power: 125,000 kWh × 0.82 = 102,500 kg CO2
  ────────────────────────────────────────────
  Total Scope 2:                  102,500 kg CO2

TOTAL EMISSIONS (Scope 1+2):      114,144 kg CO2

Production:                        62,500 kg
Carbon Intensity:                   1.83 kg CO2/kg product
Target:                            < 2.00 kg CO2/kg
Status:                            ✅ ACHIEVED
```

### 18.5 Energy Alerts & Notifications

| Alert Type | Threshold | Recipient | Action |
|------------|-----------|-----------|--------|
| High SEC | > 110% of target | Shift Supervisor | Investigate immediately |
| Low PF | < 0.85 | Maintenance | Check capacitors |
| Peak Demand Warning | > 90% of limit | Production | Shed non-critical loads |
| Furnace Inefficiency | SEC > 1.0 kWh/kg | Maintenance | Inspect insulation |
| Unusual Consumption | > 20% variance | EHS Manager | Audit |
| DG Running | Started | EHS Manager | Verify need, log reason |

### 18.6 Energy Conservation Opportunities (ECOs)

| ECO | Investment | Annual Savings | Payback | Priority |
|-----|------------|----------------|---------|----------|
| LED Lighting | ₹5,00,000 | ₹1,50,000 | 3.3 years | Medium |
| VFD on Compressors | ₹8,00,000 | ₹3,00,000 | 2.7 years | High |
| Furnace Insulation | ₹3,00,000 | ₹2,00,000 | 1.5 years | High |
| Power Factor Correction | ₹2,00,000 | ₹1,00,000 | 2.0 years | High |
| Waste Heat Recovery | ₹15,00,000 | ₹4,00,000 | 3.8 years | Medium |

### 18.7 Integration with Finance

| Data | Direction | Use |
|------|-----------|-----|
| Energy Cost | EHS → Finance | Cost allocation |
| Production Data | MES → EHS | SEC calculation |
| Budget vs Actual | Finance → EHS | Variance analysis |
| Carbon Cost | EHS → Finance | Shadow carbon pricing |
| ECO Investments | Finance → EHS | Capex planning |

---

**End of EHS Module Specification**
