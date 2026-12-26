export default function Input({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  required = true,
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-300">{label}</span>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className="w-full rounded-xl border border-white/10 bg-[#0B1220]/80 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-[#B7F34A]/70 focus:ring-2 focus:ring-[#B7F34A]/10"
      />
    </label>
  );
}
