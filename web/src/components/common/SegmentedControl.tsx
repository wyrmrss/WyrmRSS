interface Option<T> {
  value: T;
  label: string;
}

interface Props<T> {
  value: T;
  onChange: (value: T) => void;
  options: Option<T>[];
}

/** A row of buttons where exactly one option is selected. */
export function SegmentedControl<T extends string | number>({ value, onChange, options }: Props<T>) {
  return (
    <div className="segmented">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`segmented-btn${value === option.value ? " active" : ""}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
