import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Search,
  Pencil,
  Brain,
  Zap,
  AlertTriangle,
  Settings,
  CheckCircle2,
  XCircle,
  Copy,
} from "lucide-react";
import type { Equipment, PredictiveMaintenanceRule } from "@shared/schema";

const MONITORING_PARAMETERS = [
  { value: "VIBRATION", label: "Vibration" },
  { value: "TEMPERATURE", label: "Temperature" },
  { value: "HOURS_RUN", label: "Hours Run" },
  { value: "CYCLE_COUNT", label: "Cycle Count" },
  { value: "OIL_CONDITION", label: "Oil Condition" },
];

const CONDITION_OPERATORS = [
  { value: "GREATER_THAN", label: "Greater Than (>)" },
  { value: "LESS_THAN", label: "Less Than (<)" },
  { value: "BETWEEN", label: "Between" },
];

const ACTIONS = [
  { value: "AUTO_CREATE_WO", label: "Auto-Create Work Order" },
  { value: "SEND_ALERT", label: "Send Alert" },
  { value: "CHANGE_STATUS", label: "Change Equipment Status" },
];

const PRIORITIES = [
  { value: "CRITICAL", label: "Critical" },
  { value: "HIGH", label: "High" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LOW", label: "Low" },
];

const EQUIPMENT_TYPES = [
  { value: "HAMMER", label: "Hammer" },
  { value: "PRESS", label: "Press" },
  { value: "FURNACE", label: "Furnace" },
  { value: "CNC", label: "CNC Machine" },
  { value: "TESTING", label: "Testing" },
  { value: "UTILITY", label: "Utility" },
  { value: "CUTTING", label: "Cutting" },
  { value: "SHOT_BLASTING", label: "Shot Blasting" },
  { value: "GRINDING", label: "Grinding" },
  { value: "MATERIAL_HANDLING", label: "Material Handling" },
  { value: "SURFACE_FINISHING", label: "Surface Finishing" },
  { value: "INSPECTION_TESTING", label: "Inspection & Testing" },
  { value: "HEAT_TREATMENT_SUPPORT", label: "Heat Treatment Support" },
];

const RULE_TEMPLATES: Array<{
  name: string;
  equipmentType: string;
  parameter: string;
  operator: string;
  threshold: string;
  secondary: string;
  action: string;
  priority: string;
  description: string;
}> = [
  { name: "Hammer High Vibration", equipmentType: "HAMMER", parameter: "VIBRATION", operator: "GREATER_THAN", threshold: "7.5", secondary: "", action: "AUTO_CREATE_WO", priority: "HIGH", description: "Create work order when hammer vibration exceeds 7.5 mm/s" },
  { name: "Furnace Overtemperature", equipmentType: "FURNACE", parameter: "TEMPERATURE", operator: "GREATER_THAN", threshold: "1250", secondary: "", action: "SEND_ALERT", priority: "CRITICAL", description: "Alert when furnace temperature exceeds 1250°C" },
  { name: "CNC Hours Service Due", equipmentType: "CNC", parameter: "HOURS_RUN", operator: "GREATER_THAN", threshold: "2000", secondary: "", action: "AUTO_CREATE_WO", priority: "MEDIUM", description: "Schedule service after 2000 hours of operation" },
  { name: "Press Cycle Count PM", equipmentType: "PRESS", parameter: "CYCLE_COUNT", operator: "GREATER_THAN", threshold: "50000", secondary: "", action: "AUTO_CREATE_WO", priority: "HIGH", description: "PM required after 50,000 press cycles" },
  { name: "Oil Contamination Warning", equipmentType: "CNC", parameter: "OIL_CONDITION", operator: "GREATER_THAN", threshold: "500", secondary: "", action: "SEND_ALERT", priority: "MEDIUM", description: "Alert when oil contamination exceeds 500 ppm" },
  { name: "Bearing Vibration Warning", equipmentType: "HAMMER", parameter: "VIBRATION", operator: "BETWEEN", threshold: "4.5", secondary: "7.5", action: "SEND_ALERT", priority: "MEDIUM", description: "Warning when vibration is in caution range 4.5-7.5 mm/s" },
];

interface RuleFormData {
  ruleName: string;
  equipmentId: string;
  equipmentType: string;
  monitoringParameter: string;
  conditionOperator: string;
  thresholdValue: string;
  secondaryValue: string;
  action: string;
  workOrderPriority: string;
  workOrderDescription: string;
  isActive: boolean;
}

const emptyForm: RuleFormData = {
  ruleName: "",
  equipmentId: "",
  equipmentType: "",
  monitoringParameter: "",
  conditionOperator: "",
  thresholdValue: "",
  secondaryValue: "",
  action: "",
  workOrderPriority: "",
  workOrderDescription: "",
  isActive: true,
};

export default function PredictiveRulesPage() {
  const { toast } = useToast();
  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<RuleFormData>({ ...emptyForm });

  const { data: equipment = [], isLoading: equipmentLoading } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const { data: rules = [], isLoading: rulesLoading } = useQuery<PredictiveMaintenanceRule[]>({
    queryKey: ["/api/cmms/predictive-rules"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/cmms/predictive-rules", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/predictive-rules"] });
      toast({ title: "Rule created successfully" });
      setShowDialog(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create rule", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
      const res = await apiRequest("PATCH", `/api/cmms/predictive-rules/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/predictive-rules"] });
      toast({ title: "Rule updated successfully" });
      setShowDialog(false);
      setEditingId(null);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update rule", description: error.message, variant: "destructive" });
    },
  });

  function resetForm() {
    setFormData({ ...emptyForm });
  }

  function handleEdit(rule: PredictiveMaintenanceRule) {
    setEditingId(rule.id);
    setFormData({
      ruleName: rule.ruleName,
      equipmentId: rule.equipmentId || "",
      equipmentType: rule.equipmentType || "",
      monitoringParameter: rule.monitoringParameter,
      conditionOperator: rule.conditionOperator,
      thresholdValue: String(rule.thresholdValue),
      secondaryValue: rule.secondaryValue ? String(rule.secondaryValue) : "",
      action: rule.action,
      workOrderPriority: rule.workOrderPriority || "",
      workOrderDescription: rule.workOrderDescription || "",
      isActive: rule.isActive ?? true,
    });
    setShowDialog(true);
  }

  function handleUseTemplate(template: typeof RULE_TEMPLATES[number]) {
    setEditingId(null);
    setFormData({
      ruleName: template.name,
      equipmentId: "",
      equipmentType: template.equipmentType,
      monitoringParameter: template.parameter,
      conditionOperator: template.operator,
      thresholdValue: template.threshold,
      secondaryValue: template.secondary,
      action: template.action,
      workOrderPriority: template.priority,
      workOrderDescription: template.description,
      isActive: true,
    });
    setShowDialog(true);
  }

  function handleToggleActive(rule: PredictiveMaintenanceRule) {
    updateMutation.mutate({
      id: rule.id,
      data: { isActive: !rule.isActive },
    });
  }

  function handleSubmit() {
    if (!formData.ruleName || !formData.monitoringParameter || !formData.conditionOperator || !formData.thresholdValue || !formData.action) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    if (formData.conditionOperator === "BETWEEN" && !formData.secondaryValue) {
      toast({ title: "Secondary value required for BETWEEN operator", variant: "destructive" });
      return;
    }

    const payload: Record<string, unknown> = {
      ruleName: formData.ruleName,
      equipmentId: formData.equipmentId || null,
      equipmentType: formData.equipmentType || null,
      monitoringParameter: formData.monitoringParameter,
      conditionOperator: formData.conditionOperator,
      thresholdValue: formData.thresholdValue,
      secondaryValue: formData.secondaryValue || null,
      action: formData.action,
      workOrderPriority: formData.workOrderPriority || null,
      workOrderDescription: formData.workOrderDescription || null,
      isActive: formData.isActive,
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  const filteredRules = useMemo(() => {
    if (!searchTerm) return rules;
    const term = searchTerm.toLowerCase();
    return rules.filter((r) =>
      r.ruleName.toLowerCase().includes(term) ||
      r.monitoringParameter.toLowerCase().includes(term) ||
      (r.equipmentType || "").toLowerCase().includes(term)
    );
  }, [rules, searchTerm]);

  const summaryStats = useMemo(() => {
    const total = rules.length;
    const active = rules.filter((r) => r.isActive).length;
    const inactive = total - active;
    const triggered = rules.filter((r) => r.lastTriggeredDate).length;
    return { total, active, inactive, triggered };
  }, [rules]);

  function getEquipmentName(id: string | null) {
    if (!id) return "—";
    const eq = equipment.find((e) => e.id === id);
    return eq ? `${eq.equipmentCode} - ${eq.equipmentName}` : id;
  }

  function getConditionLabel(op: string, threshold: string, secondary: string | null) {
    const param = MONITORING_PARAMETERS.find((p) => p.value === formData.monitoringParameter)?.label || "";
    switch (op) {
      case "GREATER_THAN": return `> ${threshold}`;
      case "LESS_THAN": return `< ${threshold}`;
      case "BETWEEN": return `${threshold} - ${secondary || "?"}`;
      default: return threshold;
    }
  }

  if (equipmentLoading || rulesLoading) {
    return (
      <div className="space-y-4" data-testid="loading-predictive-rules">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="page-predictive-rules">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">Predictive Maintenance Rules</h1>
          <p className="text-sm text-muted-foreground">Configure threshold-based rules for automated alerts and work orders</p>
        </div>
        <Button onClick={() => { resetForm(); setEditingId(null); setShowDialog(true); }} data-testid="button-add-rule">
          <Plus className="mr-2 h-4 w-4" />
          Create Rule
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-stat-total">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-blue-500/10">
                <Brain className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Rules</p>
                <p className="text-2xl font-bold" data-testid="text-total-rules">{summaryStats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-active">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-green-500/10">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold" data-testid="text-active-rules">{summaryStats.active}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-inactive">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-gray-500/10">
                <XCircle className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Inactive</p>
                <p className="text-2xl font-bold" data-testid="text-inactive-rules">{summaryStats.inactive}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-triggered">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-amber-500/10">
                <Zap className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Triggered</p>
                <p className="text-2xl font-bold" data-testid="text-triggered-rules">{summaryStats.triggered}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4 flex-wrap">
          <h2 className="text-lg font-semibold">Rule Templates</h2>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {RULE_TEMPLATES.map((template, idx) => (
              <Card key={idx} className="hover-elevate cursor-pointer" data-testid={`card-template-${idx}`}>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-medium truncate">{template.name}</span>
                    <Button size="icon" variant="ghost" onClick={() => handleUseTemplate(template)} data-testid={`button-use-template-${idx}`}>
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{template.description}</p>
                  <div className="flex items-center gap-1 mt-2 flex-wrap">
                    <Badge variant="outline" className="text-[10px]">{template.equipmentType}</Badge>
                    <Badge variant="secondary" className="text-[10px]">{template.parameter}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4 flex-wrap">
          <h2 className="text-lg font-semibold">Configured Rules</h2>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9 w-56"
              placeholder="Search rules..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="input-search-rules"
            />
          </div>
        </CardHeader>
        <CardContent>
          {filteredRules.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground" data-testid="text-no-rules">
              <Brain className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No predictive rules configured yet</p>
              <p className="text-sm mt-1">Use a template above or create a custom rule</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rule Name</TableHead>
                    <TableHead>Equipment / Type</TableHead>
                    <TableHead>Parameter</TableHead>
                    <TableHead>Condition</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Triggered</TableHead>
                    <TableHead className="w-20">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRules.map((rule) => {
                    const paramInfo = MONITORING_PARAMETERS.find((p) => p.value === rule.monitoringParameter);
                    const actionInfo = ACTIONS.find((a) => a.value === rule.action);
                    const opInfo = CONDITION_OPERATORS.find((o) => o.value === rule.conditionOperator);
                    return (
                      <TableRow key={rule.id} data-testid={`row-rule-${rule.id}`}>
                        <TableCell className="font-medium text-sm">{rule.ruleName}</TableCell>
                        <TableCell className="text-sm">
                          {rule.equipmentId ? getEquipmentName(rule.equipmentId) : (
                            rule.equipmentType ? (
                              <Badge variant="outline" className="text-xs">{EQUIPMENT_TYPES.find((t) => t.value === rule.equipmentType)?.label || rule.equipmentType}</Badge>
                            ) : "All"
                          )}
                        </TableCell>
                        <TableCell className="text-sm">{paramInfo?.label || rule.monitoringParameter}</TableCell>
                        <TableCell className="text-sm font-mono">
                          {rule.conditionOperator === "GREATER_THAN" && `> ${rule.thresholdValue}`}
                          {rule.conditionOperator === "LESS_THAN" && `< ${rule.thresholdValue}`}
                          {rule.conditionOperator === "BETWEEN" && `${rule.thresholdValue} - ${rule.secondaryValue || "?"}`}
                        </TableCell>
                        <TableCell>
                          <Badge variant={rule.action === "AUTO_CREATE_WO" ? "default" : "secondary"} className="text-xs">
                            {actionInfo?.label || rule.action}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={rule.isActive ?? true}
                              onCheckedChange={() => handleToggleActive(rule)}
                              data-testid={`switch-active-${rule.id}`}
                            />
                            <span className="text-xs text-muted-foreground">{rule.isActive ? "Active" : "Inactive"}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {rule.lastTriggeredDate
                            ? new Date(rule.lastTriggeredDate).toLocaleDateString("en-IN")
                            : "Never"
                          }
                        </TableCell>
                        <TableCell>
                          <Button size="icon" variant="ghost" onClick={() => handleEdit(rule)} data-testid={`button-edit-${rule.id}`}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Rule" : "Create Predictive Rule"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            <div className="space-y-2">
              <Label>Rule Name *</Label>
              <Input
                value={formData.ruleName}
                onChange={(e) => setFormData({ ...formData, ruleName: e.target.value })}
                placeholder="e.g., Hammer High Vibration Alert"
                data-testid="dialog-input-name"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Specific Equipment</Label>
                <Select value={formData.equipmentId} onValueChange={(v) => setFormData({ ...formData, equipmentId: v === "_none" ? "" : v })}>
                  <SelectTrigger data-testid="dialog-select-equipment">
                    <SelectValue placeholder="Any equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">Any Equipment</SelectItem>
                    {equipment.map((e) => (
                      <SelectItem key={e.id} value={e.id}>{e.equipmentCode} - {e.equipmentName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Equipment Type</Label>
                <Select value={formData.equipmentType} onValueChange={(v) => setFormData({ ...formData, equipmentType: v === "_none" ? "" : v })}>
                  <SelectTrigger data-testid="dialog-select-eq-type">
                    <SelectValue placeholder="Any type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">Any Type</SelectItem>
                    {EQUIPMENT_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Monitoring Parameter *</Label>
              <Select value={formData.monitoringParameter} onValueChange={(v) => setFormData({ ...formData, monitoringParameter: v })}>
                <SelectTrigger data-testid="dialog-select-parameter">
                  <SelectValue placeholder="Select parameter" />
                </SelectTrigger>
                <SelectContent>
                  {MONITORING_PARAMETERS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Condition *</Label>
                <Select value={formData.conditionOperator} onValueChange={(v) => setFormData({ ...formData, conditionOperator: v })}>
                  <SelectTrigger data-testid="dialog-select-operator">
                    <SelectValue placeholder="Operator" />
                  </SelectTrigger>
                  <SelectContent>
                    {CONDITION_OPERATORS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Threshold Value *</Label>
                <Input
                  type="number"
                  step="any"
                  value={formData.thresholdValue}
                  onChange={(e) => setFormData({ ...formData, thresholdValue: e.target.value })}
                  placeholder="Value"
                  data-testid="dialog-input-threshold"
                />
              </div>
            </div>
            {formData.conditionOperator === "BETWEEN" && (
              <div className="space-y-2">
                <Label>Upper Bound *</Label>
                <Input
                  type="number"
                  step="any"
                  value={formData.secondaryValue}
                  onChange={(e) => setFormData({ ...formData, secondaryValue: e.target.value })}
                  placeholder="Upper value"
                  data-testid="dialog-input-secondary"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label>Action *</Label>
              <Select value={formData.action} onValueChange={(v) => setFormData({ ...formData, action: v })}>
                <SelectTrigger data-testid="dialog-select-action">
                  <SelectValue placeholder="Select action" />
                </SelectTrigger>
                <SelectContent>
                  {ACTIONS.map((a) => (
                    <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {formData.action === "AUTO_CREATE_WO" && (
              <>
                <div className="space-y-2">
                  <Label>Work Order Priority</Label>
                  <Select value={formData.workOrderPriority} onValueChange={(v) => setFormData({ ...formData, workOrderPriority: v })}>
                    <SelectTrigger data-testid="dialog-select-priority">
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITIES.map((p) => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Work Order Description</Label>
                  <Textarea
                    value={formData.workOrderDescription}
                    onChange={(e) => setFormData({ ...formData, workOrderDescription: e.target.value })}
                    placeholder="Description for auto-generated work order"
                    className="resize-none"
                    data-testid="dialog-input-wo-desc"
                  />
                </div>
              </>
            )}
            <div className="flex items-center gap-3">
              <Switch
                checked={formData.isActive}
                onCheckedChange={(v) => setFormData({ ...formData, isActive: v })}
                data-testid="dialog-switch-active"
              />
              <Label>Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowDialog(false); setEditingId(null); }} data-testid="button-cancel">Cancel</Button>
            <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-dialog-submit">
              {(createMutation.isPending || updateMutation.isPending) ? "Saving..." : editingId ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
