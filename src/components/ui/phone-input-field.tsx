"use client";

import { useState } from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { Label } from "@/components/ui/label";

interface PhoneInputFieldProps {
  id?: string;
  value: string;
  onChange: (phone: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  containerClassName?: string;
  country?: string;
  preferredCountries?: string[];
  enableSearch?: boolean;
  disableSearchIcon?: boolean;
  countryCodeEditable?: boolean;
  enableLongNumbers?: boolean;
}

export default function PhoneInputField({
  id,
  value,
  onChange,
  placeholder = "Phone number",
  label,
  error,
  disabled = false,
  required = false,
  className = "",
  containerClassName = "",
  country = "us",
  preferredCountries = ["us", "gb", "fr", "de", "es", "it"],
  enableSearch = true,
  disableSearchIcon = true,
  countryCodeEditable = false,
  enableLongNumbers = true,
}: PhoneInputFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  // Generate dynamic styles based on props
  const borderColor = error ? "#ef4444" : isFocused ? "var(--primary, #6366f1)" : "#d1d5db";
  const focusRingColor = error ? "rgba(239,68,68,0.2)" : "rgba(99,102,241,0.2)";

  return (
    <div className={`space-y-2 ${containerClassName}`}>
      {label && (
        <Label
          htmlFor={id}
          className={`text-sm font-medium text-foreground font-body ${
            required ? "flex items-center gap-2" : ""
          }`}
        >
          {label}
          {required && <span aria-hidden="true">*</span>}
        </Label>
      )}
      
      <style>{`
        /* Base container - inherits width from parent */
        .phone-input-wrapper-${id} .react-tel-input {
          width: 100% !important;
        }

        /* The flag/dial-code button */
        .phone-input-wrapper-${id} .react-tel-input .flag-dropdown {
          background-color: transparent;
          border: 1px solid ${borderColor};
          border-right: none;
          border-radius: 0.5rem 0 0 0.5rem;
          padding: 0 8px;
          transition: all 0.15s ease-in-out;
        }
        
        .phone-input-wrapper-${id} .react-tel-input .flag-dropdown:hover,
        .phone-input-wrapper-${id} .react-tel-input .flag-dropdown.open {
          background-color: #f9fafb;
          border-color: ${borderColor};
        }
        
        .phone-input-wrapper-${id} .react-tel-input .selected-flag {
          background: transparent !important;
          border-radius: 0.5rem 0 0 0.5rem;
          padding: 0 6px 0 8px;
          height: 100%;
        }

        /* The text input - inherits custom styles */
        .phone-input-wrapper-${id} .react-tel-input .form-control {
          width: 100% !important;
          height: auto !important;
          padding: 0.75rem 1rem 0.75rem 3.5rem !important;
          font-size: 0.875rem !important;
          line-height: 1.5 !important;
          border: 1px solid ${borderColor} !important;
          border-radius: 0.5rem !important;
          background-color: transparent;
          color: inherit;
          box-shadow: none !important;
          transition: border-color 0.15s, box-shadow 0.15s;
          ${disabled ? 'opacity: 0.5; cursor: not-allowed;' : ''}
        }
        
        .phone-input-wrapper-${id} .react-tel-input .form-control:focus {
          outline: none !important;
          border-color: ${borderColor} !important;
          box-shadow: 0 0 0 2px ${focusRingColor} !important;
        }
        
        .phone-input-wrapper-${id} .react-tel-input .form-control::placeholder {
          color: #9ca3af;
        }

        /* Dropdown */
        .phone-input-wrapper-${id} .react-tel-input .country-list {
          border-radius: 0.5rem;
          border: 1px solid #d1d5db;
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
          background: white;
          max-height: 15rem;
          overflow-y: auto;
          font-size: 0.875rem;
        }
        
        .phone-input-wrapper-${id} .react-tel-input .country-list .country:hover,
        .phone-input-wrapper-${id} .react-tel-input .country-list .country.highlight {
          background-color: #f3f4f6;
        }
        
        .phone-input-wrapper-${id} .react-tel-input .country-list .search {
          padding: 8px;
          background: white;
        }
        
        .phone-input-wrapper-${id} .react-tel-input .country-list .search-box {
          width: 100%;
          padding: 6px 10px;
          margin: 0px;
          border: 1px solid #d1d5db;
          border-radius: 0.375rem;
          font-size: 0.8rem;
        }

        /* Custom className support - allows external styling */
        .phone-input-wrapper-${id} ${className ? className : ''} {
          /* Custom styles will be applied here */
        }
      `}</style>

      <div className={`phone-input-wrapper-${id} ${className}`}>
        <PhoneInput
          country={country}
          value={value}
          onChange={(phone) => {
            onChange(phone);
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          inputProps={{
            placeholder,
            id,
            disabled,
            "aria-required": required,
            "aria-invalid": error ? "true" : "false",
          }}
          disableDropdown={disabled}
          enableLongNumbers={enableLongNumbers}
          countryCodeEditable={countryCodeEditable}
          preferredCountries={preferredCountries}
          enableSearch={enableSearch}
          disableSearchIcon={disableSearchIcon}
        />
      </div>

      {error && (
        <p className="text-sm text-red-500" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
