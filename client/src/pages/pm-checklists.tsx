import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Plus,
  Search,
  Copy,
  Pencil,
  Trash2,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  ArrowUp,
  ArrowDown,
  Play,
  ListChecks,
  History,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import type {
  Equipment,
  PmChecklistTemplate,
  PmChecklistItem,
  PmChecklistRecord,
  PmChecklistItemResult,
} from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format, parseISO, differenceInDays, addDays } from "date-fns";

const equipmentTypes = [
  { value: "HAMMER", label: "Hammer" },
  { value: "PRESS", label: "Press" },
  { value: "FURNACE", label: "Furnace" },
  { value: "CUTTING", label: "Cutting" },
  { value: "SHOT_BLASTING", label: "Shot Blasting" },
  { value: "CNC", label: "CNC" },
  { value: "TESTING", label: "Testing" },
  { value: "UTILITY", label: "Utility" },
  { value: "GRINDING", label: "Grinding" },
  { value: "MATERIAL_HANDLING", label: "Material Handling" },
  { value: "SURFACE_FINISHING", label: "Surface Finishing" },
  { value: "INSPECTION_TESTING", label: "Inspection/Testing" },
  { value: "HEAT_TREATMENT_SUPPORT", label: "Heat Treatment Support" },
];

const frequencyOptions = [
  { value: "DAILY", label: "Daily", days: 1 },
  { value: "WEEKLY", label: "Weekly", days: 7 },
  { value: "MONTHLY", label: "Monthly", days: 30 },
  { value: "QUARTERLY", label: "Quarterly", days: 90 },
  { value: "ANNUAL", label: "Annual", days: 365 },
];

const checkTypeOptions = [
  { value: "OK_NOT_OK", label: "OK / Not OK" },
  { value: "NUMERIC_READING", label: "Numeric Reading" },
  { value: "YES_NO", label: "Yes / No" },
  { value: "TEXT", label: "Text Input" },
];

type ItemDraft = {
  id?: string;
  sequenceNumber: number;
  checkDescription: string;
  checkType: string;
  standardValue: string;
  minValue: string;
  maxValue: string;
  isMandatory: boolean;
};

type ExecutionItemState = {
  checklistItemId: string;
  item: PmChecklistItem;
  status: string;
  actualValue: string;
  remarks: string;
};

function getFrequencyBadge(freq: string) {
  const colors: Record<string, string> = {
    DAILY: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    WEEKLY: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    MONTHLY: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    QUARTERLY: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    ANNUAL: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  };
  return <Badge className={colors[freq] || ""} data-testid={`badge-frequency-${freq}`}>{freq}</Badge>;
}

function getResultBadge(result: string | null) {
  switch (result) {
    case "PASS":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid="badge-result-pass">Pass</Badge>;
    case "FAIL":
      return <Badge variant="destructive" data-testid="badge-result-fail">Fail</Badge>;
    case "PARTIAL":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid="badge-result-partial">Partial</Badge>;
    default:
      return <Badge variant="outline" data-testid="badge-result-unknown">{result || "N/A"}</Badge>;
  }
}

