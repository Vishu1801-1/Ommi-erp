export type FailureModeSuggestion = {
  failureMode: string;
  typicalEffect: string;
  suggestedSeverity: number;
  typicalCause: string;
  suggestedOccurrence: number;
  typicalPrevention: string;
  typicalDetectionControl: string;
  suggestedDetection: number;
};

export type CharSuggestion = {
  featureName: string;
  nominalPlaceholder: string;
  unit: string;
  specialChar: 'CC' | 'SC' | 'NONE';
  drawingCalloutHint: string;
};

export type ProcessCharSuggestion = {
  parameterName: string;
  unit: string;
  targetHint: string;
  minHint: string;
  maxHint: string;
};

export type WIStepTemplate = {
  stepNumber: number;
  instruction: string;
  criticalNote: string;
  warningLevel: 'INFO' | 'CAUTION' | 'WARNING';
};

export type PPEItem = string;

export const STAGE_FAILURE_MODES: Record<string, FailureModeSuggestion[]> = {
  CUTTING: [
    { failureMode: "Wrong cut length", typicalEffect: "Part out of weight tolerance, downstream forging die underfill or overfill", suggestedSeverity: 7, typicalCause: "Stop gauge worn/not set, blade deflection, material not seated against stop", suggestedOccurrence: 4, typicalPrevention: "Calibrate stop gauge daily, use positive stop fixture", typicalDetectionControl: "100% weigh every billet", suggestedDetection: 3 },
    { failureMode: "Out of square cut (angled face)", typicalEffect: "Uneven heating, asymmetric forging flow, laps and folds", suggestedSeverity: 7, typicalCause: "Blade/vice misaligned, worn fence, material deflection during cut", suggestedOccurrence: 3, typicalPrevention: "Check vice squareness weekly, ensure clamping force adequate", typicalDetectionControl: "Visual inspection + squareness gauge check per batch", suggestedDetection: 4 },
    { failureMode: "Burr on cut face", typicalEffect: "Inaccurate weight, skin folds in forging, inspector injury", suggestedSeverity: 5, typicalCause: "Blade worn, excessive feed rate, coolant inadequate", suggestedOccurrence: 5, typicalPrevention: "Replace blade per life schedule, maintain coolant level", typicalDetectionControl: "Visual 100% check", suggestedDetection: 3 },
    { failureMode: "Billet underweight", typicalEffect: "Underfill in forging, part rejection at press", suggestedSeverity: 8, typicalCause: "Stop gauge set short, material diameter undersized, kerf loss variation", suggestedOccurrence: 3, typicalPrevention: "Verify incoming bar diameter vs cert, calibrate stop gauge", typicalDetectionControl: "100% weigh all billets", suggestedDetection: 2 },
    { failureMode: "Billet overweight", typicalEffect: "Excess flash, die damage, trim die overload", suggestedSeverity: 6, typicalCause: "Stop gauge set long, material diameter oversized", suggestedOccurrence: 3, typicalPrevention: "Verify incoming bar diameter, calibrate stop gauge", typicalDetectionControl: "100% weigh all billets", suggestedDetection: 2 },
    { failureMode: "Wrong material cut", typicalEffect: "Incorrect mechanical properties, customer complaint, product recall", suggestedSeverity: 9, typicalCause: "Mixed material bars in store, no heat number segregation", suggestedOccurrence: 2, typicalPrevention: "Heat number traceability, color-coded tags per grade", typicalDetectionControl: "Heat number check at GRN, job card verification before cutting", suggestedDetection: 3 },
  ],
  HEATING: [
    { failureMode: "Billet temperature below minimum", typicalEffect: "Incomplete forging, underfill, cold shut, die damage", suggestedSeverity: 8, typicalCause: "Furnace zone temp too low, soak time too short, too many billets loaded at once", suggestedOccurrence: 4, typicalPrevention: "Furnace calibration per AMS 2750, thermocouple checks, load charts", typicalDetectionControl: "Optical pyrometer on exit, visual colour check", suggestedDetection: 4 },
    { failureMode: "Billet overheated / burnt", typicalEffect: "Grain boundary oxidation, reduced mechanical properties, scrap", suggestedSeverity: 8, typicalCause: "Furnace temp too high, soak too long, furnace atmosphere oxidising", suggestedOccurrence: 3, typicalPrevention: "Set upper temperature alarm, use protective atmosphere", typicalDetectionControl: "Pyrometer on exit, visual colour check (sparking = overheated)", suggestedDetection: 4 },
    { failureMode: "Scale formation / decarburisation", typicalEffect: "Lap defects in forging, reduced surface hardness after HT", suggestedSeverity: 6, typicalCause: "Excess air/oxygen in furnace, long transfer time to press", suggestedOccurrence: 4, typicalPrevention: "Control furnace atmosphere, minimise air gap, use protective coating", typicalDetectionControl: "Visual inspection, surface hardness check after heat treatment", suggestedDetection: 5 },
    { failureMode: "Transfer time too long (temperature drop)", typicalEffect: "Cold shut, underfill, die cracking from thermal shock", suggestedSeverity: 7, typicalCause: "Operator delay, equipment breakdown, press not ready", suggestedOccurrence: 3, typicalPrevention: "Define max transfer time in job card, start press before furnace ready", typicalDetectionControl: "Operator checks pyrometer at die before strike", suggestedDetection: 4 },
  ],
  FORGING: [
    { failureMode: "Underfill (incomplete die cavity fill)", typicalEffect: "Part out-of-dimension, rejection, rework", suggestedSeverity: 8, typicalCause: "Low billet temperature, insufficient forging force, poor die venting, wrong billet volume", suggestedOccurrence: 4, typicalPrevention: "FEM simulation, correct billet weight, maintain die temperature", typicalDetectionControl: "100% visual + dimensional check on critical features", suggestedDetection: 3 },
    { failureMode: "Laps and folds", typicalEffect: "Stress concentrator, premature fatigue failure in service", suggestedSeverity: 9, typicalCause: "Metal flow reversal in die cavity, cold billet, incorrect reduction ratio, sharp die radii", suggestedOccurrence: 3, typicalPrevention: "Correct die design (adequate radii), proper preheat, FEM analysis", typicalDetectionControl: "MPI / dye penetrant after shot blasting", suggestedDetection: 5 },
    { failureMode: "Cold shut (surface discontinuity)", typicalEffect: "Stress raiser, part failure at corners", suggestedSeverity: 9, typicalCause: "Improper die design (sharp corners, small fillets), low metal temperature, two flow fronts not bonding", suggestedOccurrence: 3, typicalPrevention: "Adequate fillet radii, correct temperature, optimise die cavity", typicalDetectionControl: "MPI / liquid penetrant inspection", suggestedDetection: 5 },
    { failureMode: "Die misalignment", typicalEffect: "Offset in part, dimensional non-conformance", suggestedSeverity: 7, typicalCause: "Die not locked properly, worn gibs, die shift under impact", suggestedOccurrence: 2, typicalPrevention: "Die lock inspection before each shift, gib wear monitoring", typicalDetectionControl: "First-off dimensional check, visual parting line check", suggestedDetection: 3 },
    { failureMode: "Wrong die set used", typicalEffect: "Completely wrong part produced, die damage", suggestedSeverity: 9, typicalCause: "Die storage/identification error, no verification step", suggestedOccurrence: 2, typicalPrevention: "Die number stamped and verified against job card before mounting", typicalDetectionControl: "Foreman sign-off on die setup, first-piece inspection", suggestedDetection: 2 },
    { failureMode: "Excess flash", typicalEffect: "Trim die overload, trim scrap excess, billet too heavy", suggestedSeverity: 5, typicalCause: "Billet overweight, die gap opening from wear", suggestedOccurrence: 4, typicalPrevention: "Maintain billet weight tolerance, monitor die gap", typicalDetectionControl: "Flash weight check on first-off", suggestedDetection: 3 },
  ],
  TRIMMING: [
    { failureMode: "Over-trim (dimension loss)", typicalEffect: "Part below minimum dimension, rejection", suggestedSeverity: 8, typicalCause: "Wrong trim die, die misaligned, part not seated correctly in trim die", suggestedOccurrence: 2, typicalPrevention: "Verify trim die vs job card, use positive locators", typicalDetectionControl: "First-off dimensional check on affected features", suggestedDetection: 3 },
    { failureMode: "Burr on trim face", typicalEffect: "Inspector injury, downstream interference fit issue", suggestedSeverity: 5, typicalCause: "Trim die edge worn, hot trim vs cold trim mismatch", suggestedOccurrence: 5, typicalPrevention: "Trim die maintenance schedule, use correct trim temperature", typicalDetectionControl: "Visual 100% check", suggestedDetection: 2 },
    { failureMode: "Incomplete trim (flash remaining)", typicalEffect: "Excess weight, flash catch in next process, customer complaint", suggestedSeverity: 6, typicalCause: "Insufficient trim force, part mis-located in die", suggestedOccurrence: 3, typicalPrevention: "Verify trim force setting, use locating pins in trim die", typicalDetectionControl: "Visual 100% check after trim", suggestedDetection: 2 },
  ],
  HEAT_TREATMENT: [
    { failureMode: "Hardness below minimum", typicalEffect: "Premature wear, fatigue failure in service, customer return", suggestedSeverity: 9, typicalCause: "Furnace temperature too low, soak time short, quench delay, contaminated quenchant", suggestedOccurrence: 3, typicalPrevention: "AMS 2750 / CQI-9 furnace calibration, thermocouple TUS surveys, quench concentration checks", typicalDetectionControl: "100% hardness testing (Rockwell/Brinell) per batch", suggestedDetection: 2 },
    { failureMode: "Hardness above maximum", typicalEffect: "Brittle fracture, cracking during assembly or service", suggestedSeverity: 8, typicalCause: "Temper temperature too low, temper time insufficient, double hardening", suggestedOccurrence: 2, typicalPrevention: "Temper within 4 hours of quench, temp calibration", typicalDetectionControl: "100% hardness testing per batch", suggestedDetection: 2 },
    { failureMode: "Distortion / warping", typicalEffect: "Part out of straightness tolerance, rework or scrap", suggestedSeverity: 7, typicalCause: "Non-uniform heating/cooling, asymmetric geometry, improper fixturing, martensitic transformation stresses", suggestedOccurrence: 4, typicalPrevention: "Fixture parts for uniform cooling, slow down quench rate if grade allows, stress relief", typicalDetectionControl: "Straightness / runout check on all parts", suggestedDetection: 3 },
    { failureMode: "Decarburisation", typicalEffect: "Soft surface layer, reduced wear resistance and fatigue strength", suggestedSeverity: 8, typicalCause: "Oxidising atmosphere in furnace, exposure >650°C without protection, pre-existing decarb from rolling", suggestedOccurrence: 3, typicalPrevention: "Controlled atmosphere furnace, carbon potential monitoring", typicalDetectionControl: "Cross-section metallographic examination per batch certificate", suggestedDetection: 5 },
    { failureMode: "Quench cracking", typicalEffect: "Part scrapped, safety hazard during service", suggestedSeverity: 9, typicalCause: "Thermal shock, stress concentration at geometry changes, too fast a quench for the grade", suggestedOccurrence: 2, typicalPrevention: "Correct quench medium for grade (oil vs water vs polymer), pre-cool", typicalDetectionControl: "MPI / liquid penetrant 100% after HT", suggestedDetection: 3 },
    { failureMode: "Tempering missed within 4 hours", typicalEffect: "Untempered martensite — brittle, risk of quench cracking", suggestedSeverity: 8, typicalCause: "Temper furnace unavailable, shift end, parts left overnight", suggestedOccurrence: 3, typicalPrevention: "Temper furnace always available, batch control, time stamp on quench bin", typicalDetectionControl: "Batch record (time of quench vs time of temper) reviewed by QC", suggestedDetection: 4 },
    { failureMode: "Wrong heat treatment cycle applied", typicalEffect: "Incorrect hardness / microstructure, may cause field failure", suggestedSeverity: 9, typicalCause: "Wrong recipe loaded, operator error, part identification mixed up", suggestedOccurrence: 2, typicalPrevention: "Barcode scan of recipe vs job card, operator sign-off", typicalDetectionControl: "Hardness check + heat treatment certificate reviewed by QC", suggestedDetection: 3 },
  ],
  SHOT_BLASTING: [
    { failureMode: "Cleanliness below Sa 2.5", typicalEffect: "Poor paint adhesion, corrosion under coating, customer rejection", suggestedSeverity: 8, typicalCause: "Shot media worn/contaminated, pressure too low, blast time too short, part shielding", suggestedOccurrence: 4, typicalPrevention: "Media size and hardness monitoring, pressure gauge calibration, rotation fixtures", typicalDetectionControl: "Visual comparison to ISO 8501 standard pictograms per batch", suggestedDetection: 3 },
    { failureMode: "Over-blasting (dimensional loss)", typicalEffect: "Part below minimum dimension, surface pitting", suggestedSeverity: 7, typicalCause: "Blast time too long, media too hard/coarse for part geometry", suggestedOccurrence: 2, typicalPrevention: "Set automatic timer, select media size per material specification", typicalDetectionControl: "Critical dimension check on first-off and periodic sampling", suggestedDetection: 4 },
    { failureMode: "Shot media embedding in part surface", typicalEffect: "Coating adhesion failure, surface damage, customer complaint", suggestedSeverity: 7, typicalCause: "Media too hard for base material, over-blasting, worn media creating angular fragments", suggestedOccurrence: 3, typicalPrevention: "Select correct media hardness ratio, replace media per schedule", typicalDetectionControl: "Magnified visual inspection, customer surface spec check", suggestedDetection: 5 },
    { failureMode: "Flash rust (humidity > dew point)", typicalEffect: "Corrosion before coating, coating adhesion failure", suggestedSeverity: 7, typicalCause: "Relative humidity >85%, dew point not checked, parts stored blasted but uncoated >4 hours", suggestedOccurrence: 4, typicalPrevention: "Humidity/dew point check before blasting, coat within 4 hours", typicalDetectionControl: "Visual check before coating, dew point log reviewed by supervisor", suggestedDetection: 3 },
    { failureMode: "Dew point violation", typicalEffect: "Moisture condensation on surface, coating adhesion failure", suggestedSeverity: 7, typicalCause: "Surface temp too close to dew point (< 3°C margin)", suggestedOccurrence: 3, typicalPrevention: "Monitor surface temperature and dew point, heating if required", typicalDetectionControl: "Digital dew point meter check before blasting", suggestedDetection: 2 },
  ],
  FETTLING: [
    { failureMode: "Over-grinding (dimension loss)", typicalEffect: "Part below minimum drawing dimension, scrap", suggestedSeverity: 8, typicalCause: "Excessive grinding time, operator inexperience, no dimension check during grinding", suggestedOccurrence: 3, typicalPrevention: "Provide go/no-go gauge to operator, define max grinding time per part", typicalDetectionControl: "Periodic dimensional check, operator self-check with gauge", suggestedDetection: 4 },
    { failureMode: "Under-grinding (flash remaining)", typicalEffect: "Flash catches in downstream machining, customer complaint", suggestedSeverity: 6, typicalCause: "Grinding time too short, operator skips hard-to-reach areas", suggestedOccurrence: 4, typicalPrevention: "Define all flash removal zones in work instruction with photos", typicalDetectionControl: "100% visual check post-fettling", suggestedDetection: 2 },
    { failureMode: "Surface crack revealed or induced during grinding", typicalEffect: "Structural weakness, part must be scrapped", suggestedSeverity: 9, typicalCause: "Pre-existing crack (from forging/HT) exposed, or thermal crack from dry grinding", suggestedOccurrence: 2, typicalPrevention: "Use coolant during grinding on susceptible grades, visual check after shot blasting", typicalDetectionControl: "MPI/liquid penetrant of suspicious areas", suggestedDetection: 4 },
    { failureMode: "Grinding wheel expired or wrong specification", typicalEffect: "Ineffective grinding, safety hazard (wheel burst), inconsistent surface quality", suggestedSeverity: 8, typicalCause: "No wheel life tracking, wrong grit/bond used", suggestedOccurrence: 3, typicalPrevention: "Track wheel life per piece/time, label wheels with spec and date", typicalDetectionControl: "Foreman checks wheel spec vs job card at setup, operator checks ring test", suggestedDetection: 3 },
  ],
  MACHINING: [
    { failureMode: "Dimensional oversize", typicalEffect: "Assembly interference, part rejection on CMM", suggestedSeverity: 7, typicalCause: "Tool wear offset not compensated, thermal expansion, wrong program offset loaded", suggestedOccurrence: 4, typicalPrevention: "Tool life management system, SPC on first-off and every Nth piece, thermal warm-up cycle", typicalDetectionControl: "In-process gauging / CMM", suggestedDetection: 3 },
    { failureMode: "Dimensional undersize", typicalEffect: "Loose fit, part rejection on CMM", suggestedSeverity: 7, typicalCause: "Excessive tool wear, operator adjusted offset wrong direction, chatter", suggestedOccurrence: 4, typicalPrevention: "Tool life limits, SPC, periodic offset verification", typicalDetectionControl: "In-process gauging / CMM", suggestedDetection: 3 },
    { failureMode: "Surface finish out of specification", typicalEffect: "Bearing failure, seal leakage, customer rejection", suggestedSeverity: 7, typicalCause: "Worn tool (built-up edge), wrong feed rate, chatter/vibration, inadequate coolant", suggestedOccurrence: 4, typicalPrevention: "Tool life management, correct cutting parameters, vibration monitoring", typicalDetectionControl: "Surface roughness profilometer check per batch", suggestedDetection: 3 },
    { failureMode: "Wrong thread form or depth", typicalEffect: "Assembly failure, fastener stripped, customer return", suggestedSeverity: 8, typicalCause: "Wrong tap specification, tap worn, broken tap not detected, depth not checked", suggestedOccurrence: 3, typicalPrevention: "Tap life limit, tap condition check, depth stop on drill", typicalDetectionControl: "100% Go/NoGo thread gauge check", suggestedDetection: 2 },
    { failureMode: "Missed operation (operation not performed)", typicalEffect: "Feature missing on part, 100% customer return", suggestedSeverity: 9, typicalCause: "Operator skipped step, CNC program error, fixture loaded wrong side", suggestedOccurrence: 2, typicalPrevention: "Poka-yoke fixture (part cannot be loaded wrong), CNC program verification", typicalDetectionControl: "Final CMM program checks all features", suggestedDetection: 3 },
    { failureMode: "Wrong CNC program loaded", typicalEffect: "Wrong part produced, possible machine crash", suggestedSeverity: 8, typicalCause: "Program name/number mix-up, no verification at setup", suggestedOccurrence: 2, typicalPrevention: "Program name includes part number, operator reads program name aloud at setup", typicalDetectionControl: "First-off 100% dimensional verification against drawing", suggestedDetection: 3 },
    { failureMode: "Tool breakage (undetected)", typicalEffect: "Feature incomplete, part damage, downstream damage", suggestedSeverity: 7, typicalCause: "Excessive cutting force, worn tool, chip accumulation, coolant failure", suggestedOccurrence: 3, typicalPrevention: "Spindle load monitoring, coolant pressure monitoring, regular tool checks", typicalDetectionControl: "Broken tool detection system, operator checks between cycles", suggestedDetection: 4 },
  ],
  SURFACE_FINISHING: [
    { failureMode: "DFT (dry film thickness) below minimum", typicalEffect: "Premature corrosion, customer rejection, warranty claim", suggestedSeverity: 8, typicalCause: "Paint/coating diluted too much, gun distance/angle wrong, application speed too fast", suggestedOccurrence: 4, typicalPrevention: "Calibrate coating thickness to wet film gauge, control spray parameters", typicalDetectionControl: "100% DFT measurement with Elcometer", suggestedDetection: 2 },
    { failureMode: "Adhesion failure", typicalEffect: "Coating peels off, corrosion, customer complaint", suggestedSeverity: 8, typicalCause: "Surface contamination, substrate not properly blasted, incorrect surface profile, flash rust", suggestedOccurrence: 3, typicalPrevention: "Verify cleanliness grade after blasting, coat within 4 hours, check surface profile", typicalDetectionControl: "Cross-cut adhesion test (ISO 2409) per batch", suggestedDetection: 3 },
    { failureMode: "Uncoated area (holiday/skip)", typicalEffect: "Corrosion at uncoated spot, appearance defect", suggestedSeverity: 7, typicalCause: "Part shielding in bath/rack, operator miss, recessed area not reached", suggestedOccurrence: 4, typicalPrevention: "Optimise rack orientation for full coverage, flood coat recesses", typicalDetectionControl: "Holiday detector (if applicable), visual 100% check", suggestedDetection: 3 },
    { failureMode: "Rust spots visible under/through coating", typicalEffect: "Corrosion, customer rejection, warranty claim", suggestedSeverity: 8, typicalCause: "Flash rust before coating, pre-existing rust not removed by blasting", suggestedOccurrence: 3, typicalPrevention: "Coat within 4 hours of blasting, humidity control, pre-treatment verification", typicalDetectionControl: "Visual 100% check after coating cure", suggestedDetection: 2 },
    { failureMode: "Wrong colour or shade applied", typicalEffect: "Customer rejection, rework cost", suggestedSeverity: 6, typicalCause: "Wrong paint tin opened, no colour check before application", suggestedOccurrence: 2, typicalPrevention: "Colour code tins, match against RAL/customer standard before use", typicalDetectionControl: "Colour comparison to customer standard after curing", suggestedDetection: 2 },
  ],
  INSPECTION: [
    { failureMode: "False accept (non-conforming part released)", typicalEffect: "Customer receives defective part, potential field failure, warranty claim", suggestedSeverity: 9, typicalCause: "Gauge overdue for calibration, inspector fatigue, measurement error, wrong drawing revision used", suggestedOccurrence: 3, typicalPrevention: "Calibration management system, current drawing at station, first-piece sign-off", typicalDetectionControl: "Secondary inspection or customer incoming check", suggestedDetection: 6 },
    { failureMode: "False reject (conforming part scrapped)", typicalEffect: "Unnecessary scrap cost, delivery delay", suggestedSeverity: 5, typicalCause: "Gauge worn but not yet flagged overdue, measurement technique error, wrong tolerance applied", suggestedOccurrence: 3, typicalPrevention: "Calibration management, GR&R study on critical gauges, clear tolerance labelling", typicalDetectionControl: "Senior QC re-inspection of rejected parts before scrap disposition", suggestedDetection: 4 },
    { failureMode: "Missed NDT defect", typicalEffect: "Cracked part passes, potential field failure", suggestedSeverity: 10, typicalCause: "MPI/UT operator not certified, equipment out of calibration, incomplete coverage", suggestedOccurrence: 2, typicalPrevention: "NABL-certified operators, equipment calibration, full coverage documented", typicalDetectionControl: "Periodic blind test pieces, customer witness inspection", suggestedDetection: 5 },
    { failureMode: "Wrong certificate attached to batch", typicalEffect: "Traceability lost, customer cannot use parts, potential recall", suggestedSeverity: 8, typicalCause: "Manual certificate filing error, batch numbering not unique", suggestedOccurrence: 3, typicalPrevention: "Heat number on physical part, certificate generated per heat number", typicalDetectionControl: "QC check certificate heat number vs part heat number before dispatch", suggestedDetection: 3 },
    { failureMode: "Critical dimension not measured", typicalEffect: "Non-conforming part shipped, field failure risk", suggestedSeverity: 9, typicalCause: "Incomplete inspection checklist, gauge not available at station", suggestedOccurrence: 2, typicalPrevention: "Mandatory checksheet with sign-off for each CC/SC dimension", typicalDetectionControl: "QC supervisor audit of inspection records", suggestedDetection: 4 },
  ],
  PACKAGING_DISPATCH: [
    { failureMode: "Wrong quantity packed", typicalEffect: "Customer production line short, shortage claim, premium freight", suggestedSeverity: 7, typicalCause: "Manual count error, part mixed from different batch, no count verification", suggestedOccurrence: 4, typicalPrevention: "Weigh-count scales for high-volume parts, double-count verification", typicalDetectionControl: "Final count check by packing supervisor", suggestedDetection: 3 },
    { failureMode: "Missing or wrong shipping label", typicalEffect: "Wrong part delivered to wrong location, customer line stoppage", suggestedSeverity: 8, typicalCause: "Label printed from wrong template, manual label error, no label verification", suggestedOccurrence: 3, typicalPrevention: "Print label from ERP against confirmed sales order, no handwritten labels", typicalDetectionControl: "Label contents verified against sales order before dispatch", suggestedDetection: 2 },
    { failureMode: "Heat number not on label / documentation", typicalEffect: "Traceability broken, customer cannot perform incoming inspection, potential regulatory issue", suggestedSeverity: 8, typicalCause: "Label template missing heat number field, batch split during packing", suggestedOccurrence: 3, typicalPrevention: "Mandatory heat number field on all labels, system enforces before print", typicalDetectionControl: "QC checks heat number on label vs packing list before dispatch", suggestedDetection: 2 },
    { failureMode: "Parts damaged in transit", typicalEffect: "Customer rejection, rework cost, customer dissatisfaction", suggestedSeverity: 6, typicalCause: "Inadequate dunnage, parts not separated, container not secured", suggestedOccurrence: 3, typicalPrevention: "Approved packing standard per customer, dunnage specification in work instruction", typicalDetectionControl: "Packing inspection before container sealing, photographic record", suggestedDetection: 4 },
    { failureMode: "Wrong customer PO dispatched against", typicalEffect: "Part delivered to wrong customer/location, premium freight, relationship damage", suggestedSeverity: 8, typicalCause: "Manual pick error, multiple open POs for same part number", suggestedOccurrence: 2, typicalPrevention: "ERP dispatch scan confirmation, PO number on all dispatch docs", typicalDetectionControl: "Cross-check dispatch note vs customer PO before loading", suggestedDetection: 2 },
  ],
};

