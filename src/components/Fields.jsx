// A labelled input. Other props, such as `type` and `required`, go to the input itself.
export function TextField({ label, className = '', onChange, ...props }) {
  return (
    <label className={`text-sm text-mute ${className}`}>
      {label}
      <input type="text" className="field" onChange={(e) => onChange(e.target.value)} {...props} />
    </label>
  )
}

export function TextArea({ label, className = '', onChange, ...props }) {
  return (
    <label className={`text-sm text-mute ${className}`}>
      {label}
      <textarea rows={4} className="field" onChange={(e) => onChange(e.target.value)} {...props} />
    </label>
  )
}

// `options` is a list of { value, label }. `emptyLabel` adds a first choice with an empty value.
export function SelectField({ label, options, emptyLabel, className = '', onChange, ...props }) {
  return (
    <label className={`text-sm text-mute ${className}`}>
      {label}
      <select className="field" onChange={(e) => onChange(e.target.value)} {...props}>
        {emptyLabel && <option value="">{emptyLabel}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  )
}
