import { useEffect, useState } from "react";
import axios from "axios";
import "./ViajeEditor.css";

export default function ViajeEditor({ ruta, user }) {
  const [viaje, setViaje] = useState({
    hora_salida: "06:00",
    hora_llegada: "22:00",
    id_bus: "",
    id_chofer: "",
    id_cobrador: "",
    pasaje: "1.50",
    frecuencia_min: "10",
  });

  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const API_URL =
    process.env.NODE_ENV === "production"
      ? "/api_2"
      : "http://localhost:80/api_2";

  const cargarViaje = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `${API_URL}/admin-viaje-ruta?id_ruta=${ruta.id_ruta}&email=${encodeURIComponent(
          user?.email
        )}`
      );

      if (res.data.status === 1 && res.data.viaje) {
        setViaje({
          hora_salida: res.data.viaje.hora_salida?.slice(0, 5) || "06:00",
          hora_llegada: res.data.viaje.hora_llegada?.slice(0, 5) || "22:00",
          id_bus: res.data.viaje.id_bus || "",
          id_chofer: res.data.viaje.id_chofer || "",
          id_cobrador: res.data.viaje.id_cobrador || "",
          pasaje: res.data.viaje.pasaje || "1.50",
          frecuencia_min: res.data.viaje.frecuencia_min || "10",
        });

        setMensaje("Ya existe un viaje programado para esta ruta.");
      } else {
        setMensaje("Todavía no hay viaje programado para esta ruta.");
      }
    } catch (error) {
      console.error(error);
      setMensaje("Error al cargar el viaje.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarViaje();
  }, [ruta.id_ruta]);

  const guardarViaje = async () => {
    if (!viaje.hora_salida || !viaje.hora_llegada || !viaje.id_bus) {
      alert("Hora de salida, hora de llegada y bus son obligatorios.");
      return;
    }

    try {
      const res = await axios.post(`${API_URL}/admin-guardar-viaje`, {
        email_admin: user?.email,
        id_ruta: ruta.id_ruta,
        hora_salida: viaje.hora_salida,
        hora_llegada: viaje.hora_llegada,
        id_bus: viaje.id_bus,
        id_chofer: viaje.id_chofer || null,
        id_cobrador: viaje.id_cobrador || null,
        pasaje: viaje.pasaje,
        frecuencia_min: viaje.frecuencia_min,
      });

      alert(res.data.message);

      if (res.data.status === 1) {
        cargarViaje();
      }
    } catch (error) {
      console.error(error);
      alert("Error al guardar viaje.");
    }
  };

  const actualizar = (campo, valor) => {
    setViaje({
      ...viaje,
      [campo]: valor,
    });
  };

  return (
    <div className="viaje-editor">
      <div className="viaje-editor-header">
        <div>
          <h4>Programación de viaje</h4>
          <p>
            Ruta: <strong>{ruta.nombre_ruta}</strong>
          </p>
        </div>
      </div>

      {mensaje && <div className="viaje-message">{mensaje}</div>}

      {loading ? (
        <p>Cargando viaje...</p>
      ) : (
        <>
          <div className="viaje-form-grid">
            <label>
              Hora inicio
              <input
                type="time"
                value={viaje.hora_salida}
                onChange={(e) => actualizar("hora_salida", e.target.value)}
              />
            </label>

            <label>
              Hora fin
              <input
                type="time"
                value={viaje.hora_llegada}
                onChange={(e) => actualizar("hora_llegada", e.target.value)}
              />
            </label>

            <label>
              Frecuencia minutos
              <input
                type="number"
                min="1"
                value={viaje.frecuencia_min}
                onChange={(e) => actualizar("frecuencia_min", e.target.value)}
              />
            </label>

            <label>
              ID bus
              <input
                type="number"
                value={viaje.id_bus}
                onChange={(e) => actualizar("id_bus", e.target.value)}
                placeholder="Ejemplo: 1"
              />
            </label>

            <label>
              ID chofer
              <input
                type="number"
                value={viaje.id_chofer}
                onChange={(e) => actualizar("id_chofer", e.target.value)}
                placeholder="Opcional"
              />
            </label>

            <label>
              ID cobrador
              <input
                type="number"
                value={viaje.id_cobrador}
                onChange={(e) => actualizar("id_cobrador", e.target.value)}
                placeholder="Opcional"
              />
            </label>

            <label>
              Pasaje S/
              <input
                type="number"
                step="0.10"
                value={viaje.pasaje}
                onChange={(e) => actualizar("pasaje", e.target.value)}
              />
            </label>
          </div>

          <div className="viaje-preview">
            <strong>Vista previa:</strong>
            <p>
              El bus circulará desde <strong>{viaje.hora_salida}</strong> hasta{" "}
              <strong>{viaje.hora_llegada}</strong>, cada{" "}
              <strong>{viaje.frecuencia_min}</strong> minutos.
            </p>
          </div>

          <button className="admin-btn save" onClick={guardarViaje}>
            Guardar viaje
          </button>
        </>
      )}
    </div>
  );
}