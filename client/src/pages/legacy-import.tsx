import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import {
  Database,
  Upload,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Users,
  Package,
  Boxes,
  ChevronRight,
  ArrowRight,
  Eye,
  FileSpreadsheet,
  ShoppingCart,
  Truck,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type TableType = "customers" | "grades" | "products";
type TallyTableType = "tally-sales" | "tally-suppliers";
type ImportSource = "vb6" | "tally";

interface PreviewData {
  table: string;
  totalRecords: number;
  sampleRecords: Record<string, string>[];
  mappedRecords: Record<string, any>[];
}

interface TallyPreviewData {
  source: string;
  totalRecords: number;
  uniqueParties: number;
  sampleRecords: { name: string; address: string; gstin: string }[];
  mappedRecords: Record<string, any>[];
}

interface ImportResult {
  imported: number;
  updated?: number;
  skipped: number;
  errors: string[];
}

interface ImportStats {
  parties: { total: number; withLegacyCode: number };
  grades: { total: number; withLegacyCode: number };
  products: { total: number; withLegacyCode: number };
}

const TABLE_INFO = {
  customers: {
    title: "Customers & Suppliers",
    icon: Users,
    vb6Table: "customer",
    erpTable: "parties",
    description: "Import customer and supplier records from VB6 customer table",
    keyFields: ["cf_custcode", "cf_custname", "cf_address1", "cf_phone1", "cf_email1"],
    mappedFields: ["partyCode", "partyName", "addressLine1", "phone", "email"],
  },
  grades: {
    title: "Material Grades",
    icon: Package,
    vb6Table: "RAW_MATERIAL_MASTER",
    erpTable: "material_grades",
    description: "Import raw material grade specifications with chemistry limits",
    keyFields: ["CF_GRADE", "CF_SPEC", "CF_REFDOC", "NF_CMIN", "NF_CMAX"],
    mappedFields: ["gradeCode", "specification", "referenceDocument", "carbonMin", "carbonMax"],
  },
  products: {
    title: "Products",
    icon: Boxes,
    vb6Table: "PRODUCT_MASTER",
    erpTable: "products",
    description: "Import product master data with links to customers and grades",
    keyFields: ["CF_PARTNO", "CF_PARTNAME", "CF_CUSTCODE", "CF_GRADE", "NF_WEIGHT"],
    mappedFields: ["partNumber", "partName", "customerId", "materialGradeId", "finishedWeight"],
  },
};

const TALLY_TABLE_INFO = {
  "tally-sales": {
    title: "Tally Customers (Sales Register)",
    icon: ShoppingCart,
    source: "Sales_Register.xlsx",
    erpTable: "parties",
    description: "Import customers from Tally Sales Register with GSTIN and address",
    sampleFields: ["name", "address", "gstin"],
    mappedFields: ["partyCode", "partyName", "addressLine1", "gstin"],
  },
  "tally-suppliers": {
    title: "Tally Suppliers (Purchase Register)",
    icon: Truck,
    source: "Purchase_register.xlsx",
    erpTable: "parties",
    description: "Import suppliers from Tally Purchase Register with GSTIN",
    sampleFields: ["name", "address", "gstin"],
    mappedFields: ["partyCode", "partyName", "addressLine1", "gstin"],
  },
};

export default function LegacyImportPage() {
  const { toast } = useToast();
  const [importSource, setImportSource] = useState<ImportSource>("vb6");
  const [step, setStep] = useState<"select" | "preview" | "importing" | "results">("select");
  const [selectedTable, setSelectedTable] = useState<TableType | null>(null);
  const [selectedTallyTable, setSelectedTallyTable] = useState<TallyTableType | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const statsQuery = useQuery<ImportStats>({
    queryKey: ["/api/legacy-import/stats"],
    refetchInterval: step === "results" ? 5000 : false,
  });

  // VB6 Preview Query
  const previewQuery = useQuery<PreviewData>({
    queryKey: ["/api/legacy-import/preview", selectedTable],
    enabled: !!selectedTable && step === "preview" && importSource === "vb6",
  });

  // Tally Preview Query
  const tallyPreviewQuery = useQuery<TallyPreviewData>({
    queryKey: ["/api/legacy-import/tally-preview", selectedTallyTable],
    enabled: !!selectedTallyTable && step === "preview" && importSource === "tally",
  });

  // VB6 Import Mutation
  const importMutation = useMutation({
    mutationFn: async (table: TableType) => {
      const response = await apiRequest("POST", `/api/legacy-import/import/${table}`);
      return response.json();
    },
    onSuccess: (data: ImportResult) => {
      setImportResult(data);
      setStep("results");
      queryClient.invalidateQueries({ queryKey: ["/api/legacy-import/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/parties"] });
      queryClient.invalidateQueries({ queryKey: ["/api/material-grades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      
      if (data.errors.length === 0) {
        toast({
          title: "Import Successful",
          description: `Imported ${data.imported} records (${data.skipped} skipped)`,
        });
      } else {
        toast({
          title: "Import Completed with Errors",
          description: `Imported ${data.imported} records with ${data.errors.length} errors`,
          variant: "destructive",
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Import Failed",
        description: error.message || "An error occurred during import",
        variant: "destructive",
      });
      setStep("preview");
    },
  });

  // Tally Import Mutation
  const tallyImportMutation = useMutation({
    mutationFn: async (table: TallyTableType) => {
      const response = await apiRequest("POST", `/api/legacy-import/tally-import/${table}`);
      return response.json();
    },
    onSuccess: (data: ImportResult) => {
      setImportResult(data);
      setStep("results");
      queryClient.invalidateQueries({ queryKey: ["/api/legacy-import/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/parties"] });
      
      const total = data.imported + (data.updated || 0);
      if (data.errors.length === 0) {
        toast({
          title: "Tally Import Successful",
          description: `Imported ${data.imported} new, updated ${data.updated || 0} existing (${data.skipped} skipped)`,
        });
      } else {
        toast({
          title: "Import Completed with Errors",
          description: `Processed ${total} records with ${data.errors.length} errors`,
          variant: "destructive",
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Tally Import Failed",
        description: error.message || "An error occurred during import",
        variant: "destructive",
      });
      setStep("preview");
    },
  });

  const handleSelectTable = (table: TableType) => {
    setSelectedTable(table);
    setSelectedTallyTable(null);
    setStep("preview");
  };

  const handleSelectTallyTable = (table: TallyTableType) => {
    setSelectedTallyTable(table);
    setSelectedTable(null);
    setStep("preview");
  };

  const handleImport = () => {
    if (importSource === "vb6" && selectedTable) {
      setStep("importing");
      importMutation.mutate(selectedTable);
    } else if (importSource === "tally" && selectedTallyTable) {
      setStep("importing");
      tallyImportMutation.mutate(selectedTallyTable);
    }
  };

  const handleReset = () => {
    setSelectedTable(null);
    setSelectedTallyTable(null);
    setStep("select");
    setImportResult(null);
  };

  const handleSourceChange = (source: ImportSource) => {
    setImportSource(source);
    handleReset();
  };

  const currentPreview = importSource === "vb6" ? previewQuery : tallyPreviewQuery;
  const currentTableInfo = importSource === "vb6" && selectedTable
    ? TABLE_INFO[selectedTable]
    : importSource === "tally" && selectedTallyTable
    ? TALLY_TABLE_INFO[selectedTallyTable]
    : null;

  return (
    <div className="p-6 space-y-6" data-testid="page-legacy-import">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Data Import</h1>
          <p className="text-muted-foreground">
            Import data from VB6 Access database or Tally Excel exports
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => statsQuery.refetch()}
          data-testid="button-refresh-stats"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh Stats
        </Button>
      </div>

      {statsQuery.data && (
        <div className="grid grid-cols-3 gap-4">
          <Card data-testid="card-stats-parties">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Parties (Imported)</p>
                  <p className="text-2xl font-bold">{statsQuery.data.parties.withLegacyCode}</p>
                </div>
                <Badge variant="outline">{statsQuery.data.parties.total} total</Badge>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-stats-grades">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Grades (Imported)</p>
                  <p className="text-2xl font-bold">{statsQuery.data.grades.withLegacyCode}</p>
                </div>
                <Badge variant="outline">{statsQuery.data.grades.total} total</Badge>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-stats-products">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Products (Imported)</p>
                  <p className="text-2xl font-bold">{statsQuery.data.products.withLegacyCode}</p>
                </div>
                <Badge variant="outline">{statsQuery.data.products.total} total</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Import Source Tabs */}
      <Tabs value={importSource} onValueChange={(v) => handleSourceChange(v as ImportSource)} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2" data-testid="tabs-import-source">
          <TabsTrigger value="vb6" data-testid="tab-vb6">
            <Database className="w-4 h-4 mr-2" />
            VB6 Access Database
          </TabsTrigger>
          <TabsTrigger value="tally" data-testid="tab-tally">
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            Tally Excel Import
          </TabsTrigger>
        </TabsList>

        <div className="mt-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Badge variant={step === "select" ? "default" : "secondary"}>1. Select Table</Badge>
            <ChevronRight className="w-4 h-4" />
            <Badge variant={step === "preview" ? "default" : "secondary"}>2. Preview Data</Badge>
            <ChevronRight className="w-4 h-4" />
            <Badge variant={step === "importing" || step === "results" ? "default" : "secondary"}>3. Import</Badge>
          </div>

          <TabsContent value="vb6" className="mt-0">
            {step === "select" && (
              <div className="grid grid-cols-3 gap-6">
                {(Object.entries(TABLE_INFO) as [TableType, typeof TABLE_INFO.customers][]).map(([key, info]) => (
                  <Card
                    key={key}
                    className="hover-elevate cursor-pointer"
                    onClick={() => handleSelectTable(key)}
                    data-testid={`card-table-${key}`}
                  >
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <info.icon className="w-5 h-5" />
                        {info.title}
                      </CardTitle>
                      <CardDescription>{info.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Database className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">VB6:</span>
                          <code className="bg-muted px-1 rounded">{info.vb6Table}</code>
                        </div>
                        <div className="flex items-center gap-2">
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">ERP:</span>
                          <code className="bg-muted px-1 rounded">{info.erpTable}</code>
                        </div>
                      </div>
                      <Button className="w-full mt-4" data-testid={`button-select-${key}`}>
                        <Eye className="w-4 h-4 mr-2" />
                        Preview & Import
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="tally" className="mt-0">
            {step === "select" && (
              <div className="grid grid-cols-2 gap-6">
                {(Object.entries(TALLY_TABLE_INFO) as [TallyTableType, typeof TALLY_TABLE_INFO["tally-sales"]][]).map(([key, info]) => (
                  <Card
                    key={key}
                    className="hover-elevate cursor-pointer"
                    onClick={() => handleSelectTallyTable(key)}
                    data-testid={`card-tally-${key}`}
                  >
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <info.icon className="w-5 h-5" />
                        {info.title}
                      </CardTitle>
                      <CardDescription>{info.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <FileSpreadsheet className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Source:</span>
                          <code className="bg-muted px-1 rounded">{info.source}</code>
                        </div>
                        <div className="flex items-center gap-2">
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">ERP:</span>
                          <code className="bg-muted px-1 rounded">{info.erpTable}</code>
                        </div>
                      </div>
                      <Button className="w-full mt-4" data-testid={`button-select-${key}`}>
                        <Eye className="w-4 h-4 mr-2" />
                        Preview & Import
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </div>
      </Tabs>

      {/* VB6 Preview */}
      {step === "preview" && importSource === "vb6" && selectedTable && (
        <Card data-testid="card-preview">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                {(() => {
                  const Icon = TABLE_INFO[selectedTable].icon;
                  return <Icon className="w-5 h-5" />;
                })()}
                Preview: {TABLE_INFO[selectedTable].title}
              </CardTitle>
              <CardDescription>
                {previewQuery.data
                  ? `Showing 20 of ${previewQuery.data.totalRecords} records from ${previewQuery.data.table}`
                  : "Loading preview..."}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleReset} data-testid="button-back">
                Back
              </Button>
              <Button
                onClick={handleImport}
                disabled={previewQuery.isLoading || !previewQuery.data}
                data-testid="button-import"
              >
                <Upload className="w-4 h-4 mr-2" />
                Import All {previewQuery.data?.totalRecords || 0} Records
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {previewQuery.isLoading && (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="w-6 h-6 animate-spin mr-2" />
                Loading preview...
              </div>
            )}
            
            {previewQuery.data && (
              <Tabs defaultValue="source" className="w-full">
                <TabsList data-testid="tabs-preview">
                  <TabsTrigger value="source" data-testid="tab-source">VB6 Source Data</TabsTrigger>
                  <TabsTrigger value="mapped" data-testid="tab-mapped">Mapped ERP Data</TabsTrigger>
                </TabsList>
                
                <TabsContent value="source">
                  <ScrollArea className="h-[400px] border rounded-md">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {TABLE_INFO[selectedTable].keyFields.map((field) => (
                            <TableHead key={field}>{field}</TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {previewQuery.data.sampleRecords.map((record, idx) => (
                          <TableRow key={idx} data-testid={`row-source-${idx}`}>
                            {TABLE_INFO[selectedTable].keyFields.map((field) => (
                              <TableCell key={field} className="max-w-[200px] truncate">
                                {record[field] || "-"}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </TabsContent>
                
                <TabsContent value="mapped">
                  <ScrollArea className="h-[400px] border rounded-md">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {TABLE_INFO[selectedTable].mappedFields.map((field) => (
                            <TableHead key={field}>{field}</TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {previewQuery.data.mappedRecords.map((record, idx) => (
                          <TableRow key={idx} data-testid={`row-mapped-${idx}`}>
                            {TABLE_INFO[selectedTable].mappedFields.map((field) => (
                              <TableCell key={field} className="max-w-[200px] truncate">
                                {record[field]?.toString() || "-"}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tally Preview */}
      {step === "preview" && importSource === "tally" && selectedTallyTable && (
        <Card data-testid="card-tally-preview">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                {(() => {
                  const Icon = TALLY_TABLE_INFO[selectedTallyTable].icon;
                  return <Icon className="w-5 h-5" />;
                })()}
                Preview: {TALLY_TABLE_INFO[selectedTallyTable].title}
              </CardTitle>
              <CardDescription>
                {tallyPreviewQuery.data
                  ? `Found ${tallyPreviewQuery.data.uniqueParties} unique parties from ${tallyPreviewQuery.data.totalRecords} transactions`
                  : "Loading preview..."}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleReset} data-testid="button-back">
                Back
              </Button>
              <Button
                onClick={handleImport}
                disabled={tallyPreviewQuery.isLoading || !tallyPreviewQuery.data}
                data-testid="button-import-tally"
              >
                <Upload className="w-4 h-4 mr-2" />
                Import {tallyPreviewQuery.data?.uniqueParties || 0} Parties
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {tallyPreviewQuery.isLoading && (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="w-6 h-6 animate-spin mr-2" />
                Loading preview...
              </div>
            )}
            
            {tallyPreviewQuery.data && (
              <Tabs defaultValue="source" className="w-full">
                <TabsList data-testid="tabs-tally-preview">
                  <TabsTrigger value="source" data-testid="tab-tally-source">Tally Source Data</TabsTrigger>
                  <TabsTrigger value="mapped" data-testid="tab-tally-mapped">Mapped ERP Data</TabsTrigger>
                </TabsList>
                
                <TabsContent value="source">
                  <ScrollArea className="h-[400px] border rounded-md">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {TALLY_TABLE_INFO[selectedTallyTable].sampleFields.map((field) => (
                            <TableHead key={field}>{field}</TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tallyPreviewQuery.data.sampleRecords.map((record, idx) => (
                          <TableRow key={idx} data-testid={`row-tally-source-${idx}`}>
                            {TALLY_TABLE_INFO[selectedTallyTable].sampleFields.map((field) => (
                              <TableCell key={field} className="max-w-[200px] truncate">
                                {(record as any)[field] || "-"}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </TabsContent>
                
                <TabsContent value="mapped">
                  <ScrollArea className="h-[400px] border rounded-md">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {TALLY_TABLE_INFO[selectedTallyTable].mappedFields.map((field) => (
                            <TableHead key={field}>{field}</TableHead>
                          ))}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tallyPreviewQuery.data.mappedRecords.map((record, idx) => (
                          <TableRow key={idx} data-testid={`row-tally-mapped-${idx}`}>
                            {TALLY_TABLE_INFO[selectedTallyTable].mappedFields.map((field) => (
                              <TableCell key={field} className="max-w-[200px] truncate">
                                {record[field]?.toString() || "-"}
                              </TableCell>
                            ))}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      )}

      {step === "importing" && (
        <Card data-testid="card-importing">
          <CardContent className="py-12 flex flex-col items-center justify-center gap-4">
            <RefreshCw className="w-12 h-12 animate-spin text-primary" />
            <h3 className="text-lg font-semibold">Importing Data...</h3>
            <p className="text-muted-foreground">Please wait while records are being imported.</p>
            <Progress value={50} className="w-64" />
          </CardContent>
        </Card>
      )}

      {step === "results" && importResult && (
        <Card data-testid="card-results">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {importResult.errors.length === 0 ? (
                <CheckCircle className="w-5 h-5 text-green-500" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-yellow-500" />
              )}
              Import Complete
            </CardTitle>
            <CardDescription>
              {importSource === "vb6" && selectedTable
                ? TABLE_INFO[selectedTable].title
                : importSource === "tally" && selectedTallyTable
                ? TALLY_TABLE_INFO[selectedTallyTable].title
                : ""} import finished
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className={`grid gap-4 ${importResult.updated !== undefined ? 'grid-cols-4' : 'grid-cols-3'}`}>
              <div className="text-center p-4 bg-green-500/10 rounded-lg">
                <p className="text-3xl font-bold text-green-600" data-testid="text-imported-count">
                  {importResult.imported}
                </p>
                <p className="text-sm text-muted-foreground">Records Imported</p>
              </div>
              {importResult.updated !== undefined && (
                <div className="text-center p-4 bg-blue-500/10 rounded-lg">
                  <p className="text-3xl font-bold text-blue-600" data-testid="text-updated-count">
                    {importResult.updated}
                  </p>
                  <p className="text-sm text-muted-foreground">Records Updated</p>
                </div>
              )}
              <div className="text-center p-4 bg-yellow-500/10 rounded-lg">
                <p className="text-3xl font-bold text-yellow-600" data-testid="text-skipped-count">
                  {importResult.skipped}
                </p>
                <p className="text-sm text-muted-foreground">Records Skipped</p>
              </div>
              <div className="text-center p-4 bg-red-500/10 rounded-lg">
                <p className="text-3xl font-bold text-red-600" data-testid="text-error-count">
                  {importResult.errors.length}
                </p>
                <p className="text-sm text-muted-foreground">Errors</p>
              </div>
            </div>

            {importResult.errors.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Errors:</h4>
                <ScrollArea className="h-[200px] border rounded-md p-2">
                  <ul className="space-y-1 text-sm text-red-600">
                    {importResult.errors.map((error, idx) => (
                      <li key={idx} data-testid={`text-error-${idx}`}>
                        {error}
                      </li>
                    ))}
                  </ul>
                </ScrollArea>
              </div>
            )}

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={handleReset} data-testid="button-import-another">
                Import Another Table
              </Button>
              <Button onClick={() => window.location.href = "/parties"} data-testid="button-view-parties">
                View Parties
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
