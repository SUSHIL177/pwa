import React, { useEffect, useState } from "react";
import { parseNumericInput, sanitizeDecimalDraft } from "../utils/formatters";

interface LiveDecimalInputProps {
  value: number;
  onNumericChange: (num: number) => void;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
  maxValue?: number;
  disabled?: boolean;
  showZero?: boolean;
}

/**
 * Text-based decimal input with `inputMode="decimal"`:
 * - Opens numeric decimal keypad on Android/iOS
 * - Accepts pasted values with spaces, commas, or "₹" (e.g., "1,25,000.50")
 * - Preserves in-progress typing like "12." or "12.0" while focused
 * - Guarantees zero NaN and fires onNumericChange synchronously on EVERY keystroke
 */
export const LiveDecimalInput: React.FC<LiveDecimalInputProps> = ({
  value,
  onNumericChange,
  placeholder = "0",
  className = "",
  ariaLabel,
  maxValue,
  disabled = false,
  showZero = false,
}) => {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (!focused) {
      setDraft(value === 0 && !showZero ? "" : String(Number.isFinite(value) ? value : 0));
    }
  }, [value, focused, showZero]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const sanitized = sanitizeDecimalDraft(raw);
    let numeric = parseNumericInput(sanitized);
    if (maxValue !== undefined && numeric > maxValue) {
      numeric = maxValue;
      setDraft(String(maxValue));
    } else {
      setDraft(sanitized);
    }
    onNumericChange(numeric);
  };

  const handleFocus = () => {
    setFocused(true);
    setDraft(value === 0 && !showZero ? "" : String(Number.isFinite(value) ? value : 0));
  };

  const handleBlur = () => {
    setFocused(false);
    const numeric = parseNumericInput(draft);
    const clamped = maxValue !== undefined ? Math.min(numeric, maxValue) : numeric;
    setDraft(clamped === 0 && !showZero ? "" : String(clamped));
  };

  const displayed = focused
    ? draft
    : value === 0 && !showZero
      ? ""
      : String(Number.isFinite(value) ? value : 0);

  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={displayed}
      placeholder={placeholder}
      aria-label={ariaLabel}
      disabled={disabled}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onChange={handleChange}
      className={className}
    />
  );
};
