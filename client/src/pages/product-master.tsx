import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  Package,
  Boxes,
  Factory,
  ShoppingBag,
  RefreshCw,
  Filter,
  Download,
  DollarSign,
  Ruler,
  Clock,
  CheckCircle2,
  XCircle,
  Tag,
  Layers,
  Archive,
  BarChart3,
} from "lucide-react";
import { Item, Supplier, Warehouse } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const getItemTypeColor = (type: string) => {
  switch (type) {
    case "raw_material": return "default";
    case "component": return "secondary";
    case "sub_assembly": return "outline";
    case "finished_good": return "default";
    default: return "outline";
  }
};

const getItemTypeLabel = (type: string) => {
  switch (type) {
    case "raw_material": return "Raw Material";
    case "component": return "Component";
    case "sub_assembly": return "Sub-Assembly";
    case "finished_good": return "Finished Good";
    default: return type;
  }
};

const getItemTypeIcon = (type: string) => {
  switch (type) {
    case "raw_material": return <Boxes className="w-4 h-4" />;
    case "component": return <Package className="w-4 h-4" />;
    case "sub_assembly": return <Layers className="w-4 h-4" />;
    case "finished_good": return <ShoppingBag className="w-4 h-4" />;
    default: return <Package className="w-4 h-4" />;
  }
};

const emptyItem = {
  itemCode: "",
  itemName: "",
  description: "",
  itemType: "raw_material",
  unitOfMeasure: "each",
  standardCost: "0",
  sellingPrice: "0",
  category: "",
  subcategory: "",
  weight: "",
  length: "",
  width: "",
  height: "",
  isActive: true,
  isBuyable: false,
  isSellable: false,
  isStocked: true,
  leadTimeDays: 0,
  defaultWarehouseId: "",
  defaultLocationId: "",
  defaultSupplierId: "",
};

