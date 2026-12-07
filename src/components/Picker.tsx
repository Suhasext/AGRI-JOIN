import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useT, type MessageKey } from '../i18n';
import { Icon, type IconName } from './Icon';
import { Modal } from './Modal';

export interface PickerOption {
  value: string;
  label: string;
  hint?: string;
}

interface PickerFieldProps {
  label: string;
  value: string;
  options: PickerOption[];
  onChange: (value: string) => void;
  placeholder: string;
  icon?: IconName;
  optional?: boolean;
  hint?: string;
  error?: MessageKey;
  compact?: boolean;
}

/**
 * Select-style field that opens a modal list of large options.
 * Used instead of a native <select> so long Kannada labels stay readable on small screens
 * and every option is a 48 px touch target. The trigger is a labelled button announcing
 * a dialog; the chosen option is marked with aria-current and a visible check.
 */
export function PickerField({
  label,
  value,
  options,
  onChange,
  placeholder,
  icon,
  optional,
  hint,
  error,
  compact,
}: PickerFieldProps) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selected = options.find((o) => o.value === value);
  const close = useCallback(() => setOpen(false), []);
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;

  return (
    <div className="field">
      <span className="field__label" id={`${id}-label`}>
        {label} {optional && <span className="field__optional">{t('common.optional')}</span>}
      </span>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={`field__control picker-trigger${compact ? ' picker-trigger--compact' : ''}`}
        data-invalid={Boolean(error)}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onClick={() => setOpen(true)}
      >
        {icon && <Icon name={icon} size={19} />}
        <span id={`${id}-value`} className={selected ? 'picker-trigger__value' : 'picker-trigger__placeholder'}>
          {selected ? selected.label : placeholder}
        </span>
        <Icon name="chevronDown" size={14} />
      </button>
      {hint && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={`${id}-error`}>
          {t(error)}
        </p>
      )}
      {open && (
        <PickerDialog
          title={label}
          options={options}
          value={value}
          onClose={close}
          onPick={(v) => {
            onChange(v);
            close();
          }}
        />
      )}
    </div>
  );
}

interface PickerDialogProps {
  title: string;
  options: PickerOption[];
  value: string;
  onPick: (value: string) => void;
  onClose: () => void;
}

function PickerDialog({ title, options, value, onPick, onClose }: PickerDialogProps) {
  const { t } = useT();
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const current = ref.current?.querySelector<HTMLElement>('[aria-current="true"]');
    (current ?? ref.current?.querySelector<HTMLElement>('.picker-option'))?.focus();
    current?.scrollIntoView({ block: 'center' });
  }, []);

  return (
    <Modal onEscape={onClose}>
    <div
      className="sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={ref}>
        <div className="sheet__header">
          <h2 className="sheet__title" id={titleId}>
            {title}
          </h2>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            {t('common.close')}
          </button>
        </div>
        <ul className="sheet__list">
          {options.map((o) => {
            const isCurrent = o.value === value;
            return (
              <li key={o.value}>
                <button
                  type="button"
                  className="picker-option"
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => onPick(o.value)}
                >
                  <span className="picker-option__text">
                    <span>{o.label}</span>
                    {o.hint && <span className="picker-option__hint">{o.hint}</span>}
                  </span>
                  {isCurrent && <Icon name="check" size={18} />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
    </Modal>
  );
}

interface ToggleGroupProps {
  legend: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  error?: MessageKey;
}

/** Single-choice chips as toggle buttons (aria-pressed) inside a labelled group. */
export function ToggleGroup({ legend, options, value, onChange, error }: ToggleGroupProps) {
  const { t } = useT();
  const id = useId();
  return (
    <div className="field">
      <p className="field__label" id={`${id}-label`}>
        {legend}
      </p>
      <div className="chip-group" role="group" aria-labelledby={`${id}-label`}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className="chip"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
      {error && <p className="field__error">{t(error)}</p>}
    </div>
  );
}
