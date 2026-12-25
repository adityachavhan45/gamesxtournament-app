import { useState, type ReactNode } from "react";
import { Pressable, TextInput, View, type TextInputProps } from "react-native";
import { Check, ChevronDown } from "lucide-react-native";
import { alpha, colors, fonts, radius } from "@/theme";
import { Sheet } from "./Sheet";
import { Txt } from "./Txt";

function Label({ label, required }: { label: string; required?: boolean }) {
  return (
    <Txt size={13} weight="medium" style={{ marginBottom: 6 }}>
      {label}
      {required ? <Txt color="danger"> *</Txt> : null}
    </Txt>
  );
}

function Help({ hint, error }: { hint?: string; error?: string }) {
  if (error)
    return (
      <Txt size={12} color="danger" accessibilityRole="alert" style={{ marginTop: 4 }}>
        {error}
      </Txt>
    );
  if (hint)
    return (
      <Txt size={12} color="muted" style={{ marginTop: 4 }}>
        {hint}
      </Txt>
    );
  return null;
}

export interface InputProps extends Omit<TextInputProps, "style"> {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  /** Fixed text before the value, e.g. "₹" or "+91". */
  leading?: string;
  disabled?: boolean;
}

export function Input({ label, required, hint, error, leading, disabled, multiline, ...rest }: InputProps) {
  const [focused, setFocused] = useState(false);
  const border = error ? colors.danger : focused ? alpha(colors.primary, 0.6) : colors.border;
  return (
    <View>
      <Label label={label} required={required} />
      <View style={{ flexDirection: "row", alignItems: multiline ? "flex-start" : "center", borderWidth: 1, borderColor: border, borderRadius: radius.md, backgroundColor: disabled ? colors.surface2 : colors.bg, paddingHorizontal: 12, opacity: disabled ? 0.7 : 1 }}>
        {leading ? (
          <Txt color="muted" style={{ marginRight: 6 }}>
            {leading}
          </Txt>
        ) : null}
        <TextInput
          editable={!disabled}
          multiline={multiline}
          placeholderTextColor={alpha(colors.muted, 0.6)}
          selectionColor={colors.primary}
          accessibilityLabel={label}
          {...rest}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          style={{ flex: 1, minHeight: multiline ? 120 : 46, paddingVertical: multiline ? 12 : 0, color: colors.fg, fontFamily: fonts.regular, fontSize: 16, textAlignVertical: multiline ? "top" : "center" }}
        />
      </View>
      <Help hint={hint} error={error} />
    </View>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

/** Tap to open a bottom sheet with the options (the website's <select>). */
export function Select({
  label,
  value,
  onChange,
  options,
  placeholder,
  required,
  error,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: SelectOption[];
  placeholder?: string;
  required?: boolean;
  error?: string;
  hint?: string;
}) {
  const [open, setOpen] = useState(false);
  const all: SelectOption[] = placeholder ? [{ value: "", label: placeholder }, ...options] : options;
  const current = all.find((o) => o.value === value);
  return (
    <View style={{ flex: 1 }}>
      <Label label={label} required={required} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current?.label ?? placeholder ?? ""}`}
        onPress={() => setOpen(true)}
        style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6, minHeight: 46, borderWidth: 1, borderColor: error ? colors.danger : colors.border, borderRadius: radius.md, backgroundColor: colors.bg, paddingHorizontal: 12 }}
      >
        <Txt numberOfLines={1} color={current && current.value !== "" ? "fg" : "muted"} style={{ flexShrink: 1 }}>
          {current?.label ?? placeholder ?? "Select"}
        </Txt>
        <ChevronDown size={18} color={colors.muted} />
      </Pressable>
      <Help hint={hint} error={error} />
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        <View style={{ gap: 4 }}>
          {all.map((o) => {
            const active = o.value === value;
            return (
              <Pressable
                key={o.value || "_all"}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
                style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingVertical: 14, borderRadius: radius.md, backgroundColor: active ? alpha(colors.primary, 0.12) : pressed ? colors.surface2 : "transparent" })}
              >
                <Txt weight={active ? "semibold" : "regular"} color={active ? "primary" : "fg"}>
                  {o.label}
                </Txt>
                {active ? <Check size={18} color={colors.primary} /> : null}
              </Pressable>
            );
          })}
        </View>
      </Sheet>
    </View>
  );
}

/** Group box with a title (the website's <fieldset><legend>). */
export function Fieldset({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <View style={{ gap: 12, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: 12 }}>
      <Txt size={14} weight="semibold">
        {legend}
      </Txt>
      {children}
    </View>
  );
}
