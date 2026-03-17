import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Shield, Info, ChevronRight, CheckCircle2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { MaterialGrade, Product } from "@shared/schema";

const CHEMISTRY_ELEMENTS = [
  { key: "carbon", symbol: "C", name: "Carbon", hasMin: true, hasMax: true },
  { key: "manganese", symbol: "Mn", name: "Manganese", hasMin: true, hasMax: true },
  { key: "silicon", symbol: "Si", name: "Silicon", hasMin: true, hasMax: true },
  { key: "phosphorus", symbol: "P", name: "Phosphorus", hasMin: true, hasMax: true },
  { key: "sulphur", symbol: "S", name: "Sulphur", hasMin: true, hasMax: true },
  { key: "chromium", symbol: "Cr", name: "Chromium", hasMin: true, hasMax: true },
  { key: "nickel", symbol: "Ni", name: "Nickel", hasMin: true, hasMax: true },
  { key: "molybdenum", symbol: "Mo", name: "Molybdenum", hasMin: true, hasMax: true },
  { key: "vanadium", symbol: "V", name: "Vanadium", hasMin: true, hasMax: true },
  { key: "titanium", symbol: "Ti", name: "Titanium", hasMin: true, hasMax: true },
  { key: "aluminum", symbol: "Al", name: "Aluminum", hasMin: true, hasMax: true },
  { key: "boron", symbol: "B", name: "Boron", hasMin: true, hasMax: true },
  { key: "copper", symbol: "Cu", name: "Copper", hasMin: true, hasMax: true },
  { key: "niobium", symbol: "Nb", name: "Niobium", hasMin: true, hasMax: true },
] as const;

type Element = typeof CHEMISTRY_ELEMENTS[number];

interface ProductChemistryPanelProps {
  formData: any;
  setFormData: (data: any) => void;
  materialGrades: MaterialGrade[] | undefined;
  selectedProduct: Product | null;
  isReadOnly: boolean;
}

