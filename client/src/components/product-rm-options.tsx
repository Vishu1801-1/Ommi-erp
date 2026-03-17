import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SectionHeader, SwitchRow } from "@/components/form-fields";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type ProductRmOption } from "@shared/schema";
import { Plus, Trash2, ChevronDown, ChevronRight, Star, Save } from "lucide-react";

const ALL_LABELS = ["A", "B", "C"];
const BAR_SHAPES = ["ROUND", "SQUARE", "HEX", "FLAT", "TUBE"];

interface RmOptionsTabProps {
  productId: string;
  isReadOnly: boolean;
}

function getDefaultFormData(): Partial<ProductRmOption> {
  return {
    barShape: "",
    barDiameter: null,
    barWidth: null,
    barThickness: null,
    barLength: null,
    cutLength: null,
    cutWeight: null,
    cutWeightTolerance: null,
    piecesPerBar: null,
    yieldPercent: null,
    cuttingLossPercent: null,
    costPerKg: null,
    estimatedCostPerPiece: null,
    supplierNotes: "",
    incomingInspectionRequired: true,
    chemistryCheckRequired: true,
    surfaceCheckRequired: true,
    dimensionalCheckRequired: true,
    heatNumberTraceability: true,
    isPreferred: false,
  };
}

function toFormData(option: ProductRmOption): Partial<ProductRmOption> {
  return { ...option };
}

