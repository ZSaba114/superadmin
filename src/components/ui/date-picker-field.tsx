"use client";

import { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import Datepicker from "tailwind-datepicker-react";
import { Calendar } from "lucide-react";

export interface DatePickerFieldTheme {
  // Input field styling
  input?: string;
  inputIcon?: string;
  inputPlaceholder?: string;
  inputFocus?: string;
  inputError?: string;
  inputDisabled?: string;

  // Calendar container styling
  background?: string;
  container?: string;
  border?: string;
  shadow?: string;
  rounded?: string;

  // Calendar header styling
  header?: string;
  headerTitle?: string;
  headerButton?: string;
  headerButtonHover?: string;
  headerButtonDisabled?: string;

  // Calendar navigation icons
  prevIcon?: string;
  nextIcon?: string;
  iconHover?: string;
  iconDisabled?: string;

  // Calendar grid styling
  grid?: string;
  weekDays?: string;
  weekDayText?: string;

  // Calendar day cells
  dayCell?: string;
  dayText?: string;
  dayHover?: string;
  daySelected?: string;
  dayToday?: string;
  dayDisabled?: string;
  dayInRange?: string;

  // Month/Year picker styling
  monthCell?: string;
  monthText?: string;
  monthHover?: string;
  monthSelected?: string;
  yearCell?: string;
  yearText?: string;
  yearHover?: string;
  yearSelected?: string;

  // Footer buttons styling
  todayBtn?: string;
  todayBtnHover?: string;
  todayBtnDisabled?: string;
  clearBtn?: string;
  clearBtnHover?: string;
  clearBtnDisabled?: string;

  // Text and fonts
  text?: string;
  textPrimary?: string;
  textSecondary?: string;
  textDisabled?: string;
  font?: string;
  fontSize?: string;

  // Transitions and animations
  transition?: string;
  transitionDuration?: string;
}

export interface DatePickerFieldProps {
  // Value and change handlers
  value?: Date | null;
  onChange?: (date: Date | null) => void;

  // Basic props
  id?: string;
  name?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;

  // Date restrictions
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];

  // Display options
  showTodayButton?: boolean;
  showClearButton?: boolean;
  todayButtonText?: string;
  clearButtonText?: string;
  autoHide?: boolean;

  // Localization
  language?: string;
  weekDays?: string[];
  inputDateFormat?: {
    day?: "numeric" | "2-digit";
    month?: "numeric" | "2-digit" | "long" | "short" | "narrow";
    year?: "numeric" | "2-digit";
  };

  // Positioning
  position?: "top" | "bottom";
  offset?: string;
  zIndex?: string;

  // Complete theme customization
  theme?: DatePickerFieldTheme;

  // Custom icons
  icons?: {
    input?: React.ReactNode;
    prev?: React.ReactNode;
    next?: React.ReactNode;
  };

  // Custom components
  customInput?: React.ReactNode;

  // Error state
  error?: string;

  // Container styling
  containerClassName?: string;
}

export interface DatePickerFieldRef {
  focus: () => void;
  blur: () => void;
  show: () => void;
  hide: () => void;
  getValue: () => Date | null;
  setValue: (date: Date | null) => void;
}

