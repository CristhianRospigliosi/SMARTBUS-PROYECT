
import {
    MapContainer,
    TileLayer,
    Marker,
    Polyline,
    Popup,
    useMap,
    CircleMarker
} from "react-leaflet";
import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./RutaMapa.css";

// Mantener los iconos por defecto de Leaflet visibles en React.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"
});

// Se conserva el servicio de incidencias que utilizaba tu componente original.
// Si lo migraste a Spring Boot, cambia esta URL por la correspondiente.
const API_URL =
    process.env.NODE_ENV === "production"
        ? "/api_2"
        : "http://localhost:80/api_2";

const tiposIncidencia = {
    choque: { icono: "💥", texto: "Choque" },
    calle_cerrada: { icono: "⛔", texto: "Calle cerrada" },
    obras: { icono: "🚧", texto: "Obras en la vía" },
    trafico: { icono: "🚦", texto: "Tráfico intenso" },
    desvio: { icono: "↪️", texto: "Desvío" }
};

const RADIO_INCIDENTE_KM = 0.03;
const LIMITES_AREQUIPA = [
    [-16.55, -71.70],
    [-16.25, -71.35]
];

// React no puede mostrar objetos completos como hijos de <p>, <strong>, etc.
// Devolvemos solamente valores escalares que se puedan visualizar.
function textoSeguro(valor, alternativo = "") {
    if (valor == null) return alternativo;
    if (typeof valor === "string" || typeof valor === "number") return String(valor);
    return alternativo;
}

function normalizarCoordenada(punto) {
    if (!punto || typeof punto !== "object") return null;

    const latitud = Number(punto.latitud);
    const longitud = Number(punto.longitud);

    if (!Number.isFinite(latitud) || !Number.isFinite(longitud) ||
        Math.abs(latitud) > 90 || Math.abs(longitud) > 180 ||
        punto.latitud == null || punto.longitud == null) {
        return null;
    }

    return {
        ...punto,
        latitud,
        longitud,
        id_coordenada: punto.id_coordenada ?? punto.idCoordenada,
        id_ruta: punto.id_ruta ?? punto.idRuta,
        id_paradero: punto.id_paradero ?? punto.idParadero,
        sentido: textoSeguro(punto.sentido),
        orden: Number(punto.orden),
        nombre: textoSeguro(punto.nombre) || textoSeguro(punto.paradero?.nombre)
    };
}

function distanciaKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng / 2) ** 2;

    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function distanciaMinimaIncidenteARuta(incidencia, coordenadas) {
    const latInc = Number(incidencia?.latitud);
    const lngInc = Number(incidencia?.longitud);
    if (!Number.isFinite(latInc) || !Number.isFinite(lngInc) ||
        incidencia?.latitud == null || incidencia?.longitud == null) {
        return Infinity;
    }

    let menorDistancia = Infinity;

    coordenadas.forEach((coord) => {
        const distancia = distanciaKm(
            latInc, lngInc, coord.latitud, coord.longitud
        );
        if (distancia < menorDistancia) menorDistancia = distancia;
    });

    return menorDistancia;
}

