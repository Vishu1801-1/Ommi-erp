import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Plus,
  ArrowRight,
  Settings,
  PlusCircle,
  Copy,
  GripVertical,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  type Product, 
  type ProductProcessStage, 
  type ProductStageOperation,
  insertProductProcessStageSchema,
  insertProductStageOperationSchema
} from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

const DEPARTMENTS = [
  "CUTTING", "HEATING", "FORGING", "TRIMMING", "HEAT_TREATMENT", 
  "SHOT_BLASTING", "MACHINING", "SURFACE_FINISHING", "INSPECTION", "PACKAGING_DISPATCH"
];

export default function MESRoutingMaster() {
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [isAddStageOpen, setIsAddStageOpen] = useState(false);
  const { toast } = useToast();

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: stages } = useQuery<ProductProcessStage[]>({
    queryKey: ["/api/products", selectedProductId, "process-stages"],
    enabled: !!selectedProductId,
  });

  const { data: operations } = useQuery<ProductStageOperation[]>({
    queryKey: ["/api/products", selectedProductId, "stage-operations"],
    enabled: !!selectedProductId,
  });

  const sortedStages = useMemo(() => {
    return stages?.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)) || [];
  }, [stages]);

  const addStageForm = useForm({
    resolver: zodResolver(insertProductProcessStageSchema),
    defaultValues: {
      productId: selectedProductId || "",
      stageType: "FORGING",
      sortOrder: (stages?.length || 0) + 1,
      cycleTimeSeconds: 60,
      setupTimeMinutes: 30,
      batchSize: 1,
      specialInstructions: "",
      parameters: {},
    },
  });

  const addStageMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", `/api/products/${selectedProductId}/process-stages`, data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", selectedProductId, "process-stages"] });
      setIsAddStageOpen(false);
      addStageForm.reset();
      toast({ title: "Stage added", description: "Production stage has been added successfully." });
    },
  });

  const deleteStageMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/products/${selectedProductId}/process-stages/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", selectedProductId, "process-stages"] });
      toast({ title: "Stage deleted", description: "Stage has been removed from routing." });
    },
  });

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">MES Routing Master</h1>
          <p className="text-muted-foreground">Manage multi-stage product process routing</p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={selectedProductId || ""}
            onValueChange={setSelectedProductId}
          >
            <SelectTrigger className="w-[300px]">
              <SelectValue placeholder="Select Product to Manage" />
            </SelectTrigger>
            <SelectContent>
              {products?.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.partNumber} - {p.partName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" asChild>
            <Link href="/mes">
              <ArrowRight className="w-4 h-4 mr-2 rotate-180" />
              MES Operations
            </Link>
          </Button>
        </div>
      </header>

      {!selectedProductId ? (
        <Card className="border-dashed border-2">
          <CardContent className="py-20 flex flex-col items-center justify-center text-muted-foreground">
            <Settings className="w-12 h-12 mb-4 opacity-10" />
            <p className="text-lg">Please select a product from the dropdown above to view its process routing</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Process Sequence</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Stages are processed in the order of their sort index
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Copy className="w-4 h-4 mr-2" />
                  Copy From Other Product
                </Button>
                <Dialog open={isAddStageOpen} onOpenChange={setIsAddStageOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <PlusCircle className="w-4 h-4 mr-2" />
                      Add Process Stage
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Process Stage</DialogTitle>
                      <DialogDescription>Define a new production stage for this product</DialogDescription>
                    </DialogHeader>
                    <Form {...addStageForm}>
                      <form onSubmit={addStageForm.handleSubmit((data) => addStageMutation.mutate({ ...data, productId: selectedProductId }))} className="space-y-4">
                        <FormField
                          control={addStageForm.control}
                          name="stageType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Stage Type</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select Department" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {DEPARTMENTS.map(dept => (
                                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={addStageForm.control}
                            name="sortOrder"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Sort Order</FormLabel>
                                <FormControl>
                                  <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={addStageForm.control}
                            name="batchSize"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Batch Size</FormLabel>
                                <FormControl>
                                  <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={addStageForm.control}
                            name="cycleTimeSeconds"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Cycle Time (Sec)</FormLabel>
                                <FormControl>
                                  <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={addStageForm.control}
                            name="setupTimeMinutes"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Setup Time (Min)</FormLabel>
                                <FormControl>
                                  <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={addStageForm.control}
                          name="specialInstructions"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Instructions</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="Specific dept instructions" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <DialogFooter>
                          <Button type="submit" disabled={addStageMutation.isPending}>Add Stage</Button>
                        </DialogFooter>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]"></TableHead>
                      <TableHead className="w-[80px]">Order</TableHead>
                      <TableHead>Stage Type</TableHead>
                      <TableHead>Sub-Operations</TableHead>
                      <TableHead>Cycle/Setup</TableHead>
                      <TableHead>Instructions</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedStages.map((stage) => {
                      const stageOps = operations?.filter(op => op.stageId === stage.id) || [];
                      return (
                        <TableRow key={stage.id} className="group">
                          <TableCell>
                            <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab opacity-20 group-hover:opacity-100" />
                          </TableCell>
                          <TableCell className="font-mono">{stage.sortOrder}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="font-bold">{stage.stageType}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              {stageOps.length === 0 ? (
                                <span className="text-[10px] text-muted-foreground uppercase italic font-medium">No sub-ops</span>
                              ) : (
                                stageOps.map(op => (
                                  <Badge key={op.id} variant="outline" className="text-[10px] justify-start bg-muted/30">
                                    {op.operationNumber}: {op.operationName}
                                  </Badge>
                                ))
                              )}
                              <Button variant="ghost" size="sm" className="h-6 px-1.5 text-[10px] w-fit">
                                <Plus className="w-3 h-3 mr-1" /> Add Op
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs">
                            <p>Cycle: <span className="font-bold">{stage.cycleTimeSeconds}s</span></p>
                            <p>Setup: <span className="font-bold">{stage.setupTimeMinutes}m</span></p>
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">
                            {stage.specialInstructions || "None"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <Settings className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-destructive"
                                onClick={() => {
                                  if (confirm("Remove this stage from routing?")) {
                                    deleteStageMutation.mutate(stage.id);
                                  }
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
