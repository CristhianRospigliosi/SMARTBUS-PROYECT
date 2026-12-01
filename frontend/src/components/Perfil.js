import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaPencilAlt, FaCheck } from "react-icons/fa";
import './UserPerfil.css';

export default function Perfil({ user, setUser, setAtraccion, setProvincia }) {
    console.log("USER EN PERFIL:", user?.apellido);
    const navigate = useNavigate();
    const [visitadas, setVisitadas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showNoUser, setShowNoUser] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const handleDeleteClick = () => {
        setShowConfirm(true); // Mostrar mensaje  
    };

    const confirmDelete = async () => {

        try {
            const url = `http://localhost:8080/api/v1/delete_user/${user.dni}`;

            const response = await axios.delete(url);

            if (response.data.status === 1) {
            alert("Your account has been deleted 😢");
            setUser(null);
            navigate("/");
            } else {
            alert("No se pudo eliminar la cuenta.");
            }
            console.log(JSON.stringify(response.data.user, null, 2));

        } catch (error) {
            alert("Error eliminando cuenta.");
        }
        };



    const [isEditingName, setIsEditingName] = useState(false);
    const [isEditingApellido, setIsEditingApellido] = useState(false);
    const [tempName, setTempName] = useState("");
    const [tempApellido, setTempApellido] = useState("");
    const [isEditingNumero, setIsEditingNumero] = useState(false);
    const [isEditingEmail, setIsEditingEmail] = useState(false);
    const [tempNumero, setTempNumero] = useState("");
    const [tempEmail, setTempEmail] = useState("");

    const handleVisitadaClick = async (atraccion) => {
    const id = atraccion.atraccion_id;       
    const provinciaId = atraccion.provincia_id;

    try {
        const provinciaRes = await axios.get(`http://localhost:80/api_2/provincia/${provinciaId}`);
        const provincia = provinciaRes.data.provincia;

        const atraccionRes = await axios.get(`http://localhost:80/api_2/atraccion/${id}`);
        const atraccionCompleta = atraccionRes.data.atraccion;

        setProvincia(provincia);
        setAtraccion(atraccionCompleta);

        navigate("/atraccion/search");

    } catch (error) {
        console.error(error);
        alert("Error cargando información.");
    }
};





    useEffect(() => {
        if (!user) {
            setShowNoUser(true);
            const timer = setTimeout(() => {
                navigate("/"); // redirige después de 1.5 segundos
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [user, navigate]);

    useEffect(() => {
        const fetchVisitadas = async () => {
            if (!user?.dni) return;

            try {
                const res = await axios.get(`http://localhost:80/api_2/visitadas/${user?.id}`);
                if (res.data && res.data.status === 1 && Array.isArray(res.data.visitadas)) {
                    setVisitadas(res.data.visitadas);
                } else {
                    setVisitadas([]);
                }
            } catch (err) {
                console.error("Error cargando lugares visitados:", err);
                setVisitadas([]);
            } finally {
                setLoading(false);
            }
        };

        fetchVisitadas();
    }, [user]);

    if (showNoUser) return <h2>No user logged in</h2>;

    if (!user) return null; 

    const handleLogout = () => {
        setUser(null);
        navigate("/");
    };

    const validarCampo = (field, value) => {
    const limpio = String(value || "").trim();

        if (limpio === "") {
            return "El campo no puede estar vacío.";
        }

        if (field === "numero") {
            if (!/^\d{9}$/.test(limpio)) {
                return "El número debe tener exactamente 9 dígitos.";
            }
        }

        if (field === "email") {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

            if (!emailRegex.test(limpio)) {
                return "Ingrese un correo válido. Ejemplo: usuario@gmail.com";
            }

            const dominio = limpio.split("@")[1]?.toLowerCase() || "";

            if (dominio.includes("smartbus")) {
                return "No se permite usar correos con smartbus después del @.";
            }
        }

        return null;
    };

    const saveField = async (field, value) => {
        const limpio = String(value || "").trim();

        const error = validarCampo(field, limpio);

        if (error) {
            alert(error);
            return false;
        }

        try {
            const res = await axios.post(
                "http://localhost:8080/api/v1/update",
                {
                    id: user?.dni,
                    field,
                    value: limpio
                }
            );

            if (res.data.status === 1) {
                setUser({ ...user, [field]: limpio });
                return true;
            } else {
                alert(res.data.message || "No se pudo actualizar el dato.");
                return false;
            }
        } catch (err) {
            console.error("Error updating", field, err);
            alert("Error al actualizar el dato.");
            return false;
        }
    };

    return (
        <div className="user-profile">
            <h2>Mi Perfil</h2>

            <div className="profile-card">
                <div className="no">
                <div className="avatar">👤</div>
                <button className="delete-btn" onClick={handleDeleteClick}>Delete</button>
                </div>
                <div className="info">
                {/* NOMBRE */}
                    <p>
                        <strong>Nombre:</strong>{" "}
                        {isEditingName ? (
                            <>
                                <input
                                    value={tempName}
                                    autoFocus
                                    onChange={(e) => setTempName(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            saveField("nombre", tempName);
                                            setIsEditingName(false);
                                        }
                                    }}
                                />
                                <span
                                    className="edit-icon-b2"
                                    onClick={() => {
                                        saveField("nombre", tempName);
                                        setIsEditingName(false);
                                    }}
                                >
                                    <FaCheck />
                                </span>
                            </>
                        ) : (
                            <>
                                {user?.nombre}{" "}
                                <span
                                    className="edit-icon-b2"
                                    onClick={() => {
                                        setTempName(user?.nombre);
                                        setIsEditingName(true);
                                    }}
                                >
                                    <FaPencilAlt />
                                </span>
                            </>
                        )}
                    </p>

                    {/* APELLIDO */}
                    <p>
                        <strong>Apellido:</strong>{" "}
                        {isEditingApellido ? (
                            <>
                                <input
                                    value={tempApellido}
                                    autoFocus
                                    onChange={(e) => setTempApellido(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            saveField("apellido", tempApellido);
                                            setIsEditingApellido(false);
                                        }
                                    }}
                                />
                                <span
                                    className="edit-icon-b2"
                                    onClick={() => {
                                        saveField("apellido", tempApellido);
                                        setIsEditingApellido(false);
                                    }}>
                                    <FaCheck />
                                </span>
                            </>
                        ) : (
                            <>
                                {user?.apellido}{" "}
                                <span
                                    className="edit-icon-b2"
                                    onClick={() => {
                                        setTempApellido(user?.apellido);
                                        setIsEditingApellido(true);
                                    }}>
                                    <FaPencilAlt />
                                </span>
                            </>
                        )}
                    </p>
                    {/* NUMERO */}
                    <p>
                        <strong>Numero:</strong>{" "}
                        {isEditingNumero ? (
                            <>
                                <input
                                    value={tempNumero}
                                    autoFocus
                                    onChange={(e) => setTempNumero(e.target.value)}
                                    onKeyDown={async (e) => {
                                        if (e.key === "Enter") {
                                            const ok = await saveField("numero", tempNumero);
                                            if (ok) {
                                                setIsEditingNumero(false);
                                            }
                                        }
                                    }}
                                />
                                <span
                                    className="edit-icon-b2"
                                    onClick={async () => {
                                        const ok = await saveField("numero", tempNumero);
                                        if (ok) {
                                            setIsEditingNumero(false);
                                        }
                                    }}
                                >
                                    <FaCheck />
                                </span>
                            </>
                        ) : (
                            <>
                                {user?.numero}{" "}
                                <span
                                    className="edit-icon-b2"
                                    onClick={() => {
                                        setTempNumero(user?.numero);
                                        setIsEditingNumero(true);
                                    }}>
                                    <FaPencilAlt />
                                </span>
                            </>
                        )}
                    </p>
                    <p>
                        <strong>Email:</strong>{" "}
                        {isEditingEmail ? (
                            <>
                                <input
                                    value={tempEmail}
                                    autoFocus
                                    onChange={(e) => setTempEmail(e.target.value)}
                                    onKeyDown={async (e) => {
                                        if (e.key === "Enter") {
                                            const ok = await saveField("email", tempEmail);
                                            if (ok) {
                                                setIsEditingEmail(false);
                                            }
                                        }
                                    }}
                                />
                                <span
                                    className="edit-icon-b2"
                                    onClick={async () => {
                                        const ok = await saveField("email", tempEmail);
                                        if (ok) {
                                            setIsEditingEmail(false);
                                        }
                                    }}
                                >
                                    <FaCheck />
                                </span>
                            </>
                        ) : (
                            <>
                                {user?.email}{" "}
                                <span
                                    className="edit-icon-b2"
                                    onClick={() => {
                                        setTempEmail(user?.email);
                                        setIsEditingEmail(true);
                                    }}>
                                    <FaPencilAlt />
                                </span>
                            </>
                        )}
                    </p>
                </div>
            </div>

            <button onClick={handleLogout}>Logout</button>

            {showConfirm && (
                <div className="modal-overlay">
                <div className="modal-box">
                    <p className="modal-text">
                    ¿Seguro que quieres borrar tu cuenta? 😢
                    </p>

                    <div className="modal-actions">
                    <button className="yes" onClick={confirmDelete}>Sí, borrar</button>
                    <button className="no" onClick={() => setShowConfirm(false)}>Cancelar</button>
                    </div>
                </div>
                </div>
            )}
        </div>
    );
}
