import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./explorar.css";
import headerEmpresas from "./imagenes_f/arequipa.png";

import imagen_1 from "./imagenes_f/graficos.png";
import imagen_2 from "./imagenes_f/arq_masivo.png";
import imagen_3 from "./imagenes_f/mega_bus.png";
import imagen_4 from "./imagenes_f/emirasetran.png";

export default function Empresas({
    setEmpresa,
    setRutasEmpresa,
    setRutaSeleccionada
}) {
    const navigate = useNavigate();

    const [empresasBD, setEmpresasBD] = useState([]);
    const [empresaVolteada, setEmpresaVolteada] = useState(null);

    const empresas = [
        {
            id_empresa: 1,
            nombre: "Empresa de Transportes Alto Selva Alegre",
            descripcion:
                "Empresa de transporte urbano que conecta Alto Selva Alegre, Miraflores, el centro histórico y distintas zonas importantes de Arequipa.",
            imagen: imagen_1,
            disponible: true
        },
        {
            id_empresa: 2,
            nombre: "Empresa de Transporte AQP Masivo S.A.C.",
            descripcion:
                "Empresa de transporte urbano que cubre la Ruta T6 entre Paucarpata y José Luis Bustamante y Rivero, conectando avenidas principales y paraderos importantes de Arequipa.",
            imagen: imagen_2,
            disponible: true
        },
        {
            id_empresa: 3,
            nombre: "Mega Bus",
            descripcion:
                "Mega Bus es una empresa de transporte urbano de Arequipa que conecta diferentes distritos de la ciudad mediante rutas accesibles y de uso diario, ofreciendo un servicio orientado a la movilidad segura y eficiente de los pasajeros.",
            imagen: imagen_3,
            disponible: true
        },
        {
            id_empresa: 4,
            nombre: "Emarsistran",
            descripcion:
                "Emarsistran es una empresa ficticia de transporte urbano dedicada a conectar el distrito de José Luis Bustamante y Rivero con el Centro Histórico de Arequipa. Su ruta “Alto de la Luna” busca cubrir zonas residenciales, avenidas principales y puntos de conexión importantes, ofreciendo un recorrido de ida y vuelta para pasajeros que se desplazan diariamente hacia el centro de la ciudad.",
            imagen: imagen_4,
            disponible: true
        }
    ];

    useEffect(() => {
        const cargarEmpresas = async () => {
            try {
                const res = await axios.get("http://localhost:8080/api/v2/empresas");

                if (res.data.status === 1) {
                    setEmpresasBD(res.data.empresas);
                }
            } catch (error) {
                console.error("Error cargando empresas:", error);
            }
        };

        cargarEmpresas();
    }, []);

    const obtenerEmpresaBD = (id_empresa) => {
        return empresasBD.find(
            (empresa) => Number(empresa.id_empresa) === Number(id_empresa)
        );
    };

    const voltearBloque = (id_empresa) => {
        setEmpresaVolteada((actual) =>
            actual === id_empresa ? null : id_empresa
        );
    };

    const handleEmpresaClick = async (id_empresa, disponible = true) => {
        if (!disponible) {
            alert("Esta empresa estará disponible próximamente.");
            return;
        }

        try {
            const res = await axios.get(
                `http://localhost:8080/api/v2/empresa/${id_empresa}`
            );

            console.log("RESPUESTA COMPLETA DEL BACKEND:", JSON.stringify(res.data, null, 2));

            if (res.data.status !== 1) {
                alert("No se encontró información de la empresa.");
                return;
            }

            const empresa = res.data.empresa;
            const rutas = res.data.rutas || [];
            const primeraRuta = rutas.length > 0 ? rutas[0] : null;

            setEmpresa(empresa);
            setRutasEmpresa(rutas);
            setRutaSeleccionada(primeraRuta);

            sessionStorage.setItem("empresaSeleccionada", JSON.stringify(empresa));
            sessionStorage.setItem("rutasEmpresa", JSON.stringify(rutas));
            sessionStorage.setItem("rutaSeleccionada", JSON.stringify(primeraRuta));

            navigate(`/empresa/${id_empresa}`, {
                state: {
                    empresa,
                    rutas,
                    rutaSeleccionada: primeraRuta
                }
            });

        } catch (error) {
            console.error("Error cargando empresa:", error);
            alert("No se pudo cargar la información de la empresa.");
        }
    };

    const empresaActual = empresas[0];
    const datosBD = obtenerEmpresaBD(empresaActual.id_empresa);

    return (
    <div className="explorar-container">
        <section
            className="explorar-hero"
            style={{ backgroundImage: `url(${headerEmpresas})` }}
        >
            <h1>Empresas</h1>
            <p>Conoce las empresas de transporte disponibles en SmartBus.</p>
        </section>

        {empresas.map((empresaActual) => {
            const datosBD = obtenerEmpresaBD(empresaActual.id_empresa);

            return (
                <section className="categoria" key={empresaActual.id_empresa}>
                    <div
                        className={`texto empresa-info-flip ${
                            empresaVolteada === empresaActual.id_empresa
                                ? "is-flipped"
                                : ""
                        }`}
                        onClick={() => voltearBloque(empresaActual.id_empresa)}
                    >
                        <div className="empresa-info-inner">
                            <div className="empresa-info-front">
                                <h2>{empresaActual.nombre_empresa}</h2>
                                <p>{empresaActual.descripcion}</p>
                                <small>
                                    Haz click aquí para ver los datos registrados.
                                </small>
                            </div>

                            <div className="empresa-info-back">
                                {datosBD ? (
                                    <>
                                        <h2>{datosBD.nombre_empresa}</h2>

                                        <div className="empresa-datos">
                                            <p>
                                                <strong>RUC:</strong>{" "}
                                                {datosBD.ruc}
                                            </p>

                                            <p>
                                                <strong>Teléfono:</strong>{" "}
                                                {datosBD.numero}
                                            </p>

                                            <p>
                                                <strong>Email:</strong>{" "}
                                                {datosBD.email}
                                            </p>

                                            <p>
                                                <strong>Página web:</strong>{" "}
                                                {datosBD.pg_web
                                                    ? datosBD.pg_web
                                                    : "No registrada"}
                                            </p>
                                        </div>

                                        <small>
                                            Haz click otra vez para volver.
                                        </small>
                                    </>
                                ) : (
                                    <>
                                        <h2>Cargando información...</h2>
                                        <p>
                                            No se encontraron datos todavía.
                                        </p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="collage">
                        <div
                            className="collage-item img1"
                            onClick={() =>
                                handleEmpresaClick(
                                    empresaActual.id_empresa,
                                    empresaActual.disponible
                                )
                            }
                        >
                            <img
                                src={empresaActual.imagen}
                                alt={empresaActual.nombre_empresa}
                            />

                            <div className="collage-overlay">
                                <h4>
                                    {empresaActual.disponible
                                        ? "Ver rutas"
                                        : "Próximamente"}
                                </h4>
                            </div>
                        </div>
                    </div>
                </section>
            );
        })}
    </div>
);}