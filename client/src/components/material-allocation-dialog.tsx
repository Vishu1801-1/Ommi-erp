import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, CheckCircle2, Package, Beaker, Info } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Product, MaterialGrade, HeatNumber, JobCard, SalesOrder } from "@shared/schema";

interface MaterialAllocationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  salesOrderId: string;
  salesOrderLineId: string;
  productId: string;
  productName: string;
  requiredQuantity: number;
  onAllocationCreated?: (jobCard: JobCard) => void;
}

interface ChemistryValidation {
  element: string;
  symbol: string;
  actual: number | null;
  min: number | null;
  max: number | null;
  status: "PASS" | "FAIL" | "N/A";
}

const CHEMISTRY_ELEMENTS = [
  { key: "carbon", symbol: "C", name: "Carbon" },
  { key: "manganese", symbol: "Mn", name: "Manganese" },
  { key: "silicon", symbol: "Si", name: "Silicon" },
  { key: "phosphorus", symbol: "P", name: "Phosphorus" },
  { key: "sulphur", symbol: "S", name: "Sulphur" },
];

function validateChemistry(
  heat: HeatNumber,
  product: Product,
  grade: MaterialGrade | undefined
): { isValid: boolean; details: ChemistryValidation[] } {
  const details: ChemistryValidation[] = [];
  let allValid = true;

  for (const element of CHEMISTRY_ELEMENTS) {
    const actualKey = `${element.key}Actual` as keyof HeatNumber;
    const minKey = `${element.key}Min` as keyof Product;
    const maxKey = `${element.key}Max` as keyof Product;
    const gradeMinKey = `${element.key}Min` as keyof MaterialGrade;
    const gradeMaxKey = `${element.key}Max` as keyof MaterialGrade;

    const actual = heat[actualKey] ? parseFloat(heat[actualKey] as string) : null;
    
    let min: number | null = null;
    let max: number | null = null;
    
    if (product[minKey]) {
      min = parseFloat(product[minKey] as string);
    } else if (grade && grade[gradeMinKey]) {
      min = parseFloat(grade[gradeMinKey] as string);
    }
    
    if (product[maxKey]) {
      max = parseFloat(product[maxKey] as string);
    } else if (grade && grade[gradeMaxKey]) {
      max = parseFloat(grade[gradeMaxKey] as string);
    }

    let status: "PASS" | "FAIL" | "N/A" = "N/A";
    
    if (actual !== null && !isNaN(actual)) {
      if (min !== null && max !== null) {
        status = actual >= min && actual <= max ? "PASS" : "FAIL";
      } else if (max !== null) {
        status = actual <= max ? "PASS" : "FAIL";
      } else if (min !== null) {
        status = actual >= min ? "PASS" : "FAIL";
      }
    }

    if (status === "FAIL") {
      allValid = false;
    }

    details.push({
      element: element.name,
      symbol: element.symbol,
      actual,
      min,
      max,
      status,
    });
  }

  return { isValid: allValid, details };
}

