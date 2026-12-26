import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  error,
  required = true
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-2">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-[#35362f]">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-12 w-full rounded-lg border bg-white px-3.5 pr-12 text-[0.95rem] text-[#24251f] placeholder:text-[#a3a197] transition-colors ${
            error ? "border-[#b85448]" : "border-[#e8e6df] hover:border-[#c9c8be] focus:border-[#75866a]"
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center text-[#77776e] hover:text-[#24251f]"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <p id={`${id}-error`} className="text-xs text-[#a43f35]">{error}</p>}
    </div>
  );
}