export const STAGE_PRODUCT_CHARACTERISTICS: Record<string, CharSuggestion[]> = {
  CUTTING: [
    { featureName: "Cut Length", nominalPlaceholder: "e.g. 125.0", unit: "mm", specialChar: "SC", drawingCalloutHint: "See billet weight calculation" },
    { featureName: "Billet Weight", nominalPlaceholder: "e.g. 0.850", unit: "kg", specialChar: "SC", drawingCalloutHint: "From weight tolerance table" },
    { featureName: "Squareness (face perpendicularity)", nominalPlaceholder: "0", unit: "°", specialChar: "NONE", drawingCalloutHint: "Max 1° from square" },
    { featureName: "Burr Height", nominalPlaceholder: "0", unit: "mm", specialChar: "NONE", drawingCalloutHint: "Max 0.5 mm" },
  ],
  HEATING: [
    { featureName: "Billet Exit Temperature", nominalPlaceholder: "e.g. 1200", unit: "°C", specialChar: "CC", drawingCalloutHint: "Material-specific forging window" },
  ],
  FORGING: [
    { featureName: "Forging Weight", nominalPlaceholder: "e.g. 0.900", unit: "kg", specialChar: "SC", drawingCalloutHint: "From weight tolerance table" },
    { featureName: "Flash Weight", nominalPlaceholder: "e.g. 0.050", unit: "kg", specialChar: "NONE", drawingCalloutHint: "Max flash per design" },
    { featureName: "Key Forging Dimension 1 (length/height)", nominalPlaceholder: "e.g. 185.0", unit: "mm", specialChar: "CC", drawingCalloutHint: "See dwg dim A" },
    { featureName: "Key Forging Dimension 2 (width/dia)", nominalPlaceholder: "e.g. 62.0", unit: "mm", specialChar: "CC", drawingCalloutHint: "See dwg dim B" },
  ],
  TRIMMING: [
    { featureName: "Post-Trim Weight", nominalPlaceholder: "e.g. 0.855", unit: "kg", specialChar: "SC", drawingCalloutHint: "" },
    { featureName: "Trim Dimension 1", nominalPlaceholder: "", unit: "mm", specialChar: "NONE", drawingCalloutHint: "See dwg" },
  ],
  HEAT_TREATMENT: [
    { featureName: "Surface Hardness", nominalPlaceholder: "e.g. 55", unit: "HRC", specialChar: "CC", drawingCalloutHint: "Drawing hardness callout" },
    { featureName: "Case Depth (if applicable)", nominalPlaceholder: "e.g. 0.8", unit: "mm", specialChar: "SC", drawingCalloutHint: "Case depth requirement" },
    { featureName: "Core Hardness", nominalPlaceholder: "e.g. 42", unit: "HRC", specialChar: "SC", drawingCalloutHint: "" },
  ],
  SHOT_BLASTING: [
    { featureName: "Surface Cleanliness Grade", nominalPlaceholder: "Sa 2.5", unit: "ISO 8501", specialChar: "SC", drawingCalloutHint: "Customer surface spec" },
    { featureName: "Surface Profile Ra", nominalPlaceholder: "e.g. 50", unit: "µm Rz", specialChar: "NONE", drawingCalloutHint: "Anchor profile for coating adhesion" },
  ],
  FETTLING: [
    { featureName: "Flash Removal (pass/fail)", nominalPlaceholder: "PASS", unit: "P/F", specialChar: "SC", drawingCalloutHint: "All parting line flash removed" },
    { featureName: "Key Dimension Post-Grind", nominalPlaceholder: "", unit: "mm", specialChar: "SC", drawingCalloutHint: "Critical dim not to be affected by grinding" },
    { featureName: "Surface Condition", nominalPlaceholder: "No cracks, laps, tears", unit: "Visual", specialChar: "NONE", drawingCalloutHint: "" },
  ],
  MACHINING: [
    { featureName: "Bore Diameter", nominalPlaceholder: "e.g. 25.000", unit: "mm", specialChar: "CC", drawingCalloutHint: "See dwg bore callout" },
    { featureName: "Outer Diameter", nominalPlaceholder: "e.g. 60.000", unit: "mm", specialChar: "CC", drawingCalloutHint: "See dwg OD callout" },
    { featureName: "Overall Length", nominalPlaceholder: "e.g. 180.00", unit: "mm", specialChar: "SC", drawingCalloutHint: "See dwg dim L" },
    { featureName: "Hole Depth", nominalPlaceholder: "e.g. 30.0", unit: "mm", specialChar: "NONE", drawingCalloutHint: "" },
    { featureName: "Thread Gauge Go/NoGo", nominalPlaceholder: "PASS", unit: "P/F", specialChar: "CC", drawingCalloutHint: "Thread callout on drawing" },
    { featureName: "Surface Roughness Ra", nominalPlaceholder: "e.g. 1.6", unit: "µm Ra", specialChar: "SC", drawingCalloutHint: "See dwg surface finish callout" },
  ],
  SURFACE_FINISHING: [
    { featureName: "Dry Film Thickness (DFT)", nominalPlaceholder: "e.g. 80", unit: "µm", specialChar: "SC", drawingCalloutHint: "Customer coating specification" },
    { featureName: "Adhesion Grade", nominalPlaceholder: "0", unit: "ISO 2409 grade", specialChar: "SC", drawingCalloutHint: "Cross-cut test grade 0–5" },
    { featureName: "Colour Match", nominalPlaceholder: "PASS", unit: "P/F", specialChar: "NONE", drawingCalloutHint: "RAL or customer standard" },
  ],
  INSPECTION: [
    { featureName: "Critical Dimension 1 (from drawing)", nominalPlaceholder: "", unit: "mm", specialChar: "CC", drawingCalloutHint: "Add all drawing CC dims here" },
    { featureName: "Surface Hardness", nominalPlaceholder: "", unit: "HRC", specialChar: "CC", drawingCalloutHint: "Final hardness verification" },
    { featureName: "NDT Result (MPI/UT)", nominalPlaceholder: "PASS", unit: "P/F", specialChar: "CC", drawingCalloutHint: "No cracks, laps, or seams" },
    { featureName: "Weight", nominalPlaceholder: "", unit: "kg", specialChar: "NONE", drawingCalloutHint: "Final finished weight" },
  ],
  PACKAGING_DISPATCH: [
    { featureName: "Piece Count", nominalPlaceholder: "", unit: "pcs", specialChar: "NONE", drawingCalloutHint: "Per shipping unit" },
    { featureName: "Gross Weight", nominalPlaceholder: "", unit: "kg", specialChar: "NONE", drawingCalloutHint: "Weigh before dispatch" },
    { featureName: "Label Completeness", nominalPlaceholder: "PASS", unit: "P/F", specialChar: "SC", drawingCalloutHint: "Part no + heat no + PO + qty" },
  ],
};

