import { useEffect, useId, useState } from "react";

// Se conserva el nombre del componente para no cambiar sus importaciones.
// El proveedor real de autocompletado es Geoapify, no Google Maps.
const normalize = text => String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function GooglePlaceInput({ label, value, setValue, onSelect, localStops = [], disabled = false }) {
    const id = useId();
    const [sugerencias, setSugerencias] = useState([]);
    const [seleccionado, setSeleccionado] = useState(false);
    const [activo, setActivo] = useState(false);
    const [estado, setEstado] = useState("");
    const [consulta, setConsulta] = useState("");
    const texto = (value || "").trim();

    const paraderos = activo && !seleccionado && texto.length >= 3 ? localStops.filter(p =>
        normalize(`${p.nombre} ${p.id_paradero}`).includes(normalize(texto))).slice(0, 5) : [];

    useEffect(() => {
        setSugerencias([]);
        setEstado("");
        setConsulta(texto);
        if (disabled || !activo || seleccionado || texto.length < 3) return;

        const apiKey = (process.env.REACT_APP_GEOAPIFY_API_KEY || "").trim();
        if (!apiKey) {
            setEstado("Falta configurar REACT_APP_GEOAPIFY_API_KEY.");
            return;
        }

        const controller = new AbortController();
        setEstado("Buscando lugares…");
        const timer = setTimeout(async () => {
            try {
                const params = new URLSearchParams({
                    text: texto,
                    format: "json",
                    filter: "rect:-71.70,-16.55,-71.35,-16.25",
                    lang: "es",
                    limit: "5",
                    apiKey
                });
                const response = await fetch(
                    `https://api.geoapify.com/v1/geocode/autocomplete?${params}`,
                    { signal: controller.signal }
                );
                if (!response.ok) {
                    const messages = {
                        400: "Geoapify rechazó los parámetros de búsqueda (400).",
                        401: "La clave de Geoapify no es válida (401).",
                        403: "Geoapify rechazó la clave o el origen de la página (403).",
                        429: "Se alcanzó el límite de consultas de Geoapify (429)."
                    };
                    throw new Error(messages[response.status] || `Geoapify respondió con HTTP ${response.status}.`);
                }
                const data = await response.json();
                if (controller.signal.aborted) return;
                const lugares = Array.isArray(data.results) ? data.results.filter(lugar =>
                    lugar.lat != null && lugar.lon != null &&
                    Number.isFinite(Number(lugar.lat)) && Number.isFinite(Number(lugar.lon))
                ) : [];
                setSugerencias(lugares);
                setEstado(lugares.length ? "" : "No se encontraron lugares en Arequipa.");
            } catch (err) {
                if (controller.signal.aborted || err.name === "AbortError") return;
                setEstado(err instanceof TypeError ? "No se pudo conectar con Geoapify. Revisa tu conexión." : err.message);
                setSugerencias([]);
            }
        }, 400);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [texto, seleccionado, activo, disabled]);

    const seleccionarLugar = (lugar) => {
        const punto = {
            nombre: lugar.name || lugar.address_line1 || lugar.formatted,
            direccion: lugar.formatted,
            latitud: Number(lugar.lat),
            longitud: Number(lugar.lon),
            place_id: lugar.place_id || null
        };
        setSeleccionado(true);
        setValue(punto.nombre);
        setSugerencias([]);
        setEstado("");
        onSelect(punto);
    };

    const seleccionarParadero = (p) => {
        setSeleccionado(true);
        setValue(p.nombre);
        setSugerencias([]);
        setEstado("");
        onSelect({ ...p, latitud: Number(p.latitud), longitud: Number(p.longitud) });
    };

    const mostrar = !disabled && activo && !seleccionado && texto.length >= 3 && consulta === texto && (paraderos.length > 0 || sugerencias.length > 0 || estado);
    return (
        <div className="route-input-group" onBlur={e => {
            if (!e.currentTarget.contains(e.relatedTarget)) setActivo(false);
        }}>
            <label htmlFor={id}>{label}</label>
            <div style={{ position: "relative", width: "100%" }}>
                <input
                    id={id}
                    type="text"
                    value={value}
                    disabled={disabled}
                    onFocus={() => setActivo(true)}
                    onKeyDown={e => { if (e.key === "Escape") setActivo(false); }}
                    onChange={e => {
                        setValue(e.target.value);
                        setSeleccionado(false);
                        setActivo(true);
                        setSugerencias([]);
                        setEstado("");
                        onSelect(null);
                    }}
                    placeholder="Busca una avenida, calle o lugar"
                    autoComplete="off"
                />
                {mostrar && (
                    <div className="geoapify-dropdown" aria-label={`Sugerencias de ${label}`}>
                        {paraderos.map(p => <button key={`stop-${p.id_paradero}`} type="button" onClick={() => seleccionarParadero(p)}>
                            {p.nombre} <small>· Paradero</small>
                        </button>)}
                        {sugerencias.map((lugar, index) => (
                            <button key={lugar.place_id || index} type="button" onClick={() => seleccionarLugar(lugar)}>
                                {lugar.formatted || lugar.address_line1 || lugar.name}
                            </button>
                        ))}
                        {estado && <p className="geoapify-status" role="status">{estado}</p>}
                        {sugerencias.length > 0 && <div className="geoapify-attribution">Powered by <a href="https://www.geoapify.com/" target="_blank" rel="noreferrer">Geoapify</a></div>}
                    </div>
                )}
            </div>
        </div>
    );
}
