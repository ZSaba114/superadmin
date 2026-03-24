"use client";

import {
  useState,
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import { createPortal } from "react-dom";
import Datepicker from "tailwind-datepicker-react";
import { Calendar } from "lucide-react";

export interface DatePickerFieldTheme {
  input?: string;
  inputIcon?: string;
  inputPlaceholder?: string;
  inputFocus?: string;
  inputError?: string;
  inputDisabled?: string;
  background?: string;
  container?: string;
  border?: string;
  shadow?: string;
  rounded?: string;
  header?: string;
  headerTitle?: string;
  headerButton?: string;
  headerButtonHover?: string;
  headerButtonDisabled?: string;
  prevIcon?: string;
  nextIcon?: string;
  iconHover?: string;
  iconDisabled?: string;
  grid?: string;
  weekDays?: string;
  weekDayText?: string;
  dayCell?: string;
  dayText?: string;
  dayHover?: string;
  daySelected?: string;
  dayToday?: string;
  dayDisabled?: string;
  dayInRange?: string;
  monthCell?: string;
  monthText?: string;
  monthHover?: string;
  monthSelected?: string;
  yearCell?: string;
  yearText?: string;
  yearHover?: string;
  yearSelected?: string;
  todayBtn?: string;
  todayBtnHover?: string;
  todayBtnDisabled?: string;
  clearBtn?: string;
  clearBtnHover?: string;
  clearBtnDisabled?: string;
  text?: string;
  textPrimary?: string;
  textSecondary?: string;
  textDisabled?: string;
  font?: string;
  fontSize?: string;
  transition?: string;
  transitionDuration?: string;
}

export interface DatePickerFieldProps {
  value?: Date | null;
  onChange?: (date: Date | null) => void;
  id?: string;
  name?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: Date[];
  showTodayButton?: boolean;
  showClearButton?: boolean;
  todayButtonText?: string;
  clearButtonText?: string;
  autoHide?: boolean;
  language?: string;
  weekDays?: string[];
  inputDateFormat?: {
    day?: "numeric" | "2-digit";
    month?: "numeric" | "2-digit" | "long" | "short" | "narrow";
    year?: "numeric" | "2-digit";
  };
  position?: "top" | "bottom";
  offset?: string;
  zIndex?: string;
  theme?: DatePickerFieldTheme;
  icons?: {
    input?: React.ReactNode;
    prev?: React.ReactNode;
    next?: React.ReactNode;
  };
  customInput?: React.ReactNode;
  error?: string;
  containerClassName?: string;
  usePortal?: boolean;
  // Positioning configuration
  calendarOffset?: number; // pixels gap between input and calendar
  forcePosition?: "top" | "bottom" | "auto"; // force specific position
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
      inputDateFormat = { day: "numeric", month: "long", year: "numeric" },
      zIndex = "9999",
      theme = {},
      icons = {},
      error,
      containerClassName = "",
      usePortal = false,
      calendarOffset = 8, // default 8px gap
      forcePosition = "auto", // default auto positioning
    },
    ref,
  ) => {
    const [show, setShow] = useState(false);
    const [internalValue, setInternalValue] = useState<Date | null>(
      value || null,
    );
    const [portalStyle, setPortalStyle] = useState<React.CSSProperties>({});
    const [isMounted, setIsMounted] = useState(false);

    const wrapperRef = useRef<HTMLDivElement>(null);
    const portalRef = useRef<HTMLDivElement>(null);

    const fieldId = useRef(
      id || `datepicker-${Math.random().toString(36).substr(2, 9)}`,
    ).current;

    useEffect(() => {
      setIsMounted(true);
    }, []);
    useEffect(() => {
      setInternalValue(value || null);
    }, [value]);

    const computePortalPosition = () => {
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      const calendarHeight = 360;
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;

      let placeAbove: boolean;

      if (forcePosition === "top") {
        placeAbove = true;
      } else if (forcePosition === "bottom") {
        placeAbove = false;
      } else {
        // Auto positioning (original logic)
        placeAbove =
          spaceBelow < calendarHeight + calendarOffset &&
          spaceAbove > calendarHeight + calendarOffset;
      }

      setPortalStyle({
        position: "fixed",
        zIndex: parseInt(zIndex) || 9999,
        left: rect.left,
        width: rect.width,
        pointerEvents: "auto",
        ...(placeAbove
          ? { bottom: window.innerHeight - rect.top + calendarOffset }
          : { top: rect.bottom + calendarOffset }),
      });
    };

    useEffect(() => {
      if (!show || !usePortal) return;
      computePortalPosition();
      window.addEventListener("resize", computePortalPosition);
      window.addEventListener("scroll", computePortalPosition, true);
      return () => {
        window.removeEventListener("resize", computePortalPosition);
        window.removeEventListener("scroll", computePortalPosition, true);
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [show, usePortal]);

    useEffect(() => {
      if (!show || !usePortal) return;

      // Simple handler to prevent modal from closing when clicking inside calendar
      const handleCaptureMouseDown = (e: MouseEvent) => {
        const target = e.target as Node;
        const insidePortal = portalRef.current?.contains(target) ?? false;
        const insideWrapper = wrapperRef.current?.contains(target) ?? false;

        if (insidePortal || insideWrapper) {
          e.stopImmediatePropagation();
        }
      };

      document.addEventListener("mousedown", handleCaptureMouseDown, true);
      return () => {
        document.removeEventListener("mousedown", handleCaptureMouseDown, true);
      };
    }, [show, usePortal]);

    // ─── Theme ────────────────────────────────────────────────────────────────
    const defaultTheme: DatePickerFieldTheme = {
      input:
        "w-full pl-10 pr-4 py-3 border rounded-lg text-sm bg-white text-gray-700 placeholder-gray-400 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-150",
      inputIcon: "text-gray-400",
      inputError: "border-red-500 focus:ring-red-500 focus:border-red-500",
      inputDisabled: "opacity-50 cursor-not-allowed bg-gray-50",
      background: "bg-white",
      border: "border border-gray-200",
      shadow: "shadow-lg",
      rounded: "rounded-lg",
      container: "relative",
      header:
        "flex items-center justify-between px-4 py-3 border-b border-gray-100",
      headerTitle: "text-lg font-semibold text-gray-900",
      headerButton: "p-1 rounded-md hover:bg-gray-100",
      headerButtonHover: "hover:bg-gray-100",
      headerButtonDisabled: "text-gray-300 cursor-not-allowed",
      prevIcon: "text-gray-600",
      nextIcon: "text-gray-600",
      iconHover: "hover:text-primary-500",
      iconDisabled: "text-gray-300",
      grid: "grid grid-cols-7 gap-1",
      weekDays: "text-center text-xs font-medium text-gray-500 py-2",
      weekDayText: "text-xs",
      dayCell: "relative p-1 text-center cursor-pointer",
      dayText: "text-sm",
      dayHover: "hover:bg-primary-50 hover:text-primary-700",
      daySelected: "bg-primary-500 text-white hover:bg-primary-600 rounded-lg",
      dayToday: "bg-primary-100 text-primary-700 font-semibold rounded-lg",
      dayDisabled: "text-gray-300 cursor-not-allowed line-through",
      dayInRange: "bg-primary-50 text-primary-700",
      monthCell: "p-2 text-center cursor-pointer rounded-lg",
      monthText: "text-sm font-medium",
      monthHover: "hover:bg-gray-100",
      monthSelected: "bg-primary-500 text-white",
      yearCell: "p-2 text-center cursor-pointer rounded-lg",
      yearText: "text-sm font-medium",
      yearHover: "hover:bg-gray-100",
      yearSelected: "bg-primary-500 text-white",
      todayBtn:
        "px-3 py-1 text-sm font-medium rounded-md transition-colors duration-150",
      todayBtnHover: "hover:bg-primary-600",
      todayBtnDisabled: "opacity-50 cursor-not-allowed",
      clearBtn:
        "px-3 py-1 text-sm text-gray-500 hover:text-red-500 transition-colors duration-150",
      clearBtnHover: "hover:text-red-500",
      clearBtnDisabled: "opacity-50 cursor-not-allowed",
      text: "text-gray-700",
      textPrimary: "text-gray-900",
      textSecondary: "text-gray-600",
      textDisabled: "text-gray-300",
      font: "font-sans",
      fontSize: "text-sm",
      transition: "transition-colors",
      transitionDuration: "duration-150",
    };

    const mergedTheme = { ...defaultTheme, ...theme };

    const datepickerTheme = {
      background: `${mergedTheme.background} ${mergedTheme.border} ${mergedTheme.shadow} ${mergedTheme.rounded}`,
      container: mergedTheme.container || "relative",
      todayBtn: showTodayButton
        ? `${mergedTheme.todayBtn || ""} bg-primary-500 text-white hover:bg-primary-600`
        : "",
      clearBtn: showClearButton ? mergedTheme.clearBtn || "" : "",
      icons: `${mergedTheme.prevIcon} ${mergedTheme.nextIcon} ${mergedTheme.iconHover} ${mergedTheme.iconDisabled}`,
      text: mergedTheme.text || "text-gray-700",
      disabledText: mergedTheme.textDisabled || "text-gray-300",
      input: "",
      inputIcon: "",
      selected: mergedTheme.daySelected || "bg-primary-500 text-white",
      // Grid layout for calendar
      grid: mergedTheme.grid || "grid grid-cols-7 gap-1",
      weekDays:
        mergedTheme.weekDays ||
        "text-center text-xs font-medium text-gray-500 py-2",
      dayCell: mergedTheme.dayCell || "relative p-1 text-center cursor-pointer",
      dayText: mergedTheme.dayText || "text-sm",
      dayHover:
        mergedTheme.dayHover || "hover:bg-primary-50 hover:text-primary-700",
      daySelected:
        mergedTheme.daySelected ||
        "bg-primary-500 text-white hover:bg-primary-600 rounded-lg",
      dayToday:
        mergedTheme.dayToday ||
        "bg-primary-100 text-primary-700 font-semibold rounded-lg",
      dayDisabled:
        mergedTheme.dayDisabled ||
        "text-gray-300 cursor-not-allowed line-through",
      header:
        mergedTheme.header ||
        "flex items-center justify-between px-4 py-3 border-b border-gray-100",
      headerTitle:
        mergedTheme.headerTitle || "text-lg font-semibold text-gray-900",
      headerButton:
        mergedTheme.headerButton || "p-1 rounded-md hover:bg-gray-100",
      prevIcon: mergedTheme.prevIcon || "text-gray-600",
      nextIcon: mergedTheme.nextIcon || "text-gray-600",
    };

    // ─── Icons ────────────────────────────────────────────────────────────────
    const prevIcon = icons.prev || (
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
    );
    const nextIcon = icons.next || (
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
    );
    const inputIcon = icons.input || (
      <Calendar className={`w-4 h-4 ${mergedTheme.inputIcon}`} />
    );

    // ─── Handlers ─────────────────────────────────────────────────────────────
    const handleChange = (date: Date) => {
      // Check if this is a real date selection (not navigation)
      // The library fires onChange for navigation too, but we only want to close on actual date selection
      const previousValue = internalValue;
      setInternalValue(date);
      onChange?.(date);

      // Only close if autoHide is true AND the date actually changed (indicating a date selection, not navigation)
      if (
        autoHide &&
        (!previousValue || previousValue.getTime() !== date.getTime())
      ) {
        setShow(false);
      }
    };

    const handleLibrarySetShow = (state: boolean) => {
      if (usePortal) {
        // Never let the library close — we manage it entirely ourselves.
        if (state === true) setShow(true);
        return;
      }
      setShow(state);
    };

    const toggleShow = () => {
      if (disabled || readOnly) return;
      setShow((prev) => !prev);
    };

    const formatDisplayValue = () => {
      if (!internalValue) return "";
      return internalValue.toLocaleDateString(language, {
        day: inputDateFormat.day,
        month: inputDateFormat.month,
        year: inputDateFormat.year,
      });
    };

    // ─── Imperative handle ────────────────────────────────────────────────────
    useImperativeHandle(ref, () => ({
      focus: () =>
        (document.getElementById(fieldId) as HTMLInputElement)?.focus(),
      blur: () =>
        (document.getElementById(fieldId) as HTMLInputElement)?.blur(),
      show: () => setShow(true),
      hide: () => setShow(false),
      getValue: () => internalValue,
      setValue: (date: Date | null) => {
        setInternalValue(date);
        onChange?.(date);
      },
    }));

    // ─── Options ──────────────────────────────────────────────────────────────
    const datepickerOptions = {
      autoHide: usePortal ? false : autoHide,
      todayBtn: showTodayButton,
      todayBtnText: todayButtonText,
      clearBtn: showClearButton,
      clearBtnText: clearButtonText,
      maxDate: maxDate || new Date(),
      minDate: minDate || new Date("1900-01-01"),
      defaultDate: internalValue || undefined,
      theme: datepickerTheme,
      icons: {
        prev: (): React.ReactElement => prevIcon as React.ReactElement,
        next: (): React.ReactElement => nextIcon as React.ReactElement,
      },
      // !static overrides "absolute", !pt-0 overrides "pt-2 top-10" so the
      // calendar renders flush at the top of our portal's relative wrapper.
      datepickerClassNames: usePortal ? "!static !pt-0" : "top-12",
      language,
      disabledDates,
      weekDays,
      inputNameProp: name,
      inputIdProp: `${fieldId}-lib`,
      inputPlaceholderProp: placeholder,
      inputDateFormatProp: inputDateFormat,
    };

    const calendarWidget = (
      <Datepicker
        options={datepickerOptions}
        onChange={handleChange}
        show={usePortal ? true : show}
        setShow={handleLibrarySetShow}
      >
        <div style={{ display: "none" }} aria-hidden="true" />
      </Datepicker>
    );

    return (
      <div className={`space-y-2 ${containerClassName}`} ref={wrapperRef}>
        {/* Visible input */}
        <div className="relative cursor-pointer" onClick={toggleShow}>
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            {inputIcon}
          </div>
          <input
            type="text"
            id={fieldId}
            name={name}
            readOnly
            placeholder={placeholder}
            value={formatDisplayValue()}
            disabled={disabled}
            required={required}
            className={`${mergedTheme.input} ${
              error ? mergedTheme.inputError : "border-gray-300"
            } ${disabled ? mergedTheme.inputDisabled : ""}`}
            aria-required={required}
            aria-invalid={!!error}
            aria-describedby={error ? `${fieldId}-error` : undefined}
            aria-haspopup="dialog"
            aria-expanded={show}
          />
        </div>

        {/* Portal calendar */}
        {show &&
          isMounted &&
          (usePortal
            ? createPortal(
                <div ref={portalRef} style={portalStyle}>
                  <div style={{ position: "relative" }}>{calendarWidget}</div>
                </div>,
                document.body,
              )
            : calendarWidget)}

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
