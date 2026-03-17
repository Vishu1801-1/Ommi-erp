import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Upload, FileText, CheckCircle2, AlertTriangle, XCircle, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Party, SalesOrder, CustomerPurchaseOrder } from "@shared/schema";

interface POUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  enquiryId?: string;
  onSuccess?: (po: CustomerPurchaseOrder, salesOrders: SalesOrder[]) => void;
}

interface POValidationLine {
  partNumber: string;
  partDescription: string;
  drawingNumber: string;
  materialGrade: string;
  quantity: number;
  uom: string;
  unitPrice: number;
  requestedDeliveryDate: string;
  validation: {
    productMatch: "MATCH" | "MISMATCH" | "NOT_SPECIFIED";
    gradeMatch: "MATCH" | "MISMATCH" | "NOT_SPECIFIED";
    priceStatus: "OK" | "WARNING" | "ALERT";
    priceDeviation: number;
    revisionMatch: "MATCH" | "MISMATCH" | "NOT_SPECIFIED";
    leadTimeStatus: "OK" | "TIGHT" | "IMPOSSIBLE";
    moqStatus: "OK" | "BELOW_MOQ" | "NOT_SET";
    drawingMatch: "MATCH" | "MISMATCH" | "NOT_SPECIFIED";
  };
}

interface POAutoUploadResult {
  po: CustomerPurchaseOrder;
  salesOrders: SalesOrder[];
  validationResults: POValidationLine[];
  customerMatched: boolean;
  suggestedCustomerId?: string;
}

export function POUploadDialog({ open, onOpenChange, enquiryId, onSuccess }: POUploadDialogProps) {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [uploadStep, setUploadStep] = useState<"idle" | "processing" | "result">("idle");
  const [processingMessage, setProcessingMessage] = useState("");
  const [result, setResult] = useState<POAutoUploadResult | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | undefined>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });
  const customers = parties?.filter((p) => p.isCustomer) || [];

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      setUploadStep("processing");
      setProcessingMessage("Reading document...");
      
      const formData = new FormData();
      formData.append("file", file);
      if (enquiryId) {
        formData.append("enquiryId", enquiryId);
      }

      // First step: extract and validate
      setProcessingMessage("Matching products & validating...");
      const res = await fetch("/api/po/auto-upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to upload PO");
      }

      return await res.json() as POAutoUploadResult;
    },
    onSuccess: (data) => {
      setResult(data);
      setSelectedCustomerId(data.po.customerId || data.suggestedCustomerId);
      setUploadStep("result");
    },
    onError: (error: Error) => {
      setUploadStep("idle");
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const confirmMutation = useMutation({
    mutationFn: async () => {
      if (!result || !selectedCustomerId) return;
      
      setProcessingMessage("Creating order records...");
      setUploadStep("processing");

      const res = await apiRequest("POST", `/api/customer-purchase-orders/${result.po.id}/confirm`, {
        customerId: selectedCustomerId,
        enquiryId: enquiryId,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to confirm PO");
      }

      return await res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: `PO confirmed and ${data.salesOrders?.length || 0} Sales Orders created.`,
      });
      if (onSuccess && result) {
        onSuccess(result.po, data.salesOrders);
      }
      onOpenChange(false);
      resetState();
    },
    onError: (error: Error) => {
      setUploadStep("result");
      toast({
        title: "Confirmation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetState = () => {
    setFile(null);
    setUploadStep("idle");
    setProcessingMessage("");
    setResult(null);
    setSelectedCustomerId(undefined);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      uploadMutation.mutate(selectedFile);
    }
  };

  const getValidationBadge = (status: string) => {
    switch (status) {
      case "MATCH":
      case "OK":
        return <Badge className="bg-green-100 text-green-800 border-green-200">OK</Badge>;
      case "WARNING":
      case "TIGHT":
      case "BELOW_MOQ":
        return <Badge className="bg-amber-100 text-amber-800 border-amber-200">WARN</Badge>;
      case "MISMATCH":
      case "ALERT":
      case "IMPOSSIBLE":
        return <Badge variant="destructive">ALERT</Badge>;
      default:
        return <Badge variant="secondary">—</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      if (!uploadMutation.isPending && !confirmMutation.isPending) {
        onOpenChange(val);
        if (!val) resetState();
      }
    }}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Upload Customer PO</DialogTitle>
          <DialogDescription>
            Smart auto-upload with AI extraction and per-line validation.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto py-4">
          {uploadStep === "idle" && (
            <div 
              className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-12 flex flex-col items-center justify-center gap-4 hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-12 w-12 text-muted-foreground" />
              <div className="text-center">
                <p className="text-lg font-medium">Click to upload or drag and drop</p>
                <p className="text-sm text-muted-foreground">PDF, PNG, JPG, or JPEG</p>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileChange}
              />
            </div>
          )}

          {uploadStep === "processing" && (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-lg font-medium animate-pulse">{processingMessage}</p>
            </div>
          )}

          {uploadStep === "result" && result && (
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <span className="font-bold text-lg">PO #{result.po.poNumber}</span>
                    <Badge variant={result.customerMatched ? "outline" : "destructive"}>
                      {result.customerMatched ? "Customer Matched" : "Unmatched Customer"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">Date: {result.po.poDate}</p>
                </div>

                <div className="w-64 space-y-2">
                  <label className="text-xs font-semibold uppercase text-muted-foreground">Confirm Customer</label>
                  <Select 
                    value={selectedCustomerId} 
                    onValueChange={setSelectedCustomerId}
                  >
                    <SelectTrigger className={!result.customerMatched ? "border-amber-500 bg-amber-50" : ""}>
                      <SelectValue placeholder="Select customer..." />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.partyName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead className="w-[50px]">Line</TableHead>
                      <TableHead>Part / Description</TableHead>
                      <TableHead>Qty / Price</TableHead>
                      <TableHead className="text-center">Grade</TableHead>
                      <TableHead className="text-center">Rev</TableHead>
                      <TableHead className="text-center">Lead Time</TableHead>
                      <TableHead className="text-center">MOQ</TableHead>
                      <TableHead className="text-center">Dwg</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.validationResults.map((line, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="font-mono text-xs">{idx + 1}</TableCell>
                        <TableCell>
                          <div className="font-medium text-sm">{line.partNumber}</div>
                          <div className="text-xs text-muted-foreground truncate max-w-[200px]">{line.partDescription}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{line.quantity} {line.uom}</div>
                          <div className="text-xs text-muted-foreground">@{line.unitPrice}</div>
                        </TableCell>
                        <TableCell className="text-center">
                          {getValidationBadge(line.validation.gradeMatch)}
                        </TableCell>
                        <TableCell className="text-center">
                          {getValidationBadge(line.validation.revisionMatch)}
                        </TableCell>
                        <TableCell className="text-center">
                          {getValidationBadge(line.validation.leadTimeStatus)}
                        </TableCell>
                        <TableCell className="text-center">
                          {getValidationBadge(line.validation.moqStatus)}
                        </TableCell>
                        <TableCell className="text-center">
                          {getValidationBadge(line.validation.drawingMatch)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg border border-primary/20">
                <div className="flex items-center gap-2 text-primary font-medium">
                  <CheckCircle2 className="h-5 w-5" />
                  Validation complete. Review any warnings before confirming.
                </div>
                <Button 
                  onClick={() => confirmMutation.mutate()} 
                  disabled={!selectedCustomerId || confirmMutation.isPending}
                  data-testid="button-confirm-po"
                >
                  {confirmMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Confirm & Create Sales Orders
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
