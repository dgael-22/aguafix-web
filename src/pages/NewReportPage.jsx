import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { SEVERITIES } from '../components/ReportCard.jsx';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const EMPTY = { address: '', description: '', severity: 'medium', reporterPhone: '' };

export default function NewReportPage({ onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [created, setCreated] = useState(null);

  // Libera la URL temporal de la vista previa
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  function handlePhoto(event) {
    const file = event.target.files?.[0] ?? null;
    setError(null);
    if (file && !ALLOWED_TYPES.includes(file.type)) {
      setError('La foto debe ser JPG, PNG o WEBP.');
      event.target.value = '';
      return;
    }
    if (file && file.size > MAX_BYTES) {
      setError('La foto no puede pesar más de 5 MB.');
      event.target.value = '';
      return;
    }
    setPhoto(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    if (!photo) {
      setError('Agrega una foto de la fuga.');
      return;
    }

    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value.trim()));
    data.append('photo', photo);

    setSaving(true);
    try {
      const report = await api.createReport(data);
      setCreated(report);
      setForm(EMPTY);
      setPhoto(null);
      setPreview(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (created) {
    return (
      <section className="narrow">
        <div className="success">
          <h2>Reporte #{created.id} enviado</h2>
          <p>La foto se guardó y la cuadrilla de mantenimiento recibió el aviso por correo.</p>
          {created.photoUrl && <img src={created.photoUrl} alt="Foto enviada" className="success-photo" />}
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={onCreated}>
              Ver todos los reportes
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setCreated(null)}>
              Levantar otro reporte
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="narrow">
      <div className="page-header">
        <div>
          <h2>Reportar una fuga</h2>
          <p className="muted">Todos los campos son obligatorios.</p>
        </div>
      </div>

      <form className="form panel" onSubmit={handleSubmit}>
        <label className="field">
          <span>Dirección o referencia</span>
          <input type="text" value={form.address} onChange={update('address')} required maxLength={255} placeholder="Av. Juárez 45, esquina con Hidalgo" />
        </label>

        <label className="field">
          <span>Descripción</span>
          <textarea value={form.description} onChange={update('description')} required maxLength={2000} rows={4} placeholder="¿Qué ves? ¿Desde cuándo?" />
        </label>

        <div className="field-row">
          <label className="field">
            <span>Severidad</span>
            <select value={form.severity} onChange={update('severity')} required>
              {Object.entries(SEVERITIES).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Teléfono de contacto</span>
            <input type="tel" value={form.reporterPhone} onChange={update('reporterPhone')} required minLength={7} maxLength={30} placeholder="477 123 4567" />
          </label>
        </div>

        <label className="field">
          <span>Foto de la fuga (JPG, PNG o WEBP, máx. 5 MB)</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhoto} required />
        </label>

        {preview && <img src={preview} alt="Vista previa" className="preview" />}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
          {saving ? <span className="spinner" aria-hidden="true" /> : null}
          {saving ? 'Subiendo foto y enviando…' : 'Enviar reporte'}
        </button>
      </form>
    </section>
  );
}
