import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Check, ChevronDown } from 'lucide-react';

interface SelectContextValue {
  value: string;
  onValueChange: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  labels: Map<string, string>;
}

const SelectContext = createContext<SelectContextValue | null>(null);

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return extractText(node.props.children);
  return '';
}

function collectLabels(children: ReactNode, map: Map<string, string>) {
  Children.forEach(children, (child) => {
    if (!isValidElement<{ value?: string; children?: ReactNode }>(child)) return;
    if (child.type === SelectItem && typeof child.props.value === 'string') {
      map.set(child.props.value, extractText(child.props.children));
    } else if (child.props.children) {
      collectLabels(child.props.children, map);
    }
  });
}

interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
}

export function Select({ value, defaultValue = '', onValueChange, children }: SelectProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentValue = value !== undefined ? value : internalValue;

  const labels = useMemo(() => {
    const map = new Map<string, string>();
    collectLabels(children, map);
    return map;
  }, [children]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleSelect = (nextValue: string) => {
    if (value === undefined) setInternalValue(nextValue);
    onValueChange?.(nextValue);
    setOpen(false);
  };

  return (
    <SelectContext.Provider
      value={{ value: currentValue, onValueChange: handleSelect, open, setOpen, labels }}
    >
      <div className="fs-select-root" ref={containerRef}>
        {children}
      </div>
    </SelectContext.Provider>
  );
}

interface SelectTriggerProps {
  id?: string;
  className?: string;
  'aria-label'?: string;
  children: ReactNode;
}

export function SelectTrigger({
  id,
  className = '',
  'aria-label': ariaLabel,
  children,
}: SelectTriggerProps) {
  const ctx = useContext(SelectContext);
  if (!ctx) throw new Error('SelectTrigger must be used inside Select');
  return (
    <button
      id={id}
      type="button"
      role="combobox"
      aria-expanded={ctx.open}
      aria-label={ariaLabel}
      className={`fs-select-trigger ${className}`.trim()}
      onClick={() => ctx.setOpen(!ctx.open)}
    >
      <span className="fs-select-value-wrap">{children}</span>
      <ChevronDown size={15} className={`fs-select-chevron${ctx.open ? ' is-open' : ''}`} />
    </button>
  );
}

export function SelectValue({ placeholder = 'Select...' }: { placeholder?: string }) {
  const ctx = useContext(SelectContext);
  if (!ctx) throw new Error('SelectValue must be used inside Select');
  const display = ctx.labels.get(ctx.value);
  if (!display) return <span className="fs-select-placeholder">{placeholder}</span>;
  return <span className="fs-select-text">{display}</span>;
}

export function SelectContent({ children }: { children: ReactNode }) {
  const ctx = useContext(SelectContext);
  if (!ctx || !ctx.open) return null;
  return (
    <div role="listbox" className="fs-select-content">
      {children}
    </div>
  );
}

interface SelectItemProps {
  value: string;
  children: ReactNode;
}

export function SelectItem({ value, children }: SelectItemProps): ReactElement {
  const ctx = useContext(SelectContext);
  if (!ctx) throw new Error('SelectItem must be used inside Select');
  const selected = ctx.value === value;
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      className={`fs-select-item${selected ? ' is-selected' : ''}`}
      onClick={() => ctx.onValueChange(value)}
    >
      <span>{children}</span>
      {selected && <Check size={14} />}
    </button>
  );
}
