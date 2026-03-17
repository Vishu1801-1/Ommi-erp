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
  Warehouse,
  Pencil,
} from "lucide-react";
import type { Warehouse as WarehouseType, Plant } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const warehouseTypes = [
  { value: "RAW_MATERIAL", label: "Raw Material" },
  { value: "WIP", label: "Work In Progress" },
  { value: "FINISHED_GOODS", label: "Finished Goods" },
  { value: "SCRAP", label: "Scrap" },
  { value: "TOOLS", label: "Tools" },
];

const emptyWarehouse = {
  warehouseCode: "",
  warehouseName: "",
  warehouseType: "RAW_MATERIAL" as string,
  plantId: "",
  address: "",
  isActive: true,
};

export default function WarehousesPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<WarehouseType | null>(null);
  const [formData, setFormData] = useState(emptyWarehouse);
  const { toast } = useToast();

  const { data: warehouses, isLoading, refetch } = useQuery<WarehouseType[]>({
    queryKey: ["/api/wms/warehouses"],
  });

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyWarehouse) => {
      await apiRequest("POST", "/api/wms/warehouses", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/warehouses"] });
      setIsCreateOpen(false);
      setFormData(emptyWarehouse);
      toast({ title: "Warehouse created", description: "The warehouse has been added." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create warehouse", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof emptyWarehouse> }) => {
      await apiRequest("PUT", `/api/wms/warehouses/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wms/warehouses"] });
      setIsEditOpen(false);
      setSelectedWarehouse(null);
      toast({ title: "Warehouse updated", description: "The warehouse has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update warehouse", variant: "destructive" });
    },
  });

  const filteredWarehouses = warehouses?.filter(w =>
    w.warehouseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.warehouseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.warehouseType.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getPlantName = (plantId: string) => {
    const plant = plants?.find(p => p.id === plantId);
    return plant?.plantName || "-";
  };

  const getWarehouseTypeLabel = (type: string) => {
    return warehouseTypes.find(t => t.value === type)?.label || type;
  };

  const openEditDialog = (warehouse: WarehouseType) => {
    setFormData({
      warehouseCode: warehouse.warehouseCode,
      warehouseName: warehouse.warehouseName,
      warehouseType: warehouse.warehouseType,
      plantId: warehouse.plantId,
      address: warehouse.address || "",
      isActive: warehouse.isActive ?? true,
    });
    setSelectedWarehouse(warehouse);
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
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Warehouses</h1>
          <p className="text-muted-foreground">Manage warehouse locations and types</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          {hasPermission("WAREHOUSES", "CREATE") && (
            <Button size="sm" onClick={() => { setFormData(emptyWarehouse); setIsCreateOpen(true); }} data-testid="button-create">
              <Plus className="w-4 h-4 mr-2" />
              Add Warehouse
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Warehouses</p>
                <p className="text-2xl font-bold" data-testid="stat-total">{warehouses?.length || 0}</p>
              </div>
              <Warehouse className="w-8 h-8 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Raw Material</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-raw">
                  {warehouses?.filter(w => w.warehouseType === "RAW_MATERIAL").length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">WIP</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-wip">
                  {warehouses?.filter(w => w.warehouseType === "WIP").length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Finished Goods</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-fg">
                  {warehouses?.filter(w => w.warehouseType === "FINISHED_GOODS").length || 0}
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
                <Warehouse className="w-5 h-5 text-muted-foreground" />
                Warehouse Master
              </CardTitle>
              <CardDescription>All warehouses ({filteredWarehouses.length} shown)</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search warehouses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 w-[250px]"
                data-testid="input-search"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Plant</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWarehouses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      <Warehouse className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No warehouses found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredWarehouses.map((warehouse) => (
                    <TableRow key={warehouse.id} data-testid={`row-warehouse-${warehouse.id}`}>
                      <TableCell className="font-mono font-medium">{warehouse.warehouseCode}</TableCell>
                      <TableCell>{warehouse.warehouseName}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{getWarehouseTypeLabel(warehouse.warehouseType)}</Badge>
                      </TableCell>
                      <TableCell>{getPlantName(warehouse.plantId)}</TableCell>
                      <TableCell>{warehouse.address || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={warehouse.isActive ? "default" : "secondary"}>
                          {warehouse.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditDialog(warehouse)}
                          data-testid={`button-edit-${warehouse.id}`}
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Warehouse</DialogTitle>
            <DialogDescription>Create a new warehouse location</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="warehouseCode">Warehouse Code *</Label>
                <Input
                  id="warehouseCode"
                  value={formData.warehouseCode}
                  onChange={(e) => setFormData({ ...formData, warehouseCode: e.target.value })}
                  data-testid="input-warehouse-code"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="warehouseType">Warehouse Type *</Label>
                <Select 
                  value={formData.warehouseType} 
                  onValueChange={(v) => setFormData({ ...formData, warehouseType: v })}
                >
                  <SelectTrigger data-testid="select-warehouse-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouseTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="warehouseName">Warehouse Name *</Label>
              <Input
                id="warehouseName"
                value={formData.warehouseName}
                onChange={(e) => setFormData({ ...formData, warehouseName: e.target.value })}
                data-testid="input-warehouse-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="plantId">Plant *</Label>
              <Select 
                value={formData.plantId} 
                onValueChange={(v) => setFormData({ ...formData, plantId: v })}
              >
                <SelectTrigger data-testid="select-plant">
                  <SelectValue placeholder="Select a plant" />
                </SelectTrigger>
                <SelectContent>
                  {plants?.map((plant) => (
                    <SelectItem key={plant.id} value={plant.id}>
                      {plant.plantCode} - {plant.plantName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                data-testid="input-address"
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                data-testid="switch-is-active"
              />
              <Label htmlFor="isActive">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              disabled={!formData.warehouseCode || !formData.warehouseName || !formData.plantId || createMutation.isPending}
              data-testid="button-save"
            >
              {createMutation.isPending ? "Creating..." : "Create Warehouse"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Warehouse</DialogTitle>
            <DialogDescription>Update warehouse information</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-warehouseCode">Warehouse Code *</Label>
                <Input
                  id="edit-warehouseCode"
                  value={formData.warehouseCode}
                  onChange={(e) => setFormData({ ...formData, warehouseCode: e.target.value })}
                  data-testid="input-edit-warehouse-code"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-warehouseType">Warehouse Type *</Label>
                <Select 
                  value={formData.warehouseType} 
                  onValueChange={(v) => setFormData({ ...formData, warehouseType: v })}
                >
                  <SelectTrigger data-testid="select-edit-warehouse-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouseTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-warehouseName">Warehouse Name *</Label>
              <Input
                id="edit-warehouseName"
                value={formData.warehouseName}
                onChange={(e) => setFormData({ ...formData, warehouseName: e.target.value })}
                data-testid="input-edit-warehouse-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-plantId">Plant *</Label>
              <Select 
                value={formData.plantId} 
                onValueChange={(v) => setFormData({ ...formData, plantId: v })}
              >
                <SelectTrigger data-testid="select-edit-plant">
                  <SelectValue placeholder="Select a plant" />
                </SelectTrigger>
                <SelectContent>
                  {plants?.map((plant) => (
                    <SelectItem key={plant.id} value={plant.id}>
                      {plant.plantCode} - {plant.plantName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-address">Address</Label>
              <Input
                id="edit-address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                data-testid="input-edit-address"
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="edit-isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                data-testid="switch-edit-is-active"
              />
              <Label htmlFor="edit-isActive">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)} data-testid="button-edit-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => selectedWarehouse && updateMutation.mutate({ id: selectedWarehouse.id, data: formData })}
              disabled={!formData.warehouseCode || !formData.warehouseName || !formData.plantId || updateMutation.isPending}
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
