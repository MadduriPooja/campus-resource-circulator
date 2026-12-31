function Navbar({ currentPage, setCurrentPage }) {
  return (
    <nav className="navbar">

      <div
        className="logo"
        onClick={() => setCurrentPage("home")}
      >
        🎓 CampusCirculator
      </div>

      <div className="nav-links">

        <button
          onClick={() => setCurrentPage("home")}
        >
          Home
        </button>

        <button
          onClick={() => setCurrentPage("add")}
        >
          Add Resource
        </button>

      </div>

    </nav>
  );
}

export default Navbar;