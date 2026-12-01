import './Header.css';
import { Link } from "react-router-dom";

export function Header({ toggleMenu }) {
  return (
    <header className="header">
      <button className="menu-button" onClick={toggleMenu}>
        <span className="hamburger-line"></span>
        <span className="hamburger-line"></span>
        <span className="hamburger-line"></span>
      </button>
      
      <div className="logo">
        <div className="logo-text">
          <span>Wild</span>
          <span>Roots</span>
        </div>
      </div>
      
      <div className="login-section">
        <div className="user-icon">👤</div>
        <Link to="/user/login">
          <button className="login-button">Login</button>
        </Link>
      </div>
    </header>
  );
}
