import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus, Search, RefreshCw, Pencil, Package, AlertTriangle, ArrowRightLeft, Undo2,
} from "lucide-react";
import type { SparePart, Equipment, Warehouse, MaintenanceWorkOrder, SparePartsConsumption } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const categoryOptions = [
  { value: "MECHANICAL", label: "Mechanical" },
  { value: "ELECTRICAL", label: "Electrical" },
  { value: "HYDRAULIC", label: "Hydraulic" },
  { value: "PNEUMATIC", label: "Pneumatic" },
];

const emptySparePart = {
  partCode: "",
  partName: "",
  category: "MECHANICAL",
  equipmentId: "",
  reorderLevel: "0",
  stockQuantity: "0",
  unitCost: "",
  warehouseId: "",
};

function getCategoryBadge(category: string | null) {
  switch (category) {
    case "MECHANICAL":
      return <Badge variant="outline" className="border-blue-500 text-blue-600">Mechanical</Badge>;
    case "ELECTRICAL":
      return <Badge variant="outline" className="border-yellow-500 text-yellow-600">Electrical</Badge>;
    case "HYDRAULIC":
      return <Badge variant="outline" className="border-red-500 text-red-600">Hydraulic</Badge>;
    case "PNEUMATIC":
      return <Badge variant="outline" className="border-green-500 text-green-600">Pneumatic</Badge>;
    default:
      return <Badge variant="outline">{category}</Badge>;
  }
}

function formatCurrency(value: string | null | undefined) {
  if (!value) return "\u20B90.00";
  const num = parseFloat(value);
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(num);
}

