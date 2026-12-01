import { useState, useEffect } from "react"; 
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

export default function ListUsers() {
    const navigate = useNavigate();

    const [inputs, setInputs] = useState({
        name: "",
        apellido: "",
        email: "",
        contrasena: "",
        pais: ""
    });
    
    const {id} = useParams();

    useEffect(() => {
        getUser();
    }, []);

    function getUser(){
        axios.get(`http://localhost:80/api_2/user/${id}`).then(function(response){
            setInputs(response.data);
        });
    }

    const handleChange = (event) => {
        const name = event.target.name;
        const value = event.target.value;
        setInputs(values => ({...values, [name]: value}));
    }
    const handleSubmit = (event) => {
        event.preventDefault();
    
        axios.put(`http://localhost:80/api_2/user/${id}/edit`, inputs).then(function(response){
            navigate('/');
        });
    
    }; 
    return (
        <div>
            <h1>Edit User</h1>
            <form onSubmit={handleSubmit}>
                <table cellSpacing="10">
                    <tbody>
                        <tr>
                            <th>
                                <label>Name: </label>
                            </th>
                            <td>
                                <input value={inputs.name} type="text" name="name" onChange={handleChange}/>
                            </td>
                        </tr>
                        <tr>
                            <th>
                                <label>Apellido: </label>
                            </th>
                            <td>
                                <input value={inputs.apellido} type="text" name="apellido" onChange={handleChange}/>
                            </td>
                        </tr>
                        <tr>
                            <th>
                                <label>Email: </label>
                            </th>
                            <td>
                                <input value={inputs.email} type="text" name="email" onChange={handleChange}/>
                            </td>
                        </tr>
                        <tr>
                            <th>
                                <label>Contrasena: </label>
                            </th>
                            <td>
                                <input value={inputs.contrasena} type="text" name="contrasena" onChange={handleChange}/>
                            </td>
                        </tr>
                        <tr>
                            <th>
                                <label>Pais: </label>
                            </th>
                            <td>
                                <input value={inputs.pais} type="text" name="pais" onChange={handleChange}/>
                            </td>
                        </tr>
                        <tr>
                            <td colSpan="2" align="right">
                                <button type="submit">Save</button> 
                            </td>
                        </tr>
                    </tbody>
                </table>

                
            </form>
        </div>
    )
}