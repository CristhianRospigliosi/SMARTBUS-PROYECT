import { useEffect, useState } from "react";
import axios from "axios";
import "./RDFPage.css";
import CoordenadasEditor from "./CoordenadasEditor";
import ViajeEditor from "./ViajeEditor";

export default function RDFPage({ user }) {
  const [empresas, setEmpresas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mensaje, setMensaje] = useState("");
  const [rutaCoordenadasAbierta, setRutaCoordenadasAbierta] = useState(null);
  const [empresaEditando, setEmpresaEditando] = useState(null);
  const [rutaEditando, setRutaEditando] = useState(null);
  const [rutaViajeAbierta, setRutaViajeAbierta] = useState(null);

  const API_URL =
    process.env.NODE_ENV === "production"
      ? "/api_2"
      : "http://localhost:80/api_2";

  const cargarDatos = async () => {
    if (!user?.email) {
      setMensaje("Debes iniciar sesión para acceder al panel.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const res = await axios.get(
        `${API_URL}/admin-empresas?email=${encodeURIComponent(user?.email)}`
      );

      if (res.data.status === 1) {
        setEmpresas(res.data.empresas || []);
        setMensaje("");
      } else {
        setEmpresas([]);
        setMensaje(res.data.message || "No se pudo cargar la información.");
      }
    } catch (error) {
      console.error("Error cargando empresas:", error);
      setMensaje("Error al conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [user]);

  const iniciarEdicionEmpresa = (empresa) => {
    setEmpresaEditando({ ...empresa });
    setRutaEditando(null);
  };

  const cancelarEdicionEmpresa = () => {
    setEmpresaEditando(null);
  };

  const guardarEmpresa = async () => {
    if (!empresaEditando) return;

    try {
      const res = await axios.post(`${API_URL}/admin-editar-empresa`, {
        id_empresa: empresaEditando.id_empresa,
        ruc: empresaEditando.ruc,
        nombre: empresaEditando.nombre,
        telefono: empresaEditando.telefono,
        email: empresaEditando.email,
        pg_web: empresaEditando.pg_web,
        email_admin: user?.email,
      });

      alert(res.data.message);

      if (res.data.status === 1) {
        setEmpresaEditando(null);
        cargarDatos();
      }
    } catch (error) {
      console.error("Error guardando empresa:", error);
      alert("Error al guardar los datos de la empresa.");
    }
  };

  const iniciarEdicionRuta = (ruta) => {
    setRutaEditando({ ...ruta });
    setEmpresaEditando(null);
  };

  const cancelarEdicionRuta = () => {
    setRutaEditando(null);
  };

  const guardarRuta = async () => {
    if (!rutaEditando) return;

    try {
      const res = await axios.post(`${API_URL}/admin-editar-ruta`, {
        id_ruta: rutaEditando.id_ruta,
        nombre_ruta: rutaEditando.nombre_ruta,
        dstrto_orgen: rutaEditando.dstrto_orgen,
        dstrto_dstno: rutaEditando.dstrto_dstno,
        dstncia_km: rutaEditando.dstncia_km,
        drcion_estmda: rutaEditando.drcion_estmda,
        imagen_url: rutaEditando.imagen_url,
        email_admin: user?.email,
      });

      alert(res.data.message);

      if (res.data.status === 1) {
        setRutaEditando(null);
        cargarDatos();
      }
    } catch (error) {
      console.error("Error guardando ruta:", error);
      alert("Error al guardar los datos de la ruta.");
    }
  };

  if (loading) {
    return (
      <section className="rdf-admin-page">
        <h1>Panel de empresa</h1>
        <p>Cargando información...</p>
      </section>
    );
  }

  return (
    <section className="rdf-admin-page">
      <div className="rdf-admin-header">
        <div>
          <h1>Panel de empresa</h1>
          <p>
            Administra la información general de la empresa y las rutas
            registradas.
          </p>
        </div>

        <div className="rdf-user-box">
          <span>Sesión iniciada como</span>
          <strong>{user?.nombre_usuario || user?.email}</strong>
          <small>{user?.email}</small>
        </div>
      </div>

      {mensaje && <div className="rdf-message">{mensaje}</div>}

      {!mensaje && empresas.length === 0 && (
        <div className="rdf-message">
          No hay empresas disponibles para este usuario.
        </div>
      )}

      {empresas.map((empresa) => (
        <div className="empresa-admin-card" key={empresa.id_empresa}>
          <div className="empresa-admin-title">
            <div>
              <h2>{empresa.nombre}</h2>
              <p>Empresa ID: {empresa.id_empresa}</p>
            </div>

            <button
              className="admin-btn"
              onClick={() => iniciarEdicionEmpresa(empresa)}
            >
              Editar empresa
            </button>
          </div>

          {empresaEditando?.id_empresa === empresa.id_empresa ? (
            <div className="admin-form">
              <label>
                RUC
                <input
                  value={empresaEditando.ruc || ""}
                  onChange={(e) =>
                    setEmpresaEditando({
                      ...empresaEditando,
                      ruc: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Nombre de empresa
                <input
                  value={empresaEditando.nombre || ""}
                  onChange={(e) =>
                    setEmpresaEditando({
                      ...empresaEditando,
                      nombre: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Teléfono
                <input
                  value={empresaEditando.telefono || ""}
                  onChange={(e) =>
                    setEmpresaEditando({
                      ...empresaEditando,
                      telefono: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Correo de contacto
                <input
                  value={empresaEditando.email || ""}
                  onChange={(e) =>
                    setEmpresaEditando({
                      ...empresaEditando,
                      email: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                Página web
                <input
                  value={empresaEditando.pg_web || ""}
                  onChange={(e) =>
                    setEmpresaEditando({
                      ...empresaEditando,
                      pg_web: e.target.value,
                    })
                  }
                />
              </label>

              <div className="admin-actions">
                <button className="admin-btn save" onClick={guardarEmpresa}>
                  Guardar empresa
                </button>

                <button
                  className="admin-btn cancel"
                  onClick={cancelarEdicionEmpresa}
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="empresa-info-grid">
              <div>
                <span>RUC</span>
                <strong>{empresa.ruc || "Sin registrar"}</strong>
              </div>

              <div>
                <span>Teléfono</span>
                <strong>{empresa.telefono || "Sin registrar"}</strong>
              </div>

              <div>
                <span>Correo</span>
                <strong>{empresa.email || "Sin registrar"}</strong>
              </div>

              <div>
                <span>Página web</span>
                <strong>{empresa.pg_web || "Sin registrar"}</strong>
              </div>
            </div>
          )}

          <div className="rutas-admin-section">
            <div className="section-title-row">
              <h3>Rutas registradas</h3>
              <span>{empresa.rutas?.length || 0} rutas</span>
            </div>

            {empresa.rutas && empresa.rutas.length > 0 ? (
              <div className="rutas-admin-list">
                {empresa.rutas.map((ruta) => (
                  <div className="ruta-admin-card" key={ruta.id_ruta}>
                    <div className="ruta-admin-header">
                      <div>
                        <h4>{ruta.nombre_ruta}</h4>
                        <p>Ruta ID: {ruta.id_ruta}</p>
                      </div>

                      <div className="ruta-admin-buttons">
                        <button
                          className="admin-btn small"
                          onClick={() => iniciarEdicionRuta(ruta)}
                        >
                          Editar ruta
                        </button>

                        <button
                          className="admin-btn small secondary"
                          onClick={() =>
                            setRutaCoordenadasAbierta(
                              rutaCoordenadasAbierta === ruta.id_ruta ? null : ruta.id_ruta
                            )
                          }
                        >
                          {rutaCoordenadasAbierta === ruta.id_ruta
                            ? "Ocultar coordenadas"
                            : "Editar coordenadas"}
                            
                        </button>
                            
                        <button
                          className="admin-btn small viaje-btn"
                          onClick={() =>
                            setRutaViajeAbierta(
                              rutaViajeAbierta === ruta.id_ruta ? null : ruta.id_ruta
                            )
                          }
                        >
                          {rutaViajeAbierta === ruta.id_ruta
                            ? "Ocultar viaje"
                            : "Crear viaje"}
                        </button>
                      </div>
                    </div>
                      {rutaViajeAbierta === ruta.id_ruta && (
                              <ViajeEditor ruta={ruta} user={user} />
                            )}       
                    {rutaEditando?.id_ruta === ruta.id_ruta ? (
                      <div className="admin-form ruta-form">
                        <label>
                          Nombre de ruta
                          <input
                            value={rutaEditando.nombre_ruta || ""}
                            onChange={(e) =>
                              setRutaEditando({
                                ...rutaEditando,
                                nombre_ruta: e.target.value,
                              })
                            }
                          />
                        </label>

                        <label>
                          Distrito origen
                          <input
                            value={rutaEditando.dstrto_orgen || ""}
                            onChange={(e) =>
                              setRutaEditando({
                                ...rutaEditando,
                                dstrto_orgen: e.target.value,
                              })
                            }
                          />
                        </label>

                        <label>
                          Distrito destino
                          <input
                            value={rutaEditando.dstrto_dstno || ""}
                            onChange={(e) =>
                              setRutaEditando({
                                ...rutaEditando,
                                dstrto_dstno: e.target.value,
                              })
                            }
                          />
                        </label>

                        <label>
                          Distancia km
                          <input
                            type="number"
                            step="0.01"
                            value={rutaEditando.dstncia_km || ""}
                            onChange={(e) =>
                              setRutaEditando({
                                ...rutaEditando,
                                dstncia_km: e.target.value,
                              })
                            }
                          />
                        </label>

                        <label>
                          Duración estimada
                          <input
                            placeholder="Ejemplo: 00:45 o 45 min"
                            value={rutaEditando.drcion_estmda || ""}
                            onChange={(e) =>
                              setRutaEditando({
                                ...rutaEditando,
                                drcion_estmda: e.target.value,
                              })
                            }
                          />
                        </label>

                        <label>
                          Imagen URL
                          <input
                            placeholder="/smartroad/images/ruta.png"
                            value={rutaEditando.imagen_url || ""}
                            onChange={(e) =>
                              setRutaEditando({
                                ...rutaEditando,
                                imagen_url: e.target.value,
                              })
                            }
                          />
                        </label>

                        <div className="admin-actions">
                          <button className="admin-btn save" onClick={guardarRuta}>
                            Guardar ruta
                          </button>

                          <button
                            className="admin-btn cancel"
                            onClick={cancelarEdicionRuta}
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="ruta-info-grid">
                        <div>
                          <span>Origen</span>
                          <strong>{ruta.dstrto_orgen || "Sin registrar"}</strong>
                        </div>

                        <div>
                          <span>Destino</span>
                          <strong>{ruta.dstrto_dstno || "Sin registrar"}</strong>
                        </div>

                        <div>
                          <span>Distancia</span>
                          <strong>
                            {ruta.dstncia_km ? `${ruta.dstncia_km} km` : "Sin registrar"}
                          </strong>
                        </div>

                        <div>
                          <span>Duración</span>
                          <strong>{ruta.drcion_estmda || "Sin registrar"}</strong>
                        </div>

                      </div>
                    )}
                    {rutaCoordenadasAbierta === ruta.id_ruta && (
                      <CoordenadasEditor ruta={ruta} user={user} />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-routes">
                Esta empresa todavía no tiene rutas registradas.
              </p>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}