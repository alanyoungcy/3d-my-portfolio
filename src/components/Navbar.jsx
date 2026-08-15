import { NavLink } from "react-router-dom";

const Navbar = () => {
  return (
    <header className="header" style={{ zIndex: 1000 }}>
      <NavLink to="/" className="w-10 h-10 rounded-lg bg-white items-center justify-center flex font-bold shadow-md">
        <p className="blue-gradient_text">AY</p>
      </NavLink>
      <nav className="flex text-lg gap-7 font-medium" style={{ zIndex: 1000 }}>
        <NavLink
          to="/about"
          className={({ isActive }) =>
            isActive ? "text-blue-400" : "text-white"
          }>
          About
        </NavLink>
        <a
          href="https://github.com/alanyoungcy"
          target="_blank"
          rel="noopener noreferrer"
          className="text-white hover:text-blue-400 transition-colors">
          GitHub
        </a>
        <a
          href="https://www.linkedin.com/in/ciiotech/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-white hover:text-blue-400 transition-colors">
          LinkedIn
        </a>
        <NavLink
          to="/contact"
          className={({ isActive }) =>
            isActive ? "text-blue-400" : "text-white"
          }>
          Contact
        </NavLink>
      </nav>
    </header>
  );
};

export default Navbar;
