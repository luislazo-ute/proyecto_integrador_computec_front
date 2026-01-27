export default function Contact() {
  return (
    <div className="container py-5">
      <h1 className="h3 fw-semibold">Contacto</h1>
      <p className="text-body-secondary">Página pública de ejemplo para cumplir navegación pública.</p>

      <div className="card">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label">Nombre</label>
              <input className="form-control" placeholder="Tu nombre" />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label">Email</label>
              <input className="form-control" type="email" placeholder="tu@correo.com" />
            </div>
            <div className="col-12">
              <label className="form-label">Mensaje</label>
              <textarea className="form-control" rows={4} placeholder="Escribe tu mensaje" />
            </div>
            <div className="col-12">
              <button className="btn btn-primary" type="button" disabled>
                Enviar (demo)
              </button>
              <small className="ms-2 text-body-secondary">Esta pantalla es informativa (no envía datos).</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
