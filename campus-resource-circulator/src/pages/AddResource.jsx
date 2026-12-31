import { useState } from "react";

function AddResource({ addResource, setCurrentPage }) {
  const [form, setForm] = useState({
    title: "",
    category: "Books",
    description: "",
    owner: "",
    type: "Borrow",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.owner.trim()
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    const icons = {
      Books: "📚",
      Notes: "📝",
      Electronics: "💻",
      Stationery: "📐",
      Other: "📦",
    };

    const newResource = {
      ...form,
      id: crypto.randomUUID(),
      status: "Available",
      icon: icons[form.category],
    };

    addResource(newResource);

    alert("Resource added successfully!");

    setCurrentPage("home");
  };

  return (
    <div className="form-page">
      <div className="form-container">
        <h2>Share a Resource 📦</h2>

        <p>
          Help another student by sharing something useful.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Resource Title</label>

          <input
            type="text"
            name="title"
            placeholder="Example: Java Textbook"
            value={form.title}
            onChange={handleChange}
            required
          />

          <label>Category</label>

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option>Books</option>
            <option>Notes</option>
            <option>Electronics</option>
            <option>Stationery</option>
            <option>Other</option>
          </select>

          <label>Description</label>

          <textarea
            name="description"
            placeholder="Describe your resource..."
            value={form.description}
            onChange={handleChange}
            required
          />

          <label>Your Name</label>

          <input
            type="text"
            name="owner"
            placeholder="Enter your name"
            value={form.owner}
            onChange={handleChange}
            required
          />

          <label>Sharing Type</label>

          <select
            name="type"
            value={form.type}
            onChange={handleChange}
          >
            <option>Borrow</option>
            <option>Donate</option>
            <option>Exchange</option>
          </select>

          <button type="submit" className="primary-btn">
            Add Resource
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddResource;