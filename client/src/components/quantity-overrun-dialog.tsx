import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle } from "lucide-react";

interface OverrunInfo {
  targetQty: number;
  currentCompleted: number;
  newProduced: number;
  newTotal: number;
  message: string;
}

interface QuantityOverrunDialogProps {
  overrunInfo: OverrunInfo | null;
  onConfirm: () => void;
  onCancel: () => void;
  isPending?: boolean;
}

export function QuantityOverrunDialog({ overrunInfo, onConfirm, onCancel, isPending }: QuantityOverrunDialogProps) {
  return (
    <AlertDialog open={!!overrunInfo} onOpenChange={(open) => { if (!open) onCancel(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Quantity Overrun Warning
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-3">
              <p>This log will push the completed quantity above the target for this work order.</p>
              {overrunInfo && (
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm rounded-md border p-3">
                  <span className="text-muted-foreground">Target Quantity:</span>
                  <span className="font-medium" data-testid="text-overrun-target">{overrunInfo.targetQty}</span>
                  <span className="text-muted-foreground">Already Completed:</span>
                  <span className="font-medium" data-testid="text-overrun-completed">{overrunInfo.currentCompleted}</span>
                  <span className="text-muted-foreground">This Log:</span>
                  <span className="font-medium" data-testid="text-overrun-new">{overrunInfo.newProduced}</span>
                  <span className="text-muted-foreground">New Total:</span>
                  <span className="font-semibold text-amber-600" data-testid="text-overrun-total">{overrunInfo.newTotal}</span>
                </div>
              )}
              <p className="text-sm">Do you want to proceed anyway?</p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="button-overrun-cancel" disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction data-testid="button-overrun-confirm" onClick={onConfirm} disabled={isPending}>
            {isPending ? "Saving..." : "Confirm Overrun"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
