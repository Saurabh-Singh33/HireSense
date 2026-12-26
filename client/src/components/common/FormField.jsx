export default function FormField({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  required = true,
  disabled = false
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-[#35362f]">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-12 w-full rounded-lg border bg-white px-3.5 text-[0.95rem] text-[#24251f] placeholder:text-[#a3a197] transition-colors disabled:bg-[#f3f2ed] ${
          error ? "border-[#b85448]" : "border-[#e8e6df] hover:border-[#c9c8be] focus:border-[#75866a]"
        }`}
      />
      {error && <p id={`${id}-error`} className="text-xs text-[#a43f35]">{error}</p>}
    </div>
  );
}
