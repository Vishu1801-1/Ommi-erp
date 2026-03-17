import { usePermissions } from "@/hooks/use-permissions";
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
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Plus,
  Search,
  RefreshCw,
  CalendarIcon,
  FileCheck,
  AlertTriangle,
  Clock,
  CheckCircle2,
} from "lucide-react";
import type { EmployeeTrainingRecord, Employee, SafetyTraining } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format, differenceInDays, addDays } from "date-fns";
import { cn } from "@/lib/utils";

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "VALID", label: "Valid" },
  { value: "EXPIRED", label: "Expired" },
  { value: "SCHEDULED", label: "Scheduled" },
];

const emptyRecord = {
  employeeId: "",
  trainingId: "",
  conductedBy: "",
  score: "",
  certificateNumber: "",
};

function getStatusBadge(record: EmployeeTrainingRecord) {
  const status = record.status;
  const expiryDate = record.expiryDate ? new Date(record.expiryDate) : null;
  const now = new Date();
  
  if (status === "SCHEDULED") {
    return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid="status-scheduled">Scheduled</Badge>;
  }
  
  if (expiryDate) {
    const daysUntilExpiry = differenceInDays(expiryDate, now);
    if (daysUntilExpiry < 0) {
      return <Badge variant="destructive" data-testid="status-expired">Expired</Badge>;
    }
    if (daysUntilExpiry <= 30) {
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid="status-expiring">Expiring Soon</Badge>;
    }
  }
  
  return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid="status-valid">Valid</Badge>;
}

function isExpiredOrExpiring(record: EmployeeTrainingRecord): { expired: boolean; expiringSoon: boolean } {
  const expiryDate = record.expiryDate ? new Date(record.expiryDate) : null;
  if (!expiryDate) return { expired: false, expiringSoon: false };
  
  const now = new Date();
  const daysUntilExpiry = differenceInDays(expiryDate, now);
  
  return {
    expired: daysUntilExpiry < 0,
    expiringSoon: daysUntilExpiry >= 0 && daysUntilExpiry <= 30,
  };
}

