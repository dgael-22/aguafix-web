import { useState } from 'react';

export const SEVERITIES = {
  low: { label: 'Baja', className: 'badge-low' },
  medium: { label: 'Media', className: 'badge-medium' },
  high: { label: 'Alta', className: 'badge-high' },
};

const dateFormat = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' });

export default function ReportCard({ report }) {
  const [imageFailed, setImageFailed] = useState(false);
  const severity = SEVERITIES[report.severity] ?? { label: report.severity, className: '' };

  return (
    <article className="card">
      <div className="card-media">
        {report.photoUrl && !imageFailed ? (
          <img src={report.photoUrl} alt={`Foto de la fuga en ${report.address}`} loading="lazy" onError={() => setImageFailed(true)} />
        ) : (
          <div className="card-media-empty">Sin imagen disponible</div>
        )}
        <span className={`badge ${severity.className}`}>Severidad {severity.label.toLowerCase()}</span>
      </div>
      <div className="card-body">
        <div className="card-meta">
          <span>#{report.id}</span>
          <span className={report.isResolved ? 'status status-done' : 'status status-open'}>
            {report.isResolved ? 'Resuelto' : 'Pendiente'}
          </span>
        </div>
        <h3 className="card-title">{report.address}</h3>
        <p className="card-text">{report.description}</p>
        <dl className="card-details">
          <div>
            <dt>Teléfono</dt>
            <dd>{report.reporterPhone}</dd>
          </div>
          <div>
            <dt>Reportó</dt>
            <dd>{report.reportedBy?.name ?? 'Anónimo'}</dd>
          </div>
          <div>
            <dt>Fecha</dt>
            <dd>{dateFormat.format(new Date(report.createdAt))}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
