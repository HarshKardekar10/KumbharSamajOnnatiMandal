// src/pages/HomePage.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const HomePage = () => {
  const [homepageData, setHomepageData] = useState({
    latestNews: [],
    matrimonyHighlights: [],
    upcomingEvents: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomepageData = async () => {
      try {
        const { data } = await api.get("/homepage-data");
        setHomepageData(data);
      } catch (error) {
        console.error("Failed to fetch homepage data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHomepageData();
  }, []);

  if (loading)
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-warning" role="status"></div>
        <p className="mt-3 fw-semibold text-muted">
          Loading your community dashboard...
        </p>
      </div>
    );

  return (
    <div className="fade-in">
      {/* --- HERO SECTION --- */}
      <section
        className="hero-banner d-flex align-items-center justify-content-center"
        style={{
          minHeight: "85vh",
          background:
            "linear-gradient(135deg, #FFF7EF 0%, #FDE2B8 50%, #FFD28A 100%)",
          overflow: "hidden",
        }}
      >
        <div className="container content-container text-center">
          <h1 className="display-3 fw-bold mb-4">🏺 कुंभार समाजोन्नती मंडळ</h1>
          <p
            className="fs-5 mb-4 text-muted mx-auto"
            style={{ maxWidth: "700px" }}
          >
            Bridging our tradition with technology. Stay updated, find matches,
            and grow together as a community.
          </p>

          <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">
            <Link to="/create-profile" className="btn btn-primary btn-lg">
              💞 Join Matrimony
            </Link>
            <Link to="/news" className="btn btn-outline-primary btn-lg">
              📰 Read News & Updates
            </Link>
          </div>
        </div>
      </section>

      {/* --- SECTION 2: LATEST NEWS --- */}
      <section className="py-5">
        <div className="content-container text-center">
          <h2 className="fw-bold mb-4">📰 Community News & Highlights</h2>
          <p className="text-muted mb-5">
            Stay informed about the latest updates, achievements, and
            initiatives from the Kumbhar Samaj.
          </p>

          <div className="row g-4 justify-content-center">
            {homepageData.latestNews.length > 0 ? (
              homepageData.latestNews.slice(0, 4).map((post) => (
                <div key={post.id} className="col-lg-3 col-md-6">
                  <div className="custom-card h-100 p-0 news-card">
                    <img
                      src={
                        post.imageUrl
                          ? `http://localhost:5000${post.imageUrl}`
                          : "https://placehold.co/600x400/FFF7EF/7B2A3B?text=News"
                      }
                      alt={post.title}
                      className="card-img-top"
                      style={{
                        height: "200px",
                        objectFit: "cover",
                        borderTopLeftRadius: "1rem",
                        borderTopRightRadius: "1rem",
                      }}
                    />
                    <div className="card-body text-start">
                      <h5 className="fw-bold">{post.title}</h5>
                      <p className="text-muted small mb-2">
                        {post.createdAt?.seconds
                          ? new Date(
                              post.createdAt.seconds * 1000
                            ).toLocaleDateString()
                          : "—"}
                      </p>
                      <p className="text-muted">
                        {post.content
                          ? post.content.substring(0, 80) + "..."
                          : ""}
                      </p>
                      <Link
                        to={`/post/${post.id}`}
                        className="btn btn-outline-primary btn-sm"
                      >
                        Read More
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p>No news available yet.</p>
            )}
          </div>

          <div className="text-center mt-5">
            <Link to="/news" className="btn btn-primary btn-lg">
              View All Community News
            </Link>
          </div>
        </div>
      </section>

      {/* --- SECTION 3: MATRIMONY SPOTLIGHT --- */}
      <section
        className="matrimony-spotlight py-5"
        style={{
          background:
            "linear-gradient(135deg, #FFF7EF 0%, #FDE2B8 50%, #FFF0D3 100%)",
        }}
      >
        <div className="content-container text-center">
          <h2 className="fw-bold mb-3">💞 Matrimony Spotlight</h2>
          <p className="text-muted mb-5">
            Discover recently joined members looking for their perfect match.
          </p>

          <div className="row justify-content-center g-4">
            {homepageData.matrimonyHighlights.length > 0 ? (
              homepageData.matrimonyHighlights.map((profile) => (
                <div
                  key={profile.id}
                  className="col-lg-2 col-md-3 col-sm-6 text-center"
                >
                  <img
                    src={
                      profile.profilePhotoUrl
                        ? `http://localhost:5000${profile.profilePhotoUrl}`
                        : "https://placehold.co/200x200/D6AF36/2E2E2E?text=Profile"
                    }
                    alt={profile.fullName}
                    className="profile-photo-circular mb-3"
                  />
                  <h6 className="fw-bold mb-0">{profile.fullName}</h6>
                  <small className="text-muted">
                    {profile.age} | {profile.city}
                  </small>
                </div>
              ))
            ) : (
              <p className="text-muted">
                No matrimony profiles yet. Be the first to join!
              </p>
            )}
          </div>

          <div className="text-center mt-5">
            <Link to="/create-profile" className="btn btn-primary btn-lg">
              Create Your Matrimony Profile
            </Link>
          </div>
        </div>
      </section>

      {/* --- SECTION 4: UPCOMING EVENTS --- */}
      {/* <section className="py-5">
        <div className="content-container text-center">
          <h2 className="fw-bold mb-4">🎉 Upcoming Events & Gatherings</h2>
          <p className="text-muted mb-5">
            Stay connected — join our cultural, educational, and social events
            organized by the Samaj.
          </p>

          <div className="row justify-content-center g-4">
            {homepageData.upcomingEvents.length > 0 ? (
              homepageData.upcomingEvents.map((event) => (
                <div key={event.id} className="col-md-4">
                  <div className="custom-card p-4 h-100 text-start">
                    <h5 className="fw-bold mb-2">{event.title}</h5>
                    <p className="text-muted small">
                      📅 {event.date || "Date TBD"}
                    </p>
                    <p className="mb-3">
                      {event.description || "Event details coming soon."}
                    </p>
                    <Link
                      to="/events"
                      className="btn btn-outline-primary btn-sm"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted">
                No upcoming events yet. Stay tuned for announcements.
              </p>
            )}
          </div>
        </div>
      </section> */}

      {/* --- CALL TO ACTION --- */}
      <section
        className="cta-footer text-center py-5"
        style={{
          background: "linear-gradient(135deg, #C76B28 0%, #D6AF36 100%)",
          color: "#fff",
        }}
      >
        <div className="content-container">
          <h2 className="display-5 fw-bold mb-3">
            Building a brighter tomorrow for every Kumbhar family.
          </h2>
          <p className="fs-5 mb-4">
            Explore matrimony, read community updates, and contribute to our
            growth.
          </p>
          <Link
            to="/register"
            className="btn btn-light btn-lg"
            style={{ color: "#7B2A3B", fontWeight: "600" }}
          >
            Get Started Today
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