export const STAGE_PROCESS_CHARACTERISTICS: Record<string, ProcessCharSuggestion[]> = {
  CUTTING: [
    { parameterName: "Blade RPM", unit: "RPM", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Feed Rate", unit: "mm/min", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Coolant Flow", unit: "L/min", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Blade Life Remaining", unit: "cuts", targetHint: "", minHint: "0", maxHint: "" },
  ],
  HEATING: [
    { parameterName: "Furnace Zone Temperature", unit: "°C", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Soak Time", unit: "min", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Atmosphere Type", unit: "", targetHint: "Neutral/Protective", minHint: "", maxHint: "" },
    { parameterName: "Transfer Time to Press (max)", unit: "seconds", targetHint: "", minHint: "", maxHint: "" },
  ],
  FORGING: [
    { parameterName: "Die Temperature (min pre-heat)", unit: "°C", targetHint: "200", minHint: "150", maxHint: "" },
    { parameterName: "Forging Force", unit: "kN", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Stroke Count", unit: "strokes", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Lubrication Type", unit: "", targetHint: "Graphite/Colloidal", minHint: "", maxHint: "" },
    { parameterName: "Cycle Time", unit: "seconds", targetHint: "", minHint: "", maxHint: "" },
  ],
  TRIMMING: [
    { parameterName: "Trim Force", unit: "kN", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Trim Method", unit: "", targetHint: "Hot", minHint: "", maxHint: "" },
    { parameterName: "Cycle Time", unit: "seconds", targetHint: "", minHint: "", maxHint: "" },
  ],
  HEAT_TREATMENT: [
    { parameterName: "Austenitising Temperature", unit: "°C", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Soak Time", unit: "min", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Quench Medium", unit: "", targetHint: "Oil/Polymer/Water", minHint: "", maxHint: "" },
    { parameterName: "Quench Temperature", unit: "°C", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Temper Temperature", unit: "°C", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Temper Time", unit: "min", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Carbon Potential (carburising)", unit: "%C", targetHint: "", minHint: "", maxHint: "" },
  ],
  SHOT_BLASTING: [
    { parameterName: "Blast Pressure", unit: "MPa", targetHint: "0.6", minHint: "0.5", maxHint: "0.7" },
    { parameterName: "Media Type", unit: "", targetHint: "S330 steel shot", minHint: "", maxHint: "" },
    { parameterName: "Blast Time", unit: "seconds", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Relative Humidity", unit: "%", targetHint: "", minHint: "", maxHint: "85" },
    { parameterName: "Dew Point Margin", unit: "°C", targetHint: "", minHint: "3", maxHint: "" },
  ],
  FETTLING: [
    { parameterName: "Wheel Type / Specification", unit: "", targetHint: "e.g. A24 R 5 B (ISO 525)", minHint: "", maxHint: "" },
    { parameterName: "Wheel Speed", unit: "RPM", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Grinding Time Per Piece", unit: "seconds", targetHint: "", minHint: "", maxHint: "" },
  ],
  MACHINING: [
    { parameterName: "Spindle Speed", unit: "RPM", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Feed Rate", unit: "mm/min", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Depth of Cut", unit: "mm", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Coolant Pressure", unit: "bar", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "CNC Program Number", unit: "", targetHint: "", minHint: "", maxHint: "" },
  ],
  SURFACE_FINISHING: [
    { parameterName: "Bath pH", unit: "pH", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Bath Temperature", unit: "°C", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Concentration", unit: "%", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Contact / Immersion Time", unit: "min", targetHint: "", minHint: "", maxHint: "" },
  ],
  INSPECTION: [
    { parameterName: "CMM Program Version", unit: "", targetHint: "", minHint: "", maxHint: "" },
    { parameterName: "Gauge ID + Calibration Due Date", unit: "", targetHint: "", minHint: "", maxHint: "" },
  ],
  PACKAGING_DISPATCH: [
    { parameterName: "Packing Type", unit: "", targetHint: "Wooden box / pallet / steel bin", minHint: "", maxHint: "" },
    { parameterName: "Dunnage Specification", unit: "", targetHint: "VCI paper / foam / card dividers", minHint: "", maxHint: "" },
  ],
};

export const STAGE_DEFAULT_PPE: Record<string, PPEItem[]> = {
  CUTTING:           ["SAFETY_BOOTS", "GLOVES", "FACE_SHIELD", "HEARING"],
  HEATING:           ["HEAT_GLOVES", "FACE_SHIELD", "FR_CLOTHING", "SAFETY_BOOTS"],
  FORGING:           ["HEAT_GLOVES", "FACE_SHIELD", "FR_CLOTHING", "HEARING", "SAFETY_BOOTS"],
  TRIMMING:          ["HEAT_GLOVES", "FACE_SHIELD", "FR_CLOTHING", "SAFETY_BOOTS"],
  HEAT_TREATMENT:    ["HEAT_GLOVES", "FACE_SHIELD", "FR_CLOTHING", "SAFETY_BOOTS"],
  SHOT_BLASTING:     ["RESPIRATOR", "HEARING", "SAFETY_GLASSES", "SAFETY_BOOTS"],
  FETTLING:          ["FACE_SHIELD", "HEARING", "RESPIRATOR", "GLOVES", "SAFETY_BOOTS", "APRON"],
  MACHINING:         ["SAFETY_GLASSES", "HEARING", "SAFETY_BOOTS"],
  SURFACE_FINISHING: ["RESPIRATOR", "CHEMICAL_GLOVES", "FACE_SHIELD", "APRON", "SAFETY_BOOTS"],
  INSPECTION:        ["SAFETY_GLASSES", "SAFETY_BOOTS"],
  PACKAGING_DISPATCH:["SAFETY_BOOTS", "GLOVES"],
};

export const STAGE_WI_TEMPLATES: Record<string, WIStepTemplate[]> = {
  CUTTING: [
    { stepNumber: 1, instruction: "Check job card: verify material grade, heat number, and cut length against cutting list.", criticalNote: "Do not proceed if heat number does not match job card.", warningLevel: "WARNING" },
    { stepNumber: 2, instruction: "Inspect the bar stock: check for surface defects, correct diameter, and heat number stamp.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 3, instruction: "Set the stop gauge to the required cut length. Record gauge setting on job card.", criticalNote: "Verify with a test cut and weigh before production run.", warningLevel: "CAUTION" },
    { stepNumber: 4, instruction: "Check coolant level and flow. Ensure blade is within life limit.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 5, instruction: "Cut billets. Weigh each billet on the approved scale and record weight on tally sheet.", criticalNote: "Reject any billet outside the weight tolerance range.", warningLevel: "CAUTION" },
    { stepNumber: 6, instruction: "Tag each basket with: part number, heat number, date, and quantity. Send to induction heating area.", criticalNote: "", warningLevel: "INFO" },
  ],
  FORGING: [
    { stepNumber: 1, instruction: "Verify the die set ID on the press matches the die ID on the job card. Do not proceed if there is any mismatch.", criticalNote: "Wrong die = wrong part. Always verify.", warningLevel: "WARNING" },
    { stepNumber: 2, instruction: "Check die pre-heat temperature (min 150°C for steel, 200°C for tool steel). Record die temp on job card.", criticalNote: "", warningLevel: "CAUTION" },
    { stepNumber: 3, instruction: "Apply graphite-based lubricant to the die cavity (upper and lower) before each production run.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 4, instruction: "Verify billet temperature at exit of induction furnace using optical pyrometer. Must be within the specified forging window.", criticalNote: "Do not forge billets outside the temperature window.", warningLevel: "WARNING" },
    { stepNumber: 5, instruction: "Perform first-off forging. Check weight and visual appearance (underfill, laps, die mismatch) before continuing production.", criticalNote: "First-off must be signed off by supervisor before production run begins.", warningLevel: "CAUTION" },
    { stepNumber: 6, instruction: "Periodically check flash weight and forging weight during production. Record on tally sheet.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 7, instruction: "Stack forgings in trays with heat number tag attached. Send to trimming immediately.", criticalNote: "", warningLevel: "INFO" },
  ],
  HEAT_TREATMENT: [
    { stepNumber: 1, instruction: "Verify the correct heat treatment recipe is loaded on the furnace controller. Match recipe name to job card specification.", criticalNote: "Wrong recipe = wrong hardness. Verify before loading.", warningLevel: "WARNING" },
    { stepNumber: 2, instruction: "Load parts in furnace baskets. Do not overload — check maximum batch weight per furnace specification.", criticalNote: "", warningLevel: "CAUTION" },
    { stepNumber: 3, instruction: "Record furnace load start time, target temperature, and soak time on the batch record.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 4, instruction: "Monitor furnace temperature throughout soak period. Record actual temperature at soak start and soak end.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 5, instruction: "Quench parts in the specified medium at the specified temperature. Record quench start time.", criticalNote: "Temper within 4 hours of quench completion. Do NOT leave parts overnight before tempering.", warningLevel: "WARNING" },
    { stepNumber: 6, instruction: "Temper per the specified cycle. Record temper temperature, time, and furnace ID.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 7, instruction: "After cooling, perform hardness test on sample parts per approved plan. Record results on batch certificate.", criticalNote: "Parts failing hardness go to QUARANTINE — do not mix with conforming stock.", warningLevel: "WARNING" },
  ],
  SHOT_BLASTING: [
    { stepNumber: 1, instruction: "Check relative humidity and dew point before starting. If humidity > 85% or dew point margin < 3°C, do not blast.", criticalNote: "", warningLevel: "CAUTION" },
    { stepNumber: 2, instruction: "Check shot media size and hardness. Replace degraded media per maintenance schedule.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 3, instruction: "Set blast pressure to the specified value. Verify with pressure gauge.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 4, instruction: "Load parts and run blast cycle for the specified time. Ensure all surfaces are exposed.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 5, instruction: "Inspect blasted surface against ISO 8501 Sa 2.5 standard pictogram. All surfaces must meet the specified cleanliness grade.", criticalNote: "Parts failing cleanliness must be re-blasted before proceeding.", warningLevel: "CAUTION" },
    { stepNumber: 6, instruction: "Move blasted parts to painting/coating area within 4 hours. Do not leave blasted parts overnight without protective coating.", criticalNote: "", warningLevel: "CAUTION" },
  ],
  FETTLING: [
    { stepNumber: 1, instruction: "Check grinding wheel specification matches the job card requirement. Perform ring test before mounting.", criticalNote: "A cracked wheel can burst. Never skip the ring test.", warningLevel: "WARNING" },
    { stepNumber: 2, instruction: "Check wheel date of manufacture. Resinoid bond wheels must not be used beyond 3 years from manufacture date.", criticalNote: "", warningLevel: "CAUTION" },
    { stepNumber: 3, instruction: "Identify all flash locations on the part. Compare against the flash removal diagram in the work instruction sketch.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 4, instruction: "Grind all parting line flash. Check with your fingernail — there should be no step or burr at the parting line.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 5, instruction: "After flash removal, check the key controlled dimension (specified in characteristics) with the provided gauge.", criticalNote: "Do not grind into the controlled surface. Stop if dimension approaches minimum.", warningLevel: "CAUTION" },
    { stepNumber: 6, instruction: "Visual check: no cracks, tears, or surface damage. Any suspect area to be shown to supervisor before progressing.", criticalNote: "", warningLevel: "INFO" },
  ],
  MACHINING: [
    { stepNumber: 1, instruction: "Load the correct CNC program — verify program name matches the part number on the job card before starting.", criticalNote: "Incorrect program = incorrect features. Always verify.", warningLevel: "WARNING" },
    { stepNumber: 2, instruction: "Set tool offsets. Verify cutting tools against tool list on job card — check insert grade and condition.", criticalNote: "", warningLevel: "CAUTION" },
    { stepNumber: 3, instruction: "Load the part in the fixture. Confirm the part is fully seated and clamped correctly.", criticalNote: "Incorrect fixture loading can cause part ejection or crash.", warningLevel: "WARNING" },
    { stepNumber: 4, instruction: "Run the first-off part at reduced feed rate. Measure all critical dimensions before starting production.", criticalNote: "First-off must be signed off by supervisor before running the batch.", warningLevel: "CAUTION" },
    { stepNumber: 5, instruction: "Run production. Check a part every N pieces (per control plan sample frequency). Record measurements on the production log.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 6, instruction: "If any dimension is approaching a limit, stop and inform supervisor. Do not adjust offsets without supervisor authorisation.", criticalNote: "", warningLevel: "WARNING" },
    { stepNumber: 7, instruction: "After batch completion, place conforming parts in approved container with job card tag attached.", criticalNote: "", warningLevel: "INFO" },
  ],
  INSPECTION: [
    { stepNumber: 1, instruction: "Retrieve the current revision drawing. Check drawing issue status — ensure you are using the latest approved revision.", criticalNote: "Using obsolete drawing is a major non-conformance.", warningLevel: "WARNING" },
    { stepNumber: 2, instruction: "Verify all inspection gauges are within calibration date. Do not use overdue instruments.", criticalNote: "", warningLevel: "CAUTION" },
    { stepNumber: 3, instruction: "Inspect all dimensions on the mandatory checksheet. Measure and record each value — do not estimate.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 4, instruction: "Check surface hardness per the required test method. Record hardness values and test location.", criticalNote: "Parts failing hardness go straight to QUARANTINE.", warningLevel: "WARNING" },
    { stepNumber: 5, instruction: "If NDT is required: perform MPI or liquid penetrant per the approved procedure. Record result.", criticalNote: "", warningLevel: "CAUTION" },
    { stepNumber: 6, instruction: "Attach heat treatment certificate, test certificate, and material certificate to the batch. Verify heat numbers match on all documents.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 7, instruction: "Mark conforming parts with approved OK stamp/tag. Place in finished goods area. Non-conforming parts tagged and quarantined.", criticalNote: "", warningLevel: "CAUTION" },
  ],
  PACKAGING_DISPATCH: [
    { stepNumber: 1, instruction: "Retrieve the sales order / dispatch note from the system. Confirm customer, PO number, part number, and quantity.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 2, instruction: "Count parts into the packing unit. For high quantities, use weigh-count scales. Record actual quantity.", criticalNote: "Do not assume quantity is correct from the previous stage tally.", warningLevel: "CAUTION" },
    { stepNumber: 3, instruction: "Pack parts using the approved dunnage method. Ensure no metal-to-metal contact. Apply VCI paper if required.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 4, instruction: "Print shipping label from ERP system. Verify: part number, heat number, quantity, customer PO number, and delivery address.", criticalNote: "No handwritten labels. Heat number must be on the label.", warningLevel: "CAUTION" },
    { stepNumber: 5, instruction: "Attach all required documents: packing list, test certificates, heat treatment certificate, material test report.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 6, instruction: "Weigh gross package. Record on packing list. Load onto vehicle — confirm vehicle registration and destination with driver.", criticalNote: "", warningLevel: "INFO" },
  ],
  SURFACE_FINISHING: [
    { stepNumber: 1, instruction: "Check bath parameters (pH, temperature, concentration) against specification before starting.", criticalNote: "Out-of-spec bath will cause adhesion failure.", warningLevel: "WARNING" },
    { stepNumber: 2, instruction: "Verify blasted surface is within 4 hours of blasting. Check for any signs of flash rust.", criticalNote: "Do not coat any surface with visible rust or contamination.", warningLevel: "CAUTION" },
    { stepNumber: 3, instruction: "Rack or fixture parts for full surface coverage. Ensure no shielded areas.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 4, instruction: "Apply coating per the specified method. Check wet film thickness with wet film gauge.", criticalNote: "", warningLevel: "INFO" },
    { stepNumber: 5, instruction: "Cure coating per the specified time and temperature. Do not handle parts before full cure.", criticalNote: "", warningLevel: "CAUTION" },
    { stepNumber: 6, instruction: "Measure DFT on the specified number of points per part. Record all values on inspection record.", criticalNote: "Parts below minimum DFT must be re-coated after investigation.", warningLevel: "WARNING" },
    { stepNumber: 7, instruction: "Perform adhesion test on batch sample if required. Record result.", criticalNote: "", warningLevel: "INFO" },
  ],
};

export const STAGE_OPERATION_NAMES: Record<string, string[]> = {
  CUTTING: ["Billet Cutting", "Bar Cropping", "Saw Cut to Length"],
  FORGING: [
    "Billet Inspection (Pre-heat)",
    "Induction Heating",
    "Gas Furnace Heating",
    "Scale Removal / Descaling",
    "Upsetting",
    "Edging",
    "Pre-form / Blocker Forging",
    "Finish Forging",
    "Piercing / Punching",
    "Flash Trimming",
    "Straightening / Coining",
    "Die Forging – First Blow",
    "Die Forging – Finish Blow",
  ],
  HEAT_TREATMENT: [
    "Austenitise & Quench",
    "Tempering",
    "Normalising",
    "Annealing",
    "Stress Relief",
    "Case Hardening / Carburising",
    "Induction Hardening",
  ],
  SHOT_BLASTING: [
    "Shot Blast – Pre-coat",
    "Shot Blast – Post-forge",
    "Shot Blast – Post-heat treat",
  ],
  FETTLING: ["Parting Line Flash Removal", "Gate / Runner Removal", "Deburring", "Edge Rounding"],
  MACHINING: [
    "CNC Turning",
    "CNC Milling",
    "Drilling & Tapping",
    "Boring / Reaming",
    "Cylindrical Grinding",
    "Surface Grinding",
    "Thread Cutting",
    "Honing",
  ],
  SURFACE_FINISHING: [
    "Phosphating",
    "Powder Coating",
    "Liquid Painting",
    "Zinc Plating",
    "Electroless Nickel Plating",
    "Hot-Dip Galvanising",
  ],
  INSPECTION: [
    "Dimensional Inspection – CMM",
    "Dimensional Inspection – Manual",
    "Hardness Testing",
    "MPI / Dye Penetrant",
    "Visual Inspection",
    "Final Inspection & Release",
  ],
  PACKAGING_DISPATCH: ["Count & Pack", "Label & Document", "Load & Dispatch"],
};

export const STAGE_MEASUREMENT_DEVICES: Record<string, string[]> = {
  CUTTING: ["Weighing Scale", "Vernier Calliper", "Steel Rule", "Digital Vernier"],
  FORGING: ["Optical Pyrometer", "Weighing Scale", "Snap Gauge", "Vernier Calliper"],
  HEAT_TREATMENT: [
    "Rockwell Hardness Tester",
    "Brinell Hardness Tester",
    "Thermocouple Logger",
    "Metallographic Section",
  ],
  SHOT_BLASTING: [
    "Surface Comparator (ISO 8501)",
    "Digital Dew Point Meter",
    "Pressure Gauge",
    "Surface Roughness Tester",
  ],
  FETTLING: ["Vernier Calliper", "Go/No-Go Gauge", "Visual + Fingernail Check", "Steel Rule"],
  MACHINING: [
    "CMM",
    "Vernier Calliper",
    "Bore Gauge",
    "Micrometre",
    "Thread Gauge (Go/NoGo)",
    "Surface Roughness Profilometer",
    "Height Gauge",
  ],
  SURFACE_FINISHING: [
    "DFT Gauge (Elcometer)",
    "Wet Film Gauge",
    "pH Meter",
    "Thermometer",
    "Cross-Cut Adhesion Tester",
  ],
  INSPECTION: ["CMM", "Hardness Tester", "MPI Equipment", "Vernier Calliper", "Bore Gauge", "Thread Gauge"],
  PACKAGING_DISPATCH: ["Weighing Scale", "Weigh-Count Scale", "Label Printer Verification"],
};