export default function TrainingRecordsPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [employeeFilter, setEmployeeFilter] = useState("ALL");
  const [trainingFilter, setTrainingFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState(emptyRecord);
  const [trainingDate, setTrainingDate] = useState<Date | undefined>(new Date());
  const { toast } = useToast();

  const { data: records, isLoading, refetch } = useQuery<EmployeeTrainingRecord[]>({
    queryKey: ["/api/ehs/training-records"],
  });

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: trainings } = useQuery<SafetyTraining[]>({
    queryKey: ["/api/ehs/training"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyRecord) => {
      const payload = {
        ...data,
        trainingDate: trainingDate ? format(trainingDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        score: data.score ? parseFloat(data.score).toFixed(2) : null,
        conductedBy: data.conductedBy || null,
        certificateNumber: data.certificateNumber || null,
      };
      const res = await apiRequest("POST", "/api/ehs/training-records", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ehs/training-records"] });
      setIsCreateOpen(false);
      resetForm();
      toast({ title: "Record created", description: "The training record has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create record", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData(emptyRecord);
    setTrainingDate(new Date());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const filteredRecords = records?.filter(record => {
    const employee = employees?.find(e => e.id === record.employeeId);
    const training = trainings?.find(t => t.id === record.trainingId);
    const employeeName = employee ? `${employee.firstName} ${employee.lastName}` : "";
    
    const matchesSearch =
      employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      training?.trainingName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.certificateNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesEmployee = employeeFilter === "ALL" || record.employeeId === employeeFilter;
    const matchesTraining = trainingFilter === "ALL" || record.trainingId === trainingFilter;
    
    let matchesStatus = true;
    if (statusFilter !== "ALL") {
      const { expired, expiringSoon } = isExpiredOrExpiring(record);
      if (statusFilter === "VALID") {
        matchesStatus = !expired && !expiringSoon && record.status !== "SCHEDULED";
      } else if (statusFilter === "EXPIRED") {
        matchesStatus = expired;
      } else if (statusFilter === "SCHEDULED") {
        matchesStatus = record.status === "SCHEDULED";
      }
    }
    
    return matchesSearch && matchesEmployee && matchesTraining && matchesStatus;
  }) || [];

  const getEmployeeName = (id: string | null) => {
    if (!id) return "-";
    const employee = employees?.find(e => e.id === id);
    return employee ? `${employee.firstName} ${employee.lastName}` : "-";
  };

  const getTrainingName = (id: string | null) => {
    if (!id) return "-";
    const training = trainings?.find(t => t.id === id);
    return training ? training.trainingName : "-";
  };

  const totalCount = records?.length || 0;
  const validCount = records?.filter(r => {
    const { expired, expiringSoon } = isExpiredOrExpiring(r);
    return !expired && !expiringSoon && r.status !== "SCHEDULED";
  }).length || 0;
  const expiringSoonCount = records?.filter(r => {
    const { expiringSoon } = isExpiredOrExpiring(r);
    return expiringSoon;
  }).length || 0;
  const expiredCount = records?.filter(r => {
    const { expired } = isExpiredOrExpiring(r);
    return expired;
  }).length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Training Records</h1>
          <p className="text-muted-foreground">Track employee safety training and certifications</p>
        </div>
        {hasPermission("EHS_TRAINING", "CREATE") && (
          <Button onClick={() => { resetForm(); setIsCreateOpen(true); }} data-testid="button-create-record">
  
          <Plus className="w-4 h-4 mr-2" />
          New Record
        </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Records</p>
                <p className="text-2xl font-bold" data-testid="count-total">{totalCount}</p>
              </div>
              <FileCheck className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Valid</p>
                <p className="text-2xl font-bold text-green-600" data-testid="count-valid">{validCount}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expiring Soon</p>
                <p className="text-2xl font-bold text-orange-600" data-testid="count-expiring">{expiringSoonCount}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold text-red-600" data-testid="count-expired">{expiredCount}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-500" />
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
                  placeholder="Search records..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-record"
                />
              </div>
              <Select value={employeeFilter} onValueChange={setEmployeeFilter}>
                <SelectTrigger className="w-44" data-testid="select-employee-filter">
                  <SelectValue placeholder="Employee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Employees</SelectItem>
                  {employees?.map(emp => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.firstName} {emp.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={trainingFilter} onValueChange={setTrainingFilter}>
                <SelectTrigger className="w-44" data-testid="select-training-filter">
                  <SelectValue placeholder="Training" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Trainings</SelectItem>
                  {trainings?.map(training => (
                    <SelectItem key={training.id} value={training.id}>
                      {training.trainingName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32" data-testid="select-status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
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
          ) : filteredRecords.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <FileCheck className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No training records found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Training</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Expiry</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Certificate #</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecords.map((record) => {
                    const { expired } = isExpiredOrExpiring(record);
                    return (
                      <TableRow 
                        key={record.id} 
                        className={expired ? "bg-red-50 dark:bg-red-950/20" : ""}
                        data-testid={`row-record-${record.id}`}
                      >
                        <TableCell className="font-medium">{getEmployeeName(record.employeeId)}</TableCell>
                        <TableCell>{getTrainingName(record.trainingId)}</TableCell>
                        <TableCell>
                          {record.trainingDate ? format(new Date(record.trainingDate), "dd MMM yyyy") : "-"}
                        </TableCell>
                        <TableCell>
                          {record.expiryDate ? format(new Date(record.expiryDate), "dd MMM yyyy") : "-"}
                        </TableCell>
                        <TableCell>{record.score ? `${record.score}%` : "-"}</TableCell>
                        <TableCell className="font-mono">{record.certificateNumber || "-"}</TableCell>
                        <TableCell>{getStatusBadge(record)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>New Training Record</DialogTitle>
            <DialogDescription>
              Record an employee's completion of safety training
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee *</Label>
                <Select
                  value={formData.employeeId}
                  onValueChange={(value) => setFormData({ ...formData, employeeId: value })}
                >
                  <SelectTrigger data-testid="select-employee">
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees?.map(emp => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.firstName} {emp.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="trainingId">Training *</Label>
                <Select
                  value={formData.trainingId}
                  onValueChange={(value) => setFormData({ ...formData, trainingId: value })}
                >
                  <SelectTrigger data-testid="select-training">
                    <SelectValue placeholder="Select training" />
                  </SelectTrigger>
                  <SelectContent>
                    {trainings?.filter(t => t.isActive).map(training => (
                      <SelectItem key={training.id} value={training.id}>
                        {training.trainingName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Training Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !trainingDate && "text-muted-foreground"
                      )}
                      data-testid="button-training-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {trainingDate ? format(trainingDate, "PPP") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={trainingDate}
                      onSelect={setTrainingDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="conductedBy">Conducted By</Label>
                <Input
                  id="conductedBy"
                  value={formData.conductedBy}
                  onChange={(e) => setFormData({ ...formData, conductedBy: e.target.value })}
                  data-testid="input-conducted-by"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="score">Score (%)</Label>
                  <Input
                    id="score"
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={formData.score}
                    onChange={(e) => setFormData({ ...formData, score: e.target.value })}
                    data-testid="input-score"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="certificateNumber">Certificate #</Label>
                  <Input
                    id="certificateNumber"
                    value={formData.certificateNumber}
                    onChange={(e) => setFormData({ ...formData, certificateNumber: e.target.value })}
                    data-testid="input-certificate-number"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-record">
                {createMutation.isPending ? "Creating..." : "Create Record"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