export default function SparePartsPage() {
  const [activeTab, setActiveTab] = useState("inventory");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [equipmentFilter, setEquipmentFilter] = useState("ALL");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState(emptySparePart);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isIssueOpen, setIsIssueOpen] = useState(false);
  const [issueWorkOrderId, setIssueWorkOrderId] = useState("");
  const [issueSparePartId, setIssueSparePartId] = useState("");
  const [issueQuantity, setIssueQuantity] = useState("1");
  const [issueRemarks, setIssueRemarks] = useState("");
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [returnRecord, setReturnRecord] = useState<SparePartsConsumption | null>(null);
  const [returnQuantity, setReturnQuantity] = useState("1");
  const { toast } = useToast();

  const { data: spareParts, isLoading, refetch } = useQuery<SparePart[]>({
    queryKey: ["/api/cmms/spare-parts"],
  });

  const { data: equipment } = useQuery<Equipment[]>({
    queryKey: ["/api/cmms/equipment"],
  });

  const { data: warehouses } = useQuery<Warehouse[]>({
    queryKey: ["/api/wms/warehouses"],
  });

  const { data: workOrders } = useQuery<MaintenanceWorkOrder[]>({
    queryKey: ["/api/cmms/maintenance-work-orders"],
  });

  const { data: consumptionRecords, isLoading: consumptionLoading } = useQuery<SparePartsConsumption[]>({
    queryKey: ["/api/cmms/spare-parts-consumption"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptySparePart) => {
      const payload = {
        ...data,
        reorderLevel: data.reorderLevel ? parseInt(data.reorderLevel) : 0,
        stockQuantity: data.stockQuantity ? parseInt(data.stockQuantity) : 0,
        unitCost: data.unitCost ? parseFloat(data.unitCost).toFixed(2) : null,
        equipmentId: data.equipmentId || null,
        warehouseId: data.warehouseId || null,
      };
      const res = await apiRequest("POST", "/api/cmms/spare-parts", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/spare-parts"] });
      setIsFormOpen(false);
      resetForm();
      toast({ title: "Spare part created", description: "The spare part has been added successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create spare part", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptySparePart }) => {
      const payload = {
        ...data,
        reorderLevel: data.reorderLevel ? parseInt(data.reorderLevel) : 0,
        stockQuantity: data.stockQuantity ? parseInt(data.stockQuantity) : 0,
        unitCost: data.unitCost ? parseFloat(data.unitCost).toFixed(2) : null,
        equipmentId: data.equipmentId || null,
        warehouseId: data.warehouseId || null,
      };
      const res = await apiRequest("PATCH", `/api/cmms/spare-parts/${id}`, payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/spare-parts"] });
      setIsFormOpen(false);
      resetForm();
      toast({ title: "Spare part updated", description: "The spare part has been updated successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update spare part", variant: "destructive" });
    },
  });

  const issueMutation = useMutation({
    mutationFn: async (data: {
      workOrderId: string;
      sparePartId: string;
      equipmentId: string;
      quantityUsed: number;
      unitCostAtTime: string;
      totalCost: string;
      issuedDate: string;
      remarks: string;
    }) => {
      const res = await apiRequest("POST", "/api/cmms/spare-parts-consumption", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/spare-parts-consumption"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/spare-parts"] });
      setIsIssueOpen(false);
      resetIssueForm();
      toast({ title: "Parts issued", description: "Spare parts issued and stock deducted." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to issue parts", variant: "destructive" });
    },
  });

  const returnMutation = useMutation({
    mutationFn: async ({ id, returnQuantity }: { id: string; returnQuantity: number }) => {
      const res = await apiRequest("PATCH", `/api/cmms/spare-parts-consumption/${id}/return`, { returnQuantity });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/spare-parts-consumption"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/spare-parts"] });
      setIsReturnOpen(false);
      setReturnRecord(null);
      setReturnQuantity("1");
      toast({ title: "Parts returned", description: "Spare parts returned and stock updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to return parts", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData(emptySparePart);
    setEditingId(null);
  };

  const resetIssueForm = () => {
    setIssueWorkOrderId("");
    setIssueSparePartId("");
    setIssueQuantity("1");
    setIssueRemarks("");
  };

  const handleEdit = (part: SparePart) => {
    setEditingId(part.id);
    setFormData({
      partCode: part.partCode || "",
      partName: part.partName || "",
      category: part.category || "MECHANICAL",
      equipmentId: part.equipmentId || "",
      reorderLevel: part.reorderLevel?.toString() || "0",
      stockQuantity: part.stockQuantity?.toString() || "0",
      unitCost: part.unitCost || "",
      warehouseId: part.warehouseId || "",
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

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedPart = spareParts?.find(p => p.id === issueSparePartId);
    const selectedWO = workOrders?.find(w => w.id === issueWorkOrderId);
    if (!selectedPart || !selectedWO) return;

    const qty = parseInt(issueQuantity) || 1;
    const unitCost = parseFloat(selectedPart.unitCost || "0");
    const total = qty * unitCost;

    issueMutation.mutate({
      workOrderId: issueWorkOrderId,
      sparePartId: issueSparePartId,
      equipmentId: selectedWO.equipmentId || selectedPart.equipmentId || "",
      quantityUsed: qty,
      unitCostAtTime: unitCost.toFixed(2),
      totalCost: total.toFixed(2),
      issuedDate: new Date().toISOString().split("T")[0],
      remarks: issueRemarks,
    });
  };

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnRecord) return;
    returnMutation.mutate({
      id: returnRecord.id,
      returnQuantity: parseInt(returnQuantity) || 1,
    });
  };

  const selectedIssuePart = spareParts?.find(p => p.id === issueSparePartId);
  const selectedIssueWO = workOrders?.find(w => w.id === issueWorkOrderId);
  const issueQty = parseInt(issueQuantity) || 0;
  const issueUnitCost = parseFloat(selectedIssuePart?.unitCost || "0");
  const issueTotalCost = issueQty * issueUnitCost;

  const filteredParts = spareParts?.filter(part => {
    const matchesSearch =
      part.partCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      part.partName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "ALL" || part.category === categoryFilter;
    const matchesEquipment = equipmentFilter === "ALL" || part.equipmentId === equipmentFilter;
    return matchesSearch && matchesCategory && matchesEquipment;
  }) || [];

  const getEquipmentName = (id: string | null) => {
    if (!id) return "-";
    const eq = equipment?.find(e => e.id === id);
    return eq ? eq.equipmentName : "-";
  };

  const getPartName = (id: string | null) => {
    if (!id) return "-";
    return spareParts?.find(p => p.id === id)?.partName || "-";
  };

  const getWONumber = (id: string | null) => {
    if (!id) return "-";
    return workOrders?.find(w => w.id === id)?.mwoNumber || "-";
  };

  const lowStockCount = spareParts?.filter(p => (p.stockQuantity || 0) <= (p.reorderLevel || 0)).length || 0;
  const totalParts = spareParts?.length || 0;
  const totalValue = spareParts?.reduce((sum, p) => {
    const qty = p.stockQuantity || 0;
    const cost = parseFloat(p.unitCost || "0");
    return sum + (qty * cost);
  }, 0) || 0;

  const filteredConsumption = (consumptionRecords || []).filter(c => {
    if (equipmentFilter !== "ALL" && c.equipmentId !== equipmentFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Spare Parts</h1>
          <p className="text-muted-foreground">Manage spare parts inventory and consumption</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" onClick={() => { resetIssueForm(); setIsIssueOpen(true); }} data-testid="button-issue-parts">
            <ArrowRightLeft className="w-4 h-4 mr-2" />
            Issue Parts
          </Button>
          <Button onClick={() => { resetForm(); setIsFormOpen(true); }} data-testid="button-create-spare-part">
            <Plus className="w-4 h-4 mr-2" />
            New Spare Part
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Total Parts</p>
                <p className="text-2xl font-bold" data-testid="count-total">{totalParts}</p>
              </div>
              <Package className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Low Stock Items</p>
                <p className="text-2xl font-bold text-orange-600" data-testid="count-low-stock">{lowStockCount}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-2xl font-bold text-green-600" data-testid="value-total">{formatCurrency(totalValue.toFixed(2))}</p>
              </div>
              <Package className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="inventory" data-testid="tab-inventory">Inventory</TabsTrigger>
          <TabsTrigger value="consumption" data-testid="tab-consumption">Consumption History</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search spare parts..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 w-64"
                      data-testid="input-search-spare-parts"
                    />
                  </div>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-40" data-testid="select-category-filter">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Categories</SelectItem>
                      {categoryOptions.map(c => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={equipmentFilter} onValueChange={setEquipmentFilter}>
                    <SelectTrigger className="w-40" data-testid="select-equipment-filter">
                      <SelectValue placeholder="Equipment" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Equipment</SelectItem>
                      {equipment?.map(e => (
                        <SelectItem key={e.id} value={e.id}>{e.equipmentName}</SelectItem>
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
              ) : filteredParts.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No spare parts found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Part Code</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Equipment</TableHead>
                        <TableHead className="text-right">Stock Qty</TableHead>
                        <TableHead className="text-right">Reorder Level</TableHead>
                        <TableHead className="text-right">Unit Cost</TableHead>
                        <TableHead className="w-[80px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredParts.map((part) => {
                        const isLowStock = (part.stockQuantity || 0) <= (part.reorderLevel || 0);
                        return (
                          <TableRow key={part.id} data-testid={`row-spare-part-${part.id}`}>
                            <TableCell className="font-mono font-medium">{part.partCode}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {part.partName}
                                {isLowStock && (
                                  <Badge variant="destructive" className="text-xs" data-testid={`badge-low-stock-${part.id}`}>
                                    Low Stock
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{getCategoryBadge(part.category)}</TableCell>
                            <TableCell>{getEquipmentName(part.equipmentId)}</TableCell>
                            <TableCell className="text-right font-mono">
                              <span className={isLowStock ? "text-red-600 font-bold" : ""}>
                                {part.stockQuantity || 0}
                              </span>
                            </TableCell>
                            <TableCell className="text-right font-mono">{part.reorderLevel || 0}</TableCell>
                            <TableCell className="text-right">{formatCurrency(part.unitCost)}</TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEdit(part)}
                                data-testid={`button-edit-${part.id}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="consumption">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <p className="text-lg font-medium">Consumption History</p>
                <Select value={equipmentFilter} onValueChange={setEquipmentFilter}>
                  <SelectTrigger className="w-48" data-testid="select-consumption-equipment-filter">
                    <SelectValue placeholder="Equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Equipment</SelectItem>
                    {equipment?.map(e => (
                      <SelectItem key={e.id} value={e.id}>{e.equipmentName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {consumptionLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : filteredConsumption.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ArrowRightLeft className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No consumption records found</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Work Order</TableHead>
                        <TableHead>Spare Part</TableHead>
                        <TableHead>Equipment</TableHead>
                        <TableHead className="text-right">Qty Used</TableHead>
                        <TableHead className="text-right">Returned</TableHead>
                        <TableHead className="text-right">Unit Cost</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead>Remarks</TableHead>
                        <TableHead className="w-[80px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredConsumption.map(c => {
                        const canReturn = c.quantityUsed - (c.returnedQuantity || 0) > 0;
                        return (
                          <TableRow key={c.id} data-testid={`row-consumption-${c.id}`}>
                            <TableCell className="font-mono">{c.issuedDate}</TableCell>
                            <TableCell>{getWONumber(c.workOrderId)}</TableCell>
                            <TableCell>{getPartName(c.sparePartId)}</TableCell>
                            <TableCell>{getEquipmentName(c.equipmentId)}</TableCell>
                            <TableCell className="text-right font-mono">{c.quantityUsed}</TableCell>
                            <TableCell className="text-right font-mono">
                              {c.returnedQuantity ? (
                                <Badge variant="outline" className="border-green-500 text-green-600">{c.returnedQuantity}</Badge>
                              ) : "-"}
                            </TableCell>
                            <TableCell className="text-right">{formatCurrency(c.unitCostAtTime)}</TableCell>
                            <TableCell className="text-right font-medium">{formatCurrency(c.totalCost)}</TableCell>
                            <TableCell className="max-w-[150px] truncate">{c.remarks || "-"}</TableCell>
                            <TableCell>
                              {canReturn && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setReturnRecord(c);
                                    setReturnQuantity("1");
                                    setIsReturnOpen(true);
                                  }}
                                  title="Return unused parts"
                                  data-testid={`button-return-${c.id}`}
                                >
                                  <Undo2 className="w-4 h-4" />
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isFormOpen} onOpenChange={(open) => { if (!open) resetForm(); setIsFormOpen(open); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Spare Part" : "New Spare Part"}</DialogTitle>
            <DialogDescription>
              {editingId ? "Update spare part details" : "Add a new spare part to inventory"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="partCode">Part Code *</Label>
                <Input
                  id="partCode"
                  value={formData.partCode}
                  onChange={(e) => setFormData({ ...formData, partCode: e.target.value })}
                  placeholder="SP-001"
                  required
                  data-testid="input-part-code"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="partName">Part Name *</Label>
                <Input
                  id="partName"
                  value={formData.partName}
                  onChange={(e) => setFormData({ ...formData, partName: e.target.value })}
                  placeholder="Bearing 6205"
                  required
                  data-testid="input-part-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger data-testid="select-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map(c => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="equipmentId">Equipment</Label>
                <Select
                  value={formData.equipmentId || "_none"}
                  onValueChange={(value) => setFormData({ ...formData, equipmentId: value === "_none" ? "" : value })}
                >
                  <SelectTrigger data-testid="select-equipment">
                    <SelectValue placeholder="Select equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">None</SelectItem>
                    {equipment?.map(e => (
                      <SelectItem key={e.id} value={e.id}>{e.equipmentName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="stockQuantity">Stock Quantity</Label>
                <Input
                  id="stockQuantity"
                  type="number"
                  value={formData.stockQuantity}
                  onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                  placeholder="0"
                  data-testid="input-stock-quantity"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reorderLevel">Reorder Level</Label>
                <Input
                  id="reorderLevel"
                  type="number"
                  value={formData.reorderLevel}
                  onChange={(e) => setFormData({ ...formData, reorderLevel: e.target.value })}
                  placeholder="0"
                  data-testid="input-reorder-level"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unitCost">Unit Cost (\u20B9)</Label>
                <Input
                  id="unitCost"
                  type="number"
                  step="0.01"
                  value={formData.unitCost}
                  onChange={(e) => setFormData({ ...formData, unitCost: e.target.value })}
                  placeholder="0.00"
                  data-testid="input-unit-cost"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="warehouseId">Warehouse</Label>
                <Select
                  value={formData.warehouseId || "_none"}
                  onValueChange={(value) => setFormData({ ...formData, warehouseId: value === "_none" ? "" : value })}
                >
                  <SelectTrigger data-testid="select-warehouse">
                    <SelectValue placeholder="Select warehouse" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">None</SelectItem>
                    {warehouses?.map(w => (
                      <SelectItem key={w.id} value={w.id}>{w.warehouseName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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

      <Dialog open={isIssueOpen} onOpenChange={(open) => { if (!open) resetIssueForm(); setIsIssueOpen(open); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Issue Spare Parts</DialogTitle>
            <DialogDescription>Issue spare parts against a maintenance work order</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleIssueSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Work Order *</Label>
                <Select value={issueWorkOrderId || "_none"} onValueChange={v => setIssueWorkOrderId(v === "_none" ? "" : v)}>
                  <SelectTrigger data-testid="select-issue-work-order">
                    <SelectValue placeholder="Select work order" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">Select...</SelectItem>
                    {workOrders?.map(wo => (
                      <SelectItem key={wo.id} value={wo.id}>
                        {wo.mwoNumber} - {wo.problemDescription?.substring(0, 40) || "N/A"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedIssueWO && (
                  <p className="text-xs text-muted-foreground">
                    Equipment: {getEquipmentName(selectedIssueWO.equipmentId)}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Spare Part *</Label>
                <Select value={issueSparePartId || "_none"} onValueChange={v => setIssueSparePartId(v === "_none" ? "" : v)}>
                  <SelectTrigger data-testid="select-issue-spare-part">
                    <SelectValue placeholder="Select spare part" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">Select...</SelectItem>
                    {spareParts?.filter(p => (p.stockQuantity || 0) > 0).map(p => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.partCode} - {p.partName} (Stock: {p.stockQuantity || 0})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedIssuePart && (
                  <p className="text-xs text-muted-foreground">
                    Unit Cost: {formatCurrency(selectedIssuePart.unitCost)} | Available: {selectedIssuePart.stockQuantity || 0}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Quantity *</Label>
                <Input
                  type="number"
                  min="1"
                  max={selectedIssuePart?.stockQuantity || 999}
                  value={issueQuantity}
                  onChange={e => setIssueQuantity(e.target.value)}
                  data-testid="input-issue-quantity"
                />
              </div>
              {issueQty > 0 && selectedIssuePart && (
                <div className="p-3 rounded-md bg-muted">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-muted-foreground">Total Cost:</span>
                    <span className="font-bold text-lg" data-testid="text-issue-total">{formatCurrency(issueTotalCost.toFixed(2))}</span>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <Label>Remarks</Label>
                <Textarea
                  value={issueRemarks}
                  onChange={e => setIssueRemarks(e.target.value)}
                  placeholder="Additional notes..."
                  data-testid="input-issue-remarks"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { resetIssueForm(); setIsIssueOpen(false); }}>Cancel</Button>
              <Button
                type="submit"
                disabled={issueMutation.isPending || !issueWorkOrderId || !issueSparePartId}
                data-testid="button-submit-issue"
              >
                {issueMutation.isPending ? "Issuing..." : "Issue Parts"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isReturnOpen} onOpenChange={(open) => { if (!open) setReturnRecord(null); setIsReturnOpen(open); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Return Spare Parts</DialogTitle>
            <DialogDescription>Return unused parts back to stock</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReturnSubmit}>
            <div className="space-y-4 py-4">
              {returnRecord && (
                <div className="space-y-1 text-sm">
                  <p><span className="text-muted-foreground">Part:</span> {getPartName(returnRecord.sparePartId)}</p>
                  <p><span className="text-muted-foreground">Issued:</span> {returnRecord.quantityUsed}</p>
                  <p><span className="text-muted-foreground">Already Returned:</span> {returnRecord.returnedQuantity || 0}</p>
                  <p><span className="text-muted-foreground">Max Returnable:</span> {returnRecord.quantityUsed - (returnRecord.returnedQuantity || 0)}</p>
                </div>
              )}
              <div className="space-y-2">
                <Label>Return Quantity *</Label>
                <Input
                  type="number"
                  min="1"
                  max={returnRecord ? returnRecord.quantityUsed - (returnRecord.returnedQuantity || 0) : 1}
                  value={returnQuantity}
                  onChange={e => setReturnQuantity(e.target.value)}
                  data-testid="input-return-quantity"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setReturnRecord(null); setIsReturnOpen(false); }}>Cancel</Button>
              <Button type="submit" disabled={returnMutation.isPending} data-testid="button-submit-return">
                {returnMutation.isPending ? "Returning..." : "Return Parts"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
