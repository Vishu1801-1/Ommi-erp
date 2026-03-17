import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Printer, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import type { MaterialGrade, HeatTreatmentCondition, JominyData, MaterialElement } from "@shared/schema";

type RequiredTests = {
  certType: string;
  chemAnalysis: boolean;
  tensile: boolean;
  impact: boolean;
  impactTemp: string;
  hardness: boolean;
  jominy: boolean;
  ut: boolean;
  mpi: boolean;
  grainSize: boolean;
};

type PrintData = {
  grade: MaterialGrade;
  equivalentGrades: MaterialGrade[];
  heatTreatmentConditions: HeatTreatmentCondition[];
  jominyData: JominyData[];
  requiredTests: RequiredTests | null;
  materialElements: MaterialElement[];
  ceIIW: number | null;
};

function fmt(val: string | number | null | undefined): string {
  if (val === null || val === undefined || val === "") return "-";
  const n = typeof val === "string" ? parseFloat(val) : val;
  if (isNaN(n)) return val.toString();
  return n.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 3 });
}

function fmtDate(d: string | null | undefined): string {
  if (!d) return "-";
  try {
    return format(new Date(d), "d MMMM yyyy");
  } catch {
    return d;
  }
}

export default function TdcPrintPage() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();

  const { data, isLoading, isError } = useQuery<PrintData>({
    queryKey: ["/api/grades", params.id, "tdc-print-data"],
    queryFn: async () => {
      const res = await fetch(`/api/grades/${params.id}/tdc-print-data`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to load TDC data");
      return res.json();
    },
    enabled: !!params.id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen text-muted-foreground">
        Loading TDC…
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex items-center justify-center h-screen text-destructive">
        Failed to load TDC data.
      </div>
    );
  }

  const { grade, equivalentGrades, heatTreatmentConditions, jominyData, requiredTests, materialElements, ceIIW } = data;

  // Prefer OAS material_elements when present; fall back to legacy grade fields
  const oasElems = materialElements ?? [];
  const useOas = oasElems.length > 0;

  // Symbol → full name map for OAS elements
  const elemNames: Record<string, string> = {
    C: "Carbon", Mn: "Manganese", Si: "Silicon", P: "Phosphorus", S: "Sulphur",
    Cr: "Chromium", Ni: "Nickel", Mo: "Molybdenum", V: "Vanadium", W: "Tungsten",
    Co: "Cobalt", Al: "Aluminium", Cu: "Copper", Ti: "Titanium", Nb: "Niobium",
    Zr: "Zirconium", B: "Boron", H: "Hydrogen", N: "Nitrogen", O: "Oxygen",
    Pb: "Lead", As: "Arsenic", Sb: "Antimony", Bi: "Bismuth", Sn: "Tin", Cd: "Cadmium",
  };

  const chemistryElements = useOas
    ? oasElems.map(e => ({
        label: elemNames[e.elementSymbol] ?? e.elementSymbol,
        symbol: e.elementSymbol,
        min: e.minValue,
        max: e.maxValue,
      }))
    : ([
        { label: "Carbon", symbol: "C", min: grade.carbonMin, max: grade.carbonMax },
        { label: "Manganese", symbol: "Mn", min: grade.manganeseMin, max: grade.manganeseMax },
        { label: "Silicon", symbol: "Si", min: grade.siliconMin, max: grade.siliconMax },
        { label: "Sulphur", symbol: "S", min: grade.sulphurMin, max: grade.sulphurMax },
        { label: "Phosphorus", symbol: "P", min: grade.phosphorusMin, max: grade.phosphorusMax },
        { label: "Chromium", symbol: "Cr", min: grade.chromiumMin, max: grade.chromiumMax },
        { label: "Nickel", symbol: "Ni", min: grade.nickelMin, max: grade.nickelMax },
        { label: "Molybdenum", symbol: "Mo", min: grade.molybdenumMin, max: grade.molybdenumMax },
        { label: "Vanadium", symbol: "V", min: grade.vanadiumMin, max: grade.vanadiumMax },
        { label: "Copper", symbol: "Cu", min: grade.copperMin, max: grade.copperMax },
        { label: "Aluminum", symbol: "Al", min: grade.aluminumMin, max: grade.aluminumMax },
        { label: "Titanium", symbol: "Ti", min: grade.titaniumMin, max: grade.titaniumMax },
        { label: "Niobium", symbol: "Nb", min: grade.niobiumMin, max: grade.niobiumMax },
        { label: "Boron", symbol: "B", min: grade.boronMin, max: grade.boronMax },
      ] as { label: string; symbol: string; min: string | null | undefined; max: string | null | undefined }[])
        .filter(el => el.min !== null || el.max !== null);

  return (
    <div className="bg-zinc-100 min-h-screen p-0 md:p-8 flex flex-col items-center">
      {/* No-print Toolbar */}
      <div className="w-full max-w-[210mm] mb-6 flex justify-between items-center no-print">
        <Button
          variant="outline"
          onClick={() => navigate("/grades")}
          className="gap-2"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Grades
        </Button>
        <Button
          onClick={() => window.print()}
          className="bg-[#D97706] hover:bg-[#B45309] text-white gap-2"
          data-testid="button-print"
        >
          <Printer className="w-4 h-4" />
          Print TDC
        </Button>
      </div>

      {/* A4 Document Wrapper */}
      <div className="of-body bg-white shadow-2xl w-[210mm] min-h-[297mm] relative overflow-hidden flex flex-col p-[10mm]">
        {/* Triple Border Decoration */}
        <div className="absolute inset-0 pointer-events-none p-[5mm]">
          <div className="w-full h-full border border-[#D97706]">
            <div className="w-full h-full border border-[#FFF7ED] m-0">
              <div className="w-full h-full border border-[#166534] m-0" />
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="relative z-10 flex flex-col flex-1">
          {/* Header */}
          <header className="bg-[#111827] text-white p-6 flex justify-between items-center mb-8">
            <div className="flex items-center gap-4">
              <div className="bg-white p-2 rounded-sm">
                <img src="/ommi-forge-logo.png" alt="Ommi Forge" className="h-10 w-auto" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">OMMI FORGE PVT. LTD.</h1>
                <p className="text-[10px] text-zinc-400">MALUR, KARNATAKA, INDIA</p>
              </div>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold text-[#D97706]">TECHNICAL DELIVERY CONDITIONS</h2>
              <div className="mt-1">
                <span className="inline-block border border-[#D97706] text-[#D97706] px-2 py-0.5 text-[10px] font-bold rounded-sm">
                  RESTRICTED — METALLURGY
                </span>
              </div>
            </div>
          </header>

          {/* Meta Block */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div className="space-y-4">
              <div>
                <h3 className="text-[#D97706] text-[10px] font-bold uppercase tracking-wider mb-1">
                  Grade Name
                </h3>
                <p className="text-lg font-bold text-[#111827]">{grade.gradeName}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-[#D97706] text-[10px] font-bold uppercase tracking-wider mb-1">
                    Material Type
                  </h3>
                  <p className="text-sm font-medium text-[#111827]">
                    {grade.materialType.replace("_", " ")}
                  </p>
                </div>
                <div>
                  <h3 className="text-[#D97706] text-[10px] font-bold uppercase tracking-wider mb-1">
                    Primary Standard
                  </h3>
                  <p className="text-sm font-medium text-[#111827]">{grade.specification || "-"}</p>
                </div>
              </div>
            </div>

            <div className="bg-zinc-50 border border-zinc-200 p-4 space-y-2">
              <div className="flex justify-between items-center text-[11px] border-b border-zinc-200 pb-1">
                <span className="text-[#D97706] font-bold uppercase">Ommi Grade Code</span>
                <span className="font-mono font-bold text-[#111827]">{grade.gradeCode}</span>
              </div>
              <div className="flex justify-between items-center text-[11px] border-b border-zinc-200 pb-1">
                <span className="text-[#D97706] font-bold uppercase">Reference Standard</span>
                <span className="font-bold text-[#111827]">{grade.specification || "-"}</span>
              </div>
              <div className="flex justify-between items-center text-[11px] border-b border-zinc-200 pb-1">
                <span className="text-[#D97706] font-bold uppercase">Doc No.</span>
                <span className="font-bold text-[#111827]">TDC-{grade.gradeCode}</span>
              </div>
              <div className="flex justify-between items-center text-[11px] border-b border-zinc-200 pb-1">
                <span className="text-[#D97706] font-bold uppercase">Revision</span>
                <span className="font-bold text-[#111827]">01</span>
              </div>
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-[#D97706] font-bold uppercase">Effective Date</span>
                <span className="font-bold text-[#111827]">{fmtDate(new Date().toISOString())}</span>
              </div>
            </div>
          </div>

          <div className="space-y-8 flex-1">
            {/* Identity & Classification */}
            <section>
              <h3 className="of-section-label bg-[#FFF7ED] text-[#D97706] px-3 py-1 text-xs font-bold uppercase tracking-widest border-l-4 border-[#D97706] mb-4">
                Identity & Classification
              </h3>
              <div className="grid grid-cols-3 gap-6 text-[11px]">
                <div>
                  <span className="text-zinc-500 block mb-0.5">Reference Document</span>
                  <span className="font-bold">{grade.referenceDocument || "-"}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block mb-0.5">Legacy/External Code</span>
                  <span className="font-bold">{grade.legacyGradeCode || "-"}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block mb-0.5">Density</span>
                  <span className="font-bold">{fmt(grade.density)} kg/m³</span>
                </div>
              </div>
            </section>

            {/* Equivalent Standards */}
            <section>
              <h3 className="of-section-label bg-[#FFF7ED] text-[#D97706] px-3 py-1 text-xs font-bold uppercase tracking-widest border-l-4 border-[#D97706] mb-4">
                Equivalent Standards
              </h3>
              <div className="grid grid-cols-3 gap-6 text-[11px] mb-4">
                <div><span className="text-zinc-500 block">IS</span><span className="font-bold">{grade.equivalentIS || "-"}</span></div>
                <div><span className="text-zinc-500 block">ASTM</span><span className="font-bold">{grade.equivalentASTM || "-"}</span></div>
                <div><span className="text-zinc-500 block">DIN</span><span className="font-bold">{grade.equivalentDIN || "-"}</span></div>
                <div><span className="text-zinc-500 block">EN</span><span className="font-bold">{grade.equivalentEN || "-"}</span></div>
                <div><span className="text-zinc-500 block">SAE/AISI</span><span className="font-bold">{grade.equivalentSAE || "-"}</span></div>
                <div><span className="text-zinc-500 block">JIS</span><span className="font-bold">{grade.equivalentJIS || "-"}</span></div>
              </div>
              {equivalentGrades.length > 0 && (
                <table className="of-items-table w-full text-[10px] border-collapse">
                  <thead>
                    <tr className="bg-[#111827] text-white">
                      <th className="px-3 py-1.5 text-left border border-zinc-700">Ommi Grade</th>
                      <th className="px-3 py-1.5 text-left border border-zinc-700">Name</th>
                      <th className="px-3 py-1.5 text-left border border-zinc-700">Standard</th>
                    </tr>
                  </thead>
                  <tbody>
                    {equivalentGrades.map((alt, idx) => (
                      <tr key={alt.id} className={idx % 2 === 0 ? "bg-white" : "bg-zinc-50"}>
                        <td className="px-3 py-1.5 border border-zinc-200 font-mono font-bold">{alt.gradeCode}</td>
                        <td className="px-3 py-1.5 border border-zinc-200">{alt.gradeName}</td>
                        <td className="px-3 py-1.5 border border-zinc-200">{alt.specification || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            {/* Chemical Composition */}
            <section>
              <h3 className="of-section-label bg-[#FFF7ED] text-[#D97706] px-3 py-1 text-xs font-bold uppercase tracking-widest border-l-4 border-[#D97706] mb-4">
                Chemical Composition (%)
              </h3>
              {useOas && (
                <p className="text-[9px] text-[#166534] font-medium mb-2">
                  Source: OAS Material Intelligence System — Active elements only
                </p>
              )}
              {chemistryElements.length > 0 ? (
                <table className="of-items-table w-full text-[10px] border-collapse">
                  <thead>
                    <tr className="bg-[#111827] text-white">
                      {chemistryElements.map(el => (
                        <th key={el.symbol} className="px-2 py-1.5 text-center border border-zinc-700">{el.symbol}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {chemistryElements.map((el, i) => (
                        <td key={i} className="px-2 py-2 border border-zinc-200 text-center">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[8px] text-zinc-400">Min</span>
                            <span className="font-bold">{fmt(el.min)}</span>
                            <div className="border-t border-zinc-100 my-0.5" />
                            <span className="text-[8px] text-zinc-400">Max</span>
                            <span className="font-bold">{fmt(el.max)}</span>
                          </div>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              ) : (
                <p className="text-[11px] text-zinc-400 italic">No chemical composition data specified.</p>
              )}

              {/* CE(IIW) from OAS */}
              {ceIIW !== null && ceIIW > 0 && (() => {
                const weldRating = ceIIW <= 0.35 ? "Excellent — no preheat"
                  : ceIIW <= 0.41 ? "Good — preheat may be needed for thick sections"
                  : ceIIW <= 0.45 ? "Fair — preheat 100–150°C recommended"
                  : ceIIW <= 0.6 ? "Limited — preheat 150–250°C required"
                  : "Poor — preheat > 250°C, controlled welding";
                return (
                  <div className="mt-3 bg-zinc-50 border border-zinc-200 p-2 flex items-center gap-8 text-[10px]">
                    <div>
                      <span className="text-zinc-500 block text-[9px] uppercase font-bold">CE (IIW)</span>
                      <span className="font-mono font-bold text-[#111827] text-base">{ceIIW.toFixed(4)}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[9px] uppercase font-bold">Weldability</span>
                      <span className="font-bold text-[#111827]">{weldRating}</span>
                    </div>
                    <div className="text-zinc-400 text-[8px] ml-auto italic">IIW formula: CE = C + Mn/6 + (Cr+Mo+V)/5 + (Ni+Cu)/15</div>
                  </div>
                );
              })()}
            </section>

            {/* Mechanical Properties */}
            <section>
              <h3 className="of-section-label bg-[#FFF7ED] text-[#D97706] px-3 py-1 text-xs font-bold uppercase tracking-widest border-l-4 border-[#D97706] mb-4">
                Mechanical Properties (Typical)
              </h3>
              <div className="grid grid-cols-4 gap-4 text-[11px]">
                <div className="bg-zinc-50 p-2 border-l-2 border-zinc-300">
                  <span className="text-zinc-500 block text-[9px]">Tensile Strength (MPa)</span>
                  <span className="font-bold">{fmt(grade.tensileStrengthMin)} - {fmt(grade.tensileStrengthMax)}</span>
                </div>
                <div className="bg-zinc-50 p-2 border-l-2 border-zinc-300">
                  <span className="text-zinc-500 block text-[9px]">Yield Strength (MPa)</span>
                  <span className="font-bold">{fmt(grade.yieldStrengthMin)} - {fmt(grade.yieldStrengthMax)}</span>
                </div>
                <div className="bg-zinc-50 p-2 border-l-2 border-zinc-300">
                  <span className="text-zinc-500 block text-[9px]">Elongation (%)</span>
                  <span className="font-bold">{fmt(grade.elongationMin)} - {fmt(grade.elongationMax)}</span>
                </div>
                <div className="bg-zinc-50 p-2 border-l-2 border-zinc-300">
                  <span className="text-zinc-500 block text-[9px]">Hardness</span>
                  <span className="font-bold">{fmt(grade.hardnessMin)} - {fmt(grade.hardnessMax)} {grade.hardnessScale}</span>
                </div>
              </div>
            </section>

            {/* Required Tests & Certification */}
            <section>
              <h3 className="of-section-label bg-[#FFF7ED] text-[#D97706] px-3 py-1 text-xs font-bold uppercase tracking-widest border-l-4 border-[#D97706] mb-4">
                Required Tests & Certification
              </h3>
              {requiredTests ? (
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[11px] border-b border-zinc-100 pb-1">
                      <span>Certificate Type per EN 10204</span>
                      <span className="font-bold">{requiredTests.certType || "-"}</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px] border-b border-zinc-100 pb-1">
                      <span>Chemical Analysis Required</span>
                      <span className="font-bold text-[#166534]">{requiredTests.chemAnalysis ? "YES" : "NO"}</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px] border-b border-zinc-100 pb-1">
                      <span>Tensile Test Required</span>
                      <span className="font-bold text-[#166534]">{requiredTests.tensile ? "YES" : "NO"}</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px]">
                      <span>Hardness Mapping Required</span>
                      <span className="font-bold text-[#166534]">{requiredTests.hardness ? "YES" : "NO"}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[11px] border-b border-zinc-100 pb-1">
                      <span>Impact Test Required</span>
                      <span className="font-bold">{requiredTests.impact ? `YES (@ ${requiredTests.impactTemp})` : "NO"}</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px] border-b border-zinc-100 pb-1">
                      <span>NDT (UT/MPI) Required</span>
                      <span className="font-bold">{requiredTests.ut || requiredTests.mpi ? "YES" : "NO"}</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px] border-b border-zinc-100 pb-1">
                      <span>Grain Size Verification</span>
                      <span className="font-bold">{requiredTests.grainSize ? "YES" : "NO"}</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px]">
                      <span>Jominy Hardenability</span>
                      <span className="font-bold">{requiredTests.jominy ? "YES" : "NO"}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-zinc-400 italic">No test requirements specified for this grade.</p>
              )}
            </section>

            {/* Heat Treatment Requirements */}
            <section>
              <h3 className="of-section-label bg-[#FFF7ED] text-[#D97706] px-3 py-1 text-xs font-bold uppercase tracking-widest border-l-4 border-[#D97706] mb-4">
                Heat Treatment Requirements
              </h3>
              <div className="grid grid-cols-4 gap-4 text-[10px] mb-6">
                <div className="bg-zinc-50 p-2">
                  <span className="text-zinc-500 block text-[9px]">Normalizing</span>
                  <span className="font-bold">{grade.normalizingTemp ? `${grade.normalizingTemp}°C` : "-"}</span>
                </div>
                <div className="bg-zinc-50 p-2">
                  <span className="text-zinc-500 block text-[9px]">Hardening</span>
                  <span className="font-bold">{grade.hardeningTempMin ? `${grade.hardeningTempMin}-${grade.hardeningTempMax}°C` : "-"}</span>
                </div>
                <div className="bg-zinc-50 p-2">
                  <span className="text-zinc-500 block text-[9px]">Quench Medium</span>
                  <span className="font-bold uppercase">{grade.quenchingMedium || "-"}</span>
                </div>
                <div className="bg-zinc-50 p-2">
                  <span className="text-zinc-500 block text-[9px]">Annealing</span>
                  <span className="font-bold">{grade.annealingTemp ? `${grade.annealingTemp}°C` : "-"}</span>
                </div>
              </div>
              
              {heatTreatmentConditions.length > 0 && (
                <div className="space-y-4">
                  <p className="text-[10px] font-bold text-zinc-600 uppercase">HT Process Window:</p>
                  <table className="of-items-table w-full text-[9px] border-collapse">
                    <thead>
                      <tr className="bg-[#111827] text-white">
                        <th className="px-2 py-1 text-left border border-zinc-700">Condition</th>
                        <th className="px-2 py-1 text-center border border-zinc-700">Austenitizing</th>
                        <th className="px-2 py-1 text-center border border-zinc-700">Quench</th>
                        <th className="px-2 py-1 text-center border border-zinc-700">Tempering</th>
                        <th className="px-2 py-1 text-center border border-zinc-700">Target Hardness</th>
                      </tr>
                    </thead>
                    <tbody>
                      {heatTreatmentConditions.map((ht, idx) => (
                        <tr key={ht.id} className={idx % 2 === 0 ? "bg-white" : "bg-zinc-50"}>
                          <td className="px-2 py-1 border border-zinc-200 font-bold">{ht.conditionName}</td>
                          <td className="px-2 py-1 border border-zinc-200 text-center">{ht.austenitizingTemp ? `${ht.austenitizingTemp}°C` : "-"}</td>
                          <td className="px-2 py-1 border border-zinc-200 text-center uppercase">{ht.quenchingMedium || "-"}</td>
                          <td className="px-2 py-1 border border-zinc-200 text-center">{ht.temperingTemp ? `${ht.temperingTemp}°C (${ht.temperingTime}h)` : "-"}</td>
                          <td className="px-2 py-1 border border-zinc-200 text-center font-bold">{ht.hardnessMin}-{ht.hardnessMax} {ht.hardnessScale}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Notes */}
            {grade.notes && (
              <section>
                <h3 className="of-section-label bg-[#FFF7ED] text-[#D97706] px-3 py-1 text-xs font-bold uppercase tracking-widest border-l-4 border-[#D97706] mb-2">
                  Notes
                </h3>
                <div className="text-[10px] text-zinc-700 leading-relaxed whitespace-pre-line p-2 bg-zinc-50 italic">
                  {grade.notes}
                </div>
              </section>
            )}
          </div>

          {/* Footer */}
          <footer className="mt-12 pt-8 border-t border-zinc-200 bg-[#111827] text-white p-6 -mx-[10mm] -mb-[10mm]">
            <div className="flex justify-between items-end">
              <div className="text-[9px] space-y-1 text-zinc-400">
                <p className="font-bold text-white uppercase mb-1">Ommi Forge Pvt. Ltd.</p>
                <p>Factory: Plot No. 67-B, KIADB Industrial Area, Malur-563130, Karnataka</p>
                <p>Email: metallurgy@ommiforge.com | Web: www.ommiforge.com</p>
                <p className="mt-4 pt-4 border-t border-zinc-800 italic">
                  RESTRICTED DOCUMENT: This Technical Delivery Condition is the property of Ommi Forge Pvt. Ltd. 
                  Unauthorized reproduction or distribution is prohibited.
                </p>
              </div>
              <div className="text-right">
                <div className="mb-4">
                  <p className="text-[10px] font-bold text-zinc-400 uppercase mb-8">Authorised Signatory</p>
                  <div className="border-t border-zinc-500 w-48 ml-auto pt-1">
                    <p className="text-[10px] font-bold">Metallurgy Department</p>
                  </div>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        
        @media print {
          @page {
            size: A4;
            margin: 0;
          }
          body {
            background: white !important;
            padding: 0 !important;
          }
          .no-print {
            display: none !important;
          }
          .of-body {
            box-shadow: none !important;
            margin: 0 !important;
            width: 210mm !important;
            min-height: 297mm !important;
            page-break-after: always;
          }
        }

        .of-body {
          font-family: 'Poppins', sans-serif;
          color: #111827;
        }

        h1, h2, h3, h4 {
          font-family: 'Poppins', sans-serif;
        }

        .of-items-table th {
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          font-size: 9px;
        }

        .of-section-label {
          border-radius: 2px;
        }
      `}} />
    </div>
  );
}
