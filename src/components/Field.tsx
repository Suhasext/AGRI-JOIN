import { useId, type ReactNode, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react';
import { useT, type MessageKey } from '../i18n';
import { Icon, type IconName } from './Icon';

interface FieldShellProps {
  label: string;
  id?: string;
  optional?: boolean;
  hint?: string;
  error?: MessageKey;
  children: (ids: { inputId: string; describedBy?: string; invalid: boolean }) => ReactNode;
}

/** Label + control + hint + error with correct ARIA wiring. */
export function FieldShell({ label, id, optional, hint, error, children }: FieldShellProps) {
  const { t } = useT();
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = [hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field">
      <label className="field__label" htmlFor={inputId}>
        {label} {optional && <span className="field__optional">{t('common.optional')}</span>}
      </label>
      {children({ inputId, describedBy, invalid: Boolean(error) })}
      {hint && (
        <p className="field__hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={errorId}>
          {t(error)}
        </p>
      )}
    </div>
  );
}

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'prefix'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon?: IconName;
  prefix?: ReactNode;
  optional?: boolean;
  hint?: string;
  error?: MessageKey;
  controlClassName?: string;
}

export function TextField({
  label,
  value,
  onChange,
  icon,
  prefix,
  optional,
  hint,
  error,
  controlClassName,
  ...rest
}: TextFieldProps) {
  return (
    <FieldShell label={label} id={rest.id} optional={optional} hint={hint} error={error}>
      {({ inputId, describedBy, invalid }) => (
        <div className={`field__control ${controlClassName ?? ''}`} data-invalid={invalid}>
          {icon && <Icon name={icon} size={19} />}
          {prefix}
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            {...rest}
            id={inputId}
          />
        </div>
      )}
    </FieldShell>
  );
}

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  icon?: IconName;
  optional?: boolean;
  hint?: string;
  error?: MessageKey;
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  icon,
  optional,
  hint,
  error,
  ...rest
}: SelectFieldProps) {
  return (
    <FieldShell label={label} optional={optional} hint={hint} error={error}>
      {({ inputId, describedBy, invalid }) => (
        <div className="field__control" data-invalid={invalid}>
          {icon && <Icon name={icon} size={19} />}
          <select
            id={inputId}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            {...rest}
          >
            {placeholder !== undefined && (
              <option value="" disabled={rest.required}>
                {placeholder}
              </option>
            )}
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </FieldShell>
  );
}

interface ChipGroupProps {
  legend: string;
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  error?: MessageKey;
}

/** Multi-select chips (Figma State / Main Crops / Skills). Each chip is a toggle button with aria-pressed. */
export function ChipGroup({ legend, options, selected, onChange, error }: ChipGroupProps) {
  const { t } = useT();
  const id = useId();
  return (
    <div className="field">
      <p className="field__label" id={`${id}-label`}>
        {legend}
      </p>
      <div
        className="chip-group"
        role="group"
        aria-labelledby={`${id}-label`}
        aria-describedby={error ? `${id}-error` : undefined}
      >
        {options.map((o) => {
          const pressed = selected.includes(o.value);
          return (
            <button
              key={o.value}
              type="button"
              className="chip"
              aria-pressed={pressed}
              onClick={() => onChange(pressed ? selected.filter((v) => v !== o.value) : [...selected, o.value])}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      {error && (
        <p className="field__error" id={`${id}-error`}>
          {t(error)}
        </p>
      )}
    </div>
  );
}