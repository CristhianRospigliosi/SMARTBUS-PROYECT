import { FaBus, FaMapMarkerAlt, FaCalendarAlt, FaShieldAlt } from "react-icons/fa";
import { useEffect } from "react";
import "./AboutUs.css";
import BusRoutePlanner from "./BusRoutePlanner";

export default function ListUser({ setAtraccion }) {
    useEffect(() => { setAtraccion({ atraccion_id: 107 }); }, [setAtraccion]);
    return (
        <main>
            <>
                <BusRoutePlanner />
                <section className="features-bar">
                    <div className="feature-item">
                        <div className="feature-icon">
                            <FaBus />
                        </div>
                        <div>
                            <h3>Rutas confiables</h3>
                            <p>Información actualizada para tu viaje.</p>
                        </div>
                    </div>

                    <div className="feature-item">
                        <div className="feature-icon">
                            <FaMapMarkerAlt />
                        </div>
                        <div>
                            <h3>Destinos increíbles</h3>
                            <p>Conoce lo mejor de Arequipa y más.</p>
                        </div>
                    </div>

                    <div className="feature-item">
                        <div className="feature-icon">
                            <FaCalendarAlt />
                        </div>
                        <div>
                            <h3>Planifica fácil</h3>
                            <p>Encuentra horarios y opciones rápidamente.</p>
                        </div>
                    </div>

                    <div className="feature-item">
                        <div className="feature-icon">
                            <FaShieldAlt />
                        </div>
                        <div>
                            <h3>Viaja seguro</h3>
                            <p>Tu seguridad es nuestra prioridad.</p>
                        </div>
                    </div>
                </section>
                
            </>
        </main>
        
    )
}