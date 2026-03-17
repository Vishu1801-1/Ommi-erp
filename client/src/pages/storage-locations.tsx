import { usePermissions } from "@/hooks/use-permissions";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  MapPin,
  Pencil,
} from "lucide-react";
import type { StorageLocation, Warehouse } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const zones = [
  { value: "RECEIVING", label: "Receiving" },
  { value: "BULK", label: "Bulk Storage" },
  { value: "PICKFACE", label: "Pick Face" },
  { value: "QC_HOLD", label: "QC Hold" },
  { value: "DISPATCH", label: "Dispatch" },
];

const locationTypes = [
  { value: "RECEIVING", label: "Receiving" },
  { value: "STORAGE", label: "Storage" },
  { value: "QC_HOLD", label: "QC Hold" },
  { value: "DISPATCH", label: "Dispatch" },
  { value: "FLOOR", label: "Floor" },
];

const emptyLocation = {
  warehouseId: "",
  locationCode: "",
  locationName: "",
  zone: "STORAGE" as string,
  aisle: "",
  rack: "",
  level: "",
  bin: "",
  locationType: "STORAGE" as string,
  maxWeight: "",
  isActive: true,
};

export default function StorageLocationsPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState<string>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<StorageLocation | null>(null);
  const [formData, setFormData] = useState(emptyLocation);
  const { toast } = useToast();

  const { data: locations, isLoading, refetch } = useQuery<StorageLocation[]>({
    queryKey: ["/api/wms/storage-locations"],
  });

  const { data: warehouses } = useQuery<Warehouse[]>({
    queryKey: ["/api/wms/warehouses"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyLocation) => {
      const payload = {
        ...data,
        maxWeight: data.maxWeight ? data.maxWeight : undefined,
      };
      await apiRequest("POST", "/api/wms/storage-locations", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/storage-locations"] });
      setIsCreateOpen(false);
      setFormData(emptyLocation);
      toast({ title: "Location created", description: "The storage location has been added." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create location", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof emptyLocation> }) => {
      const payload = {
        ...data,
        maxWeight: data.maxWeight ? data.maxWeight : undefined,
      };
      await apiRequest("PUT", `/api/wms/storage-locations/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/storage-locations"] });
      setIsEditOpen(false);
      setSelectedLocation(null);
      toast({ title: "Location updated", description: "The storage location has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update location", variant: "destructive" });
    },
  });

  const filteredLocations = locations?.filter(l => {
    const matchesSearch = 
      l.locationCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (l.locationName?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (l.zone?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesWarehouse = warehouseFilter === "all" || l.warehouseId === warehouseFilter;
    return matchesSearch && matchesWarehouse;
  }) || [];

  const getWarehouseName = (warehouseId: string) => {
    const warehouse = warehouses?.find(w => w.id === warehouseId);
    return warehouse?.warehouseName || "-";
  };

  const getZoneLabel = (zone: string | null) => {
    if (!zone) return "-";
    return zones.find(z => z.value === zone)?.label || zone;
  };

  const getLocationTypeLabel = (type: string | null) => {
    if (!type) return "-";
    return locationTypes.find(t => t.value === type)?.label || type;
  };

  const openEditDialog = (location: StorageLocation) => {
    setFormData({
      warehouseId: location.warehouseId,
      locationCode: location.locationCode,
      locationName: location.locationName || "",
      zone: location.zone || "STORAGE",
      aisle: location.aisle || "",
      rack: location.rack || "",
      level: location.level || "",
      bin: location.bin || "",
      locationType: location.locationType || "STORAGE",
      maxWeight: location.maxWeight || "",
      isActive: location.isActive ?? true,
    });
    setSelectedLocation(location);
    setIsEditOpen(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Storage Locations</h1>
          <p className="text-muted-foreground">Manage warehouse bins and storage locations</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          {hasPermission("WAREHOUSES", "CREATE") && (
            <Button size="sm" onClick={() => { setFormData(emptyLocation); setIsCreateOpen(true); }} data-testid="button-create">
              <Plus className="w-4 h-4 mr-2" />
              Add Location
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Locations</p>
                <p className="text-2xl font-bold" data-testid="stat-total">{locations?.length || 0}</p>
              </div>
              <MapPin className="w-8 h-8 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Storage</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-storage">
                  {locations?.filter(l => l.locationType === "STORAGE").length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">QC Hold</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-qc">
                  {locations?.filter(l => l.locationType === "QC_HOLD").length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-active">
                  {locations?.filter(l => l.isActive).length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="w-5 h-5 text-muted-foreground" />
                Storage Location Master
              </CardTitle>
              <CardDescription>All storage locations ({filteredLocations.length} shown)</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={warehouseFilter} onValueChange={setWarehouseFilter}>
                <SelectTrigger className="w-[180px]" data-testid="select-warehouse-filter">
                  <SelectValue placeholder="Filter by warehouse" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Warehouses</SelectItem>
                  {warehouses?.map((warehouse) => (
                    <SelectItem key={warehouse.id} value={warehouse.id}>
                      {warehouse.warehouseCode}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-[200px]"
                  data-testid="input-search"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Location Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Warehouse</TableHead>
                  <TableHead>Zone</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLocations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No storage locations found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLocations.map((location) => (
                    <TableRow key={location.id} data-testid={`row-location-${location.id}`}>
                      <TableCell className="font-mono font-medium">{location.locationCode}</TableCell>
                      <TableCell>{location.locationName || "-"}</TableCell>
                      <TableCell>{getWarehouseName(location.warehouseId)}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{getZoneLabel(location.zone)}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{getLocationTypeLabel(location.locationType)}</Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {[location.aisle, location.rack, location.level, location.bin]
                          .filter(Boolean)
                          .join("-") || "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={location.isActive ? "default" : "secondary"}>
                          {location.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(location)}
                          data-testid={`button-edit-${location.id}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Storage Location</DialogTitle>
            <DialogDescription>Create a new bin or storage location</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="warehouseId">Warehouse *</Label>
                <Select 
                  value={formData.warehouseId} 
                  onValueChange={(v) => setFormData({ ...formData, warehouseId: v })}
                >
                  <SelectTrigger data-testid="select-warehouse">
                    <SelectValue placeholder="Select warehouse" />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouses?.map((warehouse) => (
                      <SelectItem key={warehouse.id} value={warehouse.id}>
                        {warehouse.warehouseCode} - {warehouse.warehouseName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="locationCode">Location Code *</Label>
                <Input
                  id="locationCode"
                  value={formData.locationCode}
                  onChange={(e) => setFormData({ ...formData, locationCode: e.target.value })}
                  data-testid="input-location-code"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="locationName">Location Name</Label>
              <Input
                id="locationName"
                value={formData.locationName}
                onChange={(e) => setFormData({ ...formData, locationName: e.target.value })}
                data-testid="input-location-name"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="zone">Zone</Label>
                <Select 
                  value={formData.zone} 
                  onValueChange={(v) => setFormData({ ...formData, zone: v })}
                >
                  <SelectTrigger data-testid="select-zone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {zones.map((zone) => (
                      <SelectItem key={zone.value} value={zone.value}>
                        {zone.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="locationType">Location Type</Label>
                <Select 
                  value={formData.locationType} 
                  onValueChange={(v) => setFormData({ ...formData, locationType: v })}
                >
                  <SelectTrigger data-testid="select-location-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {locationTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="aisle">Aisle</Label>
                <Input
                  id="aisle"
                  value={formData.aisle}
                  onChange={(e) => setFormData({ ...formData, aisle: e.target.value })}
                  data-testid="input-aisle"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rack">Rack</Label>
                <Input
                  id="rack"
                  value={formData.rack}
                  onChange={(e) => setFormData({ ...formData, rack: e.target.value })}
                  data-testid="input-rack"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="level">Level</Label>
                <Input
                  id="level"
                  value={formData.level}
                  onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                  data-testid="input-level"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bin">Bin</Label>
                <Input
                  id="bin"
                  value={formData.bin}
                  onChange={(e) => setFormData({ ...formData, bin: e.target.value })}
                  data-testid="input-bin"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="maxWeight">Max Weight (kg)</Label>
                <Input
                  id="maxWeight"
                  type="number"
                  value={formData.maxWeight}
                  onChange={(e) => setFormData({ ...formData, maxWeight: e.target.value })}
                  data-testid="input-max-weight"
                />
              </div>
              <div className="flex items-center gap-2 pt-8">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  data-testid="switch-is-active"
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              disabled={!formData.warehouseId || !formData.locationCode || createMutation.isPending}
              data-testid="button-save"
            >
              {createMutation.isPending ? "Creating..." : "Create Location"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Storage Location</DialogTitle>
            <DialogDescription>Update storage location information</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-warehouseId">Warehouse *</Label>
                <Select 
                  value={formData.warehouseId} 
                  onValueChange={(v) => setFormData({ ...formData, warehouseId: v })}
                >
                  <SelectTrigger data-testid="select-edit-warehouse">
                    <SelectValue placeholder="Select warehouse" />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouses?.map((warehouse) => (
                      <SelectItem key={warehouse.id} value={warehouse.id}>
                        {warehouse.warehouseCode} - {warehouse.warehouseName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-locationCode">Location Code *</Label>
                <Input
                  id="edit-locationCode"
                  value={formData.locationCode}
                  onChange={(e) => setFormData({ ...formData, locationCode: e.target.value })}
                  data-testid="input-edit-location-code"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-locationName">Location Name</Label>
              <Input
                id="edit-locationName"
                value={formData.locationName}
                onChange={(e) => setFormData({ ...formData, locationName: e.target.value })}
                data-testid="input-edit-location-name"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-zone">Zone</Label>
                <Select 
                  value={formData.zone} 
                  onValueChange={(v) => setFormData({ ...formData, zone: v })}
                >
                  <SelectTrigger data-testid="select-edit-zone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {zones.map((zone) => (
                      <SelectItem key={zone.value} value={zone.value}>
                        {zone.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-locationType">Location Type</Label>
                <Select 
                  value={formData.locationType} 
                  onValueChange={(v) => setFormData({ ...formData, locationType: v })}
                >
                  <SelectTrigger data-testid="select-edit-location-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {locationTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-aisle">Aisle</Label>
                <Input
                  id="edit-aisle"
                  value={formData.aisle}
                  onChange={(e) => setFormData({ ...formData, aisle: e.target.value })}
                  data-testid="input-edit-aisle"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-rack">Rack</Label>
                <Input
                  id="edit-rack"
                  value={formData.rack}
                  onChange={(e) => setFormData({ ...formData, rack: e.target.value })}
                  data-testid="input-edit-rack"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-level">Level</Label>
                <Input
                  id="edit-level"
                  value={formData.level}
                  onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                  data-testid="input-edit-level"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-bin">Bin</Label>
                <Input
                  id="edit-bin"
                  value={formData.bin}
                  onChange={(e) => setFormData({ ...formData, bin: e.target.value })}
                  data-testid="input-edit-bin"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-maxWeight">Max Weight (kg)</Label>
                <Input
                  id="edit-maxWeight"
                  type="number"
                  value={formData.maxWeight}
                  onChange={(e) => setFormData({ ...formData, maxWeight: e.target.value })}
                  data-testid="input-edit-max-weight"
                />
              </div>
              <div className="flex items-center gap-2 pt-8">
                <Switch
                  id="edit-isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                  data-testid="switch-edit-is-active"
                />
                <Label htmlFor="edit-isActive">Active</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)} data-testid="button-edit-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => selectedLocation && updateMutation.mutate({ id: selectedLocation.id, data: formData })}
              disabled={!formData.warehouseId || !formData.locationCode || updateMutation.isPending}
              data-testid="button-edit-save"
            >
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