export function ProductChemistryPanel({
  formData,
  setFormData,
  materialGrades,
  selectedProduct,
  isReadOnly,
}: ProductChemistryPanelProps) {
  const [selectedElement, setSelectedElement] = useState<Element | null>(null);
  const [elementDialogOpen, setElementDialogOpen] = useState(false);

  const selectedGrade = materialGrades?.find(g => g.id === formData.materialGradeId);

  const getGradeValue = (element: Element, type: 'min' | 'max'): string | null => {
    if (!selectedGrade) return null;
    const fieldName = `${element.key}${type === 'min' ? 'Min' : 'Max'}` as keyof MaterialGrade;
    const value = selectedGrade[fieldName];
    return value !== null && value !== undefined ? String(value) : null;
  };

  const getProductValue = (element: Element, type: 'min' | 'max'): string => {
    const fieldName = `${element.key}${type === 'min' ? 'Min' : 'Max'}` as keyof typeof formData;
    const value = formData[fieldName];
    return typeof value === 'string' ? value : "";
  };

  const setProductValue = (element: Element, type: 'min' | 'max', value: string) => {
    const fieldName = `${element.key}${type === 'min' ? 'Min' : 'Max'}` as keyof typeof formData;
    setFormData({ ...formData, [fieldName]: value });
  };

  const openElementDialog = (element: Element) => {
    setSelectedElement(element);
    setElementDialogOpen(true);
  };

  const getEffectiveValue = (element: Element, type: 'min' | 'max'): string => {
    const productVal = getProductValue(element, type);
    if (productVal) return productVal;
    return getGradeValue(element, type) || "-";
  };

  const getSource = (element: Element, type: 'min' | 'max'): 'product' | 'grade' | 'none' => {
    const productVal = getProductValue(element, type);
    if (productVal) return 'product';
    const gradeVal = getGradeValue(element, type);
    if (gradeVal) return 'grade';
    return 'none';
  };

  const formatRange = (element: Element): string => {
    const min = element.hasMin ? getGradeValue(element, 'min') : null;
    const max = element.hasMax ? getGradeValue(element, 'max') : null;
    if (min && max) return `${min} - ${max}`;
    if (max) return `Max ${max}`;
    if (min) return `Min ${min}`;
    return "-";
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Chemistry Limits (%)
          </CardTitle>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6" data-testid="button-chemistry-info">
                <Info className="h-4 w-4 text-muted-foreground" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left" className="max-w-xs">
              <p>Leave blank to use material grade defaults. Enter a value to override for this product specifically.</p>
            </TooltipContent>
          </Tooltip>
        </div>
        {!selectedGrade && formData.materialGradeId && (
          <p className="text-sm text-muted-foreground mt-2">Loading grade data...</p>
        )}
        {!formData.materialGradeId && (
          <p className="text-sm text-muted-foreground mt-2">Select a material grade to see default chemistry limits.</p>
        )}
      </CardHeader>
      <CardContent>
        <div className="border rounded-md overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-24">Element</TableHead>
                <TableHead className="w-32">Grade Default</TableHead>
                <TableHead className="w-32">Effective</TableHead>
                <TableHead className="w-24">Source</TableHead>
                <TableHead className="w-8"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {CHEMISTRY_ELEMENTS.map((element) => {
                const minSource = element.hasMin ? getSource(element, 'min') : 'none';
                const maxSource = element.hasMax ? getSource(element, 'max') : 'none';
                const hasOverride = minSource === 'product' || maxSource === 'product';
                const hasGrade = minSource === 'grade' || maxSource === 'grade';

                return (
                  <TableRow
                    key={element.key}
                    data-testid={`row-chemistry-${element.key}`}
                    className="cursor-pointer hover-elevate"
                    onClick={() => openElementDialog(element)}
                  >
                    <TableCell className="font-medium">
                      <span className="text-sm">{element.symbol}</span>
                      <span className="text-xs text-muted-foreground ml-1">({element.name})</span>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {selectedGrade ? formatRange(element) : "-"}
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="flex gap-1">
                        {element.hasMin && <span>{getEffectiveValue(element, 'min')}</span>}
                        {element.hasMin && element.hasMax && <span>-</span>}
                        {element.hasMax && <span>{getEffectiveValue(element, 'max')}</span>}
                      </div>
                    </TableCell>
                    <TableCell>
                      {hasOverride ? (
                        <Badge variant="default" className="text-xs" data-testid={`badge-${element.key}-override`}>Override</Badge>
                      ) : hasGrade ? (
                        <Badge variant="secondary" className="text-xs" data-testid={`badge-${element.key}-grade`}>Grade</Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog open={elementDialogOpen} onOpenChange={setElementDialogOpen}>
        <DialogContent className="max-w-md" data-testid="dialog-chemistry-element">
          {selectedElement && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  {selectedElement.name} ({selectedElement.symbol})
                </DialogTitle>
                <DialogDescription>
                  Chemistry limit details for {selectedElement.name}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="rounded-lg border p-4 bg-muted/30">
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="secondary" className="text-xs">Grade Default</Badge>
                    {selectedGrade && (
                      <span className="text-xs text-muted-foreground">({selectedGrade.gradeCode})</span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {selectedElement.hasMin && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Minimum (%)</Label>
                        <div className="text-sm font-medium mt-1">
                          {getGradeValue(selectedElement, 'min') || "-"}
                        </div>
                      </div>
                    )}
                    {selectedElement.hasMax && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Maximum (%)</Label>
                        <div className="text-sm font-medium mt-1">
                          {getGradeValue(selectedElement, 'max') || "-"}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="default" className="text-xs">Product Override</Badge>
                    {!isReadOnly && (
                      <span className="text-xs text-muted-foreground">(Leave blank to use grade default)</span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {selectedElement.hasMin && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Minimum (%)</Label>
                        {isReadOnly ? (
                          <div className="text-sm font-medium mt-1">
                            {getProductValue(selectedElement, 'min') || "-"}
                          </div>
                        ) : (
                          <Input
                            type="number"
                            step="0.001"
                            placeholder={getGradeValue(selectedElement, 'min') || "Min"}
                            value={getProductValue(selectedElement, 'min')}
                            onChange={(e) => setProductValue(selectedElement, 'min', e.target.value)}
                            className="h-8 text-sm mt-1"
                            data-testid={`dialog-input-${selectedElement.key}-min`}
                          />
                        )}
                      </div>
                    )}
                    {selectedElement.hasMax && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Maximum (%)</Label>
                        {isReadOnly ? (
                          <div className="text-sm font-medium mt-1">
                            {getProductValue(selectedElement, 'max') || "-"}
                          </div>
                        ) : (
                          <Input
                            type="number"
                            step="0.001"
                            placeholder={getGradeValue(selectedElement, 'max') || "Max"}
                            value={getProductValue(selectedElement, 'max')}
                            onChange={(e) => setProductValue(selectedElement, 'max', e.target.value)}
                            className="h-8 text-sm mt-1"
                            data-testid={`dialog-input-${selectedElement.key}-max`}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border p-4 bg-primary/5">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">Effective Values</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {selectedElement.hasMin && (
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <Label className="text-xs text-muted-foreground">Minimum (%)</Label>
                          <div className="text-sm font-medium mt-1">
                            {getEffectiveValue(selectedElement, 'min')}
                          </div>
                        </div>
                        <Badge
                          variant={getSource(selectedElement, 'min') === 'product' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {getSource(selectedElement, 'min') === 'product' ? 'Override' :
                           getSource(selectedElement, 'min') === 'grade' ? 'Grade' : '-'}
                        </Badge>
                      </div>
                    )}
                    {selectedElement.hasMax && (
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <Label className="text-xs text-muted-foreground">Maximum (%)</Label>
                          <div className="text-sm font-medium mt-1">
                            {getEffectiveValue(selectedElement, 'max')}
                          </div>
                        </div>
                        <Badge
                          variant={getSource(selectedElement, 'max') === 'product' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {getSource(selectedElement, 'max') === 'product' ? 'Override' :
                           getSource(selectedElement, 'max') === 'grade' ? 'Grade' : '-'}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setElementDialogOpen(false)} data-testid="button-close-element-dialog">
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