export function MaterialAllocationDialog({
  open,
  onOpenChange,
  salesOrderId,
  salesOrderLineId,
  productId,
  productName,
  requiredQuantity,
  onAllocationCreated,
}: MaterialAllocationDialogProps) {
  const [selectedHeatId, setSelectedHeatId] = useState<string>("");
  const [barRangeStart, setBarRangeStart] = useState<string>("");
  const [barRangeEnd, setBarRangeEnd] = useState<string>("");
  const { toast } = useToast();

  const { data: product, isLoading: isLoadingProduct } = useQuery<Product>({
    queryKey: ["/api/products", productId],
    enabled: open && !!productId,
  });

  const { data: materialGrade, isLoading: isLoadingGrade } = useQuery<MaterialGrade>({
    queryKey: ["/api/material-grades", product?.materialGradeId],
    enabled: open && !!product?.materialGradeId,
  });

  const { data: heatNumbers, isLoading: isLoadingHeats } = useQuery<HeatNumber[]>({
    queryKey: ["/api/heat-numbers"],
    enabled: open,
  });

  const { data: salesOrder } = useQuery<SalesOrder>({
    queryKey: ["/api/sales/orders", salesOrderId],
    enabled: open && !!salesOrderId,
  });

  const filteredHeatNumbers = useMemo(() => {
    if (!heatNumbers || !product?.materialGradeId) return [];
    return heatNumbers.filter(
      (heat) =>
        heat.qcStatus === "APPROVED" &&
        heat.materialGradeId === product.materialGradeId &&
        (heat.availableBars || 0) > 0
    );
  }, [heatNumbers, product?.materialGradeId]);

  const selectedHeat = useMemo(() => {
    return filteredHeatNumbers.find((h) => h.id === selectedHeatId);
  }, [filteredHeatNumbers, selectedHeatId]);

  const chemistryValidation = useMemo(() => {
    if (!selectedHeat || !product) return null;
    return validateChemistry(selectedHeat, product, materialGrade);
  }, [selectedHeat, product, materialGrade]);

  const allocatedBars = useMemo(() => {
    const start = parseInt(barRangeStart) || 0;
    const end = parseInt(barRangeEnd) || 0;
    if (start > 0 && end > 0 && end >= start) {
      return end - start + 1;
    }
    return 0;
  }, [barRangeStart, barRangeEnd]);

  const billetsPerBar = product?.billetsPerBar || 1;
  const allocatedBillets = allocatedBars * billetsPerBar;

  const isValidSelection = useMemo(() => {
    if (!selectedHeatId || !barRangeStart || !barRangeEnd) return false;
    if (!salesOrder?.customerId) return false;
    if (!product?.materialGradeId) return false;
    const start = parseInt(barRangeStart);
    const end = parseInt(barRangeEnd);
    if (isNaN(start) || isNaN(end) || start <= 0 || end <= 0 || end < start) return false;
    if (allocatedBars > (selectedHeat?.availableBars || 0)) return false;
    return true;
  }, [selectedHeatId, barRangeStart, barRangeEnd, allocatedBars, selectedHeat, salesOrder?.customerId, product?.materialGradeId]);

  const allocationMutation = useMutation({
    mutationFn: async () => {
      if (!salesOrder?.customerId || !product?.materialGradeId) {
        throw new Error("Missing required data: customer or material grade not loaded");
      }
      
      const year = new Date().getFullYear().toString().slice(-2);
      const random = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
      const allocationNumber = `MAL-${year}-${random}`;

      const payload = {
        allocationNumber,
        salesOrderId,
        salesOrderLineId,
        productId,
        customerId: salesOrder.customerId,
        heatNumberId: selectedHeatId,
        materialGradeId: product.materialGradeId,
        barRangeStart: parseInt(barRangeStart),
        barRangeEnd: parseInt(barRangeEnd),
        allocatedBars,
        billetsPerBar,
        expectedPieces: allocatedBillets,
        status: "PENDING",
      };

      const response = await apiRequest("POST", "/api/mes/material-allocations", payload);
      return await response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales/orders", salesOrderId] });
      queryClient.invalidateQueries({ queryKey: ["/api/sales/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/heat-numbers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mes/material-allocations"] });
      toast({
        title: "Material Allocated",
        description: `Successfully allocated ${allocatedBars} bars (${allocatedBillets} pieces) from heat ${selectedHeat?.heatNumber}.`,
      });
      if (onAllocationCreated && data.jobCard) {
        onAllocationCreated(data.jobCard);
      }
      resetForm();
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Allocation Failed",
        description: error.message || "Failed to create material allocation",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setSelectedHeatId("");
    setBarRangeStart("");
    setBarRangeEnd("");
  };

  const handleClose = (isOpen: boolean) => {
    if (!isOpen) {
      resetForm();
    }
    onOpenChange(isOpen);
  };

  const isLoading = isLoadingProduct || isLoadingGrade || isLoadingHeats;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Allocate Material for {productName}
          </DialogTitle>
          <DialogDescription>
            Select a heat number and specify the bar range to allocate material for production.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          {isLoading ? (
            <div className="space-y-4 p-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
          ) : (
            <div className="space-y-6 overflow-auto max-h-[60vh] pr-2">
              <div className="grid grid-cols-3 gap-4 p-4 rounded-md border bg-muted/30">
                <div>
                  <Label className="text-xs text-muted-foreground">Required Quantity</Label>
                  <p className="text-lg font-semibold" data-testid="text-required-qty">
                    {requiredQuantity} pcs
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Material Grade</Label>
                  <p className="text-lg font-semibold" data-testid="text-material-grade">
                    {materialGrade?.gradeCode || "Not specified"}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Billets per Bar</Label>
                  <p className="text-lg font-semibold" data-testid="text-billets-per-bar">
                    {billetsPerBar}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Beaker className="h-4 w-4" />
                  <Label className="font-medium">Available Heat Numbers</Label>
                  <Badge variant="secondary" className="ml-auto">
                    {filteredHeatNumbers.length} available
                  </Badge>
                </div>

                {filteredHeatNumbers.length === 0 ? (
                  <div className="text-center py-8 border rounded-md">
                    <AlertTriangle className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
                    <p className="text-sm text-muted-foreground">
                      No approved heat numbers available for this material grade.
                    </p>
                  </div>
                ) : (
                  <ScrollArea className="border rounded-md">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[50px]">Select</TableHead>
                          <TableHead>UIN</TableHead>
                          <TableHead>Heat No</TableHead>
                          <TableHead>Supplier Heat</TableHead>
                          <TableHead className="text-right">Available Bars</TableHead>
                          <TableHead className="text-center">C</TableHead>
                          <TableHead className="text-center">Mn</TableHead>
                          <TableHead className="text-center">Si</TableHead>
                          <TableHead className="text-center">P</TableHead>
                          <TableHead className="text-center">S</TableHead>
                          <TableHead className="text-center">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <RadioGroup
                          value={selectedHeatId}
                          onValueChange={setSelectedHeatId}
                        >
                          {filteredHeatNumbers.map((heat) => {
                            const validation = validateChemistry(heat, product!, materialGrade);
                            return (
                              <TableRow
                                key={heat.id}
                                className={`cursor-pointer hover-elevate ${selectedHeatId === heat.id ? "bg-muted/50" : ""}`}
                                data-testid={`row-heat-${heat.id}`}
                                onClick={() => setSelectedHeatId(heat.id)}
                              >
                                <TableCell>
                                  <RadioGroupItem
                                    value={heat.id}
                                    id={`heat-${heat.id}`}
                                    data-testid={`radio-heat-${heat.id}`}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Badge variant="outline" className="font-mono text-xs" data-testid={`text-uin-${heat.id}`}>
                                    {heat.uin || "-"}
                                  </Badge>
                                </TableCell>
                                <TableCell className="font-medium" data-testid={`text-heat-number-${heat.id}`}>
                                  {heat.heatNumber}
                                </TableCell>
                                <TableCell className="text-muted-foreground" data-testid={`text-supplier-heat-${heat.id}`}>
                                  {heat.supplierHeatNumber || "-"}
                                </TableCell>
                                <TableCell className="text-right font-medium" data-testid={`text-available-bars-${heat.id}`}>
                                  {heat.availableBars || 0}
                                </TableCell>
                                <TableCell className="text-center text-xs" data-testid={`text-carbon-${heat.id}`}>
                                  {heat.carbonActual ? parseFloat(heat.carbonActual).toFixed(3) : "-"}
                                </TableCell>
                                <TableCell className="text-center text-xs" data-testid={`text-manganese-${heat.id}`}>
                                  {heat.manganeseActual ? parseFloat(heat.manganeseActual).toFixed(2) : "-"}
                                </TableCell>
                                <TableCell className="text-center text-xs" data-testid={`text-silicon-${heat.id}`}>
                                  {heat.siliconActual ? parseFloat(heat.siliconActual).toFixed(2) : "-"}
                                </TableCell>
                                <TableCell className="text-center text-xs" data-testid={`text-phosphorus-${heat.id}`}>
                                  {heat.phosphorusActual ? parseFloat(heat.phosphorusActual).toFixed(3) : "-"}
                                </TableCell>
                                <TableCell className="text-center text-xs" data-testid={`text-sulphur-${heat.id}`}>
                                  {heat.sulphurActual ? parseFloat(heat.sulphurActual).toFixed(3) : "-"}
                                </TableCell>
                                <TableCell className="text-center" data-testid={`text-status-${heat.id}`}>
                                  {validation.isValid ? (
                                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                      <CheckCircle2 className="h-3 w-3 mr-1" />
                                      PASS
                                    </Badge>
                                  ) : (
                                    <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                                      <AlertTriangle className="h-3 w-3 mr-1" />
                                      FAIL
                                    </Badge>
                                  )}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </RadioGroup>
                      </TableBody>
                    </Table>
                  </ScrollArea>
                )}
              </div>

              {selectedHeat && (
                <div className="space-y-4 p-4 rounded-md border bg-muted/20">
                  <div className="flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    <Label className="font-medium">Bar Range Selection</Label>
                    <Badge variant="outline" className="ml-auto">
                      Heat: {selectedHeat.heatNumber} {selectedHeat.uin && `| UIN: ${selectedHeat.uin}`}
                    </Badge>
                  </div>

                  {selectedHeat.barMarkingStatus === "PENDING" && (
                    <div className="flex items-start gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/50">
                      <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-500 mt-0.5" />
                      <div className="text-sm text-amber-800 dark:text-amber-400">
                        <p className="font-medium">Warning: Pending Bar Marking</p>
                        <p>Bars for this lot have not been marked yet. Confirm bar marking before issuing to production.</p>
                      </div>
                    </div>
                  )}

                  {chemistryValidation && !chemistryValidation.isValid && (
                    <div className="flex items-start gap-2 p-3 rounded-md bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-900/50">
                      <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-500 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-medium text-yellow-800 dark:text-yellow-400">
                          Chemistry Warning
                        </p>
                        <p className="text-yellow-700 dark:text-yellow-500">
                          Some chemistry values are outside the specified limits. Allocation will proceed with validation notes.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="barRangeStart">Bar Range Start</Label>
                      <Input
                        id="barRangeStart"
                        type="number"
                        min={1}
                        max={selectedHeat.availableBars || 1}
                        value={barRangeStart}
                        onChange={(e) => setBarRangeStart(e.target.value)}
                        placeholder="1"
                        data-testid="input-bar-range-start"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="barRangeEnd">Bar Range End</Label>
                      <Input
                        id="barRangeEnd"
                        type="number"
                        min={1}
                        max={selectedHeat.availableBars || 1}
                        value={barRangeEnd}
                        onChange={(e) => setBarRangeEnd(e.target.value)}
                        placeholder={String(selectedHeat.availableBars || 1)}
                        data-testid="input-bar-range-end"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Allocated Bars</Label>
                      <div className="h-9 flex items-center px-3 rounded-md border bg-background" data-testid="text-allocated-bars">
                        <span className="font-medium">{allocatedBars}</span>
                        <span className="text-muted-foreground text-sm ml-1">
                          / {selectedHeat.availableBars || 0}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Expected Pieces</Label>
                      <div className="h-9 flex items-center px-3 rounded-md border bg-background" data-testid="text-expected-pieces">
                        <span className="font-medium">{allocatedBillets}</span>
                        <span className="text-muted-foreground text-sm ml-1">pcs</span>
                      </div>
                    </div>
                  </div>

                  {allocatedBars > (selectedHeat.availableBars || 0) && (
                    <p className="text-sm text-red-600 dark:text-red-400">
                      Bar range exceeds available bars ({selectedHeat.availableBars}).
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => handleClose(false)}
            data-testid="button-cancel"
          >
            Cancel
          </Button>
          <Button
            onClick={() => allocationMutation.mutate()}
            disabled={!isValidSelection || allocationMutation.isPending}
            data-testid="button-allocate"
          >
            {allocationMutation.isPending ? "Allocating..." : "Allocate Material"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
