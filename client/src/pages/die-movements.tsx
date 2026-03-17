import { usePermissions } from "@/hooks/use-permissions";
import { useState } from "react";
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
  ArrowRightLeft,
  MoveRight,
} from "lucide-react";
import type { DieMovement, Die, StorageLocation, Warehouse, JobCard } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface WorkCenter {
  id: string;
  wcCode: string;
  wcName: string;
}

const movementTypes = [
  { value: "ISSUE", label: "Issue" },
  { value: "RETURN", label: "Return" },
  { value: "TRANSFER", label: "Transfer" },
  { value: "REPAIR_OUT", label: "Repair Out" },
  { value: "REPAIR_IN", label: "Repair In" },
];

const emptyMovement = {
  dieId: "",
  movementType: "ISSUE",
  fromLocationId: "",
  toLocationId: "",
  fromWorkCenterId: "",
  toWorkCenterId: "",
  jobCardId: "",
  shotsAtMovement: "",
  remarks: "",
};

function getMovementTypeBadge(type: string | null) {
  switch (type) {
    case "ISSUE":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Issue</Badge>;
    case "RETURN":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Return</Badge>;
    case "TRANSFER":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Transfer</Badge>;
    case "REPAIR_OUT":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">Repair Out</Badge>;
    case "REPAIR_IN":
      return <Badge className="bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400">Repair In</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

export default function DieMovementsPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [dieFilter, setDieFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState(emptyMovement);
  const { toast } = useToast();

  const { data: movements, isLoading, refetch } = useQuery<DieMovement[]>({
    queryKey: ["/api/toolroom/die-movements"],
  });

  const { data: dies } = useQuery<Die[]>({
    queryKey: ["/api/dies"],
  });

  const { data: warehouses } = useQuery<Warehouse[]>({
    queryKey: ["/api/wms/warehouses"],
  });

  const { data: storageLocations } = useQuery<StorageLocation[]>({
    queryKey: ["/api/wms/storage-locations"],
  });

  const { data: workCenters } = useQuery<WorkCenter[]>({
    queryKey: ["/api/work-centers"],
  });

  const { data: jobCardsData } = useQuery<{ jobCards: JobCard[] }>({
    queryKey: ["/api/mes/job-cards"],
  });
  const jobCards = jobCardsData?.jobCards ?? [];

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyMovement) => {
      const payload = {
        dieId: data.dieId,
        movementType: data.movementType,
        movementDate: new Date().toISOString(),
        fromLocationId: data.fromLocationId || null,
        toLocationId: data.toLocationId || null,
        fromWorkCenterId: data.fromWorkCenterId || null,
        toWorkCenterId: data.toWorkCenterId || null,
        jobCardId: data.jobCardId || null,
        shotsAtMovement: data.shotsAtMovement ? parseInt(data.shotsAtMovement) : null,
        remarks: data.remarks || null,
      };
      const res = await apiRequest("POST", "/api/toolroom/die-movements", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/toolroom/die-movements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dies"] });
      setIsCreateOpen(false);
      setFormData(emptyMovement);
      toast({ title: "Movement recorded", description: "The die movement has been recorded." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to record movement", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const filteredMovements = movements?.filter(mov => {
    const die = dies?.find(d => d.id === mov.dieId);
    const matchesSearch = die?.dieCode?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDie = dieFilter === "ALL" || mov.dieId === dieFilter;
    const matchesType = typeFilter === "ALL" || mov.movementType === typeFilter;
    
    let matchesDateRange = true;
    if (mov.movementDate) {
      const movDate = new Date(mov.movementDate);
      if (startDate && movDate < startDate) matchesDateRange = false;
      if (endDate && movDate > endDate) matchesDateRange = false;
    }
    
    return matchesSearch && matchesDie && matchesType && matchesDateRange;
  }) || [];

  const getDieCode = (id: string | null) => {
    if (!id) return "-";
    const die = dies?.find(d => d.id === id);
    return die ? die.dieCode : "-";
  };

  const getLocationName = (id: string | null) => {
    if (!id) return "-";
    const location = storageLocations?.find(l => l.id === id);
    if (location) {
      const warehouse = warehouses?.find(w => w.id === location.warehouseId);
      return warehouse ? `${warehouse.warehouseCode} / ${location.locationCode}` : location.locationCode;
    }
    return "-";
  };

  const getWorkCenterName = (id: string | null) => {
    if (!id) return "-";
    const wc = workCenters?.find(w => w.id === id);
    return wc ? wc.wcCode : "-";
  };

  const getJobCardNumber = (id: string | null) => {
    if (!id) return "-";
    const jc = jobCards?.find(j => j.id === id);
    return jc ? jc.jobCardNumber : "-";
  };

  const showLocationFields = ["TRANSFER", "REPAIR_OUT", "REPAIR_IN"].includes(formData.movementType);
  const showWorkCenterFields = ["ISSUE", "RETURN"].includes(formData.movementType);
  const showJobCardField = ["ISSUE", "RETURN"].includes(formData.movementType);

  const issueCount = movements?.filter(m => m.movementType === "ISSUE").length || 0;
  const returnCount = movements?.filter(m => m.movementType === "RETURN").length || 0;
  const transferCount = movements?.filter(m => m.movementType === "TRANSFER").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Die Movements</h1>
          <p className="text-muted-foreground">Track die location and movement history</p>
        </div>
        {hasPermission("TOOLING", "CREATE") && (
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-movement">
  
          <Plus className="w-4 h-4 mr-2" />
          Record Movement
        </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Issues</p>
                <p className="text-2xl font-bold text-blue-600" data-testid="count-issues">{issueCount}</p>
              </div>
              <MoveRight className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Returns</p>
                <p className="text-2xl font-bold text-green-600" data-testid="count-returns">{returnCount}</p>
              </div>
              <MoveRight className="w-8 h-8 text-green-500 rotate-180" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Transfers</p>
                <p className="text-2xl font-bold text-emerald-600" data-testid="count-transfers">{transferCount}</p>
              </div>
              <ArrowRightLeft className="w-8 h-8 text-emerald-500" />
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
                  placeholder="Search by die code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-movement"
                />
              </div>
              <Select value={dieFilter} onValueChange={setDieFilter}>
                <SelectTrigger className="w-40" data-testid="select-die-filter">
                  <SelectValue placeholder="Die" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Dies</SelectItem>
                  {dies?.map(die => (
                    <SelectItem key={die.id} value={die.id}>{die.dieCode}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-36" data-testid="select-type-filter">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Types</SelectItem>
                  {movementTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-36 justify-start text-left font-normal",
                      !startDate && "text-muted-foreground"
                    )}
                    data-testid="button-start-date"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, "dd/MM/yy") : "From"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={setStartDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-36 justify-start text-left font-normal",
                      !endDate && "text-muted-foreground"
                    )}
                    data-testid="button-end-date"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(endDate, "dd/MM/yy") : "To"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={setEndDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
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
          ) : filteredMovements.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ArrowRightLeft className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No die movements found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Die Code</TableHead>
                    <TableHead>Movement Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>To</TableHead>
                    <TableHead>Job Card</TableHead>
                    <TableHead>Shots</TableHead>
                    <TableHead>Remarks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMovements.map((movement) => (
                    <TableRow key={movement.id} data-testid={`row-movement-${movement.id}`}>
                      <TableCell className="font-mono font-medium">{getDieCode(movement.dieId)}</TableCell>
                      <TableCell>
                        {movement.movementDate ? format(new Date(movement.movementDate), "dd MMM yyyy HH:mm") : "-"}
                      </TableCell>
                      <TableCell>{getMovementTypeBadge(movement.movementType)}</TableCell>
                      <TableCell>
                        {movement.fromLocationId 
                          ? getLocationName(movement.fromLocationId) 
                          : movement.fromWorkCenterId 
                            ? getWorkCenterName(movement.fromWorkCenterId)
                            : "-"}
                      </TableCell>
                      <TableCell>
                        {movement.toLocationId 
                          ? getLocationName(movement.toLocationId) 
                          : movement.toWorkCenterId 
                            ? getWorkCenterName(movement.toWorkCenterId)
                            : "-"}
                      </TableCell>
                      <TableCell>{getJobCardNumber(movement.jobCardId)}</TableCell>
                      <TableCell>{movement.shotsAtMovement || "-"}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{movement.remarks || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Record Die Movement</DialogTitle>
            <DialogDescription>
              Record a die movement between locations or work centers
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="dieId">Die *</Label>
                <Select
                  value={formData.dieId}
                  onValueChange={(value) => setFormData({ ...formData, dieId: value })}
                >
                  <SelectTrigger data-testid="select-die">
                    <SelectValue placeholder="Select die" />
                  </SelectTrigger>
                  <SelectContent>
                    {dies?.map(die => (
                      <SelectItem key={die.id} value={die.id}>
                        {die.dieCode} - {die.dieName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="movementType">Movement Type *</Label>
                <Select
                  value={formData.movementType}
                  onValueChange={(value) => setFormData({ 
                    ...formData, 
                    movementType: value,
                    fromLocationId: "",
                    toLocationId: "",
                    fromWorkCenterId: "",
                    toWorkCenterId: "",
                    jobCardId: "",
                  })}
                >
                  <SelectTrigger data-testid="select-movement-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {movementTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {showLocationFields && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fromLocationId">From Location</Label>
                    <Select
                      value={formData.fromLocationId}
                      onValueChange={(value) => setFormData({ ...formData, fromLocationId: value })}
                    >
                      <SelectTrigger data-testid="select-from-location">
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        {storageLocations?.map(loc => {
                          const wh = warehouses?.find(w => w.id === loc.warehouseId);
                          return (
                            <SelectItem key={loc.id} value={loc.id}>
                              {wh?.warehouseCode} / {loc.locationCode}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="toLocationId">To Location</Label>
                    <Select
                      value={formData.toLocationId}
                      onValueChange={(value) => setFormData({ ...formData, toLocationId: value })}
                    >
                      <SelectTrigger data-testid="select-to-location">
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        {storageLocations?.map(loc => {
                          const wh = warehouses?.find(w => w.id === loc.warehouseId);
                          return (
                            <SelectItem key={loc.id} value={loc.id}>
                              {wh?.warehouseCode} / {loc.locationCode}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {showWorkCenterFields && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fromWorkCenterId">From Work Center</Label>
                    <Select
                      value={formData.fromWorkCenterId}
                      onValueChange={(value) => setFormData({ ...formData, fromWorkCenterId: value })}
                    >
                      <SelectTrigger data-testid="select-from-work-center">
                        <SelectValue placeholder="Select work center" />
                      </SelectTrigger>
                      <SelectContent>
                        {workCenters?.map(wc => (
                          <SelectItem key={wc.id} value={wc.id}>
                            {wc.wcCode} - {wc.wcName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="toWorkCenterId">To Work Center</Label>
                    <Select
                      value={formData.toWorkCenterId}
                      onValueChange={(value) => setFormData({ ...formData, toWorkCenterId: value })}
                    >
                      <SelectTrigger data-testid="select-to-work-center">
                        <SelectValue placeholder="Select work center" />
                      </SelectTrigger>
                      <SelectContent>
                        {workCenters?.map(wc => (
                          <SelectItem key={wc.id} value={wc.id}>
                            {wc.wcCode} - {wc.wcName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {showJobCardField && (
                <div className="space-y-2">
                  <Label htmlFor="jobCardId">Job Card (Optional)</Label>
                  <Select
                    value={formData.jobCardId}
                    onValueChange={(value) => setFormData({ ...formData, jobCardId: value })}
                  >
                    <SelectTrigger data-testid="select-job-card">
                      <SelectValue placeholder="Select job card" />
                    </SelectTrigger>
                    <SelectContent>
                      {jobCards?.filter(jc => jc.status !== "COMPLETED").map(jc => (
                        <SelectItem key={jc.id} value={jc.id}>
                          {jc.jobCardNumber}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="shotsAtMovement">Shots at Movement</Label>
                <Input
                  id="shotsAtMovement"
                  type="number"
                  min="0"
                  value={formData.shotsAtMovement}
                  onChange={(e) => setFormData({ ...formData, shotsAtMovement: e.target.value })}
                  data-testid="input-shots"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="remarks">Remarks</Label>
                <Textarea
                  id="remarks"
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  rows={3}
                  data-testid="input-remarks"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-movement">
                {createMutation.isPending ? "Recording..." : "Record Movement"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
