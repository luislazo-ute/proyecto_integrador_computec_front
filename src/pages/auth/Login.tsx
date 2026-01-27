import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';

function toErrorText(err: any) {
  const msg = err?.response?.data?.message ?? err?.message ?? 'No se pudo iniciar sesión';
  return typeof msg === 'string' ? msg : JSON.stringify(msg);
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/admin';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(username.trim(), password);

      // ✅ limpia campos (y evita que quede el último)
      setUsername('');
      setPassword('');

      navigate(from, { replace: true });
    } catch (err: any) {
      setError(toErrorText(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 440 }}>
      {error && (
        <Alert kind="danger" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <div className="card auth-card border-0">
        <div className="card-body p-4 p-md-5">
          <div className="text-center mb-4">
            <div className="mb-2">
              <img
                src="/assets/logo.png"
                alt="Computec"
                width={72}
                height={72}
                className="computec-logo"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/assets/logo.svg';
                }}
              />
            </div>
            <h1 className="auth-title h3 mb-1">Bienvenido</h1>
            <div className="auth-muted">Gestión de Inventario y Logística UTE</div>
          </div>

          <form onSubmit={onSubmit} className="d-flex flex-column gap-3" autoComplete="off">
            <div>
              <label className="form-label">Usuario</label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-person" />
                </span>
                <input
                  className="form-control"
                  name="username"
                  placeholder="ID de empleado o correo"
                  autoComplete="off"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <div className="d-flex align-items-center justify-content-between">
                <label className="form-label mb-0">Contraseña</label>
              </div>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="bi bi-lock" />
                </span>
                <input
                  className="form-control"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="••••••••"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                </button>
              </div>
            </div>

            <div className="form-check">
              <input className="form-check-input" type="checkbox" value="1" id="remember" />
              <label className="form-check-label" htmlFor="remember">
                Mantener sesión activa
              </label>
            </div>

            <button className="btn btn-primary w-100" type="submit" disabled={loading}>
              {loading ? <Loader label="Validando..." /> : 'Ingresar'}
            </button>

            <div className="text-center">
              <Link to="/" className="text-decoration-none">
                Volver al inicio
              </Link>
            </div>
          </form>
        </div>
      </div>

      <div className="text-center mt-3">
        <small className="text-body-secondary">Soporte Técnico · © {new Date().getFullYear()} UTE Institution</small>
      </div>
    </div>
  );
}
