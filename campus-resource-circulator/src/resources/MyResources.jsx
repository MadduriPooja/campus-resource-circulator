import { useEffect, useState } from "react";
import { apiRequest } from "../auth/api";

function MyResources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const loadMyResources = async () => {
      try {
        const response = await apiRequest("/api/resources/mine");

        if (!response.ok) {
          throw new Error("Could not load your resources");
        }

        const data = await response.json();
        setResources(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadMyResources();
  }, []);

  const updateStatus = async (resourceId, status) => {
    setUpdatingId(resourceId);
    setError("");

    try {
      const response = await apiRequest(
        `/api/resources/${resourceId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error("Could not update resource status");
      }

      const updated = await response.json();

      setResources((previous) =>
        previous.map((resource) =>
          resource.id === updated.id ? updated : resource
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section className="resource-section">
      <div className="section-title">
        <h2>📦 My Resources</h2>
        <p>Manage the resources you've shared.</p>
      </div>

      {loading && <p>Loading your resources...</p>}

      {error && (
        <p role="alert" style={{ color: "#dc2626" }}>
          {error}
        </p>
      )}

      {!loading && resources.length === 0 && (
        <p>You haven't shared any resources yet.</p>
      )}

      <div className="resource-grid" style={{ marginTop: 25 }}>
        {resources.map((resource) => (
          <article className="resource-card" key={resource.id}>
            <div className="resource-image">
              {resource.icon || "📦"}
            </div>

            <div className="resource-body">
              <span className="resource-category">
                {resource.category}
              </span>

              <h3>{resource.title}</h3>

              <p>
                Status:{" "}
                <strong>
                  {resource.status || "AVAILABLE"}
                </strong>
              </p>

              <button
                type="button"
                disabled={updatingId === resource.id}
                onClick={() =>
                  updateStatus(
                    resource.id,
                    resource.status === "BORROWED"
                      ? "AVAILABLE"
                      : "BORROWED"
                  )
                }
              >
                {updatingId === resource.id
                  ? "Updating..."
                  : resource.status === "BORROWED"
                  ? "Mark as Available"
                  : "Mark as Borrowed"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default MyResources;