export default function ProductMasterPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formData, setFormData] = useState(emptyItem);
  const { toast } = useToast();

  const { data: items, isLoading: itemsLoading, refetch } = useQuery<Item[]>({
    queryKey: ["/api/items"],
  });

  const { data: suppliers } = useQuery<Supplier[]>({
    queryKey: ["/api/suppliers"],
  });

  const { data: warehouses } = useQuery<Warehouse[]>({
    queryKey: ["/api/warehouses"],
  });

  const createItemMutation = useMutation({
    mutationFn: async (data: typeof emptyItem) => {
      await apiRequest("POST", "/api/items", {
        ...data,
        standardCost: data.standardCost || "0",
        sellingPrice: data.sellingPrice || "0",
        weight: data.weight || null,
        length: data.length || null,
        width: data.width || null,
        height: data.height || null,
        defaultWarehouseId: data.defaultWarehouseId || null,
        defaultLocationId: data.defaultLocationId || null,
        defaultSupplierId: data.defaultSupplierId || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
      setIsCreateOpen(false);
      setFormData(emptyItem);
      toast({ title: "Item created", description: "The item has been added to the master list." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to create item", variant: "destructive" });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof emptyItem> }) => {
      await apiRequest("PATCH", `/api/items/${id}`, {
        ...data,
        standardCost: data.standardCost || "0",
        sellingPrice: data.sellingPrice || "0",
        weight: data.weight || null,
        length: data.length || null,
        width: data.width || null,
        height: data.height || null,
        defaultWarehouseId: data.defaultWarehouseId || null,
        defaultLocationId: data.defaultLocationId || null,
        defaultSupplierId: data.defaultSupplierId || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
      setIsEditOpen(false);
      setSelectedItem(null);
      setFormData(emptyItem);
      toast({ title: "Item updated", description: "The item has been updated." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update item", variant: "destructive" });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/items/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
      toast({ title: "Item deleted", description: "The item has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Cannot delete item - it may be used in other records", variant: "destructive" });
    },
  });

  const rawMaterials = items?.filter(i => i.itemType === "raw_material") || [];
  const components = items?.filter(i => i.itemType === "component") || [];
  const subAssemblies = items?.filter(i => i.itemType === "sub_assembly") || [];
  const finishedGoods = items?.filter(i => i.itemType === "finished_good") || [];
  const activeItems = items?.filter(i => i.isActive) || [];
  const inactiveItems = items?.filter(i => !i.isActive) || [];

  const categoriesWithValues = Array.from(new Set(items?.map(i => i.category).filter(Boolean) || []));
  const hasUncategorized = items?.some(i => !i.category);
  const categories = hasUncategorized ? [...categoriesWithValues, ""] : categoriesWithValues;

  const typeDistribution = [
    { name: "Raw Materials", value: rawMaterials.length, color: "hsl(var(--chart-1))" },
    { name: "Components", value: components.length, color: "hsl(var(--chart-2))" },
    { name: "Sub-Assemblies", value: subAssemblies.length, color: "hsl(var(--chart-3))" },
    { name: "Finished Goods", value: finishedGoods.length, color: "hsl(var(--chart-4))" },
  ];

  const categoryDistribution = categoriesWithValues.slice(0, 6).map((cat, i) => ({
    name: cat,
    count: items?.filter(item => item.category === cat).length || 0,
  }));

  const filteredItems = items?.filter(item => {
    const matchesSearch = 
      item.itemCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = typeFilter === "all" || item.itemType === typeFilter;
    const matchesCategory = categoryFilter === "all" || 
      (categoryFilter === "uncategorized" ? !item.category : item.category === categoryFilter);
    const matchesStatus = statusFilter === "all" || 
      (statusFilter === "active" && item.isActive) ||
      (statusFilter === "inactive" && !item.isActive);
    return matchesSearch && matchesType && matchesCategory && matchesStatus;
  }) || [];

  const openEditDialog = (item: Item) => {
    setFormData({
      itemCode: item.itemCode,
      itemName: item.itemName,
      description: item.description || "",
      itemType: item.itemType,
      unitOfMeasure: item.unitOfMeasure,
      standardCost: String(item.standardCost || "0"),
      sellingPrice: String(item.sellingPrice || "0"),
      category: item.category || "",
      subcategory: item.subcategory || "",
      weight: String(item.weight || ""),
      length: String(item.length || ""),
      width: String(item.width || ""),
      height: String(item.height || ""),
      isActive: item.isActive,
      isBuyable: item.isBuyable,
      isSellable: item.isSellable,
      isStocked: item.isStocked,
      leadTimeDays: item.leadTimeDays || 0,
      defaultWarehouseId: item.defaultWarehouseId || "",
      defaultLocationId: item.defaultLocationId || "",
      defaultSupplierId: item.defaultSupplierId || "",
    });
    setSelectedItem(item);
    setIsEditOpen(true);
  };

  const getSupplierName = (id: string | null) => {
    if (!id) return "-";
    return suppliers?.find(s => s.id === id)?.name || "-";
  };

  const getWarehouseName = (id: string | null) => {
    if (!id) return "-";
    return warehouses?.find(w => w.id === id)?.warehouseName || "-";
  };

  if (itemsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array(4).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Product Master</h1>
            <p className="text-muted-foreground">Manage items, components, and finished goods</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button size="sm" onClick={() => { setFormData(emptyItem); setIsCreateOpen(true); }} data-testid="button-create-item">
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Raw Materials</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-raw-materials">
                  {rawMaterials.length}
                </p>
                <p className="text-xs text-muted-foreground">Base materials</p>
              </div>
              <Boxes className="w-8 h-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Components</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-components">
                  {components.length}
                </p>
                <p className="text-xs text-muted-foreground">Parts & pieces</p>
              </div>
              <Package className="w-8 h-8 text-emerald-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-orange-500/5 border-orange-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Sub-Assemblies</p>
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400" data-testid="stat-sub-assemblies">
                  {subAssemblies.length}
                </p>
                <p className="text-xs text-muted-foreground">Intermediate products</p>
              </div>
              <Layers className="w-8 h-8 text-orange-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Finished Goods</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-finished-goods">
                  {finishedGoods.length}
                </p>
                <p className="text-xs text-muted-foreground">Ready to sell</p>
              </div>
              <ShoppingBag className="w-8 h-8 text-green-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="all" className="gap-2" data-testid="tab-all">
            <Package className="w-4 h-4" />
            All Items
            <Badge variant="secondary" className="ml-1">{items?.length || 0}</Badge>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2" data-testid="tab-analytics">
            <BarChart3 className="w-4 h-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4" data-testid="all-items-content">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Package className="w-5 h-5 text-muted-foreground" />
                    Item Master List
                  </CardTitle>
                  <CardDescription>All products, components, and materials</CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search items..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 w-[200px]"
                      data-testid="input-search"
                    />
                  </div>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-[140px]" data-testid="select-type-filter">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="raw_material">Raw Material</SelectItem>
                      <SelectItem value="component">Component</SelectItem>
                      <SelectItem value="sub_assembly">Sub-Assembly</SelectItem>
                      <SelectItem value="finished_good">Finished Good</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-[140px]" data-testid="select-category-filter">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat || "uncategorized"}>{cat || "Uncategorized"}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[120px]" data-testid="select-status-filter">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item Code</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>UoM</TableHead>
                      <TableHead className="text-right">Std Cost</TableHead>
                      <TableHead className="text-right">Sell Price</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                          <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                          <p>No items found</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredItems.map((item) => (
                        <TableRow 
                          key={item.id} 
                          className="cursor-pointer hover-elevate"
                          onClick={() => setSelectedItem(item)}
                          data-testid={`row-item-${item.id}`}
                        >
                          <TableCell className="font-mono font-medium">{item.itemCode}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getItemTypeIcon(item.itemType)}
                              <span className="truncate max-w-[200px]">{item.itemName}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getItemTypeColor(item.itemType)}>
                              {getItemTypeLabel(item.itemType)}
                            </Badge>
                          </TableCell>
                          <TableCell>{item.category || "-"}</TableCell>
                          <TableCell>{item.unitOfMeasure}</TableCell>
                          <TableCell className="text-right font-mono">
                            ${Number(item.standardCost || 0).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            ${Number(item.sellingPrice || 0).toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Badge variant={item.isActive ? "default" : "secondary"}>
                              {item.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                <Button variant="ghost" size="icon" data-testid={`button-item-actions-${item.id}`}>
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedItem(item); }} data-testid={`button-view-${item.id}`}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); openEditDialog(item); }} data-testid={`button-edit-${item.id}`}>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  className="text-destructive"
                                  onClick={(e) => { e.stopPropagation(); deleteItemMutation.mutate(item.id); }}
                                  data-testid={`button-delete-${item.id}`}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4" data-testid="analytics-content">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Item Type Distribution</CardTitle>
                <CardDescription>Breakdown by product type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={typeDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      >
                        {typeDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Items by Category</CardTitle>
                <CardDescription>Top categories by item count</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryDistribution} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis type="category" dataKey="name" width={100} />
                      <Tooltip />
                      <Bar dataKey="count" fill="hsl(var(--chart-1))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Active vs Inactive Items</CardTitle>
                <CardDescription>Item status overview</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                      <span>Active Items</span>
                    </div>
                    <span className="text-2xl font-bold">{activeItems.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-red-500" />
                      <span>Inactive Items</span>
                    </div>
                    <span className="text-2xl font-bold">{inactiveItems.length}</span>
                  </div>
                  <div className="flex items-center justify-between border-t pt-4">
                    <span className="font-medium">Total Items</span>
                    <span className="text-2xl font-bold">{items?.length || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Item Attributes</CardTitle>
                <CardDescription>Items with special flags</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Buyable Items</span>
                    <Badge>{items?.filter(i => i.isBuyable).length || 0}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Sellable Items</span>
                    <Badge>{items?.filter(i => i.isSellable).length || 0}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Stocked Items</span>
                    <Badge>{items?.filter(i => i.isStocked).length || 0}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>With Lead Time</span>
                    <Badge>{items?.filter(i => i.leadTimeDays && i.leadTimeDays > 0).length || 0}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedItem && !isEditOpen} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedItem && getItemTypeIcon(selectedItem.itemType)}
              Item Details
            </DialogTitle>
            <DialogDescription>
              {selectedItem?.itemCode} - {selectedItem?.itemName}
            </DialogDescription>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Basic Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Item Code</span>
                      <span className="font-mono font-medium">{selectedItem.itemCode}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Name</span>
                      <span className="font-medium">{selectedItem.itemName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Type</span>
                      <Badge variant={getItemTypeColor(selectedItem.itemType)}>
                        {getItemTypeLabel(selectedItem.itemType)}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Category</span>
                      <span>{selectedItem.category || "-"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">UoM</span>
                      <span>{selectedItem.unitOfMeasure}</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Pricing & Cost</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Standard Cost</span>
                      <span className="font-mono font-bold">${Number(selectedItem.standardCost || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Selling Price</span>
                      <span className="font-mono font-bold">${Number(selectedItem.sellingPrice || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Lead Time</span>
                      <span>{selectedItem.leadTimeDays || 0} days</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status</span>
                      <Badge variant={selectedItem.isActive ? "default" : "secondary"}>
                        {selectedItem.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Flags & Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={selectedItem.isBuyable ? "default" : "outline"}>
                      {selectedItem.isBuyable ? "Buyable" : "Not Buyable"}
                    </Badge>
                    <Badge variant={selectedItem.isSellable ? "default" : "outline"}>
                      {selectedItem.isSellable ? "Sellable" : "Not Sellable"}
                    </Badge>
                    <Badge variant={selectedItem.isStocked ? "default" : "outline"}>
                      {selectedItem.isStocked ? "Stocked" : "Not Stocked"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
              {selectedItem.description && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Description</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{selectedItem.description}</p>
                  </CardContent>
                </Card>
              )}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelectedItem(null)}>
                  Close
                </Button>
                <Button onClick={() => openEditDialog(selectedItem)} data-testid="button-edit-from-detail">
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit Item
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Create New Item
            </DialogTitle>
            <DialogDescription>
              Add a new item to the product master
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="itemCode">Item Code *</Label>
                <Input
                  id="itemCode"
                  value={formData.itemCode}
                  onChange={(e) => setFormData({ ...formData, itemCode: e.target.value })}
                  placeholder="e.g., RAW-001"
                  data-testid="input-item-code"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="itemName">Item Name *</Label>
                <Input
                  id="itemName"
                  value={formData.itemName}
                  onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                  placeholder="e.g., Steel Sheet 2mm"
                  data-testid="input-item-name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Item description..."
                data-testid="input-description"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="itemType">Item Type *</Label>
                <Select value={formData.itemType} onValueChange={(v) => setFormData({ ...formData, itemType: v })}>
                  <SelectTrigger data-testid="select-item-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="raw_material">Raw Material</SelectItem>
                    <SelectItem value="component">Component</SelectItem>
                    <SelectItem value="sub_assembly">Sub-Assembly</SelectItem>
                    <SelectItem value="finished_good">Finished Good</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="unitOfMeasure">Unit of Measure *</Label>
                <Select value={formData.unitOfMeasure} onValueChange={(v) => setFormData({ ...formData, unitOfMeasure: v })}>
                  <SelectTrigger data-testid="select-uom">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="each">Each</SelectItem>
                    <SelectItem value="kg">Kilogram</SelectItem>
                    <SelectItem value="liter">Liter</SelectItem>
                    <SelectItem value="meter">Meter</SelectItem>
                    <SelectItem value="sqm">Sq. Meter</SelectItem>
                    <SelectItem value="box">Box</SelectItem>
                    <SelectItem value="pack">Pack</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., Metals"
                  data-testid="input-category"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="standardCost">Standard Cost</Label>
                <Input
                  id="standardCost"
                  type="number"
                  step="0.01"
                  value={formData.standardCost}
                  onChange={(e) => setFormData({ ...formData, standardCost: e.target.value })}
                  data-testid="input-standard-cost"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sellingPrice">Selling Price</Label>
                <Input
                  id="sellingPrice"
                  type="number"
                  step="0.01"
                  value={formData.sellingPrice}
                  onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                  data-testid="input-selling-price"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="leadTimeDays">Lead Time (days)</Label>
                <Input
                  id="leadTimeDays"
                  type="number"
                  value={formData.leadTimeDays}
                  onChange={(e) => setFormData({ ...formData, leadTimeDays: parseInt(e.target.value) || 0 })}
                  data-testid="input-lead-time"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Default Supplier</Label>
                <Select value={formData.defaultSupplierId || "none"} onValueChange={(v) => setFormData({ ...formData, defaultSupplierId: v === "none" ? "" : v })}>
                  <SelectTrigger data-testid="select-supplier">
                    <SelectValue placeholder="Select supplier..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {suppliers?.filter(s => s.status === "active").map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Default Warehouse</Label>
                <Select value={formData.defaultWarehouseId || "none"} onValueChange={(v) => setFormData({ ...formData, defaultWarehouseId: v === "none" ? "" : v })}>
                  <SelectTrigger data-testid="select-warehouse">
                    <SelectValue placeholder="Select warehouse..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {warehouses?.filter(w => w.isActive).map(w => (
                      <SelectItem key={w.id} value={w.id}>{w.warehouseName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(v) => setFormData({ ...formData, isActive: v })}
                  data-testid="switch-active"
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="isBuyable"
                  checked={formData.isBuyable}
                  onCheckedChange={(v) => setFormData({ ...formData, isBuyable: v })}
                  data-testid="switch-buyable"
                />
                <Label htmlFor="isBuyable">Buyable</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="isSellable"
                  checked={formData.isSellable}
                  onCheckedChange={(v) => setFormData({ ...formData, isSellable: v })}
                  data-testid="switch-sellable"
                />
                <Label htmlFor="isSellable">Sellable</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="isStocked"
                  checked={formData.isStocked}
                  onCheckedChange={(v) => setFormData({ ...formData, isStocked: v })}
                  data-testid="switch-stocked"
                />
                <Label htmlFor="isStocked">Stocked</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => createItemMutation.mutate(formData)}
              disabled={createItemMutation.isPending || !formData.itemCode || !formData.itemName}
              data-testid="button-submit-create"
            >
              {createItemMutation.isPending ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Item
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={(open) => { if (!open) { setIsEditOpen(false); setSelectedItem(null); } }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="w-5 h-5" />
              Edit Item
            </DialogTitle>
            <DialogDescription>
              Update item details
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-itemCode">Item Code *</Label>
                <Input
                  id="edit-itemCode"
                  value={formData.itemCode}
                  onChange={(e) => setFormData({ ...formData, itemCode: e.target.value })}
                  data-testid="input-edit-item-code"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-itemName">Item Name *</Label>
                <Input
                  id="edit-itemName"
                  value={formData.itemName}
                  onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                  data-testid="input-edit-item-name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                data-testid="input-edit-description"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-itemType">Item Type *</Label>
                <Select value={formData.itemType} onValueChange={(v) => setFormData({ ...formData, itemType: v })}>
                  <SelectTrigger data-testid="select-edit-item-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="raw_material">Raw Material</SelectItem>
                    <SelectItem value="component">Component</SelectItem>
                    <SelectItem value="sub_assembly">Sub-Assembly</SelectItem>
                    <SelectItem value="finished_good">Finished Good</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-unitOfMeasure">Unit of Measure *</Label>
                <Select value={formData.unitOfMeasure} onValueChange={(v) => setFormData({ ...formData, unitOfMeasure: v })}>
                  <SelectTrigger data-testid="select-edit-uom">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="each">Each</SelectItem>
                    <SelectItem value="kg">Kilogram</SelectItem>
                    <SelectItem value="liter">Liter</SelectItem>
                    <SelectItem value="meter">Meter</SelectItem>
                    <SelectItem value="sqm">Sq. Meter</SelectItem>
                    <SelectItem value="box">Box</SelectItem>
                    <SelectItem value="pack">Pack</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-category">Category</Label>
                <Input
                  id="edit-category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  data-testid="input-edit-category"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-standardCost">Standard Cost</Label>
                <Input
                  id="edit-standardCost"
                  type="number"
                  step="0.01"
                  value={formData.standardCost}
                  onChange={(e) => setFormData({ ...formData, standardCost: e.target.value })}
                  data-testid="input-edit-standard-cost"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-sellingPrice">Selling Price</Label>
                <Input
                  id="edit-sellingPrice"
                  type="number"
                  step="0.01"
                  value={formData.sellingPrice}
                  onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                  data-testid="input-edit-selling-price"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-leadTimeDays">Lead Time (days)</Label>
                <Input
                  id="edit-leadTimeDays"
                  type="number"
                  value={formData.leadTimeDays}
                  onChange={(e) => setFormData({ ...formData, leadTimeDays: parseInt(e.target.value) || 0 })}
                  data-testid="input-edit-lead-time"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  id="edit-isActive"
                  checked={formData.isActive}
                  onCheckedChange={(v) => setFormData({ ...formData, isActive: v })}
                  data-testid="switch-edit-active"
                />
                <Label htmlFor="edit-isActive">Active</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="edit-isBuyable"
                  checked={formData.isBuyable}
                  onCheckedChange={(v) => setFormData({ ...formData, isBuyable: v })}
                  data-testid="switch-edit-buyable"
                />
                <Label htmlFor="edit-isBuyable">Buyable</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="edit-isSellable"
                  checked={formData.isSellable}
                  onCheckedChange={(v) => setFormData({ ...formData, isSellable: v })}
                  data-testid="switch-edit-sellable"
                />
                <Label htmlFor="edit-isSellable">Sellable</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="edit-isStocked"
                  checked={formData.isStocked}
                  onCheckedChange={(v) => setFormData({ ...formData, isStocked: v })}
                  data-testid="switch-edit-stocked"
                />
                <Label htmlFor="edit-isStocked">Stocked</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsEditOpen(false); setSelectedItem(null); }}>
              Cancel
            </Button>
            <Button
              onClick={() => selectedItem && updateItemMutation.mutate({ id: selectedItem.id, data: formData })}
              disabled={updateItemMutation.isPending || !formData.itemCode || !formData.itemName}
              data-testid="button-submit-edit"
            >
              {updateItemMutation.isPending ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
