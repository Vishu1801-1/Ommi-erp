import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Ruler,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  FileText,
} from "lucide-react";
import type { CalibrationRecord, Equipment } from "@shared/schema";
import { format, parseISO, differenceInDays, isAfter, isBefore, addDays } from "date-fns";

const resultOptions = [
  { value: "PASS", label: "Pass" },
  { value: "FAIL", label: "Fail" },
  { value: "CONDITIONAL", label: "Conditional" },
];

function getCalibrationStatus(record: CalibrationRecord): { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: typeof CheckCircle2 } {
  if (!record.nextDueDate) {
    return { label: "No Due Date", variant: "secondary", icon: Clock };
  }
  const today = new Date();
  const dueDate = parseISO(record.nextDueDate);
  const daysUntilDue = differenceInDays(dueDate, today);

  if (daysUntilDue < 0) {
    return { label: "Overdue", variant: "destructive", icon: AlertTriangle };
  }
  if (daysUntilDue <= 30) {
    return { label: "Due Soon", variant: "outline", icon: Clock };
  }
  return { label: "Valid", variant: "default", icon: CheckCircle2 };
}

function getResultBadge(result: string | null) {
  if (!result) return null;
  switch (result) {
    case "PASS":
      return <Badge variant="default" data-testid="badge-result-pass"><CheckCircle2 className="w-3 h-3 mr-1" />Pass</Badge>;
    case "FAIL":
      return <Badge variant="destructive" data-testid="badge-result-fail"><XCircle className="w-3 h-3 mr-1" />Fail</Badge>;
    case "CONDITIONAL":
      return <Badge variant="outline" data-testid="badge-result-conditional"><AlertTriangle className="w-3 h-3 mr-1" />Conditional</Badge>;
    default:
      return <Badge variant="secondary">{result}</Badge>;
  }
}

interface CalibrationFormData {
  equipmentId: string;
  instrumentName: string;
  instrumentCode: string;
  serialNumber: string;
  calibrationAgency: string;
  calibrationDate: string;
  nextDueDate: string;
  certificateNumber: string;
  certificateFileUrl: string;
  readingBefore: string;
  readingAfter: string;
  result: string;
  calibratedBy: string;
  remarks: string;
}

const emptyForm: CalibrationFormData = {
  equipmentId: "",
  instrumentName: "",
  instrumentCode: "",
  serialNumber: "",
  calibrationAgency: "",
  calibrationDate: format(new Date(), "yyyy-MM-dd"),
  nextDueDate: "",
  certificateNumber: "",
  certificateFileUrl: "",
  readingBefore: "",
  readingAfter: "",
  result: "",
  calibratedBy: "",
  remarks: "",
};

