import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertTriangle, ClipboardCheck, FileText, FileCheck, Shield } from "lucide-react";
import { SectionHeader, SwitchRow } from "@/components/form-fields";

const QUALITY_TESTS = [
  { key: "testing", label: "Testing" },
  { key: "annex_a_test_piece", label: "Annex A Test Piece" },
  { key: "brinell_hardness", label: "Brinell Hardness" },
  { key: "chemical_carbon", label: "Chemical Carbon" },
  { key: "chemical_ss", label: "Chemical SS" },
  { key: "cmm", label: "CMM" },
  { key: "critical_dimensional", label: "Critical Dimensional" },
  { key: "decarb", label: "Decarb" },
  { key: "general_dimensional", label: "General Dimensional" },
  { key: "grain_flow", label: "Grain Flow" },
  { key: "grain_size", label: "Grain Size" },
  { key: "igct", label: "IGCT" },
  { key: "impact", label: "Impact" },
  { key: "inclusion", label: "Inclusion" },
  { key: "macro", label: "Macro" },
  { key: "mass", label: "Mass" },
  { key: "mpi_inhouse", label: "MPI (Inhouse)" },
  { key: "mpi_outsourcing", label: "MPI (Outsourcing)" },
  { key: "roughness", label: "Roughness" },
  { key: "tensile", label: "Tensile" },
  { key: "tensile_200deg", label: "Tensile >200Deg" },
  { key: "ut_inhouse", label: "UT (Inhouse)" },
  { key: "ut_outsourcing", label: "UT (Outsourcing)" },
  { key: "visual_inspection", label: "Visual Inspection" },
  { key: "hardenability", label: "Hardenability" },
  { key: "micro_structure", label: "Micro Structure" },
] as const;

type TestFieldDef = { key: string; label: string; type: 'text' | 'select'; placeholder?: string; options?: {value: string; label: string}[] };

