import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "./ciudad.css";
import RutaMapa from "./RutaMapa";
import headerEmpresas from "./imagenes_f/graficos.png";
import imagenRuta from "./imagenes_f/graficos.png";
import headerEmpresas_2 from "./imagenes_f/arq_masivo.png";
import headerEmpresas_3 from "./imagenes_f/mega_bus.png";
import headerEmpresas_4 from "./imagenes_f/emirasetran.png";


const informacionEmpresas = [
    {
        id_empresa: 1,
        nombre: "Empresa de Transportes Alto Selva Alegre",
        descripcion:
            "Empresa de transporte urbano que conecta Alto Selva Alegre, Miraflores, el centro histórico y distintas zonas importantes de Arequipa.",
        imagenCabecera: headerEmpresas,
        imagenEmpresa: headerEmpresas,
        disponible: true
    },
    {
        id_empresa: 2,
        nombre: "Empresa de Transportes AQP Masivo S.A.C.",
        descripcion:
            "Empresa de transporte urbano que cubre la Ruta T6 entre Paucarpata y José Luis Bustamante y Rivero, conectando avenidas principales y paraderos importantes de Arequipa.",
        imagenCabecera: headerEmpresas_2,
        imagenEmpresa: headerEmpresas_2,
        disponible: true
    },
    {
        id_empresa: 3,
        nombre: "Empresa de Transportes Mega Bus",
        descripcion:
            "Empresa de transporte urbano disponible próximamente en SmartBus.",
        imagenCabecera: headerEmpresas_3,
        imagenEmpresa: headerEmpresas_3,
        disponible: true
    },
    {
        id_empresa: 4,
        nombre: "Emarsistran",
        descripcion:
            "Empresa de transporte urbano disponible próximamente en SmartBus.",
        imagenCabecera: headerEmpresas_4,
        imagenEmpresa: headerEmpresas_4,
        disponible: true
    }
];

// El backend devuelve { route: {...}, coordenada: [...] }.
// Normalizamos los nombres para que Provincia.js y RutaMapa reciban
// siempre el formato que esperan, incluso desde sessionStorage.
function normalizarEmpresa(datos) {
    if (!datos) return null;

    return {
        ...datos,
        nombre: datos.nombre ?? datos.nombre_empresa,
        nombre_empresa: datos.nombre_empresa ?? datos.nombre
    };
}

function normalizarRuta(item) {
    if (!item) return null;

    const ruta = item.route ?? item;
    if (!ruta) return null;

    const puntos = item.coordenada ?? item.coordenadas ??
        ruta.coordenadas ?? ruta.coordenada ?? [];

    const coordenadas = (Array.isArray(puntos) ? puntos : []).map((punto) => ({
        ...punto,
        id_coordenada: punto.id_coordenada ?? punto.idCoordenada,
        id_ruta: punto.id_ruta ?? punto.idRuta,
        id_paradero: punto.id_paradero ?? punto.idParadero
    }));

    return {
        ...ruta,
        idRuta: ruta.idRuta ?? ruta.id_ruta,
        id_ruta: ruta.id_ruta ?? ruta.idRuta,
        imagen: ruta.imagen ?? ruta.imagen_url ?? null,
        imagen_url: ruta.imagen_url ?? ruta.imagen ?? null,
        coordenadas,
        paraderos: Array.isArray(ruta.paraderos) ? ruta.paraderos : []
    };
}

function normalizarRutas(items) {
    return (Array.isArray(items) ? items : [])
        .map(normalizarRuta)
        .filter(Boolean);
}

function leerAlmacenado(clave) {
    try {
        const valor = sessionStorage.getItem(clave);
        return valor ? JSON.parse(valor) : null;
    } catch (error) {
        console.warn(`No se pudo leer ${clave} desde sessionStorage:`, error);
        return null;
    }
}

