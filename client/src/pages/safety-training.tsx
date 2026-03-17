import { usePermissions } from "@/hooks/use-permissions";
import { useState } from "react";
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
  Edit,
  GraduationCap,
  Shield,
  Clock,
  Award,
} from "lucide-react";
import type { SafetyTraining } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const trainingTypes = [
  { value: "INDUCTION", label: "Induction" },
  { value: "REFRESHER", label: "Refresher" },
  { value: "SPECIALIZED", label: "Specialized" },
  { value: "EMERGENCY", label: "Emergency" },
];

const emptyTraining = {
  trainingCode: "",
  trainingName: "",
  trainingType: "INDUCTION",
  description: "",
  durationHours: "",
  validityMonths: "",
  isActive: true,
};

function getTypeBadge(type: string | null) {
  switch (type) {
    case "INDUCTION":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Induction</Badge>;
    case "REFRESHER":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Refresher</Badge>;
    case "SPECIALIZED":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Specialized</Badge>;
    case "EMERGENCY":
      return <Badge variant="destructive">Emergency</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

export default function SafetyTrainingPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTraining, setEditingTraining] = useState<SafetyTraining | null>(null);
  const [formData, setFormData] = useState(emptyTraining);
  const { toast } = useToast();

  const { data: trainings, isLoading, refetch } = useQuery<SafetyTraining[]>({
    queryKey: ["/api/ehs/training"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyTraining) => {
      const payload = {
        ...data,
        durationHours: data.durationHours ? parseFloat(data.durationHours).toFixed(2) : null,
        validityMonths: data.validityMonths ? parseInt(data.validityMonths) : null,
      };
      const res = await apiRequest("POST", "/api/ehs/training", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ehs/training"] });
      setIsFormOpen(false);
      setFormData(emptyTraining);
      toast({ title: "Training created", description: "The safety training has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create training", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyTraining }) => {
      const payload = {
        ...data,
        durationHours: data.durationHours ? parseFloat(data.durationHours).toFixed(2) : null,
        validityMonths: data.validityMonths ? parseInt(data.validityMonths) : null,
      };
      await apiRequest("PATCH", `/api/ehs/training/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ehs/training"] });
      setIsFormOpen(false);
      setEditingTraining(null);
      setFormData(emptyTraining);
      toast({ title: "Training updated", description: "The safety training has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update training", variant: "destructive" });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      await apiRequest("PATCH", `/api/ehs/training/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ehs/training"] });
      toast({ title: "Status updated", description: "The training status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const openCreateDialog = () => {
    setEditingTraining(null);
    setFormData(emptyTraining);
    setIsFormOpen(true);
  };

  const openEditDialog = (training: SafetyTraining) => {
    setEditingTraining(training);
    setFormData({
      trainingCode: training.trainingCode || "",
      trainingName: training.trainingName || "",
      trainingType: training.trainingType || "INDUCTION",
      description: training.description || "",
      durationHours: training.durationHours ? training.durationHours.toString() : "",
      validityMonths: training.validityMonths ? training.validityMonths.toString() : "",
      isActive: training.isActive !== false,
    });
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTraining) {
      updateMutation.mutate({ id: editingTraining.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const filteredTrainings = trainings?.filter(training => {
    const matchesSearch =
      training.trainingCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      training.trainingName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "ALL" || training.trainingType === typeFilter;
    const matchesStatus = statusFilter === "ALL" || 
      (statusFilter === "ACTIVE" && training.isActive) ||
      (statusFilter === "INACTIVE" && !training.isActive);
    return matchesSearch && matchesType && matchesStatus;
  }) || [];

  const totalCount = trainings?.length || 0;
  const activeCount = trainings?.filter(t => t.isActive).length || 0;
  const inductionCount = trainings?.filter(t => t.trainingType === "INDUCTION").length || 0;
  const specializedCount = trainings?.filter(t => t.trainingType === "SPECIALIZED").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Safety Training Programs</h1>
          <p className="text-muted-foreground">Manage safety training programs and certifications</p>
        </div>
        {hasPermission("EHS_TRAINING", "CREATE") && (
          <Button onClick={openCreateDialog} data-testid="button-create-training">
  
          <Plus className="w-4 h-4 mr-2" />
          New Training
        </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Programs</p>
                <p className="text-2xl font-bold" data-testid="count-total">{totalCount}</p>
              </div>
              <GraduationCap className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600" data-testid="count-active">{activeCount}</p>
              </div>
              <Shield className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Induction</p>
                <p className="text-2xl font-bold text-blue-600" data-testid="count-induction">{inductionCount}</p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Specialized</p>
                <p className="text-2xl font-bold text-emerald-600" data-testid="count-specialized">{specializedCount}</p>
              </div>
              <Award className="w-8 h-8 text-emerald-500" />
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
                  placeholder="Search training..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-training"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40" data-testid="select-type-filter">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Types</SelectItem>
                  {trainingTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32" data-testid="select-status-filter">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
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
          ) : filteredTrainings.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <GraduationCap className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No safety trainings found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Training Code</TableHead>
                    <TableHead>Training Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Duration (hrs)</TableHead>
                    <TableHead>Validity (months)</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTrainings.map((training) => (
                    <TableRow key={training.id} data-testid={`row-training-${training.id}`}>
                      <TableCell className="font-mono font-medium">{training.trainingCode}</TableCell>
                      <TableCell>{training.trainingName}</TableCell>
                      <TableCell>{getTypeBadge(training.trainingType)}</TableCell>
                      <TableCell>{training.durationHours || "-"}</TableCell>
                      <TableCell>{training.validityMonths || "-"}</TableCell>
                      <TableCell>
                        <Switch
                          checked={training.isActive !== false}
                          onCheckedChange={(checked) => 
                            toggleMutation.mutate({ id: training.id, isActive: checked })
                          }
                          data-testid={`switch-active-${training.id}`}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => openEditDialog(training)}
                          data-testid={`button-edit-${training.id}`}
                        >
                          <Edit className="w-4 h-4" />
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

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingTraining ? "Edit Training" : "New Training Program"}</DialogTitle>
            <DialogDescription>
              {editingTraining ? "Update safety training details" : "Create a new safety training program"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="trainingCode">Training Code *</Label>
                  <Input
                    id="trainingCode"
                    value={formData.trainingCode}
                    onChange={(e) => setFormData({ ...formData, trainingCode: e.target.value })}
                    required
                    data-testid="input-training-code"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trainingType">Training Type *</Label>
                  <Select
                    value={formData.trainingType}
                    onValueChange={(value) => setFormData({ ...formData, trainingType: value })}
                  >
                    <SelectTrigger data-testid="select-training-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {trainingTypes.map(type => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="trainingName">Training Name *</Label>
                <Input
                  id="trainingName"
                  value={formData.trainingName}
                  onChange={(e) => setFormData({ ...formData, trainingName: e.target.value })}
                  required
                  data-testid="input-training-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  data-testid="input-description"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="durationHours">Duration (hours)</Label>
                  <Input
                    id="durationHours"
                    type="number"
                    step="0.5"
                    min="0"
                    value={formData.durationHours}
                    onChange={(e) => setFormData({ ...formData, durationHours: e.target.value })}
                    data-testid="input-duration-hours"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="validityMonths">Validity (months)</Label>
                  <Input
                    id="validityMonths"
                    type="number"
                    min="1"
                    value={formData.validityMonths}
                    onChange={(e) => setFormData({ ...formData, validityMonths: e.target.value })}
                    data-testid="input-validity-months"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  data-testid="switch-form-active"
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createMutation.isPending || updateMutation.isPending} 
                data-testid="button-submit-training"
              >
                {createMutation.isPending || updateMutation.isPending 
                  ? "Saving..." 
                  : editingTraining ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
