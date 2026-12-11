import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/components/ui/select";

// * radix doesn't allow an empty value, this one stands for "no filter"
const ALL = "ALL";

interface FilterSelectProps {
  label: string;
  value: string | undefined;
  options: Record<string, string>;
  // * leave out when there is no "everything" choice
  allLabel?: string;
  onChange: (value: string | null) => void;
}

export function FilterSelect({
  label,
  value,
  options,
  allLabel,
  onChange,
}: FilterSelectProps) {
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(next) => onChange(next === ALL ? null : next)}
    >
      <SelectTrigger aria-label={label} className="min-w-36 max-sm:flex-1">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        {allLabel && <SelectItem value={ALL}>{allLabel}</SelectItem>}
        {Object.entries(options).map(([key, text]) => (
          <SelectItem key={key} value={key}>
            {text}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
