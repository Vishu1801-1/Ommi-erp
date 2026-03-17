import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Target, Plus } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Designation, Department } from "@shared/schema";

const LEVEL_LABELS: Record<number, string> = {
  1: "C-Suite / Director",
  2: "VP / Head",
  3: "Manager",
  4: "Lead / Engineer",
  5: "Supervisor / Specialist",
  6: "Operator / Associate",
  7: "Trainee / Intern",
};

export default function DesignationsMasterPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Designation | null>(null);
  const [form, setForm] = useState({ code: "", title: "", level: 3, departmentId: "" });

  const { toast } = useToast();

  const { data: designations, isLoading } = useQuery<Designation[]>({
    queryKey: ["/api/designations"],
  });

  const { data: departments } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const payload = { ...data, departmentId: data.departmentId || null };
      await apiRequest("POST", "/api/designations", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/designations"] });
      toast({ title: "Designation created" });
      setDialogOpen(false);
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof form> }) => {
      const payload = { ...data, departmentId: data.departmentId || null };
      await apiRequest("PATCH", `/api/designations/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/designations"] });
      toast({ title: "Designation updated" });
      setDialogOpen(false);
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ code: "", title: "", level: 3, departmentId: "" });
    setDialogOpen(true);
  };

  const openEdit = (desig: Designation) => {
    setEditing(desig);
    setForm({ code: desig.code, title: desig.title, level: desig.level, departmentId: desig.departmentId || "" });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editing) {
      updateMutation.mutate({ id: editing.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const sortedDesignations = designations?.slice().sort((a, b) => a.level - b.level || a.title.localeCompare(b.title));

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 p-1">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Target className="h-6 w-6 text-muted-foreground" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Designations</h1>
            <p className="text-sm text-muted-foreground">Manage organizational designations and titles</p>
          </div>
        </div>
        <Button onClick={openCreate} data-testid="button-add-designation">
          <Plus className="h-4 w-4 mr-2" />
          Add Designation
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Designations ({designations?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedDesignations?.map((desig) => {
                  const dept = departments?.find((d) => d.id === desig.departmentId);
                  return (
                    <TableRow key={desig.id} data-testid={`row-designation-${desig.id}`}>
                      <TableCell className="font-mono text-sm" data-testid={`text-desig-code-${desig.id}`}>{desig.code}</TableCell>
                      <TableCell className="font-medium" data-testid={`text-desig-title-${desig.id}`}>{desig.title}</TableCell>
                      <TableCell>
                        <Badge variant="outline" data-testid={`badge-level-${desig.id}`}>
                          L{desig.level} — {LEVEL_LABELS[desig.level] || `Level ${desig.level}`}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">{dept?.name || "\u2014"}</TableCell>
                      <TableCell>
                        <Badge variant={desig.isActive ? "outline" : "secondary"} data-testid={`badge-status-${desig.id}`}>
                          {desig.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(desig)} data-testid={`button-edit-${desig.id}`}>
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Designation" : "Add Designation"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Code</Label>
              <Input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="e.g. MGR_PROD"
                disabled={!!editing}
                data-testid="input-desig-code"
              />
            </div>
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Production Manager"
                data-testid="input-desig-title"
              />
            </div>
            <div className="space-y-2">
              <Label>Level</Label>
              <Select
                value={String(form.level)}
                onValueChange={(v) => setForm({ ...form, level: parseInt(v) })}
              >
                <SelectTrigger data-testid="select-desig-level">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(LEVEL_LABELS).map(([val, label]) => (
                    <SelectItem key={val} value={val}>
                      L{val} — {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Department (optional)</Label>
              <Select
                value={form.departmentId || "__none__"}
                onValueChange={(v) => setForm({ ...form, departmentId: v === "__none__" ? "" : v })}
              >
                <SelectTrigger data-testid="select-desig-department">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {departments?.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isPending || !form.code || !form.title} data-testid="button-save">
              {isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
