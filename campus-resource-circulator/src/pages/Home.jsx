import { useState } from "react";
import ResourceCard from "../components/ResourceCard";

function Home({ resources, setCurrentPage }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const categories = [
    "All",
    "Books",
    "Notes",
    "Electronics",
    "Stationery",
    "Other",
  ];

  const filteredResources = resources.filter((resource) => {
    const matchesSearch =
      resource.title.toLowerCase().includes(search.toLowerCase()) ||
      resource.description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || resource.category === category;

    return matchesSearch && matchesCategory;
  });

  const handleRequest = (resource) => {
    alert(
      `Request for "${resource.title}" noted!\n\n` +
      "This is a frontend demo. Request management will be added later."
    );
  };

  return (
    <div>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-badge">
            🌱 Share More. Waste Less.
          </span>

          <h1>
            Your Campus,
            <br />
            <span>Connected Through Sharing.</span>
          </h1>

          <p>
            Discover, share, borrow, and exchange useful
            resources with students across your campus.
          </p>

          <button
            className="primary-btn"
            onClick={() => setCurrentPage("add")}
          >
            + Share a Resource
          </button>
        </div>
      </section>

      <section className="resources-section">
        <div className="section-heading">
          <div>
            <h2>Explore Campus Resources</h2>
            <p>Find what you need from your campus community.</p>
          </div>

          <span className="resource-count">
            {filteredResources.length} Resources
          </span>
        </div>

        <div className="filters">
          <input
            type="text"
            placeholder="🔍 Search resources..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="resource-grid">
          {filteredResources.length > 0 ? (
            filteredResources.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                onRequest={handleRequest}
              />
            ))
          ) : (
            <p>No resources found.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default Home;