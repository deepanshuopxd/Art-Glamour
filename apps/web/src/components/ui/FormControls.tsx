import { useId, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

const fieldBaseClass =
  'w-full rounded-xl border border-border-warm bg-surface px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:border-resin-orange focus:outline-none focus:ring-2 focus:ring-resin-orange/20 disabled:cursor-not-allowed disabled:bg-cream';

interface FieldWrapperProps {
  label?: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
}

function FieldLabel({ label, htmlFor }: Pick<FieldWrapperProps, 'label' | 'htmlFor'>) {
  if (!label) return null;
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink-primary">
      {label}
    </label>
  );
}

function FieldFeedback({ id, hint, error }: Pick<FieldWrapperProps, 'hint' | 'error'> & { id?: string }) {
  if (error) {
    return (
      <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-status-danger">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="mt-1.5 text-xs text-ink-muted">
        {hint}
      </p>
    );
  }
  return null;
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement>, FieldWrapperProps {}

export function Input({ label, hint, error, id, className, ...props }: InputProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const feedbackId = hint || error ? `${fieldId}-feedback` : undefined;
  return (
    <div>
      <FieldLabel label={label} htmlFor={fieldId} />
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={feedbackId}
        className={cn(fieldBaseClass, error && 'border-status-danger', className)}
        {...props}
      />
      <FieldFeedback id={feedbackId} hint={hint} error={error} />
    </div>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldWrapperProps {}

export function Textarea({ label, hint, error, id, className, ...props }: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const feedbackId = hint || error ? `${fieldId}-feedback` : undefined;
  return (
    <div>
      <FieldLabel label={label} htmlFor={fieldId} />
      <textarea
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={feedbackId}
        className={cn(fieldBaseClass, 'min-h-[96px] resize-y', error && 'border-status-danger', className)}
        {...props}
      />
      <FieldFeedback id={feedbackId} hint={hint} error={error} />
    </div>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldWrapperProps {}

export function Select({ label, hint, error, id, className, children, ...props }: SelectProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const feedbackId = hint || error ? `${fieldId}-feedback` : undefined;
  return (
    <div>
      <FieldLabel label={label} htmlFor={fieldId} />
      <select
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={feedbackId}
        className={cn(fieldBaseClass, error && 'border-status-danger', className)}
        {...props}
      >
        {children}
      </select>
      <FieldFeedback id={feedbackId} hint={hint} error={error} />
    </div>
  );
}