function RmOptionCard({
  option,
  productId,
  isReadOnly,
}: {
  option: ProductRmOption;
  productId: string;
  isReadOnly: boolean;
}) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<ProductRmOption>>(() => toFormData(option));

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<ProductRmOption>) => {
      const res = await apiRequest("PATCH", `/api/products/${productId}/rm-options/${option.id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products', productId, 'rm-options'] });
      toast({ title: "RM Option updated" });
    },
    onError: (error: Error) => {
      toast({ title: "Error updating RM Option", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/products/${productId}/rm-options/${option.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products', productId, 'rm-options'] });
      toast({ title: "RM Option deleted" });
    },
    onError: (error: Error) => {
      toast({ title: "Error deleting RM Option", description: error.message, variant: "destructive" });
    },
  });

  const setPreferredMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", `/api/products/${productId}/rm-options/${option.id}`, { isPreferred: true });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products', productId, 'rm-options'] });
      toast({ title: `Option ${option.optionLabel} set as preferred` });
    },
    onError: (error: Error) => {
      toast({ title: "Error setting preferred", description: error.message, variant: "destructive" });
    },
  });

  const setField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const setNumericField = (field: string, raw: string) => {
    setField(field, raw === "" ? null : raw);
  };

  const handleSave = () => {
    const { id, productId: _pid, optionLabel, createdAt, sortOrder, approvedSupplierIds, ...payload } = formData as any;
    updateMutation.mutate(payload);
  };

  const barShape = formData.barShape || "";
  const showDiameter = barShape === "ROUND" || barShape === "HEX";
  const showWidth = barShape === "FLAT" || barShape === "SQUARE";
  const showThickness = barShape === "FLAT";

  return (
    <Card data-testid={`card-rm-option-${option.optionLabel}`}>
      <CardHeader 
        className="flex flex-row items-center justify-between gap-2 space-y-0 cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2 flex-wrap">
          {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          <CardTitle className="text-base" data-testid={`text-option-label-${option.optionLabel}`}>
            Option {option.optionLabel}
          </CardTitle>
          {option.barShape && (
            <Badge variant="outline" data-testid={`badge-bar-shape-${option.optionLabel}`}>
              {option.barShape}
            </Badge>
          )}
          {option.barDiameter && <span className="text-sm text-muted-foreground">D{option.barDiameter}mm</span>}
          {option.barWidth && <span className="text-sm text-muted-foreground">W{option.barWidth}mm</span>}
          {option.cutWeight && <span className="text-sm text-muted-foreground">{option.cutWeight}kg</span>}
          {option.isPreferred && (
            <Badge variant="default" data-testid={`badge-preferred-${option.optionLabel}`}>
              <Star className="h-3 w-3 mr-1" /> Preferred
            </Badge>
          )}
        </div>
        {!isReadOnly && (
          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              data-testid={`button-delete-rm-option-${option.optionLabel}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      </CardHeader>
      {isOpen && (
        <CardContent className="space-y-6">
            <div>
              <SectionHeader title="Bar Specification" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Label>Bar Shape</Label>
                  <Select
                    value={barShape}
                    onValueChange={(v) => setField("barShape", v)}
                    disabled={isReadOnly}
                  >
                    <SelectTrigger data-testid={`select-bar-shape-${option.optionLabel}`}>
                      <SelectValue placeholder="Select shape" />
                    </SelectTrigger>
                    <SelectContent>
                      {BAR_SHAPES.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {showDiameter && (
                  <div>
                    <Label>Bar Diameter mm</Label>
                    <Input
                      type="number"
                      value={formData.barDiameter ?? ""}
                      onChange={(e) => setNumericField("barDiameter", e.target.value)}
                      disabled={isReadOnly}
                      data-testid={`input-bar-diameter-${option.optionLabel}`}
                    />
                  </div>
                )}
                {showWidth && (
                  <div>
                    <Label>Bar Width mm</Label>
                    <Input
                      type="number"
                      value={formData.barWidth ?? ""}
                      onChange={(e) => setNumericField("barWidth", e.target.value)}
                      disabled={isReadOnly}
                      data-testid={`input-bar-width-${option.optionLabel}`}
                    />
                  </div>
                )}
                {showThickness && (
                  <div>
                    <Label>Bar Thickness mm</Label>
                    <Input
                      type="number"
                      value={formData.barThickness ?? ""}
                      onChange={(e) => setNumericField("barThickness", e.target.value)}
                      disabled={isReadOnly}
                      data-testid={`input-bar-thickness-${option.optionLabel}`}
                    />
                  </div>
                )}
                <div>
                  <Label>Bar Length mm</Label>
                  <Input
                    type="number"
                    value={formData.barLength ?? ""}
                    onChange={(e) => setNumericField("barLength", e.target.value)}
                    disabled={isReadOnly}
                    data-testid={`input-bar-length-${option.optionLabel}`}
                  />
                </div>
              </div>
            </div>

            <div>
              <SectionHeader title="Cut Piece" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Label>Cut Length mm</Label>
                  <Input
                    type="number"
                    value={formData.cutLength ?? ""}
                    onChange={(e) => setNumericField("cutLength", e.target.value)}
                    disabled={isReadOnly}
                    data-testid={`input-cut-length-${option.optionLabel}`}
                  />
                </div>
                <div>
                  <Label>Cut Weight kg</Label>
                  <Input
                    type="number"
                    value={formData.cutWeight ?? ""}
                    onChange={(e) => setNumericField("cutWeight", e.target.value)}
                    disabled={isReadOnly}
                    data-testid={`input-cut-weight-${option.optionLabel}`}
                  />
                </div>
                <div>
                  <Label>Cut Weight Tolerance ± kg</Label>
                  <Input
                    type="number"
                    value={formData.cutWeightTolerance ?? ""}
                    onChange={(e) => setNumericField("cutWeightTolerance", e.target.value)}
                    disabled={isReadOnly}
                    data-testid={`input-cut-weight-tolerance-${option.optionLabel}`}
                  />
                </div>
                <div>
                  <Label>Pieces Per Bar</Label>
                  <Input
                    type="number"
                    value={formData.piecesPerBar ?? ""}
                    onChange={(e) => setNumericField("piecesPerBar", e.target.value)}
                    disabled={isReadOnly}
                    data-testid={`input-pieces-per-bar-${option.optionLabel}`}
                  />
                </div>
              </div>
            </div>

            <div>
              <SectionHeader title="Yield & Cost" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Label>Yield %</Label>
                  <Input
                    type="number"
                    value={formData.yieldPercent ?? ""}
                    onChange={(e) => setNumericField("yieldPercent", e.target.value)}
                    disabled={isReadOnly}
                    data-testid={`input-yield-percent-${option.optionLabel}`}
                  />
                </div>
                <div>
                  <Label>Cutting Loss %</Label>
                  <Input
                    type="number"
                    value={formData.cuttingLossPercent ?? ""}
                    onChange={(e) => setNumericField("cuttingLossPercent", e.target.value)}
                    disabled={isReadOnly}
                    data-testid={`input-cutting-loss-${option.optionLabel}`}
                  />
                </div>
                <div>
                  <Label>Cost per kg INR</Label>
                  <Input
                    type="number"
                    value={formData.costPerKg ?? ""}
                    onChange={(e) => setNumericField("costPerKg", e.target.value)}
                    disabled={isReadOnly}
                    data-testid={`input-cost-per-kg-${option.optionLabel}`}
                  />
                </div>
                <div>
                  <Label>Estimated Cost per Piece INR</Label>
                  <Input
                    type="number"
                    value={formData.estimatedCostPerPiece ?? ""}
                    onChange={(e) => setNumericField("estimatedCostPerPiece", e.target.value)}
                    disabled={isReadOnly}
                    data-testid={`input-estimated-cost-${option.optionLabel}`}
                  />
                </div>
              </div>
            </div>

            <div>
              <SectionHeader title="Supplier" />
              <Textarea
                value={formData.supplierNotes ?? ""}
                onChange={(e) => setField("supplierNotes", e.target.value)}
                disabled={isReadOnly}
                placeholder="Supplier notes..."
                data-testid={`textarea-supplier-notes-${option.optionLabel}`}
              />
            </div>

            <div>
              <SectionHeader title="Incoming Inspection" />
              <div className="space-y-3">
                <SwitchRow
                  label="Incoming Inspection Required"
                  checked={formData.incomingInspectionRequired ?? true}
                  onChange={(v) => setField("incomingInspectionRequired", v)}
                  disabled={isReadOnly}
                  testId={`switch-incoming-inspection-${option.optionLabel}`}
                />
                <SwitchRow
                  label="Chemistry Check Required"
                  checked={formData.chemistryCheckRequired ?? true}
                  onChange={(v) => setField("chemistryCheckRequired", v)}
                  disabled={isReadOnly}
                  testId={`switch-chemistry-check-${option.optionLabel}`}
                />
                <SwitchRow
                  label="Surface Check Required"
                  checked={formData.surfaceCheckRequired ?? true}
                  onChange={(v) => setField("surfaceCheckRequired", v)}
                  disabled={isReadOnly}
                  testId={`switch-surface-check-${option.optionLabel}`}
                />
                <SwitchRow
                  label="Dimensional Check Required"
                  checked={formData.dimensionalCheckRequired ?? true}
                  onChange={(v) => setField("dimensionalCheckRequired", v)}
                  disabled={isReadOnly}
                  testId={`switch-dimensional-check-${option.optionLabel}`}
                />
                <SwitchRow
                  label="Heat Number Traceability"
                  checked={formData.heatNumberTraceability ?? true}
                  onChange={(v) => setField("heatNumberTraceability", v)}
                  disabled={isReadOnly}
                  testId={`switch-heat-number-${option.optionLabel}`}
                />
              </div>
            </div>

            <div>
              <SectionHeader title="Preferred" />
              <SwitchRow
                label="Is Preferred"
                checked={formData.isPreferred ?? false}
                onChange={(v) => {
                  if (v) {
                    setPreferredMutation.mutate();
                  } else {
                    setField("isPreferred", false);
                  }
                }}
                disabled={isReadOnly}
                testId={`switch-is-preferred-${option.optionLabel}`}
              />
            </div>

            {!isReadOnly && (
              <div className="flex justify-end gap-2">
                <Button
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                  data-testid={`button-save-rm-option-${option.optionLabel}`}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {updateMutation.isPending ? "Saving..." : "Save"}
                </Button>
              </div>
            )}
        </CardContent>
      )}
    </Card>
  );
}

export function RmOptionsTab({ productId, isReadOnly }: RmOptionsTabProps) {
  const { toast } = useToast();

  const { data: rmOptions = [], isLoading } = useQuery<ProductRmOption[]>({
    queryKey: ['/api/products', productId, 'rm-options'],
  });

  const createMutation = useMutation({
    mutationFn: async (label: string) => {
      const res = await apiRequest("POST", `/api/products/${productId}/rm-options`, {
        productId,
        optionLabel: label,
        ...getDefaultFormData(),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products', productId, 'rm-options'] });
      toast({ title: "RM Option added" });
    },
    onError: (error: Error) => {
      toast({ title: "Error adding RM Option", description: error.message, variant: "destructive" });
    },
  });

  const usedLabels = rmOptions.map((o) => o.optionLabel);
  const availableLabels = ALL_LABELS.filter((l) => !usedLabels.includes(l));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8" data-testid="loading-rm-options">
        <span className="text-muted-foreground">Loading RM options...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="rm-options-tab">
      {!isReadOnly && availableLabels.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap" data-testid="add-rm-option-section">
          {availableLabels.map((label) => (
            <Button
              key={label}
              variant="outline"
              onClick={() => createMutation.mutate(label)}
              disabled={createMutation.isPending}
              data-testid={`button-add-rm-option-${label}`}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Option {label}
            </Button>
          ))}
        </div>
      )}

      {rmOptions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-8 gap-2">
            <span className="text-muted-foreground" data-testid="text-no-rm-options">
              No RM options configured
            </span>
            {isReadOnly && (
              <span className="text-sm text-muted-foreground" data-testid="text-edit-hint">
                Switch to Edit mode to add RM options
              </span>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {isReadOnly && (
            <div className="text-sm text-muted-foreground px-1" data-testid="text-readonly-hint">
              Viewing in read-only mode. Click Edit to make changes.
            </div>
          )}
          {rmOptions.map((option) => (
            <RmOptionCard
              key={option.id}
              option={option}
              productId={productId}
              isReadOnly={isReadOnly}
            />
          ))}
        </div>
      )}
    </div>
  );
}