export default function PmChecklistsPage() {
  const [activeTab, setActiveTab] = useState("templates");
  const { toast } = useToast();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">PM Checklists</h1>
        <p className="text-muted-foreground">Preventive maintenance checklist templates, execution, and history</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList data-testid="tabs-pm-checklists">
          <TabsTrigger value="templates" data-testid="tab-templates">
            <ListChecks className="w-4 h-4 mr-1.5" />
            Templates
          </TabsTrigger>
          <TabsTrigger value="execution" data-testid="tab-execution">
            <Play className="w-4 h-4 mr-1.5" />
            Execution
          </TabsTrigger>
          <TabsTrigger value="history" data-testid="tab-history">
            <History className="w-4 h-4 mr-1.5" />
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="templates">
          <TemplatesTab />
        </TabsContent>
        <TabsContent value="execution">
          <ExecutionTab />
        </TabsContent>
        <TabsContent value="history">
          <HistoryTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TemplatesTab() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<PmChecklistTemplate | null>(null);
  const [templateName, setTemplateName] = useState("");
  const [equipmentType, setEquipmentType] = useState("HAMMER");
  const [frequency, setFrequency] = useState("DAILY");
  const [isActive, setIsActive] = useState(true);
  const [items, setItems] = useState<ItemDraft[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);

  const { data: templates, isLoading } = useQuery<PmChecklistTemplate[]>({
    queryKey: ["/api/cmms/pm-templates"],
  });

  const { data: selectedItems } = useQuery<PmChecklistItem[]>({
    queryKey: ["/api/cmms/pm-templates", selectedTemplateId, "items"],
    enabled: !!selectedTemplateId,
  });

  const createTemplateMutation = useMutation({
    mutationFn: async (payload: { templateName: string; equipmentType: string; frequency: string; isActive: boolean }) => {
      const res = await apiRequest("POST", "/api/cmms/pm-templates", payload);
      return await res.json();
    },
    onSuccess: async (template: PmChecklistTemplate) => {
      for (const item of items) {
        await apiRequest("POST", `/api/cmms/pm-templates/${template.id}/items`, {
          templateId: template.id,
          sequenceNumber: item.sequenceNumber,
          checkDescription: item.checkDescription,
          checkType: item.checkType,
          standardValue: item.standardValue || null,
          minValue: item.minValue || null,
          maxValue: item.maxValue || null,
          isMandatory: item.isMandatory,
        });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/pm-templates"] });
      setIsFormOpen(false);
      resetForm();
      toast({ title: "Template created", description: `${template.templateName} has been created with ${items.length} check items.` });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateTemplateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Partial<PmChecklistTemplate> }) => {
      const res = await apiRequest("PATCH", `/api/cmms/pm-templates/${id}`, payload);
      return await res.json();
    },
    onSuccess: async (template: PmChecklistTemplate) => {
      if (editingTemplate && selectedItems) {
        for (const existingItem of selectedItems) {
          const stillExists = items.find(i => i.id === existingItem.id);
          if (!stillExists) {
            await apiRequest("DELETE", `/api/cmms/pm-templates/${template.id}/items/${existingItem.id}`);
          }
        }
      }
      for (const item of items) {
        if (item.id) {
          await apiRequest("PATCH", `/api/cmms/pm-templates/${template.id}/items/${item.id}`, {
            sequenceNumber: item.sequenceNumber,
            checkDescription: item.checkDescription,
            checkType: item.checkType,
            standardValue: item.standardValue || null,
            minValue: item.minValue || null,
            maxValue: item.maxValue || null,
            isMandatory: item.isMandatory,
          });
        } else {
          await apiRequest("POST", `/api/cmms/pm-templates/${template.id}/items`, {
            templateId: template.id,
            sequenceNumber: item.sequenceNumber,
            checkDescription: item.checkDescription,
            checkType: item.checkType,
            standardValue: item.standardValue || null,
            minValue: item.minValue || null,
            maxValue: item.maxValue || null,
            isMandatory: item.isMandatory,
          });
        }
      }
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/pm-templates"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/pm-templates", template.id, "items"] });
      setIsFormOpen(false);
      resetForm();
      toast({ title: "Template updated", description: `${template.templateName} has been updated.` });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const resetForm = () => {
    setTemplateName("");
    setEquipmentType("HAMMER");
    setFrequency("DAILY");
    setIsActive(true);
    setItems([]);
    setEditingTemplate(null);
    setSelectedTemplateId(null);
  };

  const handleEdit = (template: PmChecklistTemplate) => {
    setEditingTemplate(template);
    setTemplateName(template.templateName);
    setEquipmentType(template.equipmentType);
    setFrequency(template.frequency);
    setIsActive(template.isActive ?? true);
    setSelectedTemplateId(template.id);
    setIsFormOpen(true);
  };

  const handleCopy = (template: PmChecklistTemplate) => {
    setEditingTemplate(null);
    setTemplateName(`${template.templateName} (Copy)`);
    setEquipmentType(template.equipmentType);
    setFrequency(template.frequency);
    setIsActive(true);
    setSelectedTemplateId(template.id);
    setIsFormOpen(true);
  };

  const loadItemsForEdit = () => {
    if (selectedItems && selectedItems.length > 0 && items.length === 0) {
      setItems(
        selectedItems
          .sort((a, b) => a.sequenceNumber - b.sequenceNumber)
          .map(si => ({
            id: editingTemplate ? si.id : undefined,
            sequenceNumber: si.sequenceNumber,
            checkDescription: si.checkDescription,
            checkType: si.checkType,
            standardValue: si.standardValue || "",
            minValue: si.minValue || "",
            maxValue: si.maxValue || "",
            isMandatory: si.isMandatory ?? true,
          }))
      );
    }
  };

  if (selectedItems && isFormOpen && items.length === 0 && selectedItems.length > 0) {
    loadItemsForEdit();
  }

  const addItem = () => {
    setItems(prev => [
      ...prev,
      {
        sequenceNumber: prev.length + 1,
        checkDescription: "",
        checkType: "OK_NOT_OK",
        standardValue: "",
        minValue: "",
        maxValue: "",
        isMandatory: true,
      },
    ]);
  };

  const removeItem = (index: number) => {
    setItems(prev => {
      const updated = prev.filter((_, i) => i !== index);
      return updated.map((item, i) => ({ ...item, sequenceNumber: i + 1 }));
    });
  };

  const moveItem = (index: number, direction: "up" | "down") => {
    setItems(prev => {
      const arr = [...prev];
      const targetIdx = direction === "up" ? index - 1 : index + 1;
      if (targetIdx < 0 || targetIdx >= arr.length) return arr;
      [arr[index], arr[targetIdx]] = [arr[targetIdx], arr[index]];
      return arr.map((item, i) => ({ ...item, sequenceNumber: i + 1 }));
    });
  };

  const updateItem = (index: number, field: keyof ItemDraft, value: string | boolean) => {
    setItems(prev => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const handleSubmit = () => {
    if (!templateName.trim()) {
      toast({ title: "Validation Error", description: "Template name is required", variant: "destructive" });
      return;
    }
    if (items.length === 0) {
      toast({ title: "Validation Error", description: "Add at least one checklist item", variant: "destructive" });
      return;
    }
    const emptyItems = items.filter(i => !i.checkDescription.trim());
    if (emptyItems.length > 0) {
      toast({ title: "Validation Error", description: "All items must have a description", variant: "destructive" });
      return;
    }

    if (editingTemplate) {
      updateTemplateMutation.mutate({
        id: editingTemplate.id,
        payload: { templateName, equipmentType, frequency, isActive },
      });
    } else {
      createTemplateMutation.mutate({ templateName, equipmentType, frequency, isActive });
    }
  };

  const filteredTemplates = templates?.filter(t =>
    t.templateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.equipmentType.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 w-64"
            data-testid="input-search-templates"
          />
        </div>
        <Button onClick={() => { resetForm(); setIsFormOpen(true); }} data-testid="button-create-template">
          <Plus className="w-4 h-4 mr-2" />
          New Template
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
        </div>
      ) : filteredTemplates.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <ListChecks className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No PM templates found</p>
            <p className="text-sm">Create your first template to get started</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map(template => (
            <Card key={template.id} data-testid={`card-template-${template.id}`}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-medium text-sm truncate" data-testid={`text-template-name-${template.id}`}>
                      {template.templateName}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <Badge variant="outline" className="text-xs">
                        {equipmentTypes.find(t => t.value === template.equipmentType)?.label || template.equipmentType}
                      </Badge>
                      {getFrequencyBadge(template.frequency)}
                      {!template.isActive && (
                        <Badge variant="secondary" className="text-xs">Inactive</Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleCopy(template)}
                      title="Copy template"
                      data-testid={`button-copy-template-${template.id}`}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(template)}
                      title="Edit template"
                      data-testid={`button-edit-template-${template.id}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isFormOpen} onOpenChange={(open) => { if (!open) { setIsFormOpen(false); resetForm(); } }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle data-testid="dialog-title-template">
              {editingTemplate ? "Edit Template" : "Create PM Checklist Template"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="templateName">Template Name</Label>
                <Input
                  id="templateName"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="e.g. Daily Hammer Check"
                  data-testid="input-template-name"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Equipment Type</Label>
                <Select value={equipmentType} onValueChange={setEquipmentType}>
                  <SelectTrigger data-testid="select-equipment-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {equipmentTypes.map(t => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Frequency</Label>
                <Select value={frequency} onValueChange={setFrequency}>
                  <SelectTrigger data-testid="select-frequency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {frequencyOptions.map(f => (
                      <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={isActive}
                onCheckedChange={setIsActive}
                data-testid="switch-is-active"
              />
              <Label>Active</Label>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Checklist Items ({items.length})</Label>
                <Button variant="outline" size="sm" onClick={addItem} data-testid="button-add-item">
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Add Item
                </Button>
              </div>

              {items.length === 0 ? (
                <Card>
                  <CardContent className="py-6 text-center text-muted-foreground text-sm">
                    No items yet. Click "Add Item" to start building your checklist.
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-2">
                  {items.map((item, index) => (
                    <Card key={index} data-testid={`card-item-${index}`}>
                      <CardContent className="p-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground font-mono w-6 text-center flex-shrink-0">
                            #{item.sequenceNumber}
                          </span>
                          <Input
                            value={item.checkDescription}
                            onChange={(e) => updateItem(index, "checkDescription", e.target.value)}
                            placeholder="Check description..."
                            className="flex-1"
                            data-testid={`input-item-description-${index}`}
                          />
                          <Select
                            value={item.checkType}
                            onValueChange={(v) => updateItem(index, "checkType", v)}
                          >
                            <SelectTrigger className="w-40" data-testid={`select-item-type-${index}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {checkTypeOptions.map(ct => (
                                <SelectItem key={ct.value} value={ct.value}>{ct.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => moveItem(index, "up")}
                              disabled={index === 0}
                              data-testid={`button-move-up-${index}`}
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => moveItem(index, "down")}
                              disabled={index === items.length - 1}
                              data-testid={`button-move-down-${index}`}
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeItem(index)}
                              data-testid={`button-remove-item-${index}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>

                        {item.checkType === "NUMERIC_READING" && (
                          <div className="flex items-center gap-3 ml-8">
                            <div className="flex items-center gap-1.5">
                              <Label className="text-xs text-muted-foreground">Std</Label>
                              <Input
                                value={item.standardValue}
                                onChange={(e) => updateItem(index, "standardValue", e.target.value)}
                                placeholder="Std value"
                                className="w-20"
                                data-testid={`input-item-std-${index}`}
                              />
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Label className="text-xs text-muted-foreground">Min</Label>
                              <Input
                                value={item.minValue}
                                onChange={(e) => updateItem(index, "minValue", e.target.value)}
                                placeholder="Min"
                                className="w-20"
                                data-testid={`input-item-min-${index}`}
                              />
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Label className="text-xs text-muted-foreground">Max</Label>
                              <Input
                                value={item.maxValue}
                                onChange={(e) => updateItem(index, "maxValue", e.target.value)}
                                placeholder="Max"
                                className="w-20"
                                data-testid={`input-item-max-${index}`}
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex items-center gap-2 ml-8">
                          <Switch
                            checked={item.isMandatory}
                            onCheckedChange={(v) => updateItem(index, "isMandatory", v)}
                            data-testid={`switch-mandatory-${index}`}
                          />
                          <Label className="text-xs text-muted-foreground">Mandatory</Label>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsFormOpen(false); resetForm(); }} data-testid="button-cancel-template">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createTemplateMutation.isPending || updateTemplateMutation.isPending}
              data-testid="button-save-template"
            >
              {(createTemplateMutation.isPending || updateTemplateMutation.isPending) ? "Saving..." : (editingTemplate ? "Update Template" : "Create Template")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ExecutionTab() {
  const { toast } = useToast();
  const [selectedEquipmentId, setSelectedEquipmentId] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionItems, setExecutionItems] = useState<ExecutionItemState[]>([]);
  const [executionRemarks, setExecutionRemarks] = useState("");

  const { data: equipment } = useQuery<Equipment[]>({
    queryKey: ["/api/cmms/equipment"],
  });

  const { data: templates } = useQuery<PmChecklistTemplate[]>({
    queryKey: ["/api/cmms/pm-templates"],
  });

  const { data: records } = useQuery<PmChecklistRecord[]>({
    queryKey: ["/api/cmms/pm-records"],
  });

  const { data: templateItems } = useQuery<PmChecklistItem[]>({
    queryKey: ["/api/cmms/pm-templates", selectedTemplateId, "items"],
    enabled: !!selectedTemplateId,
  });

  const selectedEquipment = equipment?.find(e => e.id === selectedEquipmentId);
  const activeTemplates = templates?.filter(t => t.isActive) || [];

  const matchingTemplates = useMemo(() => {
    if (!selectedEquipment) return activeTemplates;
    return activeTemplates.filter(t => t.equipmentType === selectedEquipment.equipmentType);
  }, [selectedEquipment, activeTemplates]);

  const upcomingTasks = useMemo(() => {
    if (!equipment || !templates || !records) return [];
    const tasks: Array<{
      equipment: Equipment;
      template: PmChecklistTemplate;
      lastDone: string | null;
      nextDue: string;
      daysOverdue: number;
      status: "overdue" | "due_today" | "upcoming";
    }> = [];

    for (const eq of equipment) {
      const matchedTemplates = activeTemplates.filter(t => t.equipmentType === eq.equipmentType);
      for (const tmpl of matchedTemplates) {
        const eqRecords = records.filter(r => r.equipmentId === eq.id && r.templateId === tmpl.id);
        const latestRecord = eqRecords.sort((a, b) =>
          new Date(b.completedDate).getTime() - new Date(a.completedDate).getTime()
        )[0];

        const freqDays = frequencyOptions.find(f => f.value === tmpl.frequency)?.days || 30;
        const lastDone = latestRecord?.completedDate || null;
        const nextDue = lastDone
          ? format(addDays(parseISO(lastDone), freqDays), "yyyy-MM-dd")
          : format(new Date(), "yyyy-MM-dd");
        const daysOverdue = differenceInDays(new Date(), parseISO(nextDue));

        let status: "overdue" | "due_today" | "upcoming" = "upcoming";
        if (daysOverdue > 0) status = "overdue";
        else if (daysOverdue === 0) status = "due_today";

        if (daysOverdue >= -7) {
          tasks.push({ equipment: eq, template: tmpl, lastDone, nextDue, daysOverdue, status });
        }
      }
    }
    return tasks.sort((a, b) => b.daysOverdue - a.daysOverdue);
  }, [equipment, templates, records, activeTemplates]);

  const startExecution = () => {
    if (!selectedEquipmentId || !selectedTemplateId) {
      toast({ title: "Select equipment and template", variant: "destructive" });
      return;
    }
    if (!templateItems || templateItems.length === 0) {
      toast({ title: "No items", description: "This template has no checklist items", variant: "destructive" });
      return;
    }
    setExecutionItems(
      templateItems
        .sort((a, b) => a.sequenceNumber - b.sequenceNumber)
        .map(item => ({
          checklistItemId: item.id,
          item,
          status: "",
          actualValue: "",
          remarks: "",
        }))
    );
    setIsExecuting(true);
  };

  const startFromTask = (eqId: string, tmplId: string) => {
    setSelectedEquipmentId(eqId);
    setSelectedTemplateId(tmplId);
  };

  const setItemStatus = (index: number, status: string) => {
    setExecutionItems(prev =>
      prev.map((ei, i) => (i === index ? { ...ei, status } : ei))
    );
  };

  const setItemValue = (index: number, field: "actualValue" | "remarks", value: string) => {
    setExecutionItems(prev =>
      prev.map((ei, i) => (i === index ? { ...ei, [field]: value } : ei))
    );
  };

  const isValueInRange = (value: string, min: string | null, max: string | null): boolean | null => {
    if (!value || (!min && !max)) return null;
    const numVal = parseFloat(value);
    if (isNaN(numVal)) return null;
    if (min && numVal < parseFloat(min)) return false;
    if (max && numVal > parseFloat(max)) return false;
    return true;
  };

  const createRecordMutation = useMutation({
    mutationFn: async () => {
      const mandatoryItems = executionItems.filter(ei => ei.item.isMandatory);
      const allMandatoryOk = mandatoryItems.every(ei => ei.status === "OK" || ei.status === "YES");
      const anyFailed = executionItems.some(ei => ei.status === "NOT_OK" || ei.status === "NO");

      let overallResult = "PASS";
      if (anyFailed && !allMandatoryOk) overallResult = "FAIL";
      else if (anyFailed || !allMandatoryOk) overallResult = "PARTIAL";

      const recordRes = await apiRequest("POST", "/api/cmms/pm-records", {
        templateId: selectedTemplateId,
        equipmentId: selectedEquipmentId,
        completedDate: format(new Date(), "yyyy-MM-dd"),
        overallResult,
        remarks: executionRemarks || null,
      });
      const record = await recordRes.json();

      for (const ei of executionItems) {
        await apiRequest("POST", `/api/cmms/pm-records/${record.id}/results`, {
          checklistRecordId: record.id,
          checklistItemId: ei.checklistItemId,
          actualValue: ei.actualValue || null,
          status: ei.status || "SKIPPED",
          remarks: ei.remarks || null,
        });
      }

      return record;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/pm-records"] });
      setIsExecuting(false);
      setExecutionItems([]);
      setExecutionRemarks("");
      setSelectedEquipmentId("");
      setSelectedTemplateId("");
      toast({ title: "Checklist completed", description: "PM checklist has been submitted successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (isExecuting) {
    const selectedTemplate = templates?.find(t => t.id === selectedTemplateId);
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-lg font-medium" data-testid="text-execution-title">
              {selectedTemplate?.templateName}
            </h2>
            <p className="text-sm text-muted-foreground">
              {selectedEquipment?.equipmentName} ({selectedEquipment?.equipmentCode})
            </p>
          </div>
          <Button variant="outline" onClick={() => { setIsExecuting(false); setExecutionItems([]); }} data-testid="button-cancel-execution">
            Cancel
          </Button>
        </div>

        <div className="space-y-2">
          {executionItems.map((ei, index) => {
            const inRange = ei.item.checkType === "NUMERIC_READING"
              ? isValueInRange(ei.actualValue, ei.item.minValue, ei.item.maxValue)
              : null;

            return (
              <Card key={ei.checklistItemId} data-testid={`card-execution-item-${index}`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-xs text-muted-foreground font-mono mt-1 w-6 text-center flex-shrink-0">
                      #{ei.item.sequenceNumber}
                    </span>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium" data-testid={`text-execution-desc-${index}`}>
                          {ei.item.checkDescription}
                        </span>
                        {ei.item.isMandatory && (
                          <Badge variant="outline" className="text-xs">Required</Badge>
                        )}
                      </div>

                      {ei.item.checkType === "OK_NOT_OK" && (
                        <div className="flex items-center gap-2">
                          <Button
                            variant={ei.status === "OK" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setItemStatus(index, "OK")}
                            className={ei.status === "OK" ? "bg-green-600 text-white" : ""}
                            data-testid={`button-ok-${index}`}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            OK
                          </Button>
                          <Button
                            variant={ei.status === "NOT_OK" ? "default" : "outline"}
                            size="sm"
                            onClick={() => setItemStatus(index, "NOT_OK")}
                            className={ei.status === "NOT_OK" ? "bg-red-600 text-white" : ""}
                            data-testid={`button-not-ok-${index}`}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Not OK
                          </Button>
                        </div>
                      )}

                      {ei.item.checkType === "YES_NO" && (
                        <div className="flex items-center gap-2">
                          <Button
                            variant={ei.status === "YES" ? "default" : "outline"}
                            size="sm"
                            onClick={() => { setItemStatus(index, "YES"); setItemValue(index, "actualValue", "Yes"); }}
                            className={ei.status === "YES" ? "bg-green-600 text-white" : ""}
                            data-testid={`button-yes-${index}`}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            Yes
                          </Button>
                          <Button
                            variant={ei.status === "NO" ? "default" : "outline"}
                            size="sm"
                            onClick={() => { setItemStatus(index, "NO"); setItemValue(index, "actualValue", "No"); }}
                            className={ei.status === "NO" ? "bg-red-600 text-white" : ""}
                            data-testid={`button-no-${index}`}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            No
                          </Button>
                        </div>
                      )}

                      {ei.item.checkType === "NUMERIC_READING" && (
                        <div className="flex items-center gap-3 flex-wrap">
                          <Input
                            type="number"
                            value={ei.actualValue}
                            onChange={(e) => {
                              setItemValue(index, "actualValue", e.target.value);
                              const val = parseFloat(e.target.value);
                              if (!isNaN(val)) {
                                const ok = isValueInRange(e.target.value, ei.item.minValue, ei.item.maxValue);
                                setItemStatus(index, ok === false ? "NOT_OK" : "OK");
                              }
                            }}
                            placeholder="Enter reading..."
                            className="w-32"
                            data-testid={`input-reading-${index}`}
                          />
                          {ei.item.minValue && ei.item.maxValue && (
                            <span className="text-xs text-muted-foreground">
                              Range: {ei.item.minValue} - {ei.item.maxValue}
                              {ei.item.standardValue && ` (Std: ${ei.item.standardValue})`}
                            </span>
                          )}
                          {inRange === true && (
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                          )}
                          {inRange === false && (
                            <XCircle className="w-5 h-5 text-red-600" />
                          )}
                        </div>
                      )}

                      {ei.item.checkType === "TEXT" && (
                        <Input
                          value={ei.actualValue}
                          onChange={(e) => {
                            setItemValue(index, "actualValue", e.target.value);
                            setItemStatus(index, e.target.value ? "OK" : "");
                          }}
                          placeholder="Enter observation..."
                          className="w-full max-w-md"
                          data-testid={`input-text-${index}`}
                        />
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardContent className="p-4 space-y-3">
            <Label>Remarks (optional)</Label>
            <Textarea
              value={executionRemarks}
              onChange={(e) => setExecutionRemarks(e.target.value)}
              placeholder="Any additional remarks..."
              data-testid="input-execution-remarks"
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            onClick={() => createRecordMutation.mutate()}
            disabled={createRecordMutation.isPending}
            data-testid="button-submit-checklist"
          >
            {createRecordMutation.isPending ? "Submitting..." : "Submit Checklist"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <h3 className="text-sm font-medium">Execute Checklist</h3>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Equipment</Label>
              <Select value={selectedEquipmentId} onValueChange={(v) => { setSelectedEquipmentId(v); setSelectedTemplateId(""); }}>
                <SelectTrigger data-testid="select-execution-equipment">
                  <SelectValue placeholder="Select equipment..." />
                </SelectTrigger>
                <SelectContent>
                  {equipment?.map(eq => (
                    <SelectItem key={eq.id} value={eq.id}>
                      {eq.equipmentCode} - {eq.equipmentName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Template</Label>
              <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
                <SelectTrigger data-testid="select-execution-template">
                  <SelectValue placeholder="Select template..." />
                </SelectTrigger>
                <SelectContent>
                  {matchingTemplates.map(t => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.templateName} ({t.frequency})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                onClick={startExecution}
                disabled={!selectedEquipmentId || !selectedTemplateId}
                data-testid="button-start-execution"
              >
                <Play className="w-4 h-4 mr-2" />
                Start Checklist
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <h3 className="text-sm font-medium">Upcoming & Overdue PM Tasks</h3>
        {upcomingTasks.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground text-sm">
              No upcoming PM tasks. Create templates and equipment to see scheduled tasks.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-1.5">
            {upcomingTasks.map((task, i) => (
              <Card key={`${task.equipment.id}-${task.template.id}`} data-testid={`card-task-${i}`}>
                <CardContent className="p-3 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3 min-w-0 flex-wrap">
                    {task.status === "overdue" && (
                      <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {task.equipment.equipmentCode} - {task.equipment.equipmentName}
                      </p>
                      <p className="text-xs text-muted-foreground">{task.template.templateName}</p>
                    </div>
                    {getFrequencyBadge(task.template.frequency)}
                    {task.status === "overdue" && (
                      <Badge variant="destructive" className="text-xs">
                        {task.daysOverdue}d overdue
                      </Badge>
                    )}
                    {task.status === "due_today" && (
                      <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 text-xs">
                        Due today
                      </Badge>
                    )}
                    {task.status === "upcoming" && (
                      <Badge variant="secondary" className="text-xs">
                        Due {task.nextDue}
                      </Badge>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => startFromTask(task.equipment.id, task.template.id)}
                    data-testid={`button-execute-task-${i}`}
                  >
                    <Play className="w-3.5 h-3.5 mr-1" />
                    Execute
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function HistoryTab() {
  const [filterResult, setFilterResult] = useState("ALL");
  const [filterEquipmentId, setFilterEquipmentId] = useState("ALL");

  const { data: records, isLoading } = useQuery<PmChecklistRecord[]>({
    queryKey: ["/api/cmms/pm-records"],
  });

  const { data: equipment } = useQuery<Equipment[]>({
    queryKey: ["/api/cmms/equipment"],
  });

  const { data: templates } = useQuery<PmChecklistTemplate[]>({
    queryKey: ["/api/cmms/pm-templates"],
  });

  const filteredRecords = useMemo(() => {
    if (!records) return [];
    return records
      .filter(r => filterResult === "ALL" || r.overallResult === filterResult)
      .filter(r => filterEquipmentId === "ALL" || r.equipmentId === filterEquipmentId)
      .sort((a, b) => new Date(b.completedDate).getTime() - new Date(a.completedDate).getTime());
  }, [records, filterResult, filterEquipmentId]);

  const getEquipmentName = (id: string) => {
    const eq = equipment?.find(e => e.id === id);
    return eq ? `${eq.equipmentCode} - ${eq.equipmentName}` : id;
  };

  const getTemplateName = (id: string) => {
    return templates?.find(t => t.id === id)?.templateName || id;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 flex-wrap">
        <Select value={filterResult} onValueChange={setFilterResult}>
          <SelectTrigger className="w-40" data-testid="select-filter-result">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Results</SelectItem>
            <SelectItem value="PASS">Pass</SelectItem>
            <SelectItem value="FAIL">Fail</SelectItem>
            <SelectItem value="PARTIAL">Partial</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterEquipmentId} onValueChange={setFilterEquipmentId}>
          <SelectTrigger className="w-60" data-testid="select-filter-equipment">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Equipment</SelectItem>
            {equipment?.map(eq => (
              <SelectItem key={eq.id} value={eq.id}>
                {eq.equipmentCode} - {eq.equipmentName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
        </div>
      ) : filteredRecords.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No completed checklists found</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Equipment</TableHead>
                  <TableHead>Template</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead>Remarks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map(record => (
                  <TableRow key={record.id} data-testid={`row-record-${record.id}`}>
                    <TableCell className="text-sm" data-testid={`text-date-${record.id}`}>
                      {record.completedDate}
                    </TableCell>
                    <TableCell className="text-sm" data-testid={`text-equipment-${record.id}`}>
                      {getEquipmentName(record.equipmentId)}
                    </TableCell>
                    <TableCell className="text-sm" data-testid={`text-template-${record.id}`}>
                      {getTemplateName(record.templateId)}
                    </TableCell>
                    <TableCell>
                      {getResultBadge(record.overallResult)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                      {record.remarks || "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
