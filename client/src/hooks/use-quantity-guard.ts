import { useState, useCallback, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface OverrunInfo {
  targetQty: number;
  currentCompleted: number;
  newProduced: number;
  newTotal: number;
  message: string;
}

interface OverrunError extends OverrunInfo {
  isOverrun: true;
  warning: string;
}

type LogPayload = Record<string, unknown>;

interface UseQuantityGuardOptions {
  invalidateKeys: string[];
  onLogSuccess?: () => void;
}

interface SubmitArgs {
  workOrderId: string;
  data: LogPayload;
  confirmOverrun?: boolean;
}

export function useQuantityGuardMutation({ invalidateKeys, onLogSuccess }: UseQuantityGuardOptions) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [overrunInfo, setOverrunInfo] = useState<OverrunInfo | null>(null);
  const pendingRef = useRef<{ workOrderId: string; data: LogPayload } | null>(null);

  const submitLog = useCallback(async ({ workOrderId, data, confirmOverrun }: SubmitArgs) => {
    const payload = confirmOverrun ? { ...data, confirmOverrun: true } : data;
    const res = await fetch(`/api/mes/work-orders/${workOrderId}/logs/enhanced`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    });

    if (res.status === 422) {
      const body = await res.json();
      if (body.warning === "QUANTITY_EXCEEDED") {
        throw { isOverrun: true, ...body } as OverrunError;
      }
    }

    if (!res.ok) {
      const text = (await res.text()) || res.statusText;
      throw new Error(`${res.status}: ${text}`);
    }

    return res.json();
  }, []);

  const mutation = useMutation({
    mutationFn: (args: SubmitArgs) => submitLog(args),
    onSuccess: () => {
      toast({ title: "Success", description: "Production log saved successfully" });
      invalidateKeys.forEach(key => queryClient.invalidateQueries({ queryKey: [key] }));
      pendingRef.current = null;
      setOverrunInfo(null);
      onLogSuccess?.();
    },
    onError: (error: Error | OverrunError) => {
      if ("isOverrun" in error && error.isOverrun) {
        setOverrunInfo({
          targetQty: error.targetQty,
          currentCompleted: error.currentCompleted,
          newProduced: error.newProduced,
          newTotal: error.newTotal,
          message: error.message,
        });
        return;
      }
      toast({ title: "Error", description: error.message || "Failed to save log", variant: "destructive" });
    },
  });

  const submitWithGuard = useCallback((workOrderId: string, data: LogPayload) => {
    pendingRef.current = { workOrderId, data };
    mutation.mutate({ workOrderId, data });
  }, [mutation]);

  const confirmOverrun = useCallback(() => {
    if (pendingRef.current) {
      mutation.mutate({ ...pendingRef.current, confirmOverrun: true });
    }
  }, [mutation]);

  const cancelOverrun = useCallback(() => {
    setOverrunInfo(null);
    pendingRef.current = null;
  }, []);

  return {
    submitWithGuard,
    overrunInfo,
    confirmOverrun,
    cancelOverrun,
    isPending: mutation.isPending,
  };
}