function getTestParameterFields(testKey: string): TestFieldDef[] {
  switch (testKey) {
    case 'brinell_hardness':
      return [
        { key: 'min', label: 'Min Value', type: 'text' },
        { key: 'max', label: 'Max Value', type: 'text' },
        { key: 'unit', label: 'Unit', type: 'select', options: [{value:'HBW',label:'HBW'},{value:'HRC',label:'HRC'},{value:'HRB',label:'HRB'},{value:'HV',label:'HV'}] },
        { key: 'load', label: 'Load', type: 'text', placeholder: 'kgf' },
        { key: 'ballDiameter', label: 'Ball Diameter', type: 'text', placeholder: 'mm' },
      ];
    case 'hardenability':
      return [
        { key: 'min', label: 'Min Value', type: 'text' },
        { key: 'max', label: 'Max Value', type: 'text' },
        { key: 'unit', label: 'Unit', type: 'select', options: [{value:'HBW',label:'HBW'},{value:'HRC',label:'HRC'},{value:'HRB',label:'HRB'},{value:'HV',label:'HV'}] },
        { key: 'load', label: 'Load', type: 'text', placeholder: 'kgf' },
      ];
    case 'tensile':
    case 'tensile_200deg':
      return [
        { key: 'utsMin', label: 'Min UTS', type: 'text', placeholder: 'MPa' },
        { key: 'utsMax', label: 'Max UTS', type: 'text', placeholder: 'MPa' },
        { key: 'yieldMin', label: 'Min Yield', type: 'text', placeholder: 'MPa' },
        { key: 'elongationMin', label: 'Min Elongation', type: 'text', placeholder: '%' },
        { key: 'raMin', label: 'Min RA', type: 'text', placeholder: '%' },
      ];
    case 'impact':
      return [
        { key: 'minValue', label: 'Min Value', type: 'text', placeholder: 'J' },
        { key: 'unit', label: 'Unit', type: 'select', options: [{value:'JOULES',label:'Joules'},{value:'FT_LBS',label:'ft-lbs'}] },
        { key: 'testTemp', label: 'Test Temperature', type: 'text', placeholder: '\u00B0C' },
        { key: 'specimenSize', label: 'Specimen Size', type: 'select', options: [{value:'10x10',label:'10x10'},{value:'7.5x10',label:'7.5x10'},{value:'5x10',label:'5x10'},{value:'2.5x10',label:'2.5x10'}] },
      ];
    case 'mpi_inhouse':
    case 'mpi_outsourcing':
      return [
        { key: 'method', label: 'Method', type: 'select', options: [{value:'WET_FLUORESCENT',label:'Wet Fluorescent'},{value:'WET_VISIBLE',label:'Wet Visible'},{value:'DRY_POWDER',label:'Dry Powder'}] },
        { key: 'currentType', label: 'Current Type', type: 'select', options: [{value:'AC',label:'AC'},{value:'DC',label:'DC'},{value:'HWDC',label:'HWDC'}] },
        { key: 'acceptanceCriteria', label: 'Acceptance Criteria', type: 'text' },
      ];
    case 'ut_inhouse':
    case 'ut_outsourcing':
      return [
        { key: 'method', label: 'Method', type: 'select', options: [{value:'CONTACT',label:'Contact'},{value:'IMMERSION',label:'Immersion'}] },
        { key: 'probeType', label: 'Probe Type', type: 'text' },
        { key: 'minDefectSize', label: 'Min Defect Size', type: 'text', placeholder: 'mm' },
        { key: 'acceptanceLevel', label: 'Acceptance Level', type: 'text' },
      ];
    case 'grain_size':
      return [
        { key: 'minAstm', label: 'Min ASTM Number', type: 'text' },
        { key: 'maxAstm', label: 'Max ASTM Number', type: 'text' },
      ];
    case 'grain_flow':
      return [
        { key: 'acceptanceCriteria', label: 'Acceptance Criteria', type: 'text' },
      ];
    case 'macro':
    case 'micro_structure':
      return [
        { key: 'acceptanceCriteria', label: 'Acceptance Criteria', type: 'text' },
        { key: 'etchSolution', label: 'Etch Solution', type: 'text' },
      ];
    case 'decarb':
      return [
        { key: 'maxDepth', label: 'Max Depth', type: 'text', placeholder: 'mm' },
        { key: 'method', label: 'Method', type: 'select', options: [{value:'MICRO',label:'Micro'},{value:'HARDNESS',label:'Hardness'}] },
      ];
    case 'inclusion':
      return [
        { key: 'standard', label: 'Standard', type: 'text', placeholder: 'e.g., ASTM E45' },
        { key: 'method', label: 'Method', type: 'select', options: [{value:'A',label:'A'},{value:'B',label:'B'},{value:'C',label:'C'},{value:'D',label:'D'}] },
        { key: 'maxRating', label: 'Max Rating', type: 'text' },
      ];
    case 'roughness':
      return [
        { key: 'maxRa', label: 'Max Ra', type: 'text', placeholder: '\u03BCm' },
        { key: 'maxRz', label: 'Max Rz', type: 'text', placeholder: '\u03BCm' },
      ];
    case 'critical_dimensional':
    case 'general_dimensional':
    case 'cmm':
      return [
        { key: 'toleranceClass', label: 'Tolerance Class', type: 'text' },
        { key: 'gaugeType', label: 'Gauge Type', type: 'text' },
      ];
    case 'mass':
      return [
        { key: 'minWeight', label: 'Min Weight', type: 'text', placeholder: 'kg' },
        { key: 'maxWeight', label: 'Max Weight', type: 'text', placeholder: 'kg' },
      ];
    case 'igct':
      return [
        { key: 'method', label: 'Method', type: 'text' },
        { key: 'acceptanceCriteria', label: 'Acceptance Criteria', type: 'text' },
      ];
    default:
      return [];
  }
}

interface ProductQualityPanelProps {
  formData: any;
  setFormData: (data: any) => void;
  isReadOnly: boolean;
  updateTestParam: (testKey: string, fieldKey: string, value: string) => void;
}

