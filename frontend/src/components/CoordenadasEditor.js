import { useEffect, useState } from "react";
import axios from "axios";
import "./CoordenadasEditor.css";

export default function CoordenadasEditor({ ruta, user }) {
  const [coordenadas, setCoordenadas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [sentidoActivo, setSentidoActivo] = useState("IDA");
  const [editando, setEditando] = useState(null);

  const [nuevaCoord, setNuevaCoord] = useState({
    sentido: "IDA",
    orden: "",
    latitud: "",
    longitud: "",
    es_paradero: false,
    nombre_paradero: "",
  });

  const API_URL =
    process.env.NODE_ENV === "production"
      ? "/api_2"
      : "http://localhost:80/api_2";

  const cargarCoordenadas = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `${API_URL}/admin-ruta-coordenadas?id_ruta=${ruta.id_ruta}&email=${encodeURIComponent(
          user?.email
        )}`
      );

      if (res.data.status === 1) {
        setCoordenadas(res.data.coordenadas || []);
        setMensaje("");
      } else {
        setCoordenadas([]);
        setMensaje(res.data.message || "No se pudieron cargar coordenadas.");
      }
    } catch (error) {
      console.error(error);
      setMensaje("Error al cargar coordenadas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarCoordenadas();
  }, [ruta.id_ruta]);

  const coordsFiltradas = coordenadas.filter(
    (coord) => coord.sentido === sentidoActivo
  );

  const toggleParadero = async (coord) => {
    let nombre = "";

    if (Number(coord.es_paradero) === 0) {
      nombre = prompt("Nombre del nuevo paradero:", `Paradero ${coord.orden}`);

      if (nombre === null) return;
    } else {
      const ok = window.confirm(
        "Esta coordenada dejará de ser paradero, pero seguirá existiendo como coordenada. ¿Continuar?"
      );

      if (!ok) return;
    }

    try {
      const res = await axios.post(`${API_URL}/admin-toggle-paradero`, {
        email_admin: user?.email,
        id_coordenada: coord.id_coordenada,
        nombre_paradero: nombre,
      });

      alert(res.data.message);

      if (res.data.status === 1) {
        cargarCoordenadas();
      }
    } catch (error) {
      console.error(error);
      alert("Error al cambiar paradero.");
    }
  };

  const eliminarCoordenada = async (coord) => {
    const ok = window.confirm(
      `¿Eliminar la coordenada ${coord.sentido} #${coord.orden}? Se reordenarán las demás coordenadas.`
    );

    if (!ok) return;

    try {
      const res = await axios.post(`${API_URL}/admin-eliminar-coordenada`, {
        email_admin: user?.email,
        id_coordenada: coord.id_coordenada,
      });

      alert(res.data.message);

      if (res.data.status === 1) {
        cargarCoordenadas();
      }
    } catch (error) {
      console.error(error);
      alert("Error al eliminar coordenada.");
    }
  };

  const agregarCoordenada = async () => {
    if (!nuevaCoord.latitud || !nuevaCoord.longitud) {
      alert("Debes ingresar latitud y longitud.");
      return;
    }

    try {
      const res = await axios.post(`${API_URL}/admin-agregar-coordenada`, {
        email_admin: user?.email,
        id_ruta: ruta.id_ruta,
        sentido: nuevaCoord.sentido,
        orden: nuevaCoord.orden || null,
        latitud: nuevaCoord.latitud,
        longitud: nuevaCoord.longitud,
        es_paradero: nuevaCoord.es_paradero,
        nombre_paradero: nuevaCoord.nombre_paradero,
      });

      alert(res.data.message);

      if (res.data.status === 1) {
        setNuevaCoord({
          sentido: "IDA",
          orden: "",
          latitud: "",
          longitud: "",
          es_paradero: false,
          nombre_paradero: "",
        });

        setSentidoActivo(nuevaCoord.sentido);
        cargarCoordenadas();
      }
    } catch (error) {
      console.error(error);
      alert("Error al agregar coordenada.");
    }
  };

  const guardarCoordenada = async () => {
    if (!editando) return;

    try {
      const res = await axios.post(`${API_URL}/admin-actualizar-coordenada`, {
        email_admin: user?.email,
        id_coordenada: editando.id_coordenada,
        latitud: editando.latitud,
        longitud: editando.longitud,
        nombre_paradero: editando.nombre_paradero || "",
      });

      alert(res.data.message);

      if (res.data.status === 1) {
        setEditando(null);
        cargarCoordenadas();
      }
    } catch (error) {
      console.error(error);
      alert("Error al guardar coordenada.");
    }
  };

  return (
    <div className="coord-editor">
      <div className="coord-editor-header">
        <div>
          <h4>Coordenadas y paraderos</h4>
          <p>
            Ruta: <strong>{ruta.nombre_ruta}</strong>
          </p>
        </div>

        <button className="coord-refresh-btn" onClick={cargarCoordenadas}>
          Recargar
        </button>
      </div>

      {mensaje && <div className="coord-message">{mensaje}</div>}

      <div className="coord-add-box">
        <h5>Agregar nueva coordenada</h5>

        <div className="coord-add-grid">
          <label>
            Sentido
            <select
              value={nuevaCoord.sentido}
              onChange={(e) =>
                setNuevaCoord({ ...nuevaCoord, sentido: e.target.value })
              }
            >
              <option value="IDA">IDA</option>
              <option value="VUELTA">VUELTA</option>
            </select>
          </label>

          <label>
            Orden
            <input
              type="number"
              placeholder="Vacío = al final"
              value={nuevaCoord.orden}
              onChange={(e) =>
                setNuevaCoord({ ...nuevaCoord, orden: e.target.value })
              }
            />
          </label>

          <label>
            Latitud
            <input
              value={nuevaCoord.latitud}
              placeholder="-16.400000"
              onChange={(e) =>
                setNuevaCoord({ ...nuevaCoord, latitud: e.target.value })
              }
            />
          </label>

          <label>
            Longitud
            <input
              value={nuevaCoord.longitud}
              placeholder="-71.530000"
              onChange={(e) =>
                setNuevaCoord({ ...nuevaCoord, longitud: e.target.value })
              }
            />
          </label>

          <label className="coord-check">
            <input
              type="checkbox"
              checked={nuevaCoord.es_paradero}
              onChange={(e) =>
                setNuevaCoord({
                  ...nuevaCoord,
                  es_paradero: e.target.checked,
                })
              }
            />
            Crear como paradero
          </label>

          {nuevaCoord.es_paradero && (
            <label>
              Nombre paradero
              <input
                value={nuevaCoord.nombre_paradero}
                placeholder="Nombre del paradero"
                onChange={(e) =>
                  setNuevaCoord({
                    ...nuevaCoord,
                    nombre_paradero: e.target.value,
                  })
                }
              />
            </label>
          )}
        </div>

        <button className="coord-main-btn" onClick={agregarCoordenada}>
          Agregar coordenada
        </button>
      </div>

      <div className="coord-tabs">
        <button
          className={sentidoActivo === "IDA" ? "active" : ""}
          onClick={() => setSentidoActivo("IDA")}
        >
          IDA
        </button>

        <button
          className={sentidoActivo === "VUELTA" ? "active" : ""}
          onClick={() => setSentidoActivo("VUELTA")}
        >
          VUELTA
        </button>
      </div>

      {loading ? (
        <p>Cargando coordenadas...</p>
      ) : (
        <div className="coord-table-wrap">
          <table className="coord-table">
            <thead>
              <tr>
                <th>Orden</th>
                <th>P</th>
                <th>Nombre paradero</th>
                <th>Latitud</th>
                <th>Longitud</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {coordsFiltradas.map((coord) => (
                <tr key={coord.id_coordenada}>
                  <td>{coord.orden}</td>

                  <td>
                    <button
                      className={
                        Number(coord.es_paradero) === 1
                          ? "p-btn active"
                          : "p-btn"
                      }
                      title={
                        Number(coord.es_paradero) === 1
                          ? "Click para quitar paradero"
                          : "Click para convertir en paradero"
                      }
                      onClick={() => toggleParadero(coord)}
                    >
                      P
                    </button>
                  </td>

                  <td>
                    {editando?.id_coordenada === coord.id_coordenada ? (
                      <input
                        disabled={Number(coord.es_paradero) === 0}
                        value={editando.nombre_paradero || ""}
                        onChange={(e) =>
                          setEditando({
                            ...editando,
                            nombre_paradero: e.target.value,
                          })
                        }
                      />
                    ) : (
                      coord.nombre_paradero || "-"
                    )}
                  </td>

                  <td>
                    {editando?.id_coordenada === coord.id_coordenada ? (
                      <input
                        value={editando.latitud}
                        onChange={(e) =>
                          setEditando({
                            ...editando,
                            latitud: e.target.value,
                          })
                        }
                      />
                    ) : (
                      coord.latitud
                    )}
                  </td>

                  <td>
                    {editando?.id_coordenada === coord.id_coordenada ? (
                      <input
                        value={editando.longitud}
                        onChange={(e) =>
                          setEditando({
                            ...editando,
                            longitud: e.target.value,
                          })
                        }
                      />
                    ) : (
                      coord.longitud
                    )}
                  </td>

                  <td>
                    {editando?.id_coordenada === coord.id_coordenada ? (
                      <div className="coord-actions">
                        <button className="save" onClick={guardarCoordenada}>
                          Guardar
                        </button>

                        <button
                          className="cancel"
                          onClick={() => setEditando(null)}
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <div className="coord-actions">
                        <button onClick={() => setEditando({ ...coord })}>
                          Editar
                        </button>

                        <button
                          className="delete"
                          onClick={() => eliminarCoordenada(coord)}
                        >
                          Eliminar
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}

              {coordsFiltradas.length === 0 && (
                <tr>
                  <td colSpan="6">No hay coordenadas en este sentido.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}