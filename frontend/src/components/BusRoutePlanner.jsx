import { Fragment, useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Polyline, CircleMarker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import GooglePlaceInput from "./GooglePlaceInput";
import "./BusRoutePlanner.css";

const API = (process.env.REACT_APP_ROUTE_API_URL || "http://localhost:8080/api/v2").replace(/\/$/, "");
const COLORS = ["#087f71", "#315bd5"];
const xy = p => [Number(p.latitud), Number(p.longitud)];
const WALK_RADIUS_METERS = 500;

function Fit({ positions }) {
    const map = useMap();
    useEffect(() => { if (positions.length) map.fitBounds(positions, {padding:[28,28], maxZoom:16}); }, [map, positions]);
    return null;
}
function Spot({ point, label, color }) {
    return <CircleMarker center={xy(point)} radius={8} pathOptions={{color:"#fff",weight:2,fillColor:color,fillOpacity:1}}><Popup><strong>{label}</strong><div>{point.nombre}</div>{point.id_paradero != null && <div>Paradero #{point.id_paradero}</div>}</Popup></CircleMarker>;
}
function TripMap({ trip }) {
    const legs = trip.tramos;
    const positions = useMemo(() => [xy(trip.origen), ...trip.tramos.flatMap(l=>[xy(l.subida), ...l.coordenadas.map(xy), xy(l.bajada)]), xy(trip.destino)], [trip]);
    const walking = [[trip.origen, legs[0].subida], ...legs.slice(1).map((l,i)=>[legs[i].bajada,l.subida]), [legs[legs.length-1].bajada,trip.destino]];
    return <div className="sbp-map-wrap">
        <MapContainer center={positions[0]} zoom={13} scrollWheelZoom={false} className="sbp-map">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
            <Fit positions={positions}/>
            {walking.map((pair,i)=><Polyline key={`walk-${i}`} positions={pair.map(xy)} pathOptions={{color:"#64748b",weight:4,dashArray:"7 8"}}/>)}
            {legs.map((l,i)=><Polyline key={`leg-${i}`} positions={l.coordenadas.map(xy)} pathOptions={{color:COLORS[i],weight:6,opacity:.9}}><Popup>{l.nombre_ruta} · {l.sentido}</Popup></Polyline>)}
            <Spot point={trip.origen} label="Origen" color="#263244"/>
            <Spot point={trip.destino} label="Destino" color="#c2410c"/>
            {legs.map((l,i)=><Fragment key={`stops-${i}`}><Spot point={l.subida} label="Subir al bus" color={COLORS[i]}/><Spot point={l.bajada} label="Bajar del bus" color={COLORS[i]}/></Fragment>)}
        </MapContainer>
        <div className="sbp-legend"><span><i style={{background:COLORS[0]}}/>Recorrido del bus</span><span><i className="sbp-dashed"/>Caminata aproximada</span></div>
    </div>;
}
export default function BusRoutePlanner() {
    const [stops, setStops] = useState([]);
    const [start, setStart] = useState(null), [end, setEnd] = useState(null);
    const [startText, setStartText] = useState(""), [endText, setEndText] = useState("");
    const [busy, setBusy] = useState(false);
    const [trips, setTrips] = useState([]), [selected, setSelected] = useState(null);
    const [message, setMessage] = useState("");
    const current = trips.find(t => t.id_opcion === selected) || trips[0];
    const clear = () => { setTrips([]); setSelected(null); setMessage(""); };

    useEffect(() => {
        const controller = new AbortController();
        fetch(`${API}/paraderos`, { signal: controller.signal })
            .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
            .then(data => {
                if (!controller.signal.aborted) setStops((data.paraderos || [])
                    .filter(p => p.latitud != null && p.longitud != null && Number.isFinite(Number(p.latitud)) && Number.isFinite(Number(p.longitud)))
                    .sort((a,b) => String(a.nombre).localeCompare(String(b.nombre), "es")));
            }).catch(err => { if (err.name !== "AbortError") console.warn("No se pudo cargar el catálogo de paraderos."); });
        return () => controller.abort();
    }, []);

    async function search(e) {
        e.preventDefault();
        if (busy) return;
        clear();
        if (!start || !end) { setMessage("Selecciona el inicio y el destino desde las sugerencias."); return; }
        setBusy(true);
        try {
            const response = await fetch(`${API}/recomendar-ruta`, {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ inicioLat: Number(start.latitud), inicioLng: Number(start.longitud),
                    finLat: Number(end.latitud), finLng: Number(end.longitud),
                    inicioParadero: start.id_paradero ?? null, finParadero: end.id_paradero ?? null,
                    radioMetros: WALK_RADIUS_METERS, transbordos: false })
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            const found = Array.isArray(data.rutas)
                ? data.rutas.filter(t => Array.isArray(t.tramos) && t.tramos.length === 1) : [];
            setTrips(found); setSelected(found[0]?.id_opcion || null);
            if (!found.length) setMessage("No se encontraron rutas directas entre los puntos seleccionados. Prueba con otro lugar o paradero cercano.");
        } catch (err) { setMessage(`No se pudo consultar el backend de rutas (${err.message}). Comprueba que esté iniciado.`); }
        finally { setBusy(false); }
    }

    return <>
        <section className="hero sbp-original-hero">
            <h1>Conectamos destinos, acercamos personas</h1>
            <p>Consulta rutas disponibles y encuentra la mejor opción para llegar a tu destino.</p>
            <form className="route-search-box sbp-original-search" onSubmit={search}>
                <GooglePlaceInput label="Inicio" value={startText} setValue={setStartText}
                    onSelect={p => { setStart(p); clear(); }} localStops={stops} disabled={busy}/>
                <GooglePlaceInput label="Destino" value={endText} setValue={setEndText}
                    onSelect={p => { setEnd(p); clear(); }} localStops={stops} disabled={busy}/>
                <button type="submit" className="route-search-btn" disabled={busy}>{busy ? "Buscando..." : "Buscar"}</button>
            </form>
            {message && <div className="route-result-card" role="status">{message}</div>}
            {trips.length > 0 && <div className="sbp-bubbles" aria-label="Rutas recomendadas">
                <h3>Rutas recomendadas</h3>
                <div className="route-buttons sbp-bubble-list">
                    {trips.map(t => <button key={t.id_opcion} type="button"
                        className={`route-option-btn ${current?.id_opcion === t.id_opcion ? "active" : ""}`}
                        aria-pressed={current?.id_opcion === t.id_opcion} onClick={() => setSelected(t.id_opcion)}>
                        {t.nombre_ruta}<span>{t.tramos[0].sentido}</span>
                    </button>)}
                </div>
                <a className="sbp-view-route" href="#sbp-recorrido">Ver recorrido seleccionado ↓</a>
            </div>}
        </section>
        {current && <section className="route-options sbp-detail" id="sbp-recorrido">
            <h3>{current.nombre_ruta}</h3>
            <TripMap trip={current}/>
            <div className="route-selected-info">
                {current.tramos.map((l, i) => <div className="sbp-leg" key={`${l.id_ruta}-${l.sentido}-${i}`} style={{ borderLeftColor: COLORS[i] }}>
                    <strong>{l.nombre_ruta} · {l.sentido}</strong>
                    <div>Sube en <b>{l.subida.nombre}</b></div>
                    <div>Baja en <b>{l.bajada.nombre}</b></div>
                </div>)}
            </div>
            <small>Las conexiones peatonales del mapa son aproximadas. No incluye horarios ni disponibilidad en tiempo real.</small>
        </section>}
    </>;
}
