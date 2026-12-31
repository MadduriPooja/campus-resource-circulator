import { useEffect, useState } from "react";

import Login from "./auth/Login";

import {
  apiRequest,
  createBorrowRequest,
} from "./auth/api";

import Requests from "./requests/Requests";
import MyResources from "./resources/MyResources";

import "./App.css";

// Resource categories
const categories = [
  "All",
  "Books",
  "Electronics",
  "Notes",
  "Stationery",
  "Other",
];

// Category icons
const categoryIcons = {
  Books: "📚",
  Electronics: "🧮",
  Notes: "📝",
  Stationery: "📐",
  Other: "📦",
};

function App() {
  // Authentication
  const [user, setUser] = useState(null);
  const [checkingLogin, setCheckingLogin] = useState(true);

  // Resources
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [requestingId, setRequestingId] = useState(null);
  const [resourceError, setResourceError] = useState("");

  // Navigation
  const [page, setPage] = useState("dashboard");

  // Search and category filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // Add Resource form
  const [newResource, setNewResource] = useState({
    title: "",
    category: "Books",
  });

  // Restore login session
  useEffect(() => {
    let active = true;

    async function restoreLogin() {
      try {
        const response = await apiRequest("/api/auth/me");

        if (response.ok) {
          const student = await response.json();

          if (active) {
            setUser(student);
          }
        }
      } catch (error) {
        console.error("Login restoration failed:", error);
      } finally {
        if (active) {
          setCheckingLogin(false);
        }
      }
    }

    restoreLogin();

    return () => {
      active = false;
    };
  }, []);

  // Load resources from MongoDB whenever dashboard is opened
  useEffect(() => {
    if (!user) {
      setResources([]);
      setLoading(false);
      return;
    }

    if (page !== "dashboard") {
      return;
    }

    let active = true;

    async function loadResources() {
      setLoading(true);
      setResourceError("");

      try {
        const response = await apiRequest("/api/resources");

        if (!response.ok) {
          throw new Error(
            `Failed to load resources (${response.status})`
          );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid response from backend");
        }

        if (active) {
          setResources(data);
        }
      } catch (error) {
        console.error("Resource loading failed:", error);

        if (active) {
          setResourceError(
            "Unable to load resources. Check Spring Boot and MongoDB."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadResources();

    return () => {
      active = false;
    };
  }, [user, page]);

  // Search and filter resources
  const filteredResources = resources.filter((resource) => {
    const query = search.trim().toLowerCase();

    const title = (resource.title || "").toLowerCase();
    const owner = (resource.owner || "").toLowerCase();

    const matchesSearch =
      title.includes(query) || owner.includes(query);

    const matchesCategory =
      category === "All" || resource.category === category;

    return matchesSearch && matchesCategory;
  });

  // Dashboard statistics
  const totalResources = resources.length;

  const totalBooks = resources.filter(
    (resource) => resource.category === "Books"
  ).length;

  const totalNotes = resources.filter(
    (resource) => resource.category === "Notes"
  ).length;

  const totalContributors = new Set(
    resources.map((resource) => resource.owner).filter(Boolean)
  ).size;

  // Add a new resource
  const handleAddResource = async (event) => {
    event.preventDefault();

    const title = newResource.title.trim();

    if (!title) {
      alert("Please enter a resource name.");
      return;
    }

    const resource = {
      title,
      category: newResource.category,
      owner: user.email,
      icon: categoryIcons[newResource.category] || "📦",
    };

    setSaving(true);

    try {
      const response = await apiRequest("/api/resources", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(resource),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));

        throw new Error(
          data.message ||
            `Could not publish resource (${response.status})`
        );
      }

      const savedResource = await response.json();

      setResources((previous) => [
        savedResource,
        ...previous,
      ]);

      setNewResource({
        title: "",
        category: "Books",
      });

      setCategory("All");
      setSearch("");
      setPage("dashboard");

      alert("Resource published successfully!");
    } catch (error) {
      console.error(error);
      alert(error.message || "Could not publish resource.");
    } finally {
      setSaving(false);
    }
  };

  // Send borrowing request
  const handleBorrowRequest = async (resource) => {
    if (!resource.id) {
      alert("Invalid resource.");
      return;
    }

    if (
      resource.owner?.toLowerCase() ===
      user.email.toLowerCase()
    ) {
      alert("You cannot request your own resource.");
      return;
    }

    if (resource.status === "BORROWED") {
      alert("This resource is currently borrowed.");
      return;
    }

    setRequestingId(resource.id);

    try {
      const response = await createBorrowRequest(resource.id);

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));

        throw new Error(
          data.message || "Could not send borrowing request"
        );
      }

      alert("Borrowing request sent successfully!");
      setPage("sent");
    } catch (error) {
      console.error(error);
      alert(error.message || "Request failed.");
    } finally {
      setRequestingId(null);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      const response = await apiRequest("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      setUser(null);
      setResources([]);
      setPage("dashboard");
      setSearch("");
      setCategory("All");
    } catch (error) {
      console.error(error);
      alert("Could not log out. Please try again.");
    }
  };

  // Login restoration screen
  if (checkingLogin) {
    return (
      <div
        style={{
          padding: "50px",
          textAlign: "center",
          fontFamily: "Segoe UI, Arial, sans-serif",
        }}
      >
        <h2>🎓 CampusCircle</h2>
        <p>Checking your login...</p>
      </div>
    );
  }

  // Login screen
  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <div className="app-layout">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2 className="sidebar-logo">
          🎓 CampusCircle
        </h2>

        <p className="sidebar-label">MAIN MENU</p>

        <button
          type="button"
          className={page === "dashboard" ? "selected" : ""}
          onClick={() => setPage("dashboard")}
        >
          📊 Dashboard
        </button>

        <button
          type="button"
          className={page === "add" ? "selected" : ""}
          onClick={() => setPage("add")}
        >
          ➕ Add Resource
        </button>

        <button
          type="button"
          className={page === "mine" ? "selected" : ""}
          onClick={() => setPage("mine")}
        >
          📦 My Resources
        </button>

        <button
          type="button"
          className={page === "sent" ? "selected" : ""}
          onClick={() => setPage("sent")}
        >
          📤 My Requests
        </button>

        <button
          type="button"
          className={page === "received" ? "selected" : ""}
          onClick={() => setPage("received")}
        >
          📥 Received Requests
        </button>

        <p className="sidebar-label">CATEGORIES</p>

        {categories.map((item) => (
          <button
            type="button"
            key={item}
            className={
              category === item ? "selected-category" : ""
            }
            onClick={() => {
              setCategory(item);
              setPage("dashboard");
            }}
          >
            📁 {item}
          </button>
        ))}
      </aside>

      {/* MAIN CONTENT */}
      <div className="main-content">
        <header className="topbar">
          <div>
            <h2>Campus Resource Circulator</h2>
            <p>Share smarter. Learn together.</p>
          </div>

          <div className="topbar-actions">
            <span className="user-greeting">
              👋 {user.name}
            </span>

            <button
              type="button"
              className="add-button"
              onClick={() => setPage("add")}
            >
              + Add Resource
            </button>

            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        {/* DASHBOARD PAGE */}
        {page === "dashboard" ? (
          <main className="dashboard">
            {/* WELCOME BANNER */}
            <section className="welcome-banner">
              <span>
                🌱 CAMPUS SHARING COMMUNITY
              </span>

              <h1>
                Welcome to CampusCircle, {user.name}!
              </h1>

              <p>
                Discover resources, help fellow students,
                and build a sustainable campus.
              </p>
            </section>

            {/* STATISTICS */}
            <section className="stats-grid">
              <div className="stat-card">
                <span>📦</span>

                <div>
                  <h3>{totalResources}</h3>
                  <p>Total Resources</p>
                </div>
              </div>

              <div className="stat-card">
                <span>📚</span>

                <div>
                  <h3>{totalBooks}</h3>
                  <p>Books Available</p>
                </div>
              </div>

              <div className="stat-card">
                <span>📝</span>

                <div>
                  <h3>{totalNotes}</h3>
                  <p>Study Notes</p>
                </div>
              </div>

              <div className="stat-card">
                <span>👥</span>

                <div>
                  <h3>{totalContributors}</h3>
                  <p>Resource Contributors</p>
                </div>
              </div>
            </section>

            {/* RESOURCE SECTION */}
            <section className="resource-section">
              <div className="section-title">
                <h2>Explore Resources</h2>

                <p>
                  Find what you need from your campus community.
                </p>
              </div>

              {/* SEARCH AND FILTER */}
              <div className="filter-row">
                <input
                  type="search"
                  placeholder="🔍 Search resources..."
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                />

                <select
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value)
                  }
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* LOADING */}
              {loading && (
                <p className="status-message">
                  Loading resources...
                </p>
              )}

              {/* ERROR */}
              {resourceError && (
                <p
                  className="status-message"
                  role="alert"
                  style={{ color: "#dc2626" }}
                >
                  {resourceError}
                </p>
              )}

              {/* RESOURCE CARDS */}
              <div className="resource-grid">
                {!loading &&
                  filteredResources.map((resource) => {
                    const isOwner =
                      resource.owner?.toLowerCase() ===
                      user.email.toLowerCase();

                    const isBorrowed =
                      resource.status === "BORROWED";

                    return (
                      <article
                        className="resource-card"
                        key={resource.id}
                      >
                        <div className="resource-image">
                          {resource.icon ||
                            categoryIcons[resource.category] ||
                            "📦"}
                        </div>

                        <div className="resource-body">
                          <span className="resource-category">
                            {resource.category}
                          </span>

                          <h3>{resource.title}</h3>

                          <p>
                            👤 Shared by {resource.owner}
                          </p>

                          <p>
                            Status:{" "}
                            <strong
                              style={{
                                color: isBorrowed
                                  ? "#dc2626"
                                  : "#16a34a",
                              }}
                            >
                              {resource.status || "AVAILABLE"}
                            </strong>
                          </p>

                          <button
                            type="button"
                            disabled={
                              isOwner ||
                              isBorrowed ||
                              requestingId === resource.id
                            }
                            onClick={() =>
                              handleBorrowRequest(resource)
                            }
                          >
                            {isOwner
                              ? "Your Resource"
                              : isBorrowed
                              ? "Currently Borrowed"
                              : requestingId === resource.id
                              ? "Sending Request..."
                              : "Request Resource →"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
              </div>

              {!loading &&
                !resourceError &&
                filteredResources.length === 0 && (
                  <p className="empty-message">
                    No resources found.
                  </p>
                )}
            </section>
          </main>
        ) : page === "add" ? (
          /* ADD RESOURCE PAGE */
          <main className="dashboard">
            <section className="add-resource-panel">
              <h2>➕ Share a Resource</h2>

              <p>
                List an item that could help another student.
              </p>

              <form onSubmit={handleAddResource}>
                <label htmlFor="resource-title">
                  Resource Name
                </label>

                <input
                  id="resource-title"
                  type="text"
                  placeholder="Example: Operating Systems Textbook"
                  value={newResource.title}
                  onChange={(event) =>
                    setNewResource({
                      ...newResource,
                      title: event.target.value,
                    })
                  }
                  required
                />

                <label htmlFor="resource-category">
                  Category
                </label>

                <select
                  id="resource-category"
                  value={newResource.category}
                  onChange={(event) =>
                    setNewResource({
                      ...newResource,
                      category: event.target.value,
                    })
                  }
                >
                  {categories.slice(1).map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <label htmlFor="resource-owner">
                  Resource Owner
                </label>

                <input
                  id="resource-owner"
                  type="text"
                  value={user.email}
                  readOnly
                />

                <button
                  type="submit"
                  disabled={saving}
                >
                  {saving
                    ? "Publishing..."
                    : "Publish Resource"}
                </button>
              </form>
            </section>
          </main>
        ) : page === "mine" ? (
          /* MY RESOURCES PAGE */
          <main className="dashboard">
            <MyResources />
          </main>
        ) : (
          /* BORROW REQUESTS PAGE */
          <main className="dashboard">
            <Requests
              type={
                page === "received"
                  ? "received"
                  : "sent"
              }
            />
          </main>
        )}
      </div>
    </div>
  );
}

export default App;