export function ProductQualityPanel({ formData, setFormData, isReadOnly, updateTestParam }: ProductQualityPanelProps) {
  return (
    <div className="space-y-6">
      <SectionHeader icon={ClipboardCheck} title="Quality Parameters" />
      <div className="space-y-2">
        <Label>Manufacturing Notes</Label>
        <Textarea
          value={formData.manufacturingNotes}
          onChange={(e) => setFormData({ ...formData, manufacturingNotes: e.target.value })}
          rows={3}
          data-testid="textarea-manufacturing-notes"
        />
      </div>
      <div className="space-y-2">
        <Label>Quality Notes</Label>
        <Textarea
          value={formData.qualityNotes}
          onChange={(e) => setFormData({ ...formData, qualityNotes: e.target.value })}
          rows={3}
          data-testid="textarea-quality-notes"
        />
      </div>

      <SectionHeader icon={Shield} title="Testing Requirements" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {QUALITY_TESTS.map((test) => {
          const isEnabled = (formData.qualityTests || []).includes(test.key);
          return (
            <Card key={test.key}>
              <CardContent className="p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id={`test-${test.key}`}
                    checked={isEnabled}
                    onCheckedChange={(checked) => {
                      const tests = formData.qualityTests || [];
                      if (checked) {
                        setFormData({ ...formData, qualityTests: [...tests, test.key] });
                      } else {
                        setFormData({ ...formData, qualityTests: tests.filter((t: string) => t !== test.key) });
                      }
                    }}
                    disabled={isReadOnly}
                    data-testid={`checkbox-test-${test.key}`}
                  />
                  <Label htmlFor={`test-${test.key}`} className="text-sm cursor-pointer flex-1">{test.label}</Label>
                </div>
                {isEnabled && (
                  <div className="pl-6">
                    <Label className="text-xs text-muted-foreground">Acceptance Standard</Label>
                    <Select
                      value={(formData.testStandards || {} as Record<string, string>)[test.key] || ""}
                      onValueChange={(v) => {
                        const standards = { ...(formData.testStandards || {}), [test.key]: v };
                        setFormData({ ...formData, testStandards: standards });
                      }}
                      disabled={isReadOnly}
                    >
                      <SelectTrigger data-testid={`select-standard-${test.key}`}>
                        <SelectValue placeholder="Select standard" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ASTM">ASTM</SelectItem>
                        <SelectItem value="ISO">ISO</SelectItem>
                        <SelectItem value="EN">EN</SelectItem>
                        <SelectItem value="DIN">DIN</SelectItem>
                        <SelectItem value="JIS">JIS</SelectItem>
                        <SelectItem value="BS">BS</SelectItem>
                        <SelectItem value="IS">IS (Indian Standard)</SelectItem>
                        <SelectItem value="CUSTOMER">Customer Specific</SelectItem>
                      </SelectContent>
                    </Select>
                    {(() => {
                      const fields = getTestParameterFields(test.key);
                      if (fields.length === 0) return null;
                      const params = formData.testParameters?.[test.key] || {};
                      return (
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          {fields.map((field) => (
                            <div key={field.key} className="space-y-1">
                              <Label className="text-xs text-muted-foreground">{field.label}</Label>
                              {field.type === 'select' ? (
                                <Select
                                  value={params[field.key] || ""}
                                  onValueChange={(v) => updateTestParam(test.key, field.key, v)}
                                  disabled={isReadOnly}
                                >
                                  <SelectTrigger data-testid={`select-param-${test.key}-${field.key}`}>
                                    <SelectValue placeholder="Select" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {field.options!.map((opt) => (
                                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              ) : (
                                <Input
                                  value={params[field.key] || ""}
                                  onChange={(e) => updateTestParam(test.key, field.key, e.target.value)}
                                  placeholder={field.placeholder}
                                  disabled={isReadOnly}
                                  data-testid={`input-param-${test.key}-${field.key}`}
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <SectionHeader icon={FileText} title="Certifications" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>EN10204 Type</Label>
          <Select value={formData.en10204Type || ""} onValueChange={(v) => setFormData({ ...formData, en10204Type: v })}>
            <SelectTrigger data-testid="select-en10204-type">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2.1">2.1 - Declaration of compliance</SelectItem>
              <SelectItem value="2.2">2.2 - Test report</SelectItem>
              <SelectItem value="3.1">3.1 - Inspection certificate</SelectItem>
              <SelectItem value="3.2">3.2 - Inspection certificate (independent)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <SwitchRow id="cocRequired" label="Certificate of Conformance Required" checked={formData.cocRequired || false} onCheckedChange={(checked) => setFormData({ ...formData, cocRequired: !!checked })} data-testid="switch-coc-required" />
      </div>

      <SectionHeader icon={FileCheck} title="Required Documents" />
      {formData.requiredDocuments.length === 0 && !isReadOnly && (
        <div className="flex items-center gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 text-sm" data-testid="warning-no-documents">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>No documents selected. Select at least one required document for quality compliance.</span>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {[
          { key: "mill_tc", label: "Mill Test Certificate (Mill TC)" },
          { key: "lab_tc", label: "Lab Test Certificate (Lab TC)" },
          { key: "en10204", label: "Inspection Certificate (EN 10204)" },
          { key: "tensile_report", label: "Tensile Test Report" },
          { key: "impact_report", label: "Impact Test Report" },
          { key: "hardness_report", label: "Hardness Test Report" },
          { key: "chemical_analysis", label: "Chemical Analysis Report" },
          { key: "ultrasonic_report", label: "Ultrasonic Test Report" },
          { key: "mpi_report", label: "Magnetic Particle Inspection Report" },
          { key: "dimensional_report", label: "Dimensional Inspection Report" },
          { key: "heat_treatment_cert", label: "Heat Treatment Certificate" },
          { key: "material_traceability", label: "Material Traceability Certificate" },
        ].map((doc) => (
          <div key={doc.key} className="flex items-center gap-2 p-2 rounded-md border">
            <Checkbox
              id={`doc-${doc.key}`}
              checked={formData.requiredDocuments.includes(doc.key)}
              onCheckedChange={(checked) => {
                if (checked) {
                  setFormData({ ...formData, requiredDocuments: [...formData.requiredDocuments, doc.key] });
                } else {
                  setFormData({ ...formData, requiredDocuments: formData.requiredDocuments.filter((d: string) => d !== doc.key) });
                }
              }}
              disabled={isReadOnly}
              data-testid={`checkbox-doc-${doc.key}`}
            />
            <Label htmlFor={`doc-${doc.key}`} className="text-sm cursor-pointer flex-1">{doc.label}</Label>
          </div>
        ))}
      </div>

      <SectionHeader icon={FileText} title="Documentation Links" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Technical Spec URL</Label>
          <Input type="url" placeholder="https://..." value={formData.technicalSpecUrl} onChange={(e) => setFormData({ ...formData, technicalSpecUrl: e.target.value })} data-testid="input-tech-spec-url" />
        </div>
        <div className="space-y-2">
          <Label>Drawing URL</Label>
          <Input type="url" placeholder="https://..." value={formData.drawingUrl} onChange={(e) => setFormData({ ...formData, drawingUrl: e.target.value })} data-testid="input-drawing-url" />
        </div>
        <div className="space-y-2">
          <Label>Process Sheet URL</Label>
          <Input type="url" placeholder="https://..." value={formData.processSheetUrl} onChange={(e) => setFormData({ ...formData, processSheetUrl: e.target.value })} data-testid="input-process-sheet-url" />
        </div>
      </div>

      <SectionHeader icon={FileText} title="Process Notes" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Process Note 1</Label>
          <Textarea value={formData.processNote1} onChange={(e) => setFormData({ ...formData, processNote1: e.target.value })} data-testid="input-process-note-1" />
        </div>
        <div className="space-y-2">
          <Label>Process Note 2</Label>
          <Textarea value={formData.processNote2} onChange={(e) => setFormData({ ...formData, processNote2: e.target.value })} data-testid="input-process-note-2" />
        </div>
        <div className="space-y-2">
          <Label>Process Note 3</Label>
          <Textarea value={formData.processNote3} onChange={(e) => setFormData({ ...formData, processNote3: e.target.value })} data-testid="input-process-note-3" />
        </div>
      </div>
    </div>
  );
}
