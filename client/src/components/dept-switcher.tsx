import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LayoutGrid } from "lucide-react";

const DEPARTMENTS = [
  { value: "cutting",          label: "Cutting",          path: "/mes/cutting" },
  { value: "forging",          label: "Forging",          path: "/mes/forging" },
  { value: "heat-treatment",   label: "Heat Treatment",   path: "/mes/heat-treatment" },
  { value: "shot-blasting",    label: "Shot Blasting",    path: "/mes/shot-blasting" },
  { value: "fettling",         label: "Fettling",         path: "/mes/fettling" },
  { value: "shot-peening",     label: "Shot Peening",     path: "/mes/shot-peening" },
  { value: "acid-pickling",    label: "Acid Pickling",    path: "/mes/acid-pickling" },
  { value: "punching",         label: "Punching & ID",    path: "/mes/punching" },
  { value: "surface-finishing",label: "Surface Finishing", path: "/mes/surface-finishing" },
  { value: "machine-shop",     label: "Machine Shop",     path: "/mes/machine-shop" },
  { value: "inspection",       label: "Final Inspection",  path: "/mes/inspection" },
  { value: "packing",          label: "Packing",          path: "/mes/packing" },
];

interface Props {
  current: string;
}

export function DeptSwitcher({ current }: Props) {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  if (!user || !["ADMIN", "DIRECTOR"].includes(user.role)) return null;

  return (
    <Select
      value={current}
      onValueChange={(val) => {
        const dept = DEPARTMENTS.find(d => d.value === val);
        if (dept) navigate(dept.path);
      }}
    >
      <SelectTrigger
        className="w-44 h-9 gap-1"
        data-testid="dept-switcher-trigger"
      >
        <LayoutGrid className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {DEPARTMENTS.map(dept => (
          <SelectItem
            key={dept.value}
            value={dept.value}
            data-testid={`dept-option-${dept.value}`}
          >
            {dept.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
