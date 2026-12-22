"use client";

import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

interface PasswordInputProps {
  name: string;
  autoComplete?: string;
  minLength?: number;
  maxLength?: number;
  required?: boolean;
  placeholder?: string;
}

export function PasswordInput({
  name,
  autoComplete,
  minLength,
  maxLength = 200,
  required = true,
  placeholder,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const t = useTranslations("settings");

  return (
    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        name={name}
        autoComplete={autoComplete}
        minLength={minLength}
        maxLength={maxLength}
        required={required}
        placeholder={placeholder}
        className="input pe-10"
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? t("hidePassword") : t("showPassword")}
        className="absolute inset-y-0 end-0 grid w-10 cursor-pointer place-items-center text-muted hover:text-white"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}
