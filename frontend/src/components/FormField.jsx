export default function FormField({ label, error, className = '', ...props }) {
  return (
    <label className={`form-field ${className}`}>
      <span>{label}</span>
      <input {...props} className={error ? 'input-error' : ''} />
      {error && <small className="field-error">{error}</small>}
    </label>
  )
}
