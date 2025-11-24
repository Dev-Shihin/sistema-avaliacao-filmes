import { useState } from "react";
import { NavLink } from "react-router-dom";
import DropdownMenu from "./DropdownMenu";
import useAuth from "../hooks/useAuth";

export default function Header() {
  const { isLogged, username, loading, logout } = useAuth();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const toggleMenu = () => setIsMenuOpen((v) => !v);
  const toggleDropdown = () => setIsDropdownOpen((v) => !v);

  if (loading) {
    return (
      <header className="bg-purple-800 flex justify-between items-center h-14 px-4">
        <div className="bg-gray-300 w-32 h-6 animate-pulse rounded" />
      </header>
    );
  }

  return (
    <header className="bg-purple-800 flex flex-wrap justify-between items-center h-14 px-4">
      <div>
        <h1 className="font-bold text-lg text-white">Portal Filmes</h1>
      </div>

      <button className="lg:hidden text-white" onClick={toggleMenu}>
        {isMenuOpen ? "Fechar" : "Menu"}
      </button>

      <nav
        className={`lg:flex ${
          isMenuOpen ? "block" : "hidden"
        } absolute lg:static bg-purple-800 w-full lg:w-auto top-14 left-0 z-10`}
      >
        <ul className="flex flex-col lg:flex-row gap-4 p-4 lg:p-0">
          <li>
            <NavLink to="/app" className="text-white hover:underline">
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/app/movies" className="text-white hover:underline">
              Filmes
            </NavLink>
          </li>
          <li>
            <NavLink to="/app/genre" className="text-white hover:underline">
              Gêneros
            </NavLink>
          </li>
          <li>
            <NavLink to="/app/profile" className="text-white hover:underline">
              Perfil
            </NavLink>
          </li>
          <li>
            <NavLink to="/app/contato" className="text-white hover:underline">
              Contato
            </NavLink>
          </li>

          {isLogged && (
            <li>
              <NavLink to="/app/settings" className="text-white hover:underline">
                Configurações
              </NavLink>
            </li>
          )}

          <li className="block lg:hidden">
            <button
              onClick={toggleDropdown}
              className="bg-blue-600 text-white py-1 px-4 rounded hover:bg-blue-700 transition w-full text-center"
            >
              Minhas Listas
            </button>
            {isDropdownOpen && <DropdownMenu />}
          </li>

          {isLogged && (
            <li className="block lg:hidden mt-2">
              <button
                onClick={logout}
                className="bg-white text-purple-800 px-4 py-1 rounded hover:bg-gray-200 transition w-full"
              >
                Sair
              </button>
            </li>
          )}
        </ul>
      </nav>

      <div className="hidden lg:flex gap-4 items-center">
        {isLogged ? (
          <>
            <button
              onClick={toggleDropdown}
              className="bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition"
            >
              Minhas Listas
            </button>
            {isDropdownOpen && <DropdownMenu />}

            <div className="flex items-center gap-4">
              <p className="text-white">Olá, {username}</p>
              <button
                onClick={logout}
                className="bg-white text-purple-800 px-4 py-1 rounded hover:bg-gray-200 transition"
              >
                Sair
              </button>
            </div>
          </>
        ) : null}
      </div>
    </header>
  );
}