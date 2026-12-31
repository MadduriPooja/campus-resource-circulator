import { useEffect, useState } from "react";

import {
  getSentRequests,
  getReceivedRequests,
  updateBorrowRequestStatus,
} from "../auth/api";

import "./Requests.css";

function Requests({ type }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const isReceived = type === "received";

  // Load requests from Spring Boot
  useEffect(() => {
    let active = true;

    const loadRequests = async () => {
      setLoading(true);
      setError("");

      try {
        const response = isReceived
          ? await getReceivedRequests()
          : await getSentRequests();

        if (!response.ok) {
          throw new Error(
            `Could not load requests (${response.status})`
          );
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid response from backend");
        }

        if (active) {
          setRequests(data);
        }
      } catch (err) {
        console.error("Request loading error:", err);

        if (active) {
          setError(
            err.message || "Unable to load requests"
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadRequests();

    return () => {
      active = false;
    };
  }, [isReceived]);

  // Approve, reject, or return resource
  const handleStatusUpdate = async (requestId, status) => {
    setProcessingId(requestId);
    setError("");

    try {
      const response = await updateBorrowRequestStatus(
        requestId,
        status
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));

        throw new Error(
          data.message ||
            `Could not update request (${response.status})`
        );
      }

      const updatedRequest = await response.json();

      setRequests((previous) =>
        previous.map((request) =>
          request.id === updatedRequest.id
            ? updatedRequest
            : request
        )
      );
    } catch (err) {
      console.error("Request update error:", err);

      setError(
        err.message || "Unable to update request"
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Format request date
  const formatDate = (dateString) => {
    if (!dateString) {
      return "Not available";
    }

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleString();
  };

  return (
    <section className="requests-page">
      {/* PAGE HEADING */}
      <div className="requests-heading">
        <h2>
          {isReceived
            ? "📥 Received Requests"
            : "📤 My Borrow Requests"}
        </h2>

        <p>
          {isReceived
            ? "Manage borrowing requests for resources you shared."
            : "Track the resources you've requested from other students."}
        </p>
      </div>

      {/* LOADING */}
      {loading && (
        <p className="requests-loading">
          Loading requests...
        </p>
      )}

      {/* ERROR */}
      {error && (
        <p className="requests-error" role="alert">
          ⚠️ {error}
        </p>
      )}

      {/* EMPTY STATE */}
      {!loading && !error && requests.length === 0 && (
        <div className="requests-empty">
          <span>📭</span>

          <h3>No requests yet</h3>

          <p>
            {isReceived
              ? "Borrowing requests from other students will appear here."
              : "Resources you request will appear here."}
          </p>
        </div>
      )}

      {/* REQUEST CARDS */}
      {!loading && requests.length > 0 && (
        <div className="requests-list">
          {requests.map((request) => (
            <article
              className="request-card"
              key={request.id}
            >
              <div className="request-card-top">
                <div>
                  <span className="request-label">
                    📚 CAMPUS RESOURCE
                  </span>

                  <h3>{request.resourceTitle}</h3>
                </div>

                <span
                  className={`request-status status-${(
                    request.status || "PENDING"
                  ).toLowerCase()}`}
                >
                  {request.status || "PENDING"}
                </span>
              </div>

              {/* REQUEST DETAILS */}
              <div className="request-details">
                <p>
                  <strong>
                    {isReceived
                      ? "Requested by:"
                      : "Resource owner:"}
                  </strong>{" "}
                  {isReceived
                    ? request.requesterEmail
                    : request.ownerEmail}
                </p>

                <p>
                  <strong>Requested on:</strong>{" "}
                  {formatDate(request.requestedAt)}
                </p>
              </div>

              {/* APPROVE AND REJECT */}
              {isReceived &&
                request.status === "PENDING" && (
                  <div className="request-actions">
                    <button
                      type="button"
                      className="approve-btn"
                      disabled={
                        processingId === request.id
                      }
                      onClick={() =>
                        handleStatusUpdate(
                          request.id,
                          "APPROVED"
                        )
                      }
                    >
                      {processingId === request.id
                        ? "Updating..."
                        : "✓ Approve"}
                    </button>

                    <button
                      type="button"
                      className="reject-btn"
                      disabled={
                        processingId === request.id
                      }
                      onClick={() =>
                        handleStatusUpdate(
                          request.id,
                          "REJECTED"
                        )
                      }
                    >
                      ✕ Reject
                    </button>
                  </div>
                )}

              {/* MARK AS RETURNED */}
              {isReceived &&
                request.status === "APPROVED" && (
                  <div className="request-actions">
                    <button
                      type="button"
                      className="return-btn"
                      disabled={
                        processingId === request.id
                      }
                      onClick={() =>
                        handleStatusUpdate(
                          request.id,
                          "RETURNED"
                        )
                      }
                    >
                      {processingId === request.id
                        ? "Updating..."
                        : "↩ Mark as Returned"}
                    </button>
                  </div>
                )}

              {/* STATUS MESSAGES */}
              {request.status === "REJECTED" && (
                <p className="request-message rejected-message">
                  This borrowing request was rejected.
                </p>
              )}

              {request.status === "RETURNED" && (
                <p className="request-message returned-message">
                  This resource has been returned.
                </p>
              )}

              {!isReceived &&
                request.status === "APPROVED" && (
                  <p className="request-message approved-message">
                    Your borrowing request has been approved.
                  </p>
                )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Requests;