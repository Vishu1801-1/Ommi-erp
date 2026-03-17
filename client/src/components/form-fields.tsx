import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Info, AlertTriangle, Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface BaseFieldProps {
  label: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  "data-testid"?: string;
  overridden?: boolean;
}

interface NumFieldProps extends BaseFieldProps {
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  step?: string;
  min?: string;
  max?: string;
  suffix?: string;
  autoCalculated?: boolean;
}

export function NumField({
  label,
  id,
  value,
  onChange,
  placeholder,
  step = "0.001",
  min,
  max,
  suffix,
  required,
  disabled,
  hint,
  error,
  className,
  autoCalculated,
  overridden,
  "data-testid": testId,
}: NumFieldProps) {
  return (
    <div className={`space-y-1.5 ${className || ""}`}>
      <div className="flex items-center gap-1.5 flex-wrap">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}{required && <span className="text-destructive ml-0.5">*</span>}
        </Label>
        {autoCalculated && (
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">auto</Badge>
        )}
        {overridden && (
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-amber-500 text-amber-600 dark:text-amber-400">override</Badge>
        )}
        {hint && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="w-3.5 h-3.5 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs text-xs">{hint}</TooltipContent>
          </Tooltip>
        )}
      </div>
      <div className="relative">
        <Input
          id={id}
          type="number"
          step={step}
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          data-testid={testId}
          className={`${disabled ? "bg-muted" : ""} ${suffix ? "pr-12" : ""} ${error ? "border-destructive" : ""}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
      {error && <p className="text-xs text-destructive flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{error}</p>}
    </div>
  );
}

interface TextFieldProps extends BaseFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
}

export function TextField({
  label,
  id,
  value,
  onChange,
  placeholder,
  required,
  disabled,
  readOnly,
  hint,
  error,
  className,
  "data-testid": testId,
}: TextFieldProps) {
  return (
    <div className={`space-y-1.5 ${className || ""}`}>
      <div className="flex items-center gap-1.5 flex-wrap">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}{required && <span className="text-destructive ml-0.5">*</span>}
        </Label>
        {hint && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="w-3.5 h-3.5 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs text-xs">{hint}</TooltipContent>
          </Tooltip>
        )}
      </div>
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        data-testid={testId}
        className={`${disabled || readOnly ? "bg-muted" : ""} ${error ? "border-destructive" : ""}`}
      />
      {error && <p className="text-xs text-destructive flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{error}</p>}
    </div>
  );
}

interface SelectFieldProps extends BaseFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  options: { value: string; label: string }[];
}

export function SelectField({
  label,
  id,
  value,
  onChange,
  placeholder,
  options,
  required,
  disabled,
  hint,
  error,
  className,
  "data-testid": testId,
}: SelectFieldProps) {
  const [search, setSearch] = useState("");
  const showSearch = options.length > 4;
  const filtered = showSearch && search
    ? options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase()) || o.value.toLowerCase().includes(search.toLowerCase()))
    : options;

  return (
    <div className={`space-y-1.5 ${className || ""}`}>
      <div className="flex items-center gap-1.5 flex-wrap">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}{required && <span className="text-destructive ml-0.5">*</span>}
        </Label>
        {hint && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="w-3.5 h-3.5 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs text-xs">{hint}</TooltipContent>
          </Tooltip>
        )}
      </div>
      <Select value={value} onValueChange={(v) => { onChange(v); setSearch(""); }} disabled={disabled}>
        <SelectTrigger data-testid={testId} className={`${disabled ? "bg-muted" : ""} ${error ? "border-destructive" : ""}`}>
          <SelectValue placeholder={placeholder || `Select ${label.toLowerCase()}`} />
        </SelectTrigger>
        <SelectContent>
          {showSearch && (
            <div className="flex items-center gap-1.5 px-2 pb-1.5 pt-0.5 border-b mb-1">
              <Search className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
              <input
                className="w-full text-sm bg-transparent outline-none placeholder:text-muted-foreground"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                data-testid={testId ? `${testId}-search` : undefined}
              />
            </div>
          )}
          {filtered.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
          ))}
          {filtered.length === 0 && (
            <div className="py-2 px-3 text-sm text-muted-foreground">No matches</div>
          )}
        </SelectContent>
      </Select>
      {error && <p className="text-xs text-destructive flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{error}</p>}
    </div>
  );
}

interface SwitchRowProps {
  label: string;
  id?: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  hint?: string;
  description?: string;
  className?: string;
  "data-testid"?: string;
}

export function SwitchRow({
  label,
  id,
  checked,
  onChange,
  onCheckedChange,
  disabled,
  hint,
  description,
  className,
  "data-testid": testId,
}: SwitchRowProps) {
  const handleChange = onCheckedChange || onChange || (() => {});
  return (
    <div className={`flex items-center justify-between gap-3 py-2 ${className || ""}`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <Label htmlFor={id} className="text-sm font-medium cursor-pointer">{label}</Label>
          {hint && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="w-3.5 h-3.5 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs text-xs">{hint}</TooltipContent>
            </Tooltip>
          )}
        </div>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={handleChange}
        disabled={disabled}
        data-testid={testId}
      />
    </div>
  );
}

interface TextareaFieldProps extends BaseFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

export function TextareaField({
  label,
  id,
  value,
  onChange,
  placeholder,
  rows = 3,
  required,
  disabled,
  hint,
  error,
  className,
  "data-testid": testId,
}: TextareaFieldProps) {
  return (
    <div className={`space-y-1.5 ${className || ""}`}>
      <div className="flex items-center gap-1.5 flex-wrap">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}{required && <span className="text-destructive ml-0.5">*</span>}
        </Label>
        {hint && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="w-3.5 h-3.5 text-muted-foreground" />
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs text-xs">{hint}</TooltipContent>
          </Tooltip>
        )}
      </div>
      <Textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        data-testid={testId}
        className={`${disabled ? "bg-muted" : ""} ${error ? "border-destructive" : ""}`}
      />
      {error && <p className="text-xs text-destructive flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{error}</p>}
    </div>
  );
}

interface SectionHeaderProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  badge?: string;
  className?: string;
}

export function SectionHeader({ icon: Icon, title, description, badge, className }: SectionHeaderProps) {
  return (
    <div className={`flex items-start gap-2 pb-3 border-b mb-4 ${className || ""}`}>
      {Icon && <Icon className="w-4 h-4 mt-0.5 text-muted-foreground" />}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="text-sm font-semibold">{title}</h3>
          {badge && <Badge variant="secondary" className="text-[10px]">{badge}</Badge>}
        </div>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
    </div>
  );
}

interface ReadOnlyFieldProps {
  label: string;
  value: string | number | null | undefined;
  suffix?: string;
  className?: string;
  "data-testid"?: string;
}

export function ReadOnlyField({ label, value, suffix, className, "data-testid": testId }: ReadOnlyFieldProps) {
  return (
    <div className={`space-y-1 ${className || ""}`}>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <p className="text-sm font-medium" data-testid={testId}>
        {value != null && value !== "" ? `${value}${suffix ? ` ${suffix}` : ""}` : "—"}
      </p>
    </div>
  );
}
