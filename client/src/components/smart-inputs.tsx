import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Users } from "lucide-react";

type PartyContact = {
  id: string;
  partyId: string;
  contactName: string;
  designation: string | null;
  email: string | null;
  phone: string | null;
  isPrimary: boolean | null;
};

export function ContactLookup({
  customerId,
  contactPerson,
  contactEmail,
  contactPhone,
  onContactChange,
  testIdPrefix = "",
}: {
  customerId: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone?: string;
  onContactChange: (fields: { contactPerson: string; contactEmail: string; contactPhone: string }) => void;
  testIdPrefix?: string;
}) {
  const showPhone = contactPhone !== undefined;
  const { data: contacts } = useQuery<PartyContact[]>({
    queryKey: ["/api/parties", customerId, "contacts"],
    queryFn: async () => {
      const res = await fetch(`/api/parties/${customerId}/contacts`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!customerId,
  });

  const hasContacts = contacts && contacts.length > 0;

  const handleContactSelect = (contactId: string) => {
    if (contactId === "__manual__") {
      onContactChange({ contactPerson: "", contactEmail: "", contactPhone: "" });
      return;
    }
    const contact = contacts?.find(c => c.id === contactId);
    if (contact) {
      onContactChange({
        contactPerson: contact.contactName || "",
        contactEmail: contact.email || "",
        contactPhone: contact.phone || "",
      });
    }
  };

  const [isManualMode, setIsManualMode] = useState(false);

  const selectedContactId = contacts?.find(
    c => c.contactName === contactPerson
  )?.id || "";

  const inManualMode = isManualMode || (hasContacts && !selectedContactId);

  const handleSelect = (contactId: string) => {
    if (contactId === "__manual__") {
      setIsManualMode(true);
      onContactChange({ contactPerson: "", contactEmail: "", contactPhone: "" });
      return;
    }
    setIsManualMode(false);
    handleContactSelect(contactId);
  };

  return (
    <div className={`grid grid-cols-1 ${showPhone ? "md:grid-cols-3" : "md:grid-cols-2"} gap-4`}>
      <div className="space-y-2">
        <Label>Contact Person</Label>
        {hasContacts ? (
          <>
            <Select
              value={inManualMode ? "__manual__" : (selectedContactId || "__manual__")}
              onValueChange={handleSelect}
            >
              <SelectTrigger data-testid={`${testIdPrefix}select-contact-person`}>
                <SelectValue placeholder="Select contact" />
              </SelectTrigger>
              <SelectContent>
                {contacts.map(c => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.contactName}{c.designation ? ` (${c.designation})` : ""}
                    {c.isPrimary ? " *" : ""}
                  </SelectItem>
                ))}
                <SelectItem value="__manual__">
                  <span className="text-muted-foreground">Type manually...</span>
                </SelectItem>
              </SelectContent>
            </Select>
            {inManualMode && (
              <Input
                value={contactPerson}
                onChange={(e) => onContactChange({ contactPerson: e.target.value, contactEmail, contactPhone })}
                placeholder="Contact name"
                className="mt-1"
                data-testid={`${testIdPrefix}input-contact-person`}
              />
            )}
          </>
        ) : (
          <>
            <Input
              value={contactPerson}
              onChange={(e) => onContactChange({ contactPerson: e.target.value, contactEmail, contactPhone })}
              placeholder="Contact name"
              data-testid={`${testIdPrefix}input-contact-person`}
            />
            {customerId && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Users className="h-3 w-3" />
                No contacts — add one in the Party record
              </p>
            )}
          </>
        )}
      </div>
      <div className="space-y-2">
        <Label>Contact Email</Label>
        <Input
          type="email"
          value={contactEmail}
          onChange={(e) => onContactChange({ contactPerson, contactEmail: e.target.value, contactPhone })}
          placeholder="email@example.com"
          readOnly={!!selectedContactId && !inManualMode}
          className={selectedContactId && !inManualMode ? "bg-muted cursor-not-allowed" : ""}
          data-testid={`${testIdPrefix}input-contact-email`}
        />
      </div>
      {showPhone && (
        <div className="space-y-2">
          <Label>Contact Phone</Label>
          <Input
            value={contactPhone || ""}
            onChange={(e) => onContactChange({ contactPerson, contactEmail, contactPhone: e.target.value })}
            placeholder="+91 XXXXX XXXXX"
            readOnly={!!selectedContactId && !inManualMode}
            className={selectedContactId && !inManualMode ? "bg-muted cursor-not-allowed" : ""}
            data-testid={`${testIdPrefix}input-contact-phone`}
          />
        </div>
      )}
    </div>
  );
}

