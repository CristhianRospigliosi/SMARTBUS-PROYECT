import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from "react-router-dom";
import { useState } from "react";
import './App.css';
import CreateUser from './components/CreateUser';
import ListUsers from './components/ListUsers';
import EmpresaDetalle from "./components/EmpresaDetalle";
import Perfil from './components/Perfil';
import Login from './components/Login';
import RDFPage from './components/RDFPage';
import Empresas from "./components/Provincia";
import Laboratorio from "./components/Laboratorio";
import './components/Header.css';

function AppContent() {
  const [user, setUser] = useState(null);
  const [atraccion, setAtraccion] = useState(null);
  const [provincia, setProvincia] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const [empresa, setEmpresa] = useState(null);
  const [rutasEmpresa, setRutasEmpresa] = useState([]);
  const [rutaSeleccionada, setRutaSeleccionada] = useState(null);

  const esCorreoSmartBus = (user) => {
    const email = user?.email || user?.correo || "";
    return email.toLowerCase().trim().endsWith("@smartbus.pe");
  };

  const esAdminSmartBus = esCorreoSmartBus(user);
  const path = location.pathname.startsWith("atraccion/search") ? "ciudad" : location.pathname.replace("/", "") || "home";

  const handleClear = () => {
    setAtraccion(null);
  };
 const emailUser = user?.email?.toLowerCase().trim() || "";

  const esAdminGlobal = [
    "raiza@smartbus.pe",
    "admin@smartbus.pe"
  ].includes(emailUser);

  const esAdminEmpresa = /@smartbus[1-4]\.pe$/.test(emailUser);

  const puedeEntrarRDF = esAdminGlobal || esAdminEmpresa;
  
  return (
    <>
      <header className="header">
        {/* Botón hamburguesa */}
        <button className="menu-button" onClick={toggleMenu}>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
        </button>

        {/* Logo Wild Roots */}
        <div className="logo">
          <Link to="/" >
          <div className="logo-text">
            <span>SmartRoads</span>
            {/*<span>Roots</span>*/}
          </div>
          </Link>
        </div>

        {/* Login */}
        {user ? (
          <div className="login-section">
            <Link  className="nav-link login-button" to="user/perfil">{user?.username}</Link>
          </div>
        ) : (
          <div className="login-section">
            <Link  to="user/login">
              <button className="login-button">Login</button>
            </Link>
          </div>
        )}
      </header>

      {/* --- SIDEBAR --- */}
      <aside className={isMenuOpen ? "active" : ""}>
        <nav>
          <ul>
            <li><Link to="/" onClick={toggleMenu}>Inicio</Link></li>

            {!user && (
              <li>
                <Link to="user/login" onClick={toggleMenu}>Login</Link>
              </li>
            )}

            <li><Link to="user/perfil" onClick={toggleMenu}>Profile</Link></li>
            <li><Link to="atraccion/provincia" onClick={toggleMenu}>Explorar</Link></li>

            <li><Link to="laboratorio/benchmark" onClick={toggleMenu}>Benchmark BDII</Link></li>

           {puedeEntrarRDF && (
              <li>
                <Link to="rdf" onClick={toggleMenu}>Panel empresa</Link>
              </li>
            )}
          </ul>
        </nav>
      </aside>

      {/* Overlay */}
      <div
        className={isMenuOpen ? "overlay active" : "overlay"}
        onClick={toggleMenu}
      ></div>

      {/* --- CONTENIDO PRINCIPAL --- */}
      <main className={`${isMenuOpen ? "menu-active" : ""} ${path}`}>
        <Routes>
          <Route path="laboratorio/benchmark" element={<Laboratorio mode="benchmark" />} />
          <Route path="laboratorio/distribucion" element={<Laboratorio mode="distributed" />} />
          <Route index element={<ListUsers setAtraccion={setAtraccion} setProvincia={setProvincia} user={user} atraccion={atraccion}/>} />
          <Route path="user/create" element={<CreateUser />}/>
          <Route path="user/login" element={<Login setUser={setUser} />} />
          <Route path="user/perfil" element={<Perfil user={user} setUser={setUser} setAtraccion={setAtraccion} setProvincia={setProvincia}/>}/>
          <Route 
            path="atraccion/provincia" 
            element={
              <Empresas 
                setEmpresa={setEmpresa} 
                setRutasEmpresa={setRutasEmpresa} 
                setRutaSeleccionada={setRutaSeleccionada}
              />
            }
          />
          <Route 
            path="rdf" 
            element={
              puedeEntrarRDF 
                ? <RDFPage user={user} /> 
                : <Navigate to="/" replace />
            } 
          />
          <Route 
            path="/empresas" 
            element={
              <Empresas 
                setEmpresa={setEmpresa} 
                setRutasEmpresa={setRutasEmpresa} 
                setRutaSeleccionada={setRutaSeleccionada}
              />
            } 
          />
          <Route 
            path="empresa/:id_empresa" 
            element={
              <EmpresaDetalle 
                empresa={empresa}
                rutasEmpresa={rutasEmpresa}
                rutaSeleccionada={rutaSeleccionada}
                setRutaSeleccionada={setRutaSeleccionada}
                user={user}
              />
            } 
          />
           
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <Router basename="/smartroad">
      <AppContent />
    </Router>
  );
}
