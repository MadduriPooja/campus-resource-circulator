function ResourceCard({ resource, onRequest }) {
  return (
    <div className="resource-card">

      <div className="resource-icon">
        {resource.icon}
      </div>

      <div className="resource-info">

        <span className="category">
          {resource.category}
        </span>

        <h3>{resource.title}</h3>

        <p>{resource.description}</p>

        <div className="resource-details">
          <span>👤 {resource.owner}</span>
          <span>🔄 {resource.type}</span>
        </div>

        <div className="resource-footer">

          <span className="available">
            {resource.status}
          </span>

          <button
            className="request-btn"
            onClick={() => onRequest(resource)}
          >
            Request
          </button>

        </div>

      </div>

    </div>
  );
}

export default ResourceCard;