import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import ReportCard, { SEVERITIES } from '../components/ReportCard.jsx';

export default function ReportsPage({ onNew }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setReports(await api.getReports());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = filter === 'all' ? reports : reports.filter((r) => r.severity === filter);

  return (
    <section>
      <div className="page-header">
        <div>
          <h2>Reportes de fugas</h2>
          <p className="muted">{loading ? 'Cargando…' : `${visible.length} de ${reports.length} reportes`}</p>
        </div>
        <div className="actions">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filtrar por severidad">
            <option value="all">Todas las severidades</option>
            {Object.entries(SEVERITIES).map(([value, { label }]) => (
              <option key={value} value={value}>
                Severidad {label.toLowerCase()}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-ghost" onClick={load} disabled={loading}>
            Actualizar
          </button>
          <button type="button" className="btn btn-primary" onClick={onNew}>
            Reportar fuga
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}{' '}
          <button type="button" className="link" onClick={load}>
            Reintentar
          </button>
        </div>
      )}

      {loading && reports.length === 0 && (
        <div className="grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card skeleton" />
          ))}
        </div>
      )}

      {!loading && !error && visible.length === 0 && (
        <div className="empty">
          <p>Todavía no hay reportes{filter !== 'all' ? ' con esa severidad' : ''}.</p>
          <button type="button" className="btn btn-primary" onClick={onNew}>
            Levantar el primer reporte
          </button>
        </div>
      )}

      {visible.length > 0 && (
        <div className="grid">
          {visible.map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
        </div>
      )}
    </section>
  );
}
