import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type ProductMachiningOperation } from "@shared/schema";
import { Plus, Trash2, Pencil, Wrench, Save } from "lucide-react";

const MACHINE_TYPES = ["CNC_LATHE", "CNC_MILL", "VMC", "HMC", "DRILL", "GRIND", "BORE", "BROACH"];
const COOLANT_TYPES = ["FLOOD", "MIST", "DRY", "MQL"];

interface MachiningOpsTabProps {
  productId: string;
  isReadOnly: boolean;
}

function getDefaultFormData(): Partial<ProductMachiningOperation> {
  return {
    operationNumber: 10,
    operationName: "",
    machineType: "",
    machineId: "",
    cycleTimeSeconds: null,
    setupTimeMinutes: null,
    features: "",
    cncProgramRef: "",
    fixtureRequired: "",
    fixtureId: "",
    coolantType: "",
    inProcessInspection: false,
    inspectionNotes: "",
  };
}

function OperationFormFields({
  formData,
  setFormData,
}: {
  formData: Partial<ProductMachiningOperation>;
  setFormData: (data: Partial<ProductMachiningOperation>) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div className="space-y-1.5">
        <Label>Operation Number</Label>
        <Input
          data-testid="input-operation-number"
          type="number"
          value={formData.operationNumber ?? ""}
          onChange={(e) => setFormData({ ...formData, operationNumber: e.target.value ? parseInt(e.target.value) : undefined })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Operation Name</Label>
        <Input
          data-testid="input-operation-name"
          placeholder="e.g. OP10 - Rough Turn"
          value={formData.operationName ?? ""}
          onChange={(e) => setFormData({ ...formData, operationName: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Machine Type</Label>
        <Select
          value={formData.machineType ?? ""}
          onValueChange={(v) => setFormData({ ...formData, machineType: v })}
        >
          <SelectTrigger data-testid="select-machine-type">
            <SelectValue placeholder="Select machine type" />
          </SelectTrigger>
          <SelectContent>
            {MACHINE_TYPES.map((t) => (
              <SelectItem key={t} value={t}>{t.replace(/_/g, " ")}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>Machine ID</Label>
        <Input
          data-testid="input-machine-id"
          value={formData.machineId ?? ""}
          onChange={(e) => setFormData({ ...formData, machineId: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Cycle Time (sec)</Label>
        <Input
          data-testid="input-cycle-time"
          type="number"
          value={formData.cycleTimeSeconds ?? ""}
          onChange={(e) => setFormData({ ...formData, cycleTimeSeconds: e.target.value ? parseInt(e.target.value) : null })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Setup Time (min)</Label>
        <Input
          data-testid="input-setup-time"
          type="number"
          value={formData.setupTimeMinutes ?? ""}
          onChange={(e) => setFormData({ ...formData, setupTimeMinutes: e.target.value ? parseInt(e.target.value) : null })}
        />
      </div>
      <div className="space-y-1.5 md:col-span-2 lg:col-span-3">
        <Label>Features</Label>
        <Textarea
          data-testid="input-features"
          placeholder="What gets machined in this operation"
          value={formData.features ?? ""}
          onChange={(e) => setFormData({ ...formData, features: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>CNC Program Ref</Label>
        <Input
          data-testid="input-cnc-program"
          value={formData.cncProgramRef ?? ""}
          onChange={(e) => setFormData({ ...formData, cncProgramRef: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Fixture Required</Label>
        <Input
          data-testid="input-fixture-required"
          value={formData.fixtureRequired ?? ""}
          onChange={(e) => setFormData({ ...formData, fixtureRequired: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Fixture ID</Label>
        <Input
          data-testid="input-fixture-id"
          value={formData.fixtureId ?? ""}
          onChange={(e) => setFormData({ ...formData, fixtureId: e.target.value })}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Coolant Type</Label>
        <Select
          value={formData.coolantType ?? ""}
          onValueChange={(v) => setFormData({ ...formData, coolantType: v })}
        >
          <SelectTrigger data-testid="select-coolant-type">
            <SelectValue placeholder="Select coolant type" />
          </SelectTrigger>
          <SelectContent>
            {COOLANT_TYPES.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5 flex items-end gap-3">
        <div className="flex items-center gap-2">
          <Switch
            data-testid="switch-in-process-inspection"
            checked={formData.inProcessInspection ?? false}
            onCheckedChange={(v) => setFormData({ ...formData, inProcessInspection: v })}
          />
          <Label>In-Process Inspection</Label>
        </div>
      </div>
      {formData.inProcessInspection && (
        <div className="space-y-1.5 md:col-span-2 lg:col-span-3">
          <Label>Inspection Notes</Label>
          <Textarea
            data-testid="input-inspection-notes"
            value={formData.inspectionNotes ?? ""}
            onChange={(e) => setFormData({ ...formData, inspectionNotes: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}

export function MachiningOpsTab({ productId, isReadOnly }: MachiningOpsTabProps) {
  const { toast } = useToast();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addFormData, setAddFormData] = useState<Partial<ProductMachiningOperation>>(getDefaultFormData());
  const [editFormData, setEditFormData] = useState<Partial<ProductMachiningOperation>>({});

  const { data: operations = [], isLoading } = useQuery<ProductMachiningOperation[]>({
    queryKey: ['/api/products', productId, 'machining-operations'],
  });

  const sorted = [...operations].sort((a, b) => (a.operationNumber ?? 0) - (b.operationNumber ?? 0));

  const totalCycleTime = sorted.reduce((sum, op) => sum + (op.cycleTimeSeconds ?? 0), 0);

  const nextOpNumber = sorted.length > 0
    ? (sorted[sorted.length - 1].operationNumber ?? 0) + 10
    : 10;

  const createMutation = useMutation({
    mutationFn: async (data: Partial<ProductMachiningOperation>) => {
      const res = await apiRequest("POST", `/api/products/${productId}/machining-operations`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products', productId, 'machining-operations'] });
      toast({ title: "Operation added" });
      setShowAddDialog(false);
      setAddFormData(getDefaultFormData());
    },
    onError: (error: Error) => {
      toast({ title: "Error adding operation", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ProductMachiningOperation> }) => {
      const res = await apiRequest("PATCH", `/api/products/${productId}/machining-operations/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products', productId, 'machining-operations'] });
      toast({ title: "Operation updated" });
      setEditingId(null);
    },
    onError: (error: Error) => {
      toast({ title: "Error updating operation", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/products/${productId}/machining-operations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products', productId, 'machining-operations'] });
      toast({ title: "Operation deleted" });
    },
    onError: (error: Error) => {
      toast({ title: "Error deleting operation", description: error.message, variant: "destructive" });
    },
  });

  const handleOpenAdd = () => {
    setAddFormData({ ...getDefaultFormData(), operationNumber: nextOpNumber });
    setShowAddDialog(true);
  };

  const handleStartEdit = (op: ProductMachiningOperation) => {
    setEditingId(op.id);
    setEditFormData({ ...op });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
        <div className="flex items-center gap-3 flex-wrap">
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            Machining Operations
          </CardTitle>
          {totalCycleTime > 0 && (
            <Badge variant="secondary" data-testid="badge-total-cycle-time">
              Total Cycle: {totalCycleTime}s
            </Badge>
          )}
        </div>
        {!isReadOnly && (
          <Button data-testid="button-add-operation" onClick={handleOpenAdd}>
            <Plus className="h-4 w-4 mr-1" />
            Add Operation
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-sm text-muted-foreground" data-testid="text-loading">Loading machining operations...</div>
        ) : sorted.length === 0 ? (
          <div className="text-sm text-muted-foreground py-8 text-center space-y-2" data-testid="text-empty-state">
            <div>No machining operations defined</div>
            {isReadOnly && (
              <div data-testid="text-edit-hint">Switch to Edit mode to add operations</div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {isReadOnly && (
              <div className="text-sm text-muted-foreground px-1" data-testid="text-readonly-hint">
                Viewing in read-only mode. Click Edit to make changes.
              </div>
            )}
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Op #</TableHead>
                  <TableHead>Op Name</TableHead>
                  <TableHead>Machine Type</TableHead>
                  <TableHead>Machine ID</TableHead>
                  <TableHead>Cycle Time</TableHead>
                  <TableHead>Setup Time</TableHead>
                  <TableHead>Features</TableHead>
                  <TableHead>CNC Program</TableHead>
                  {!isReadOnly && <TableHead>Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {sorted.map((op) => (
                  editingId === op.id ? (
                    <TableRow key={op.id} data-testid={`row-operation-edit-${op.id}`}>
                      <TableCell colSpan={isReadOnly ? 8 : 9}>
                        <div className="space-y-4 py-2">
                          <OperationFormFields formData={editFormData} setFormData={setEditFormData} />
                          <div className="flex gap-2">
                            <Button
                              data-testid={`button-save-edit-${op.id}`}
                              onClick={() => updateMutation.mutate({ id: op.id, data: editFormData })}
                              disabled={updateMutation.isPending}
                            >
                              <Save className="h-4 w-4 mr-1" />
                              {updateMutation.isPending ? "Saving..." : "Save"}
                            </Button>
                            <Button
                              variant="outline"
                              data-testid={`button-cancel-edit-${op.id}`}
                              onClick={() => setEditingId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    <TableRow key={op.id} data-testid={`row-operation-${op.id}`}>
                      <TableCell>
                        <Badge variant="outline" data-testid={`badge-op-number-${op.id}`}>
                          {op.operationNumber}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`text-op-name-${op.id}`}>{op.operationName}</TableCell>
                      <TableCell data-testid={`text-machine-type-${op.id}`}>
                        {op.machineType ? op.machineType.replace(/_/g, " ") : "-"}
                      </TableCell>
                      <TableCell data-testid={`text-machine-id-${op.id}`}>{op.machineId || "-"}</TableCell>
                      <TableCell data-testid={`text-cycle-time-${op.id}`}>
                        {op.cycleTimeSeconds != null ? `${op.cycleTimeSeconds}s` : "-"}
                      </TableCell>
                      <TableCell data-testid={`text-setup-time-${op.id}`}>
                        {op.setupTimeMinutes != null ? `${op.setupTimeMinutes}m` : "-"}
                      </TableCell>
                      <TableCell data-testid={`text-features-${op.id}`}>
                        <span className="max-w-[200px] truncate block">{op.features || "-"}</span>
                      </TableCell>
                      <TableCell data-testid={`text-cnc-program-${op.id}`}>{op.cncProgramRef || "-"}</TableCell>
                      {!isReadOnly && (
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              size="icon"
                              variant="ghost"
                              data-testid={`button-edit-operation-${op.id}`}
                              onClick={() => handleStartEdit(op)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              data-testid={`button-delete-operation-${op.id}`}
                              onClick={() => deleteMutation.mutate(op.id)}
                              disabled={deleteMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  )
                ))}
              </TableBody>
            </Table>
          </div>
          </div>
        )}
      </CardContent>

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Machining Operation</DialogTitle>
          </DialogHeader>
          <OperationFormFields formData={addFormData} setFormData={setAddFormData} />
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              data-testid="button-cancel-add"
              onClick={() => setShowAddDialog(false)}
            >
              Cancel
            </Button>
            <Button
              data-testid="button-save-add"
              onClick={() => createMutation.mutate(addFormData)}
              disabled={createMutation.isPending || !addFormData.operationName}
            >
              <Plus className="h-4 w-4 mr-1" />
              {createMutation.isPending ? "Adding..." : "Add Operation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
