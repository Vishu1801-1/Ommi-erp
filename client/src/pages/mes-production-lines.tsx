import { useState } from "react";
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
import { Plus, Pencil, Trash2, Factory, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProductionLineSchema, type ProductionLine, type InsertProductionLine } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const LINE_TYPES = [
  "CUTTING",
  "HEATING",
  "FORGING",
  "TRIMMING",
  "HEAT_TREATMENT",
  "SHOT_BLASTING",
  "FETTLING",
  "INSPECTION",
  "MACHINING",
  "SURFACE_FINISHING",
  "PACKAGING_DISPATCH"
];

const STATUS_COLORS: Record<string, string> = {
  IDLE: "bg-slate-500",
  SETUP: "bg-blue-500",
  RUNNING: "bg-green-500",
  DOWN: "bg-red-500",
  MAINTENANCE: "bg-orange-500",
};

export default function ProductionLinesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLine, setEditingLine] = useState<ProductionLine | null>(null);
  const { toast } = useToast();

  const { data: lines, isLoading } = useQuery<ProductionLine[]>({
    queryKey: ["/api/production-lines"],
  });

  const { data: plants } = useQuery<any[]>({
    queryKey: ["/api/plants"],
  });

  const form = useForm<InsertProductionLine>({
    resolver: zodResolver(insertProductionLineSchema),
    defaultValues: {
      lineCode: "",
      lineName: "",
      lineType: "FORGING",
      plantId: "",
      hammerCapacity: "0",
      capacityPerShift: 0,
      currentStatus: "IDLE",
      isActive: true,
      sortOrder: 0,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: InsertProductionLine) => {
      if (editingLine) {
        return await apiRequest("PATCH", `/api/production-lines/${editingLine.id}`, data);
      } else {
        return await apiRequest("POST", "/api/production-lines", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/production-lines"] });
      setIsDialogOpen(false);
      setEditingLine(null);
      form.reset();
      toast({
        title: editingLine ? "Line updated" : "Line created",
        description: `Production line has been ${editingLine ? "updated" : "created"} successfully.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/production-lines/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/production-lines"] });
      toast({
        title: "Line deleted",
        description: "Production line has been deleted successfully.",
      });
    },
  });

  const onSubmit = (data: InsertProductionLine) => {
    mutation.mutate(data);
  };

  const handleEdit = (line: ProductionLine) => {
    setEditingLine(line);
    form.reset({
      lineCode: line.lineCode,
      lineName: line.lineName,
      lineType: line.lineType,
      plantId: line.plantId,
      hammerCapacity: line.hammerCapacity?.toString() || "0",
      capacityPerShift: line.capacityPerShift || 0,
      currentStatus: line.currentStatus || "IDLE",
      isActive: line.isActive || true,
      sortOrder: line.sortOrder || 0,
    });
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const kpis = {
    total: lines?.length || 0,
    running: lines?.filter(l => l.currentStatus === "RUNNING").length || 0,
    idle: lines?.filter(l => l.currentStatus === "IDLE").length || 0,
    down: lines?.filter(l => l.currentStatus === "DOWN").length || 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Production Lines</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage shop floor production lines, hammer capacities, and real-time status
          </p>
        </div>
        <Button onClick={() => { setEditingLine(null); form.reset(); setIsDialogOpen(true); }} data-testid="button-add-line">
          <Plus className="h-4 w-4 mr-2" />
          Add Line
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Total Lines</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-kpi-total">{kpis.total}</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Running</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-kpi-running">{kpis.running}</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-slate-400">
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Idle</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-600" data-testid="text-kpi-idle">{kpis.idle}</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Down</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600" data-testid="text-kpi-down">{kpis.down}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {lines?.map((line) => (
          <Card key={line.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <Factory className="h-5 w-5 text-muted-foreground" />
                <div>
                  <CardTitle className="text-lg">{line.lineName}</CardTitle>
                  <p className="text-xs text-muted-foreground">{line.lineCode}</p>
                </div>
              </div>
              <Badge className={STATUS_COLORS[line.currentStatus || "IDLE"]} data-testid={`status-line-${line.id}`}>
                {line.currentStatus}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="font-medium">{line.lineType}</span>
                </div>
                {line.hammerCapacity && parseFloat(line.hammerCapacity.toString()) > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Hammer Capacity:</span>
                    <span className="font-medium">{line.hammerCapacity} Tons</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Capacity/Shift:</span>
                  <span className="font-medium">{line.capacityPerShift} pcs</span>
                </div>
                <div className="flex justify-end gap-2 mt-4 pt-4 border-t">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(line)} data-testid={`button-edit-line-${line.id}`}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => {
                    if (confirm("Are you sure you want to delete this line?")) {
                      deleteMutation.mutate(line.id);
                    }
                  }} data-testid={`button-delete-line-${line.id}`}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingLine ? "Edit Production Line" : "Add Production Line"}</DialogTitle>
            <DialogDescription>
              Enter the details for the production line below.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="lineCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Line Code</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. L1" data-testid="input-line-code" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lineName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Line Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g. 1.5T Hammer Line" data-testid="input-line-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="lineType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Line Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-line-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {LINE_TYPES.map(type => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="plantId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Plant</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-plant">
                            <SelectValue placeholder="Select plant" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {plants?.map(plant => (
                            <SelectItem key={plant.id} value={plant.id}>{plant.plantName}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="hammerCapacity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hammer Capacity (Tons)</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" step="0.1" data-testid="input-hammer-capacity" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="capacityPerShift"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Capacity per Shift (pcs)</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" onChange={e => field.onChange(parseInt(e.target.value))} data-testid="input-shift-capacity" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="currentStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-status">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.keys(STATUS_COLORS).map(status => (
                            <SelectItem key={status} value={status}>{status}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="sortOrder"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sort Order</FormLabel>
                      <FormControl>
                        <Input {...field} type="number" onChange={e => field.onChange(parseInt(e.target.value))} data-testid="input-sort-order" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} data-testid="button-cancel">
                  Cancel
                </Button>
                <Button type="submit" disabled={mutation.isPending} data-testid="button-save">
                  {mutation.isPending ? "Saving..." : "Save Line"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