export default function CalibrationPage() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<CalibrationRecord | null>(null);
  const [formData, setFormData] = useState<CalibrationFormData>(emptyForm);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterEquipment, setFilterEquipment] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");

  const { data: records = [], isLoading: recordsLoading } = useQuery<CalibrationRecord[]>({
    queryKey: ["/api/cmms/calibration-records"],
  });

  const { data: overdueRecords = [] } = useQuery<CalibrationRecord[]>({
    queryKey: ["/api/cmms/calibration-overdue"],
  });

  const { data: equipment = [] } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const equipmentMap = useMemo(() => {
    const map: Record<string, Equipment> = {};
    equipment.forEach((e) => { map[e.id] = e; });
    return map;
  }, [equipment]);

  const dashboardStats = useMemo(() => {
    const today = new Date();
    const weekAhead = addDays(today, 7);
    const monthAhead = addDays(today, 30);

    let overdueCount = 0;
    let dueThisWeek = 0;
    let dueThisMonth = 0;
    let totalValid = 0;

    records.forEach((r) => {
      if (!r.nextDueDate) return;
      const due = parseISO(r.nextDueDate);
      if (isBefore(due, today)) {
        overdueCount++;
      } else if (isBefore(due, weekAhead)) {
        dueThisWeek++;
      } else if (isBefore(due, monthAhead)) {
        dueThisMonth++;
      } else {
        totalValid++;
      }
    });

    return { overdueCount, dueThisWeek, dueThisMonth, totalValid };
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const eqName = equipmentMap[r.equipmentId]?.equipmentName?.toLowerCase() || "";
        if (
          !r.instrumentName.toLowerCase().includes(q) &&
          !(r.instrumentCode || "").toLowerCase().includes(q) &&
          !(r.certificateNumber || "").toLowerCase().includes(q) &&
          !eqName.includes(q)
        ) {
          return false;
        }
      }

      if (filterEquipment !== "all" && r.equipmentId !== filterEquipment) return false;

      if (filterStatus !== "all") {
        const status = getCalibrationStatus(r);
        if (filterStatus === "overdue" && status.label !== "Overdue") return false;
        if (filterStatus === "due_soon" && status.label !== "Due Soon") return false;
        if (filterStatus === "valid" && status.label !== "Valid") return false;
      }

      if (filterDateFrom && r.calibrationDate < filterDateFrom) return false;
      if (filterDateTo && r.calibrationDate > filterDateTo) return false;

      return true;
    });
  }, [records, searchQuery, filterEquipment, filterStatus, filterDateFrom, filterDateTo, equipmentMap]);

  const createMutation = useMutation({
    mutationFn: async (data: Partial<CalibrationFormData>) => {
      const res = await apiRequest("POST", "/api/cmms/calibration-records", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/calibration-records"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/calibration-overdue"] });
      toast({ title: "Calibration record created" });
      setDialogOpen(false);
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CalibrationFormData> }) => {
      const res = await apiRequest("PATCH", `/api/cmms/calibration-records/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/calibration-records"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/calibration-overdue"] });
      toast({ title: "Calibration record updated" });
      setDialogOpen(false);
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const openCreate = () => {
    setEditingRecord(null);
    setFormData(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (record: CalibrationRecord) => {
    setEditingRecord(record);
    setFormData({
      equipmentId: record.equipmentId,
      instrumentName: record.instrumentName,
      instrumentCode: record.instrumentCode || "",
      serialNumber: record.serialNumber || "",
      calibrationAgency: record.calibrationAgency || "",
      calibrationDate: record.calibrationDate,
      nextDueDate: record.nextDueDate || "",
      certificateNumber: record.certificateNumber || "",
      certificateFileUrl: record.certificateFileUrl || "",
      readingBefore: record.readingBefore || "",
      readingAfter: record.readingAfter || "",
      result: record.result || "",
      calibratedBy: record.calibratedBy || "",
      remarks: record.remarks || "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.equipmentId || !formData.instrumentName || !formData.calibrationDate) {
      toast({ title: "Validation Error", description: "Equipment, instrument name, and calibration date are required.", variant: "destructive" });
      return;
    }

    const payload: Record<string, string | null> = {
      equipmentId: formData.equipmentId,
      instrumentName: formData.instrumentName,
      instrumentCode: formData.instrumentCode || null,
      serialNumber: formData.serialNumber || null,
      calibrationAgency: formData.calibrationAgency || null,
      calibrationDate: formData.calibrationDate,
      nextDueDate: formData.nextDueDate || null,
      certificateNumber: formData.certificateNumber || null,
      certificateFileUrl: formData.certificateFileUrl || null,
      readingBefore: formData.readingBefore || null,
      readingAfter: formData.readingAfter || null,
      result: formData.result || null,
      calibratedBy: formData.calibratedBy || null,
      remarks: formData.remarks || null,
    };

    if (editingRecord) {
      updateMutation.mutate({ id: editingRecord.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const updateField = (field: keyof CalibrationFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (recordsLoading) {
    return (
      <div className="space-y-4" data-testid="loading-calibration">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-calibration">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight tracking-tight" data-testid="text-page-title">Calibration Management</h1>
          <p className="text-sm text-muted-foreground">Track instrument calibration records, due dates, and certificates</p>
        </div>
        <Button onClick={openCreate} data-testid="button-create-calibration">
          <Plus className="w-4 h-4 mr-2" />
          New Calibration Record
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-stat-overdue">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-destructive/10">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-overdue-count">{dashboardStats.overdueCount}</p>
                <p className="text-xs text-muted-foreground">Overdue</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-due-week">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-amber-500/10">
                <Clock className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-due-week-count">{dashboardStats.dueThisWeek}</p>
                <p className="text-xs text-muted-foreground">Due This Week</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-due-month">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-blue-500/10">
                <Clock className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-due-month-count">{dashboardStats.dueThisMonth}</p>
                <p className="text-xs text-muted-foreground">Due This Month</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-valid">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-emerald-500/10">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-bold" data-testid="text-valid-count">{dashboardStats.totalValid}</p>
                <p className="text-xs text-muted-foreground">Valid</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4 flex-wrap">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by instrument, code, certificate, or equipment..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm"
              data-testid="input-search"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={filterEquipment} onValueChange={setFilterEquipment}>
              <SelectTrigger className="w-[180px]" data-testid="select-filter-equipment">
                <Filter className="w-3 h-3 mr-1" />
                <SelectValue placeholder="Equipment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Equipment</SelectItem>
                {equipment.map((e) => (
                  <SelectItem key={e.id} value={e.id}>{e.equipmentCode} - {e.equipmentName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[140px]" data-testid="select-filter-status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
                <SelectItem value="due_soon">Due Soon</SelectItem>
                <SelectItem value="valid">Valid</SelectItem>
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={filterDateFrom}
              onChange={(e) => setFilterDateFrom(e.target.value)}
              className="w-[150px]"
              placeholder="From"
              data-testid="input-filter-date-from"
            />
            <Input
              type="date"
              value={filterDateTo}
              onChange={(e) => setFilterDateTo(e.target.value)}
              className="w-[150px]"
              placeholder="To"
              data-testid="input-filter-date-to"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>Instrument</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Equipment</TableHead>
                  <TableHead>Agency</TableHead>
                  <TableHead>Cal. Date</TableHead>
                  <TableHead>Next Due</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead>Certificate</TableHead>
                  <TableHead className="w-[80px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-muted-foreground" data-testid="text-no-records">
                      {records.length === 0
                        ? "No calibration records yet. Create your first record."
                        : "No records match your filters."}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRecords.map((record) => {
                    const status = getCalibrationStatus(record);
                    const StatusIcon = status.icon;
                    const eq = equipmentMap[record.equipmentId];
                    return (
                      <TableRow key={record.id} data-testid={`row-calibration-${record.id}`}>
                        <TableCell>
                          <Badge variant={status.variant} data-testid={`badge-status-${record.id}`}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium" data-testid={`text-instrument-${record.id}`}>
                          {record.instrumentName}
                        </TableCell>
                        <TableCell className="text-muted-foreground" data-testid={`text-code-${record.id}`}>
                          {record.instrumentCode || "-"}
                        </TableCell>
                        <TableCell data-testid={`text-equipment-${record.id}`}>
                          {eq ? `${eq.equipmentCode} - ${eq.equipmentName}` : record.equipmentId}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {record.calibrationAgency || "-"}
                        </TableCell>
                        <TableCell data-testid={`text-cal-date-${record.id}`}>
                          {format(parseISO(record.calibrationDate), "dd MMM yyyy")}
                        </TableCell>
                        <TableCell data-testid={`text-due-date-${record.id}`}>
                          {record.nextDueDate
                            ? format(parseISO(record.nextDueDate), "dd MMM yyyy")
                            : "-"}
                        </TableCell>
                        <TableCell>{getResultBadge(record.result)}</TableCell>
                        <TableCell>
                          {record.certificateNumber ? (
                            <span className="flex items-center gap-1 text-sm text-muted-foreground">
                              <FileText className="w-3 h-3" />
                              {record.certificateNumber}
                            </span>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(record)}
                            data-testid={`button-edit-${record.id}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          <div className="px-4 py-3 border-t text-sm text-muted-foreground" data-testid="text-record-count">
            Showing {filteredRecords.length} of {records.length} records
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle data-testid="text-dialog-title">
              {editingRecord ? "Edit Calibration Record" : "New Calibration Record"}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="equipmentId">Equipment *</Label>
                <Select value={formData.equipmentId} onValueChange={(v) => updateField("equipmentId", v)}>
                  <SelectTrigger data-testid="select-equipment">
                    <SelectValue placeholder="Select equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    {equipment.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.equipmentCode} - {e.equipmentName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="instrumentName">Instrument Name *</Label>
                <Input
                  id="instrumentName"
                  value={formData.instrumentName}
                  onChange={(e) => updateField("instrumentName", e.target.value)}
                  placeholder="e.g., Digital Micrometer"
                  data-testid="input-instrument-name"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="instrumentCode">Instrument Code</Label>
                <Input
                  id="instrumentCode"
                  value={formData.instrumentCode}
                  onChange={(e) => updateField("instrumentCode", e.target.value)}
                  placeholder="e.g., MIC-001"
                  data-testid="input-instrument-code"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="serialNumber">Serial Number</Label>
                <Input
                  id="serialNumber"
                  value={formData.serialNumber}
                  onChange={(e) => updateField("serialNumber", e.target.value)}
                  placeholder="Manufacturer serial number"
                  data-testid="input-serial-number"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="calibrationAgency">Calibration Agency</Label>
                <Input
                  id="calibrationAgency"
                  value={formData.calibrationAgency}
                  onChange={(e) => updateField("calibrationAgency", e.target.value)}
                  placeholder="e.g., NABL Accredited Lab"
                  data-testid="input-agency"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="calibratedBy">Calibrated By</Label>
                <Input
                  id="calibratedBy"
                  value={formData.calibratedBy}
                  onChange={(e) => updateField("calibratedBy", e.target.value)}
                  placeholder="Person who performed calibration"
                  data-testid="input-calibrated-by"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="calibrationDate">Calibration Date *</Label>
                <Input
                  id="calibrationDate"
                  type="date"
                  value={formData.calibrationDate}
                  onChange={(e) => updateField("calibrationDate", e.target.value)}
                  data-testid="input-calibration-date"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nextDueDate">Next Due Date</Label>
                <Input
                  id="nextDueDate"
                  type="date"
                  value={formData.nextDueDate}
                  onChange={(e) => updateField("nextDueDate", e.target.value)}
                  data-testid="input-next-due-date"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="readingBefore">Reading Before</Label>
                <Input
                  id="readingBefore"
                  value={formData.readingBefore}
                  onChange={(e) => updateField("readingBefore", e.target.value)}
                  placeholder="Measurement before calibration"
                  data-testid="input-reading-before"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="readingAfter">Reading After</Label>
                <Input
                  id="readingAfter"
                  value={formData.readingAfter}
                  onChange={(e) => updateField("readingAfter", e.target.value)}
                  placeholder="Measurement after calibration"
                  data-testid="input-reading-after"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="result">Result</Label>
                <Select value={formData.result} onValueChange={(v) => updateField("result", v)}>
                  <SelectTrigger data-testid="select-result">
                    <SelectValue placeholder="Select result" />
                  </SelectTrigger>
                  <SelectContent>
                    {resultOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="certificateNumber">Certificate Number</Label>
                <Input
                  id="certificateNumber"
                  value={formData.certificateNumber}
                  onChange={(e) => updateField("certificateNumber", e.target.value)}
                  placeholder="Calibration certificate number"
                  data-testid="input-certificate-number"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="certificateFileUrl">Certificate File URL</Label>
              <Input
                id="certificateFileUrl"
                value={formData.certificateFileUrl}
                onChange={(e) => updateField("certificateFileUrl", e.target.value)}
                placeholder="URL or path to certificate file"
                data-testid="input-certificate-url"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => updateField("remarks", e.target.value)}
                placeholder="Any additional notes..."
                rows={3}
                data-testid="input-remarks"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-submit"
            >
              {createMutation.isPending || updateMutation.isPending
                ? "Saving..."
                : editingRecord
                  ? "Update Record"
                  : "Create Record"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