function crearIconoIncidencia(tipo) {
    const info = tiposIncidencia[tipo] || {
        icono: "⚠️",
        texto: "Incidente"
    };

    return L.divIcon({
        className: "incidencia-icon",
        html: `<div class="incidencia-icon-inner">${info.icono}</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -12]
    });
}

function AjustarVista({ posiciones }) {
    const map = useMap();

    useEffect(() => {
        if (posiciones.length > 0) {
            map.fitBounds(posiciones, {
                padding: [40, 40],
                maxZoom: 15
            });
        }
    }, [posiciones, map]);

    return null;
}

export default function RutaMapa({ ruta, user = null }) {
    const [incidencias, setIncidencias] = useState([]);
    const [posicionUsuario, setPosicionUsuario] = useState(null);

    // Compatible con ruta normalizada y con { route, coordenada } del backend.
    const datosRuta = ruta?.route ?? ruta;
    const coordenadas = useMemo(() => {
        const origen = ruta?.coordenadas ?? ruta?.coordenada ??
            datosRuta?.coordenadas ?? datosRuta?.coordenada ?? [];

        return (Array.isArray(origen) ? origen : [])
            .map(normalizarCoordenada)
            .filter(Boolean);
    }, [ruta, datosRuta]);

    const rutaId = datosRuta?.id_ruta ?? datosRuta?.idRuta ?? null;
    const nombreRuta = textoSeguro(datosRuta?.nombre_ruta, "Ruta sin nombre");
    const nombreEmpresa =
        textoSeguro(datosRuta?.nombre_empresa) ||
        textoSeguro(datosRuta?.empresa?.nombre_empresa) ||
        textoSeguro(datosRuta?.empresa?.nombre);
    const duracion = textoSeguro(
        datosRuta?.duracion ?? datosRuta?.drcion_estmda, "No registrada"
    );
    const distancia = textoSeguro(
        datosRuta?.distancia ?? datosRuta?.dstncia_km, "No registrada"
    );

    const emailUser = typeof user?.email === "string"
        ? user.email.toLowerCase().trim()
        : "";
    const esAdminIncidencias = /@[^@\s]*smartbus[^@\s]*\.pe$/.test(emailUser);

    const posiciones = useMemo(
        () => coordenadas.map((p) => [p.latitud, p.longitud]),
        [coordenadas]
    );

    // Evita unir el final de la IDA con el comienzo de la VUELTA
    // mediante una línea que no representa un tramo real.
    const recorridos = useMemo(() => {
        const grupos = new Map();
        coordenadas.forEach((p) => {
            const sentido = p.sentido || "SIN_SENTIDO";
            if (!grupos.has(sentido)) grupos.set(sentido, []);
            grupos.get(sentido).push(p);
        });
        return Array.from(grupos.entries()).map(([sentido, puntos]) => ({
            sentido,
            posiciones: [...puntos]
                .sort((a, b) => a.orden - b.orden)
                .map((p) => [p.latitud, p.longitud])
        }));
    }, [coordenadas]);

    const cargarIncidencias = useCallback(async () => {
        if (rutaId == null || coordenadas.length === 0) {
            setIncidencias([]);
            return;
        }

        try {
            const res = await axios.get(
                `${API_URL}/incidencias-ruta`,
                { params: { id_ruta: rutaId } }
            );

            if (res.data?.status === 1) {
                const servidor = Array.isArray(res.data.incidencias)
                    ? res.data.incidencias
                    : [];

                const cercanas = servidor
                    .map((incidencia) => ({
                        ...incidencia,
                        distancia_a_tramo_km: distanciaMinimaIncidenteARuta(
                            incidencia, coordenadas
                        )
                    }))
                    .filter((incidencia) =>
                        incidencia.distancia_a_tramo_km <= RADIO_INCIDENTE_KM
                    );

                setIncidencias(cercanas);
            } else {
                setIncidencias([]);
            }
        } catch (error) {
            console.error("Error cargando incidencias:", error);
            setIncidencias([]);
        }
    }, [rutaId, coordenadas]);

    useEffect(() => {
        cargarIncidencias();
    }, [cargarIncidencias]);

    const crearIncidencia = async (tipo, coordenada) => {
        const idCoordenada = coordenada?.id_coordenada ?? coordenada?.idCoordenada;
        if (rutaId == null || idCoordenada == null) return;

        try {
            const res = await axios.post(`${API_URL}/admin-crear-incidencia`, {
                email_admin: user?.email,
                id_ruta: rutaId,
                id_coordenada: idCoordenada,
                tipo,
                descripcion: tiposIncidencia[tipo]?.texto || "Incidente"
            });

            alert(textoSeguro(res.data?.message, "Respuesta recibida"));
            if (res.data?.status === 1) cargarIncidencias();
        } catch (error) {
            console.error("Error creando incidencia:", error);
            alert("Error al registrar la incidencia.");
        }
    };

    const quitarIncidencia = async (idIncidencia) => {
        if (!window.confirm("¿Quieres retirar esta incidencia?")) return;

        try {
            const res = await axios.post(`${API_URL}/admin-quitar-incidencia`, {
                email_admin: user?.email,
                id_incidencia: idIncidencia
            });

            alert(textoSeguro(res.data?.message, "Respuesta recibida"));
            if (res.data?.status === 1) cargarIncidencias();
        } catch (error) {
            console.error("Error quitando incidencia:", error);
            alert("Error al retirar la incidencia.");
        }
    };

    useEffect(() => {
        if (!navigator.geolocation) {
            console.log("El navegador no soporta geolocalización.");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setPosicionUsuario([
                    position.coords.latitude,
                    position.coords.longitude
                ]);
            },
            (error) => {
                console.log("No se pudo obtener la ubicación:", error);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 30000
            }
        );
    }, []);

    if (!datosRuta || coordenadas.length === 0) {
        return null;
    }

    return (
        <div className="ruta-mapa-card">
            <div className="ruta-mapa-info">
                <h3>{nombreRuta}</h3>

                {nombreEmpresa && (
                    <p>
                        Empresa: <strong>{nombreEmpresa}</strong>
                    </p>
                )}

                <p>
                    Duración estimada: <strong>{duracion}</strong>
                </p>

                <p>
                    Distancia: <strong>{distancia}{distancia !== "No registrada" ? " km" : ""}</strong>
                </p>

                {incidencias.length > 0 && (
                    <p className="incidencias-alerta">
                        ⚠️ Esta ruta tiene {incidencias.length} incidencia
                        {incidencias.length > 1 ? "s" : ""} activa
                        {incidencias.length > 1 ? "s" : ""}.
                    </p>
                )}

                {esAdminIncidencias && (
                    <p className="admin-incidencia-ayuda">
                        Modo administrador: haz click en un punto pequeño de la ruta para registrar un incidente.
                    </p>
                )}
            </div>

            <MapContainer
                center={posiciones[0]}
                zoom={13}
                minZoom={12}
                maxZoom={18}
                maxBounds={LIMITES_AREQUIPA}
                maxBoundsViscosity={1.0}
                scrollWheelZoom={true}
                className="ruta-mapa"
            >
                <TileLayer
                    attribution='&copy; OpenStreetMap contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <AjustarVista
                    posiciones={posicionUsuario
                        ? [...posiciones, posicionUsuario]
                        : posiciones}
                />

                {recorridos.map((recorrido) => (
                    <Polyline
                        key={`recorrido-${recorrido.sentido}`}
                        positions={recorrido.posiciones}
                        weight={6}
                        opacity={0.9}
                    />
                ))}

                {posicionUsuario && (
                    <CircleMarker
                        center={posicionUsuario}
                        radius={9}
                        pathOptions={{
                            color: "#991b1b",
                            fillColor: "#ef4444",
                            fillOpacity: 0.9,
                            weight: 3
                        }}
                    >
                        <Popup>
                            <strong>Tu ubicación actual</strong>
                        </Popup>
                    </CircleMarker>
                )}

                {esAdminIncidencias && coordenadas.map((p, index) => (
                    <CircleMarker
                        key={`coord-${p.id_coordenada ?? index}`}
                        center={[p.latitud, p.longitud]}
                        radius={4}
                        weight={1}
                        opacity={0.8}
                        fillOpacity={0.7}
                    >
                        <Popup>
                            <div className="incidencia-popup">
                                <strong>Coordenada #{p.orden}</strong>
                                <br />
                                Sentido: {p.sentido || "No registrado"}
                                <br />
                                Lat: {p.latitud}
                                <br />
                                Lng: {p.longitud}
                                <hr />
                                <p>Registrar incidente:</p>

                                <div className="incidencia-opciones">
                                    {Object.entries(tiposIncidencia).map(([tipo, info]) => (
                                        <button
                                            key={tipo}
                                            type="button"
                                            onClick={() => crearIncidencia(tipo, p)}
                                        >
                                            <span>{info.icono}</span>
                                            {info.texto}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </Popup>
                    </CircleMarker>
                ))}

                {coordenadas
                    .filter((p) => p.id_paradero != null)
                    .map((p, index) => (
                        <Marker
                            key={`paradero-${p.id_paradero}-${p.id_coordenada ?? index}`}
                            position={[p.latitud, p.longitud]}
                        >
                            <Popup>
                                <strong>{p.nombre || `Paradero #${p.id_paradero}`}</strong>
                                <br />
                                Paradero {index + 1}
                            </Popup>
                        </Marker>
                    ))}

                {incidencias.map((incidencia, index) => {
                    const info = tiposIncidencia[incidencia.tipo] || {
                        icono: "⚠️",
                        texto: "Incidente"
                    };
                    const latitud = Number(incidencia.latitud);
                    const longitud = Number(incidencia.longitud);
                    if (!Number.isFinite(latitud) || !Number.isFinite(longitud)) {
                        return null;
                    }

                    return (
                        <Marker
                            key={`incidencia-${incidencia.id_incidencia ?? index}`}
                            position={[latitud, longitud]}
                            icon={crearIconoIncidencia(incidencia.tipo)}
                        >
                            <Popup>
                                <div className="incidencia-popup">
                                    <strong>{info.icono} {info.texto}</strong>
                                    <br />
                                    {incidencia.descripcion != null && (
                                        <>
                                            {textoSeguro(incidencia.descripcion)}
                                            <br />
                                        </>
                                    )}
                                    Coordenada #{textoSeguro(incidencia.orden, "Sin número")}
                                    <br />
                                    Sentido: {textoSeguro(incidencia.sentido, "No registrado")}

                                    {esAdminIncidencias && (
                                        <>
                                            <hr />
                                            <button
                                                type="button"
                                                className="quitar-incidencia-btn"
                                                onClick={() => quitarIncidencia(incidencia.id_incidencia)}
                                            >
                                                Quitar incidencia
                                            </button>
                                        </>
                                    )}
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer>
        </div>
    );
}
