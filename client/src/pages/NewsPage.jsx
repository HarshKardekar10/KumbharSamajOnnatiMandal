// src/pages/NewsPage.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

/* ----------------------------------------------
   Post Create / Edit Form (for Admins)
   - Uploads images via /upload-multiple
   - Then creates/updates post via /posts
---------------------------------------------- */
const PostEditorForm = ({ postToEdit, onSave, onCancel }) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Community News");
  const [isFeatured, setIsFeatured] = useState(false);
  const [imageFiles, setImageFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (postToEdit?.id) {
      setTitle(postToEdit.title || "");
      setContent(postToEdit.content || "");
      setCategory(postToEdit.category || "Community News");
      setIsFeatured(Boolean(postToEdit.isFeatured));
      // Normalize existing images into an array
      const imgs = postToEdit.images ?? (postToEdit.imageUrl ? [postToEdit.imageUrl] : []);
      setExistingImages(imgs);
    } else {
      // Reset when creating new
      setTitle("");
      setContent("");
      setCategory("Community News");
      setIsFeatured(false);
      setExistingImages([]);
      setImageFiles([]);
    }
  }, [postToEdit]);

  const handleFileChange = (e) => {
    setImageFiles(Array.from(e.target.files || []));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // 1) Upload new files (if any) and get file paths from backend
      let uploadedPaths = [];
      if (imageFiles.length > 0) {
        const uploadForm = new FormData();
        imageFiles.forEach((f) => uploadForm.append("images", f));
        const uploadRes = await api.post("/upload-multiple", uploadForm, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        uploadedPaths = uploadRes.data.filePaths || [];
      }

      // 2) Compose images array: keep existingImages + newly uploaded
      const combinedImages = [...(existingImages || []), ...uploadedPaths];

      // 3) Build post payload (JSON)
      const postPayload = {
        title,
        content,
        category,
        isFeatured,
        // include images array for multi-image support and keep compatibility with single imageUrl
        images: combinedImages,
        // keep backward-compatible single cover if you want
        imageUrl: combinedImages.length ? combinedImages[0] : (existingImages[0] || ""),
      };

      // 4) Create or update via API (server will set author & createdAt)
      if (postToEdit?.id) {
        await api.put(`/posts/${postToEdit.id}`, postPayload);
      } else {
        await api.post("/posts", postPayload);
      }

      onSave();
    } catch (err) {
      console.error("Post save error:", err);
      setError("Failed to save post. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in mb-5">
      <div className="p-4 rounded shadow-sm bg-white">
        <h3 className="fw-bold mb-3">
          {postToEdit?.id ? "✏️ Edit Post" : "📰 Create New Community Post"}
        </h3>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Title</label>
            <input
              type="text"
              className="form-control"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Content</label>
            <textarea
              className="form-control"
              rows="6"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">Category</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>Community News</option>
                <option>Events & Announcements</option>
                <option>Achievements & Success Stories</option>
                <option>Education & Opportunities</option>
                <option>From the Committee</option>
              </select>
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">
                Upload Images (Multiple Allowed)
              </label>
              <input
                type="file"
                className="form-control"
                multiple
                accept="image/*"
                onChange={handleFileChange}
              />
              {existingImages?.length > 0 && (
                <small className="text-muted d-block mt-2">
                  Currently attached: {existingImages.length} image(s)
                </small>
              )}
            </div>
          </div>

          <div className="form-check mb-3">
            <input
              className="form-check-input"
              type="checkbox"
              id="isFeaturedCheck"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            <label className="form-check-label" htmlFor="isFeaturedCheck">
              📌 Pin as "Featured Story of the Month"
            </label>
          </div>

          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Saving..." : "Save Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ----------------------------------------------
   Individual News Card (display)
---------------------------------------------- */
const NewsCard = ({ post, onEdit, onDelete, isAdmin }) => {
  const imageBase = api.defaults.baseURL?.replace("/api", "") || "http://localhost:5000";

  // cover may be stored as images array or as imageUrl string
  const coverPath = (post.images && post.images.length > 0)
    ? post.images[0]
    : (post.imageUrl || "");

  const coverImage = coverPath ? `${imageBase}${coverPath}` : "https://placehold.co/600x400/FFF7EF/7B2A3B?text=News";

  return (
    <div className="col">
      <div className="custom-card h-100 p-2 shadow-sm">
        <img
          src={coverImage}
          alt={post.title || "News"}
          className="rounded-3 mb-3"
          style={{ height: 200, width: "100%", objectFit: "cover" }}
        />
        <div className="p-2">
          <span className="badge bg-warning text-dark mb-2">{post.category || "Community News"}</span>
          <h5 className="fw-bold">{post.title || "Untitled"}</h5>
          <p className="text-muted small">
            {(post.content || "").substring(0, 100)}{(post.content || "").length > 100 ? "..." : ""}
          </p>
          <Link to={`/post/${post.id}`} className="btn btn-sm btn-outline-primary mt-2">
            Read More
          </Link>

          {isAdmin && (
            <div className="mt-3 border-top pt-2 d-flex justify-content-between">
              <button className="btn btn-sm btn-secondary" onClick={() => onEdit(post)}>Edit</button>
              <button className="btn btn-sm btn-danger" onClick={() => onDelete(post.id)}>Delete</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ----------------------------------------------
   Main NewsPage Component
---------------------------------------------- */
const NewsPage = () => {
  const [allPosts, setAllPosts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [editingPost, setEditingPost] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);

  const categories = [
    "All",
    "Community News",
    "Events & Announcements",
    "Achievements & Success Stories",
    "Education & Opportunities",
    "From the Committee",
  ];

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/posts");
      // Ensure we always have an array and normalize fields a bit
      const normalized = (Array.isArray(data) ? data : []).map(p => ({
        ...p,
        content: p.content ?? "",
        images: p.images ?? (p.imageUrl ? [p.imageUrl] : []),
      }));
      setAllPosts(normalized);
    } catch (error) {
      console.error("Failed to fetch posts", error);
      setAllPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredPosts = activeCategory === "All"
    ? allPosts
    : allPosts.filter((post) => post.category === activeCategory);

  // Featured story is chosen from allPosts (not just filtered), fallback to first filtered
  const featuredStory = allPosts.find(p => p.isFeatured) || filteredPosts[0] || allPosts[0];
  const otherPosts = (filteredPosts || []).filter(p => p.id !== featuredStory?.id);

  const handleDelete = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await api.delete(`/posts/${postId}`);
      await fetchPosts();
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Failed to delete post.");
    }
  };

  const handleSave = async () => {
    await fetchPosts();
    setEditingPost(null);
    setShowCreateForm(false);
  };

  return (
    <div className="fade-in-slide-up content-container">
      {/* Hero */}
      <section className="text-center py-5 mb-4 rounded-4" style={{ background: "linear-gradient(135deg, #FFF7EF, #FDE2B8)" }}>
        <h1 className="display-4 fw-bold">🏺 Community News & Announcements</h1>
        <p className="fs-5 text-muted">Stories that inspire, updates that unite.</p>

        {currentUser?.isAdmin && !editingPost && !showCreateForm && (
          <button className="btn btn-primary btn-lg mt-3" onClick={() => setShowCreateForm(true)}>+ Create Post</button>
        )}
      </section>

      {/* Admin Form */}
      {currentUser?.isAdmin && (showCreateForm || editingPost) && (
        <PostEditorForm
          postToEdit={editingPost || {}}
          onSave={handleSave}
          onCancel={() => { setEditingPost(null); setShowCreateForm(false); }}
        />
      )}

      {/* Category Tabs */}
      <div className="d-flex flex-wrap justify-content-center gap-2 mb-4">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`btn ${activeCategory === cat ? "btn-primary" : "btn-outline-primary"} rounded-pill`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Loading state */}
      {loading && (
        <div className="text-center py-4">
          <div className="spinner-border" role="status" />
        </div>
      )}

      {/* Featured Story */}
      {!loading && featuredStory && !editingPost && !showCreateForm && (
        <section className="mb-5 featured-story-banner bg-white rounded-4 shadow-sm p-4">
          <div className="row align-items-center g-4">
            <div className="col-lg-6">
              <img
                src={
                  featuredStory.images?.[0]
                    ? `${api.defaults.baseURL?.replace("/api", "") || "http://localhost:5000"}${featuredStory.images[0]}`
                    : "https://placehold.co/600x400/FFF7EF/7B2A3B?text=News"
                }
                alt={featuredStory.title}
                className="img-fluid rounded-4 shadow"
              />
            </div>
            <div className="col-lg-6">
              <span className="badge bg-gold mb-2">🌟 Featured Story</span>
              <h2 className="fw-bold">{featuredStory.title || "Untitled"}</h2>
              <p className="text-muted">
                {(featuredStory.content || "").substring(0, 200)}{(featuredStory.content || "").length > 200 ? "..." : ""}
              </p>
              <Link to={`/post/${featuredStory.id}`} className="btn btn-primary mt-2">Read Full Story</Link>

              {currentUser?.isAdmin && (
                <div className="mt-4 border-top pt-3 d-flex gap-2">
                  <button className="btn btn-sm btn-secondary" onClick={() => setEditingPost(featuredStory)}>Edit</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(featuredStory.id)}>Delete</button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Grid */}
      {!loading && (
        <>
          {otherPosts.length === 0 ? (
            <div className="text-center py-5">
              <p className="fs-5">No posts to display.</p>
              {currentUser?.isAdmin && <p className="text-muted">Create the first post using the "Create Post" button above.</p>}
            </div>
          ) : (
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
              {otherPosts.map(post => (
                <NewsCard
                  key={post.id}
                  post={post}
                  isAdmin={currentUser?.isAdmin}
                  onEdit={(p) => { setEditingPost(p); setShowCreateForm(false); }}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default NewsPage;
