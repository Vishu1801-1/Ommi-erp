import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Factory,
  ClipboardList,
  LayoutDashboard,
  CheckCircle2,
  Clock,
  Play,
  Copy,
  PlusCircle,
  GripVertical
} from "lucide-react";
import { 
  type Product, 
  type ProductProcessStage, 
  type ProductStageOperation,
  type JobCard,
  type WorkOrder
} from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

const DEPT_PAGES = [
  { name: "Cutting", path: "/mes/cutting", icon: Factory },
  { name: "Forging", path: "/mes/forging", icon: Factory },
  { name: "Heat Treatment", path: "/mes/heat-treatment", icon: Factory },
  { name: "Shot Blasting", path: "/mes/shot-blasting", icon: Factory },
  { name: "Fettling", path: "/mes/fettling", icon: Factory },
  { name: "Punching & ID", path: "/mes/punching", icon: Factory },
  { name: "Surface Finishing", path: "/mes/surface-finishing", icon: Factory },
  { name: "Machine Shop", path: "/mes/machine-shop", icon: Factory },
  { name: "Packing", path: "/mes/packing", icon: Factory },
];

export default function MESPage() {
  const [activeTab, setActiveTab] = useState("department-links");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: stages } = useQuery<ProductProcessStage[]>({
    queryKey: ["/api/products", selectedProductId, "process-stages"],
    enabled: !!selectedProductId,
  });

  const { data: jobCards } = useQuery<JobCard[]>({
    queryKey: ["/api/job-cards"],
  });

  const { data: workOrders } = useQuery<WorkOrder[]>({
    queryKey: ["/api/work-orders"],
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">MES Operations Centre</h1>
          <p className="text-muted-foreground">
            Central coordination for all manufacturing departments
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/mes/production-head">
            <LayoutDashboard className="w-4 h-4 mr-2" />
            Production Head View
          </Link>
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-4 w-full max-w-2xl">
          <TabsTrigger value="department-links">Departments</TabsTrigger>
          <TabsTrigger value="routing">Routing Master</TabsTrigger>
          <TabsTrigger value="job-cards">Active Job Cards</TabsTrigger>
          <TabsTrigger value="work-orders">Live WOs</TabsTrigger>
        </TabsList>

        <TabsContent value="department-links">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {DEPT_PAGES.map((dept) => (
              <Link key={dept.path} href={dept.path}>
                <Card className="hover-elevate cursor-pointer overflow-visible h-full">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{dept.name}</CardTitle>
                    <dept.icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-xs text-muted-foreground">
                      Open Department Page
                      <ArrowRight className="ml-1 h-3 w-3" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="routing">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Routing Master</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">Manage process stages and sub-operations</p>
              </div>
              <div className="flex items-center gap-2">
                <Select
                  value={selectedProductId || ""}
                  onValueChange={setSelectedProductId}
                >
                  <SelectTrigger className="w-[280px]">
                    <SelectValue placeholder="Select Product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products?.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.partNumber} - {p.partName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" asChild>
                   <Link href="/mes/routing">
                    <Settings className="w-4 h-4 mr-2" />
                    Advanced Editor
                   </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {!selectedProductId ? (
                <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                  <Settings className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>Select a product to view and manage its routing</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-medium text-lg">Process Sequence</h3>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Route
                      </Button>
                      <Button size="sm">
                        <PlusCircle className="w-4 h-4 mr-2" />
                        Add Stage
                      </Button>
                    </div>
                  </div>

                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[50px]"></TableHead>
                          <TableHead className="w-[80px]">Order</TableHead>
                          <TableHead>Stage Type</TableHead>
                          <TableHead>Cycle Time</TableHead>
                          <TableHead>Setup Time</TableHead>
                          <TableHead>Instructions</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {stages?.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)).map((stage) => (
                          <TableRow key={stage.id}>
                            <TableCell><GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" /></TableCell>
                            <TableCell className="font-mono">{stage.sortOrder}</TableCell>
                            <TableCell>
                              <Badge variant="secondary">{stage.stageType}</Badge>
                            </TableCell>
                            <TableCell>{stage.cycleTimeSeconds}s</TableCell>
                            <TableCell>{stage.setupTimeMinutes}m</TableCell>
                            <TableCell className="max-w-[300px] truncate text-xs">
                              {stage.specialInstructions || "No instructions"}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="sm">Edit</Button>
                            </TableCell>
                          </TableRow>
                        ))}
                        {(!stages || stages.length === 0) && (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                              No process stages defined for this product.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="job-cards">
          <Card>
            <CardHeader>
              <CardTitle>Active Job Cards</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>JC Number</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Target</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {jobCards?.filter(jc => jc.status !== "COMPLETED").map((jc) => (
                      <TableRow key={jc.id}>
                        <TableCell className="font-mono font-medium">{jc.jobCardNumber}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <p className="font-medium">Product ID: {jc.productId}</p>
                            <p className="text-xs text-muted-foreground">{jc.productDescription}</p>
                          </div>
                        </TableCell>
                        <TableCell>{jc.targetQuantity}</TableCell>
                        <TableCell>
                           <div className="flex items-center gap-2">
                             <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                               <div 
                                 className="h-full bg-primary" 
                                 style={{ width: `${Math.min(100, ((jc.completedQuantity || 0) / jc.targetQuantity) * 100)}%` }}
                               />
                             </div>
                             <span className="text-xs font-medium">{Math.round(((jc.completedQuantity || 0) / jc.targetQuantity) * 100)}%</span>
                           </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={jc.status === "IN_PROGRESS" ? "default" : "outline"}>
                            {jc.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/job-cards/${jc.id}/360`}>View 360</Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="work-orders">
          <Card>
            <CardHeader>
              <CardTitle>Live Work Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>WO Number</TableHead>
                      <TableHead>JC Number</TableHead>
                      <TableHead>Operation</TableHead>
                      <TableHead>Work Center</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {workOrders?.filter(wo => wo.status !== "COMPLETED").map((wo) => (
                      <TableRow key={wo.id}>
                        <TableCell className="font-mono">{wo.workOrderNumber}</TableCell>
                        <TableCell className="font-mono">{wo.jobCardId}</TableCell>
                        <TableCell>{wo.operationName}</TableCell>
                        <TableCell>{wo.workCenterId}</TableCell>
                        <TableCell>
                          <Badge 
                            variant={
                              wo.status === "RUNNING" ? "default" : 
                              wo.status === "SETUP" ? "secondary" : 
                              "outline"
                            }
                          >
                            {wo.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                           <Button variant="ghost" size="sm">Manage</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
