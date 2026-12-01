import { useState } from "react"; 
import axios from "axios";
import { useNavigate } from "react-router-dom";
import './registro.css';

export default function ListUsers() {
    const navigate = useNavigate();

    const [inputs, setInputs] = useState({});
    const [alerts, setAlert] = useState(null);

    const handleChange = (event) => {
        const name = event.target.name;
        const value = event.target.value;
        setInputs(values => ({...values, [name]: value}));
    }
const handleSubmit = (event) => {
    event.preventDefault();

    console.log("CHECKPOINT 1: Se ejecutó handleSubmit");
    console.log("Datos que voy a enviar:", inputs);

    axios.post('http://localhost:8080/api/v1/users', inputs)
        .then(function(response) {
            console.log("CHECKPOINT 2: Backend respondió");
            console.log("Respuesta del backend:", response.data);
            navigate("/");
        })
        .catch(function(error) {

            console.log("CHECKPOINT ERROR");

            if (error.response) {
                console.log("STATUS:", error.response.status);
                console.log("DATA:", error.response.data);
                console.log("TIPO:", typeof error.response.data);

                alert(
                    error.response.data +
                    "\n\nPor favor, completa los campos."
                );
            } else {
                console.log("ERROR SIN RESPUESTA:", error.message);
            }
        });
};

    return (
        <div className="register-page">
            <div className="register-card">
                <h2>Crea tu cuenta</h2>
 
                {alerts && (
                    <div style={{
                        color: alerts.type === "error" ? "red" : "green",
                        marginBottom: "15px",
                        fontWeight: "bold"
                    }}>
                        {alerts.message}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="register-group">
                        <label>DNI:</label>
                        <input
                            type="text"
                            name="dni"
                            onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, '').slice(0, 8);
                                handleChange({ target: { name: 'dni', value: val } });
                            }}
                            value={inputs.dni || ''}
                            placeholder="Ingresa tu DNI"
                            maxLength={8}
                        />
                        {inputs.dni && inputs.dni.length < 8 && (
                            <span className="register-warning">⚠ El DNI debe tener exactamente 8 dígitos</span>
                        )}
                    </div>
                       
                    <div className="register-group">
                        <label>Nombre:</label>
                        <input type="text" name="name" onChange={handleChange} placeholder="Ingresa tu nombre" />
                    </div>

                    <div className="register-group">
                        <label>Apellido:</label>
                        <input type="text" name="apellido" onChange={handleChange} placeholder="Ingresa tu apellido" />
                    </div>

                    <div className="register-group">
                        <label>Nombre de Usuario:</label>
                        <input type="text" name="username" onChange={handleChange} placeholder="Ingresa tu nombre de usuario" />
                    </div>

                    <div className="register-group">
                        <label>Número:</label>
                        <input
                            type="text"
                            name="numero"
                            onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, '').slice(0, 9);
                                handleChange({ target: { name: 'numero', value: val } });
                            }}
                            value={inputs.numero || ''}
                            placeholder="Ingresa tu número"
                            maxLength={9}
                        />
                        {inputs.numero && inputs.numero.length < 9 && (
                            <span className="register-warning">⚠ El número debe tener 9 dígitos</span>
                        )}
                    </div>
                         
                    <div className="register-group">
                        <label>Correo electrónico:</label>
                        <input
                            type="email"
                            name="email"
                            onChange={handleChange}
                            pattern="^[^@]+@[^@]+\.[a-zA-Z]{2,}$"
                            title="Ingresa un correo válido, como ejemplo@correo.com"
                            placeholder="Ingresa tu correo"
                        />
                    </div>

                    <div className="register-group">
                        <label>Contraseña:</label>
                        <input type="password" name="password" onChange={handleChange} placeholder="Crea una contraseña" />
                    </div>

                    <button type="submit" className="btn-register">Crear cuenta</button>
                </form>
            </div>
        </div>
    )
}