const LEAD_TIME_UNITS = [
  { value: "Days", label: "Days" },
  { value: "Weeks", label: "Weeks" },
  { value: "Months", label: "Months" },
];

export function parseLeadTime(value: string): { number: string; unit: string; isStructured: boolean } {
  if (!value) return { number: "", unit: "Weeks", isStructured: true };
  const match = value.match(/^(\d+)\s*(Days?|Weeks?|Months?)$/i);
  if (match) {
    const unitRaw = match[2].toLowerCase();
    let unit = "Weeks";
    if (unitRaw.startsWith("day")) unit = "Days";
    else if (unitRaw.startsWith("week")) unit = "Weeks";
    else if (unitRaw.startsWith("month")) unit = "Months";
    return { number: match[1], unit, isStructured: true };
  }
  return { number: "", unit: "Weeks", isStructured: false };
}

export function serializeLeadTime(number: string, unit: string): string {
  if (!number) return "";
  return `${number} ${unit}`;
}

export function DeliveryLeadTimeInput({
  value,
  onChange,
  testIdPrefix = "",
}: {
  value: string;
  onChange: (serialized: string) => void;
  testIdPrefix?: string;
}) {
  const parsed = parseLeadTime(value);
  const [isStructured, setIsStructured] = useState(parsed.isStructured);
  const [num, setNum] = useState(parsed.number);
  const [unit, setUnit] = useState(parsed.unit);
  const [rawText, setRawText] = useState(value || "");

  useEffect(() => {
    const p = parseLeadTime(value);
    setIsStructured(p.isStructured);
    if (p.isStructured) {
      setNum(p.number);
      setUnit(p.unit);
    }
    setRawText(value || "");
  }, [value]);

  const handleNumChange = (v: string) => {
    setNum(v);
    onChange(serializeLeadTime(v, unit));
  };

  const handleUnitChange = (v: string) => {
    setUnit(v);
    onChange(serializeLeadTime(num, v));
  };

  const switchToStructured = () => {
    setIsStructured(true);
    setNum("");
    setUnit("Weeks");
    onChange("");
  };

  if (!isStructured) {
    return (
      <div className="space-y-1">
        <Input
          value={rawText}
          onChange={(e) => { setRawText(e.target.value); onChange(e.target.value); }}
          placeholder="Delivery lead time"
          data-testid={`${testIdPrefix}input-lead-time-raw`}
        />
        <button
          type="button"
          onClick={switchToStructured}
          className="text-xs text-muted-foreground hover:underline"
          data-testid={`${testIdPrefix}button-lead-time-structured`}
        >
          Switch to structured input
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <Input
        type="number"
        min="0"
        value={num}
        onChange={(e) => handleNumChange(e.target.value)}
        placeholder="e.g. 8"
        className="w-24"
        data-testid={`${testIdPrefix}input-lead-time-number`}
      />
      <Select value={unit} onValueChange={handleUnitChange}>
        <SelectTrigger className="w-28" data-testid={`${testIdPrefix}select-lead-time-unit`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {LEAD_TIME_UNITS.map(u => (
            <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

type CostingTerm = {
  id: string;
  termType: string;
  termValue: string;
  isDefault?: boolean | null;
};

export function DevPaymentTermsSelect({
  value,
  onChange,
  costingTerms,
  testIdPrefix = "",
}: {
  value: string;
  onChange: (v: string) => void;
  costingTerms?: CostingTerm[];
  testIdPrefix?: string;
}) {
  const devPaymentOptions = costingTerms?.filter(t => t.termType === "DEVELOPMENT_PAYMENT" || t.termType === "DEV_PAYMENT") || [];
  const [showCustomInput, setShowCustomInput] = useState(false);

  const isCustomValue = value && devPaymentOptions.length > 0 && !devPaymentOptions.some(t => t.termValue === value);
  const effectiveShowCustom = showCustomInput || isCustomValue;

  const handleSelect = (v: string) => {
    if (v === "__other__") {
      setShowCustomInput(true);
      onChange("");
    } else {
      setShowCustomInput(false);
      onChange(v);
    }
  };

  if (devPaymentOptions.length === 0) {
    return (
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. 50% on PO, 50% against Proforma Invoice"
        data-testid={`${testIdPrefix}input-dev-payment-terms`}
      />
    );
  }

  return (
    <div className="space-y-2">
      <Select
        value={effectiveShowCustom ? "__other__" : (value || "")}
        onValueChange={handleSelect}
      >
        <SelectTrigger data-testid={`${testIdPrefix}select-dev-payment-terms`}>
          <SelectValue placeholder="Select terms" />
        </SelectTrigger>
        <SelectContent>
          {devPaymentOptions.map(t => (
            <SelectItem key={t.id} value={t.termValue}>{t.termValue}</SelectItem>
          ))}
          <SelectItem value="__other__">
            <span className="text-muted-foreground">Other (custom)</span>
          </SelectItem>
        </SelectContent>
      </Select>
      {effectiveShowCustom && (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter custom payment terms"
          data-testid={`${testIdPrefix}input-dev-payment-custom`}
        />
      )}
    </div>
  );
}

const BAR_SHAPES = [
  { value: "ROUND", label: "Round" },
  { value: "SQUARE", label: "Square" },
  { value: "HEX", label: "Hex" },
  { value: "FLAT", label: "Flat" },
  { value: "OTHER", label: "Other" },
];

export function parseBarSize(value: string): { size: string; shape: string } {
  if (!value) return { size: "", shape: "ROUND" };
  const match = value.match(/^(\d+(?:\.\d+)?)\s*(ROUND|SQUARE|HEX|FLAT|OTHER|dia|mm)?$/i);
  if (match) {
    const sizeNum = match[1];
    const shapeRaw = (match[2] || "").toUpperCase();
    let shape = "ROUND";
    if (shapeRaw === "DIA" || shapeRaw === "ROUND") shape = "ROUND";
    else if (BAR_SHAPES.some(s => s.value === shapeRaw)) shape = shapeRaw;
    return { size: sizeNum, shape };
  }
  const numMatch = value.match(/(\d+(?:\.\d+)?)/);
  if (numMatch) {
    return { size: numMatch[1], shape: "ROUND" };
  }
  return { size: "", shape: "ROUND" };
}

export function serializeBarSize(size: string, shape: string): string {
  if (!size) return "";
  return `${size} ${shape}`;
}

export function BarSizeInput({
  value,
  onChange,
  testIdPrefix = "",
}: {
  value: string;
  onChange: (serialized: string) => void;
  testIdPrefix?: string;
}) {
  const parsed = parseBarSize(value);
  const [size, setSize] = useState(parsed.size);
  const [shape, setShape] = useState(parsed.shape);

  useEffect(() => {
    const p = parseBarSize(value);
    setSize(p.size);
    setShape(p.shape);
  }, [value]);

  const handleSizeChange = (v: string) => {
    setSize(v);
    onChange(serializeBarSize(v, shape));
  };

  const handleShapeChange = (v: string) => {
    setShape(v);
    onChange(serializeBarSize(size, v));
  };

  return (
    <div className="flex gap-2">
      <Input
        type="number"
        min="0"
        step="0.1"
        value={size}
        onChange={(e) => handleSizeChange(e.target.value)}
        placeholder="e.g. 60"
        className="w-20"
        data-testid={`${testIdPrefix}input-bar-size-number`}
      />
      <Select value={shape} onValueChange={handleShapeChange}>
        <SelectTrigger className="w-28" data-testid={`${testIdPrefix}select-bar-shape`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {BAR_SHAPES.map(s => (
            <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
