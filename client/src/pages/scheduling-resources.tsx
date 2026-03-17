import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
  DialogDescription,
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
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Users,
  Cpu,
  Hammer,
  Factory,
} from "lucide-react";
import type { SchedulingResource, Plant, Equipment, Employee, Die } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type WorkCenterType = {
  id: string;
  wcCode: string;
  wcName: string;
  plantId: string;
};

const resourceTypes = [
  { value: "WORK_CENTER", label: "Work Center" },
  { value: "MACHINE", label: "Machine" },
  { value: "OPERATOR", label: "Operator" },
  { value: "DIE", label: "Die" },
];

const emptyResource = {
  resourceCode: "",
  resourceName: "",
  resourceType: "WORK_CENTER",
  linkedId: "",
  plantId: "",
  availableHoursPerDay: "8",
  efficiencyFactor: "1.0",
  maxConcurrentJobs: "1",
  setupTimeMinutes: "0",
};

function getTypeBadge(type: string | null) {
  switch (type) {
    case "WORK_CENTER":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Work Center</Badge>;
    case "MACHINE":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Machine</Badge>;
    case "OPERATOR":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Operator</Badge>;
    case "DIE":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">Die</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

export default function SchedulingResourcesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState(emptyResource);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: resources, isLoading, refetch } = useQuery<SchedulingResource[]>({
    queryKey: ["/api/aps/resources"],
  });

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const { data: workCenters } = useQuery<WorkCenterType[]>({
    queryKey: ["/api/work-centers"],
  });

  const { data: equipment } = useQuery<Equipment[]>({
    queryKey: ["/api/cmms/equipment"],
  });

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: dies } = useQuery<Die[]>({
    queryKey: ["/api/dies"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyResource) => {
      const payload = {
        ...data,
        availableHoursPerDay: data.availableHoursPerDay ? parseFloat(data.availableHoursPerDay).toFixed(2) : "8.00",
        efficiencyFactor: data.efficiencyFactor ? parseFloat(data.efficiencyFactor).toFixed(2) : "1.00",
        maxConcurrentJobs: data.maxConcurrentJobs ? parseInt(data.maxConcurrentJobs) : 1,
        setupTimeMinutes: data.setupTimeMinutes ? parseInt(data.setupTimeMinutes) : 0,
        linkedId: data.linkedId || null,
      };
      const res = await apiRequest("POST", "/api/aps/resources", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/aps/resources"] });
      setIsFormOpen(false);
      resetForm();
      toast({ title: "Resource created", description: "The scheduling resource has been added." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create resource", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyResource }) => {
      const payload = {
        ...data,
        availableHoursPerDay: data.availableHoursPerDay ? parseFloat(data.availableHoursPerDay).toFixed(2) : "8.00",
        efficiencyFactor: data.efficiencyFactor ? parseFloat(data.efficiencyFactor).toFixed(2) : "1.00",
        maxConcurrentJobs: data.maxConcurrentJobs ? parseInt(data.maxConcurrentJobs) : 1,
        setupTimeMinutes: data.setupTimeMinutes ? parseInt(data.setupTimeMinutes) : 0,
        linkedId: data.linkedId || null,
      };
      const res = await apiRequest("PATCH", `/api/aps/resources/${id}`, payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/aps/resources"] });
      setIsFormOpen(false);
      resetForm();
      toast({ title: "Resource updated", description: "The scheduling resource has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update resource", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData(emptyResource);
    setEditingId(null);
  };

  const handleEdit = (resource: SchedulingResource) => {
    setEditingId(resource.id);
    setFormData({
      resourceCode: resource.resourceCode || "",
      resourceName: resource.resourceName || "",
      resourceType: resource.resourceType || "WORK_CENTER",
      linkedId: resource.linkedId || "",
      plantId: resource.plantId || "",
      availableHoursPerDay: resource.availableHoursPerDay || "8",
      efficiencyFactor: resource.efficiencyFactor || "1.0",
      maxConcurrentJobs: resource.maxConcurrentJobs?.toString() || "1",
      setupTimeMinutes: resource.setupTimeMinutes?.toString() || "0",
    });
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const getLinkedOptions = () => {
    switch (formData.resourceType) {
      case "WORK_CENTER":
        return workCenters?.map(wc => ({ id: wc.id, name: wc.wcName })) || [];
      case "MACHINE":
        return equipment?.map(eq => ({ id: eq.id, name: eq.equipmentName })) || [];
      case "OPERATOR":
        return employees?.map(emp => ({ id: emp.id, name: `${emp.firstName} ${emp.lastName}` })) || [];
      case "DIE":
        return dies?.map(d => ({ id: d.id, name: d.dieName })) || [];
      default:
        return [];
    }
  };

  const getLinkedName = (type: string | null, linkedId: string | null) => {
    if (!linkedId) return "-";
    switch (type) {
      case "WORK_CENTER":
        const wc = workCenters?.find(w => w.id === linkedId);
        return wc ? wc.wcName : "-";
      case "MACHINE":
        const eq = equipment?.find(e => e.id === linkedId);
        return eq ? eq.equipmentName : "-";
      case "OPERATOR":
        const emp = employees?.find(e => e.id === linkedId);
        return emp ? `${emp.firstName} ${emp.lastName}` : "-";
      case "DIE":
        const die = dies?.find(d => d.id === linkedId);
        return die ? die.dieName : "-";
      default:
        return "-";
    }
  };

  const getPlantName = (id: string | null) => {
    if (!id) return "-";
    const plant = plants?.find(p => p.id === id);
    return plant ? plant.plantName : "-";
  };

  const filteredResources = resources?.filter(r => {
    const matchesSearch = 
      r.resourceCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.resourceName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "ALL" || r.resourceType === typeFilter;
    return matchesSearch && matchesType;
  }) || [];

  const workCenterCount = resources?.filter(r => r.resourceType === "WORK_CENTER").length || 0;
  const machineCount = resources?.filter(r => r.resourceType === "MACHINE").length || 0;
  const operatorCount = resources?.filter(r => r.resourceType === "OPERATOR").length || 0;
  const dieCount = resources?.filter(r => r.resourceType === "DIE").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Scheduling Resources</h1>
          <p className="text-muted-foreground">Manage resources for production scheduling</p>
        </div>
        <Button onClick={() => { resetForm(); setIsFormOpen(true); }} data-testid="button-create-resource">
          <Plus className="w-4 h-4 mr-2" />
          New Resource
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Work Centers</p>
                <p className="text-2xl font-bold text-blue-600" data-testid="count-work-centers">{workCenterCount}</p>
              </div>
              <Factory className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Machines</p>
                <p className="text-2xl font-bold text-emerald-600" data-testid="count-machines">{machineCount}</p>
              </div>
              <Cpu className="w-8 h-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Operators</p>
                <p className="text-2xl font-bold text-green-600" data-testid="count-operators">{operatorCount}</p>
              </div>
              <Users className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Dies</p>
                <p className="text-2xl font-bold text-orange-600" data-testid="count-dies">{dieCount}</p>
              </div>
              <Hammer className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search resources..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-resources"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40" data-testid="select-type-filter">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Types</SelectItem>
                  {resourceTypes.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" size="icon" onClick={() => refetch()} data-testid="button-refresh">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredResources.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No scheduling resources found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Resource Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Linked To</TableHead>
                    <TableHead>Plant</TableHead>
                    <TableHead className="text-right">Hours/Day</TableHead>
                    <TableHead className="text-right">Efficiency</TableHead>
                    <TableHead className="w-[80px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredResources.map((resource) => (
                    <TableRow key={resource.id} data-testid={`row-resource-${resource.id}`}>
                      <TableCell className="font-mono font-medium">{resource.resourceCode}</TableCell>
                      <TableCell>{resource.resourceName}</TableCell>
                      <TableCell>{getTypeBadge(resource.resourceType)}</TableCell>
                      <TableCell>{getLinkedName(resource.resourceType, resource.linkedId)}</TableCell>
                      <TableCell>{getPlantName(resource.plantId)}</TableCell>
                      <TableCell className="text-right font-mono">{resource.availableHoursPerDay || "8.00"}</TableCell>
                      <TableCell className="text-right font-mono">{resource.efficiencyFactor || "1.00"}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(resource)}
                          data-testid={`button-edit-${resource.id}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Dialog open={isFormOpen} onOpenChange={(open) => { if (!open) resetForm(); setIsFormOpen(open); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Resource" : "New Resource"}</DialogTitle>
            <DialogDescription>
              {editingId ? "Update scheduling resource details" : "Add a new scheduling resource"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="resourceCode">Resource Code *</Label>
                <Input
                  id="resourceCode"
                  value={formData.resourceCode}
                  onChange={(e) => setFormData({ ...formData, resourceCode: e.target.value })}
                  placeholder="RES-001"
                  required
                  data-testid="input-resource-code"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="resourceName">Resource Name *</Label>
                <Input
                  id="resourceName"
                  value={formData.resourceName}
                  onChange={(e) => setFormData({ ...formData, resourceName: e.target.value })}
                  placeholder="Forging Line 1"
                  required
                  data-testid="input-resource-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="resourceType">Resource Type *</Label>
                <Select
                  value={formData.resourceType}
                  onValueChange={(value) => setFormData({ ...formData, resourceType: value, linkedId: "" })}
                >
                  <SelectTrigger data-testid="select-resource-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {resourceTypes.map(t => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="linkedId">Linked To</Label>
                <Select
                  value={formData.linkedId || "_none"}
                  onValueChange={(value) => setFormData({ ...formData, linkedId: value === "_none" ? "" : value })}
                >
                  <SelectTrigger data-testid="select-linked-id">
                    <SelectValue placeholder="Select linked item" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">None</SelectItem>
                    {getLinkedOptions().map(opt => (
                      <SelectItem key={opt.id} value={opt.id}>{opt.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="plantId">Plant *</Label>
                <Select
                  value={formData.plantId}
                  onValueChange={(value) => setFormData({ ...formData, plantId: value })}
                >
                  <SelectTrigger data-testid="select-plant">
                    <SelectValue placeholder="Select plant" />
                  </SelectTrigger>
                  <SelectContent>
                    {plants?.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.plantName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="availableHoursPerDay">Available Hours/Day</Label>
                <Input
                  id="availableHoursPerDay"
                  type="number"
                  step="0.5"
                  value={formData.availableHoursPerDay}
                  onChange={(e) => setFormData({ ...formData, availableHoursPerDay: e.target.value })}
                  placeholder="8"
                  data-testid="input-hours-per-day"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="efficiencyFactor">Efficiency Factor</Label>
                <Input
                  id="efficiencyFactor"
                  type="number"
                  step="0.01"
                  value={formData.efficiencyFactor}
                  onChange={(e) => setFormData({ ...formData, efficiencyFactor: e.target.value })}
                  placeholder="1.0"
                  data-testid="input-efficiency-factor"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxConcurrentJobs">Max Concurrent Jobs</Label>
                <Input
                  id="maxConcurrentJobs"
                  type="number"
                  value={formData.maxConcurrentJobs}
                  onChange={(e) => setFormData({ ...formData, maxConcurrentJobs: e.target.value })}
                  placeholder="1"
                  data-testid="input-max-concurrent-jobs"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="setupTimeMinutes">Setup Time (mins)</Label>
                <Input
                  id="setupTimeMinutes"
                  type="number"
                  value={formData.setupTimeMinutes}
                  onChange={(e) => setFormData({ ...formData, setupTimeMinutes: e.target.value })}
                  placeholder="0"
                  data-testid="input-setup-time"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { resetForm(); setIsFormOpen(false); }}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-submit">
                {(createMutation.isPending || updateMutation.isPending) ? "Saving..." : (editingId ? "Update" : "Create")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
