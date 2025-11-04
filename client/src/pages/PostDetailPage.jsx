// src/pages/PostDetailPage.jsx
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

const PostDetailPage = () => {
  const { postId } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPost = async () => {
      if (!postId) {
        setError("No post ID provided.");
        setLoading(false);
        return;
      }

      try {
        const { data } = await axios.get(`http://localhost:5000/api/posts/${postId}`);
        setPost(data);
      } catch (err) {
        console.error("Error fetching post details:", err);
        setError("Could not load the requested update.");
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [postId]);

  if (loading)
    return (
      <div className="text-center py-5">
        <div
          className="spinner-border"
          style={{ width: "3rem", height: "3rem", color: "#C76B28" }}
          role="status"
        >
          <span className="visually-hidden">Loading Post...</span>
        </div>
      </div>
    );

  if (error)
    return (
      <main className="container py-5">
        <div className="text-center form-card shadow fade-in">
          <h2 className="fw-bold">{error}</h2>
          <p className="text-muted">
            The update you’re looking for may have been moved or deleted.
          </p>
          <Link to="/" className="btn btn-primary mt-3">
            Return to Homepage
          </Link>
        </div>
      </main>
    );

  if (!post) return <p className="text-center">Post not found.</p>;

  // Define base URL for images
  const baseURL = "http://localhost:5000";
  const mainImage =
    post.images?.[0] ||
    post.imageUrl ||
    "https://placehold.co/1000x600/FFF7EF/7B2A3B?text=No+Image+Available";

  return (
    <main className="container py-5 fade-in">
      <div className="col-lg-9 mx-auto">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/">Home</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/news">News & Updates</Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              {post.title}
            </li>
          </ol>
        </nav>

        {/* --- MAIN COVER IMAGE --- */}
        <div className="text-center mb-4">
          <img
            src={`${baseURL}${mainImage}`}
            alt={post.title}
            className="img-fluid rounded-4 shadow"
            style={{
              width: "100%",
              maxHeight: "500px",
              objectFit: "cover",
            }}
          />
        </div>

        {/* --- POST HEADER --- */}
        <h1 className="display-5 fw-bold">{post.title}</h1>
        <p className="text-muted mb-4">
          Posted by <strong>{post.authorName || "Admin"}</strong> on{" "}
          {new Date(post.createdAt?.seconds * 1000).toLocaleDateString()}
        </p>

        <hr />

        {/* --- POST CONTENT --- */}
        <div
          className="fs-5 mb-5"
          style={{
            whiteSpace: "pre-wrap",
            lineHeight: "1.8",
            color: "#333",
          }}
        >
          {post.content}
        </div>

        {/* --- IMAGE GALLERY SECTION --- */}
        {post.images && post.images.length > 1 && (
          <>
            <h4 className="fw-bold mb-3 text-center">📸 More Photos</h4>
            <div className="row g-3">
              {post.images.slice(1).map((img, idx) => (
                <div className="col-md-4 col-sm-6" key={idx}>
                  <div className="position-relative overflow-hidden rounded-3 shadow-sm">
                    <img
                      src={`${baseURL}${img}`}
                      alt={`Gallery ${idx}`}
                      className="img-fluid"
                      style={{
                        width: "100%",
                        height: "240px",
                        objectFit: "cover",
                        transition: "transform 0.3s ease",
                      }}
                      onError={(e) => {
                        e.target.src =
                          "https://placehold.co/400x300/FFF7EF/7B2A3B?text=Image+Unavailable";
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default PostDetailPage;