export default function EmpresaDetalle({
    empresa,
    rutasEmpresa,
    rutaSeleccionada,
    setRutaSeleccionada,
    user
}) {
    const location = useLocation();
    const navigate = useNavigate();
    const { id_empresa } = useParams();

    const reelRef = useRef(null);

    const empresaInicial = normalizarEmpresa(
        location.state?.empresa ||
        empresa ||
        leerAlmacenado("empresaSeleccionada")
    );

    const rutasIniciales = normalizarRutas(
        location.state?.rutas ||
        rutasEmpresa ||
        leerAlmacenado("rutasEmpresa") ||
        []
    );

    const rutaInicial = normalizarRuta(
        location.state?.rutaSeleccionada ||
        rutaSeleccionada ||
        leerAlmacenado("rutaSeleccionada") ||
        rutasIniciales[0] ||
        null
    );

    const [empresaActual, setEmpresaActual] = useState(empresaInicial);
    const [rutasActuales, setRutasActuales] = useState(rutasIniciales);
    const [rutaActual, setRutaActual] = useState(rutaInicial);
    const [empresaActivaId, setEmpresaActivaId] = useState(
        empresaInicial?.id_empresa || id_empresa
    );
    const [cargandoEmpresa, setCargandoEmpresa] = useState(false);

    const infoVisualEmpresa =
        informacionEmpresas.find(
            (item) => Number(item.id_empresa) === Number(empresaActivaId)
        ) || informacionEmpresas[0];

    const imagenCabecera =
        infoVisualEmpresa?.imagenCabecera || headerEmpresas;

    const imagenEmpresa =
        infoVisualEmpresa?.imagenEmpresa || headerEmpresas;

    const descripcionEmpresa =
        infoVisualEmpresa?.descripcion ||
        "Rutas y recorridos disponibles en SmartBus.";

    const cargarEmpresaPorId = async (idEmpresa, cambiarUrl = true) => {
        const infoEmpresaReel = informacionEmpresas.find(
            (item) => Number(item.id_empresa) === Number(idEmpresa)
        );

        if (infoEmpresaReel && !infoEmpresaReel.disponible) {
            alert("Esta empresa estará disponible próximamente.");
            return;
        }

        try {
            setCargandoEmpresa(true);

            const res = await axios.get(
                `http://localhost:8080/api/v2/empresa/${idEmpresa}`
            );

            console.log("RESPUESTA COMPLETA DEL BACKEND:", res.data);
            
            if (res.data.status !== 1) {
                alert("No se encontró información de la empresa.");
                return;
            }

            const empresaCargada = normalizarEmpresa(res.data.empresa);
            const rutasCargadas = normalizarRutas(res.data.rutas);
            const primeraRuta = rutasCargadas[0] ?? null;

            console.log("EMPRESA NORMALIZADA:", empresaCargada);
            console.log("RUTAS NORMALIZADAS:", rutasCargadas);
            console.log("COORDENADAS DE LA PRIMERA RUTA:", primeraRuta?.coordenadas);

            setEmpresaActual(empresaCargada);
            setRutasActuales(rutasCargadas);
            setRutaActual(primeraRuta);
            setEmpresaActivaId(idEmpresa);

            if (setRutaSeleccionada) {
                setRutaSeleccionada(primeraRuta);
            }

            sessionStorage.setItem(
                "empresaSeleccionada",
                JSON.stringify(empresaCargada)
            );
            sessionStorage.setItem(
                "rutasEmpresa",
                JSON.stringify(rutasCargadas)
            );
            sessionStorage.setItem(
                "rutaSeleccionada",
                JSON.stringify(primeraRuta)
            );

            if (cambiarUrl) {
                navigate(`/empresa/${idEmpresa}`);
            }
        } catch (error) {
            console.error("Error cargando empresa:", error);
            console.error("RESPUESTA DEL ERROR HTTP:", error.response?.data);
            alert("No se pudo cargar la información de la empresa.");
        } finally {
            setCargandoEmpresa(false);
        }
    };

    // Consultar el backend aunque existan datos antiguos en sessionStorage.
    useEffect(() => {
        if (id_empresa) {
            cargarEmpresaPorId(id_empresa, false);
        }
    }, [id_empresa]);

    const seleccionarRuta = (ruta) => {
        setRutaActual(ruta);

        if (setRutaSeleccionada) {
            setRutaSeleccionada(ruta);
        }

        sessionStorage.setItem("rutaSeleccionada", JSON.stringify(ruta));
    };

    const scrollLeft = () => {
        reelRef.current?.scrollBy({ left: -300, behavior: "smooth" });
    };

    const scrollRight = () => {
        reelRef.current?.scrollBy({ left: 300, behavior: "smooth" });
    };

    
    if (!empresaActual) {
        return (
            <div className="ciudad-container">
                <section
                    className="ciudad-hero"
                    style={{ backgroundImage: `url(${imagenCabecera})` }}
                >
                    <div className="ciudad-overlay">
                        <h1>Empresa no encontrada</h1>
                        <p>No se pudo cargar la información de la empresa.</p>
                    </div>
                </section>

                <div className="no-encontrado">
                    Empresa ID: {id_empresa}
                </div>
            </div>
        );
    }
    console.log("RUTA ACTUAL EN PANTALLA:", rutaActual);
    console.log("COORDENADAS PARA EL MAPA:", rutaActual?.coordenadas);
    return (
        <div className="ciudad-container">
            <section
                className="ciudad-hero"
                style={{ backgroundImage: `url(${imagenCabecera})` }}
            >
                <div className="ciudad-overlay">
                    <h1>{empresaActual.nombre}</h1>
                    <p>{descripcionEmpresa}</p>

                </div>
            </section>

            <section className="empresa-reel-section">
                <h2>Empresas disponibles</h2>

                <div className="reel-container empresa-reel-container">
                    <button className="arrow left" onClick={scrollLeft}>
                        ❮
                    </button>

                    <div className="reel empresa-reel" ref={reelRef}>
                        {informacionEmpresas.map((empresaReel) => (
                            <div
                                key={empresaReel.id_empresa}
                                className={`reel-item empresa-reel-item ${
                                    Number(empresaActivaId) ===
                                    Number(empresaReel.id_empresa)
                                        ? "empresa-reel-activa"
                                        : ""
                                } ${
                                    !empresaReel.disponible
                                        ? "empresa-reel-deshabilitada"
                                        : ""
                                }`}
                                onClick={() =>
                                    cargarEmpresaPorId(empresaReel.id_empresa)
                                }
                            >
                                <img
                                    src={empresaReel.imagenEmpresa}
                                    alt={empresaReel.nombre}
                                />

                                <p>{empresaReel.nombre}</p>

                                {!empresaReel.disponible && (
                                    <span>Próximamente</span>
                                )}
                            </div>
                        ))}
                    </div>

                    <button className="arrow right" onClick={scrollRight}>
                        ❯
                    </button>
                </div>
            </section>

            <section className="rutas-botones-section">
                <h2>Rutas de {empresaActual.nombre}</h2>

                {cargandoEmpresa ? (
                    <p>Cargando rutas...</p>
                ) : rutasActuales.length > 0 ? (
                    <div className="rutas-botones">
                        {rutasActuales.map((ruta) => (
                            <button
                                key={ruta.idRuta}
                                className={`ruta-boton ${
                                    rutaActual &&
                                    Number(rutaActual.idRuta) ===
                                        Number(ruta.idRuta)
                                        ? "ruta-boton-activo"
                                        : ""
                                }`}
                                onClick={() => seleccionarRuta(ruta)}
                            >
                                {ruta.nombre_ruta}
                            </button>
                        ))}
                    </div>
                ) : (
                    <p>No hay rutas registradas para esta empresa.</p>
                )}
            </section>

            {rutaActual && (
                <section className="resultado-container">
                    <div className="resultado-card">
                        <div className="resultado-imagen">
                            <img
                                src={rutaActual.imagen || imagenRuta}
                                alt={rutaActual.nombre_ruta}
                                onError={(event) => {
                                    // Si la ruta de imagen del backend no se sirve en React,
                                    // mostrar una imagen local sin repetir el error.
                                    event.currentTarget.onerror = null;
                                    event.currentTarget.src = imagenRuta;
                                }}
                            />
                        </div>

                        <div className="resultado-info">
                            <h2>{rutaActual.nombre_ruta}</h2>

                            <p className="descripcion">
                                Esta ruta conecta{" "}
                                <strong>{rutaActual.origen}</strong> con{" "}
                                <strong>{rutaActual.destino}</strong>.
                            </p>

                            <div className="resultado-detalles">
                                <p>
                                    <strong>Origen:</strong>{" "}
                                    {rutaActual.origen}
                                </p>

                                <p>
                                    <strong>Destino:</strong>{" "}
                                    {rutaActual.destino}
                                </p>

                                <p>
                                    <strong>Distancia:</strong>{" "}
                                    {rutaActual.distancia} km
                                </p>

                                <p>
                                    <strong>Duración estimada:</strong>{" "}
                                    {rutaActual.duracion}
                                </p>

                                <p>
                                    <strong>Paraderos registrados:</strong>{" "}
                                    {rutaActual.paraderos.length > 0
                                        ? rutaActual.paraderos.length
                                        : new Set(
                                            rutaActual.coordenadas
                                                .map((p) => p.id_paradero)
                                                .filter((id) => id != null)
                                        ).size}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            )}
            
            {rutaActual && <RutaMapa ruta={rutaActual} user={user} />}

            
        </div>
    );
}