const DatePickerField = forwardRef<DatePickerFieldRef, DatePickerFieldProps>(
  (
    {
      value,
      onChange,
      id,
      name,
      placeholder = "Select a date",
      disabled = false,
      required = false,
      readOnly = false,
      minDate,
      maxDate,
      disabledDates = [],
      showTodayButton = false,
      showClearButton = true,
      todayButtonText = "Today",
      clearButtonText = "Clear",
      autoHide = true,
      language = "en",
      weekDays = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
      inputDateFormat = {
        day: "numeric",
        month: "long",
        year: "numeric",
      },
      position = "bottom",
      offset = "12",
      zIndex = "9999",
      theme = {},
      icons = {},
      customInput,
      error,
      containerClassName = "",
    },
    ref,
  ) => {
    const [show, setShow] = useState(false);
    const [internalValue, setInternalValue] = useState<Date | null>(
      value || null,
    );
    const fieldId =
      id || `datepicker-${Math.random().toString(36).substr(2, 9)}`;

    // Sync external value with internal state
    useEffect(() => {
      setInternalValue(value || null);
    }, [value]);

    // Default theme with complete customization options
    const defaultTheme: DatePickerFieldTheme = {
      // Input field
      input:
        "w-full pl-10 pr-4 py-3 border rounded-lg text-sm bg-white text-gray-700 placeholder-gray-400 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-150",
      inputIcon: "text-gray-400",
      inputPlaceholder: "placeholder-gray-400",
      inputFocus: "focus:ring-primary-500 focus:border-primary-500",
      inputError: "border-red-500 focus:ring-red-500 focus:border-red-500",
      inputDisabled: "opacity-50 cursor-not-allowed bg-gray-50",

      // Calendar container
      background: "bg-white",
      container: "relative",
      border: "border border-gray-200",
      shadow: "shadow-lg",
      rounded: "rounded-lg",

      // Header
      header:
        "flex items-center justify-between px-4 py-3 border-b border-gray-100",
      headerTitle: "text-sm font-semibold text-gray-900",
      headerButton: "p-1 rounded-md hover:bg-gray-100 transition-colors",
      headerButtonHover: "hover:bg-gray-100",
      headerButtonDisabled: "opacity-50 cursor-not-allowed",

      // Icons
      prevIcon: "text-gray-600",
      nextIcon: "text-gray-600",
      iconHover: "hover:text-primary-500",
      iconDisabled: "text-gray-300",

      // Grid
      grid: "grid grid-cols-7 gap-1",
      weekDays: "text-center text-xs font-medium text-gray-500 py-2",
      weekDayText: "text-xs",

      // Day cells
      dayCell:
        "aspect-square flex items-center justify-center rounded-lg text-sm cursor-pointer transition-colors duration-150",
      dayText: "text-gray-700",
      dayHover: "hover:bg-primary-50 hover:text-primary-700",
      daySelected: "bg-primary-500 text-white hover:bg-primary-600",
      dayToday: "bg-primary-100 text-primary-700 font-semibold",
      dayDisabled: "text-gray-300 cursor-not-allowed line-through",
      dayInRange: "bg-primary-50 text-primary-700",

      // Month/Year picker
      monthCell:
        "py-2 px-3 rounded-lg text-sm font-medium cursor-pointer transition-colors duration-150",
      monthText: "text-gray-700",
      monthHover: "hover:bg-gray-100",
      monthSelected: "bg-primary-500 text-white",
      yearCell:
        "py-2 px-3 rounded-lg text-sm font-medium cursor-pointer transition-colors duration-150",
      yearText: "text-gray-700",
      yearHover: "hover:bg-gray-100",
      yearSelected: "bg-primary-500 text-white",

      // Footer buttons
      todayBtn:
        "px-3 py-1 text-sm font-medium rounded-md transition-colors duration-150",
      todayBtnHover: "hover:bg-primary-600",
      todayBtnDisabled: "opacity-50 cursor-not-allowed",
      clearBtn:
        "px-3 py-1 text-sm text-gray-500 hover:text-red-500 transition-colors duration-150",
      clearBtnHover: "hover:text-red-500",
      clearBtnDisabled: "opacity-50 cursor-not-allowed",

      // Text and fonts
      text: "text-gray-700",
      textPrimary: "text-primary-600",
      textSecondary: "text-gray-500",
      textDisabled: "text-gray-300",
      font: "font-sans",
      fontSize: "text-sm",

      // Transitions
      transition: "transition-colors duration-150",
      transitionDuration: "duration-150",
    };

    // Merge default theme with custom theme
    const mergedTheme = { ...defaultTheme, ...theme };

    // Build complete theme object for datepicker
    const datepickerTheme = {
      background: `${mergedTheme.background} ${mergedTheme.border} ${mergedTheme.shadow} ${mergedTheme.rounded}`,
      todayBtn: showTodayButton
        ? `${mergedTheme.todayBtn} ${mergedTheme.todayBtnHover} ${mergedTheme.todayBtnDisabled} bg-primary-500 text-white hover:bg-primary-600`
        : "",
      clearBtn: showClearButton
        ? `${mergedTheme.clearBtn} ${mergedTheme.clearBtnHover} ${mergedTheme.clearBtnDisabled}`
        : "",
      icons: `${mergedTheme.prevIcon} ${mergedTheme.nextIcon} ${mergedTheme.iconHover} ${mergedTheme.iconDisabled}`,
      text: mergedTheme.text || "text-gray-700",
      disabledText: mergedTheme.textDisabled || "text-gray-300",
      input: `${mergedTheme.input} ${error ? mergedTheme.inputError : ""} ${disabled ? mergedTheme.inputDisabled : ""}`,
      inputIcon: mergedTheme.inputIcon || "text-gray-400",
      selected: mergedTheme.daySelected || "bg-primary-500 text-white",
    };

    // Handle date change
    const handleChange = (date: Date) => {
      setInternalValue(date);
      onChange?.(date);
      if (autoHide) {
        setShow(false);
      }
    };

    // Handle show/hide
    const handleShow = (state: boolean) => {
      setShow(state);
    };

    // Format display value
    const formatDisplayValue = () => {
      if (!internalValue) return "";
      return internalValue.toLocaleDateString(language, {
        day: inputDateFormat.day,
        month: inputDateFormat.month,
        year: inputDateFormat.year,
      });
    };

    // Imperative methods
    useImperativeHandle(ref, () => ({
      focus: () => {
        const input = document.getElementById(fieldId) as HTMLInputElement;
        input?.focus();
      },
      blur: () => {
        const input = document.getElementById(fieldId) as HTMLInputElement;
        input?.blur();
      },
      show: () => setShow(true),
      hide: () => setShow(false),
      getValue: () => internalValue,
      setValue: (date: Date | null) => {
        setInternalValue(date);
        onChange?.(date);
      },
    }));

    // Default icons
    const defaultIcons = {
      input: <Calendar className={`w-4 h-4 ${mergedTheme.inputIcon}`} />,
      prev: (
        <svg
          className={`w-4 h-4 ${mergedTheme.prevIcon}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
      ),
      next: (
        <svg
          className={`w-4 h-4 ${mergedTheme.nextIcon}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      ),
    };

    const mergedIcons = {
      ...defaultIcons,
      ...icons,
      prev: icons.prev || defaultIcons.prev,
      next: icons.next || defaultIcons.next,
    };

    // Datepicker options
    const datepickerOptions = {
      autoHide,
      todayBtn: showTodayButton,
      todayBtnText: todayButtonText,
      clearBtn: showClearButton,
      clearBtnText: clearButtonText,
      maxDate: maxDate || new Date(),
      minDate: minDate || new Date("1900-01-01"),
      defaultDate: internalValue || undefined,
      theme: datepickerTheme,
      icons: {
        prev: (): React.ReactElement => mergedIcons.prev as React.ReactElement,
        next: (): React.ReactElement => mergedIcons.next as React.ReactElement,
      },
      datepickerClassNames: `${position}-${offset} z-[${zIndex}]`,
      language,
      disabledDates,
      weekDays,
      inputNameProp: name,
      inputIdProp: fieldId,
      inputPlaceholderProp: placeholder,
      inputDateFormatProp: inputDateFormat,
    };

    // Custom input component
    const renderCustomInput = () => {
      if (customInput) {
        return customInput;
      }

      return (
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            {mergedIcons.input}
          </div>
          <input
            type="text"
            id={fieldId}
            name={name}
            readOnly
            placeholder={placeholder}
            value={formatDisplayValue()}
            onFocus={() => !readOnly && !disabled && setShow(true)}
            disabled={disabled}
            required={required}
            className={mergedTheme.input}
            aria-required={required}
            aria-invalid={!!error}
            aria-describedby={error ? `${fieldId}-error` : undefined}
          />
        </div>
      );
    };

    return (
      <div className={`space-y-2 ${containerClassName}`}>
        <Datepicker
          options={datepickerOptions}
          onChange={handleChange}
          show={show}
          setShow={handleShow}
        >
          {renderCustomInput()}
        </Datepicker>

        {error && (
          <p
            id={`${fieldId}-error`}
            className="text-sm text-red-500"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  },
);

DatePickerField.displayName = "DatePickerField";

export default DatePickerField;
