import React from 'react';
import { Link } from 'react-router-dom';

const AboutPage = () => {
  return (
    <div className="fade-in">
      {/* --- HERO SECTION --- */}
      <section className="about-hero text-center py-5">
        <h1 className="display-4 fw-bold">About Kumbhar Samaj Onnati Mandal</h1>
        <p className="fs-5 text-muted mt-3">
          Uniting the Kumbhar community through culture, connection, and progress.
        </p>
      </section>

      {/* --- ABOUT CONTENT --- */}
      <section className="container text-center my-5">
        <p className="fs-5 text-muted mb-4">
          <strong>Kumbhar Samaj Onnati Mandal</strong> is a community platform created to unite
          and empower our samaj. It serves as a digital home for members to stay informed, share
          achievements, and connect with one another through cultural, social, and matrimonial initiatives.
        </p>
        <p className="fs-5 text-muted mb-4">
          Our mission is to honor our heritage while embracing progress — promoting education,
          social unity, and collective growth within the Kumbhar community.
        </p>
        <Link to="/register" className="btn btn-primary mt-3">
          Join Our Community
        </Link>
      </section>

      <hr className="my-5" />

      {/* --- CONTACT SECTION --- */}
      <section className="contact-section py-5">
        <div className="container text-center">
          <h2 className="display-6 fw-bold mb-3">Contact Us</h2>
          <p className="fs-5 text-muted mb-4">
            Have questions, suggestions, or want to connect with us? We’d love to hear from you.
          </p>

          <div className="contact-card mx-auto p-4 rounded-4 shadow-sm" style={{ maxWidth: '600px' }}>
            <p className="fs-5 mb-2"><strong>📍 Address:</strong><br /> Kumbhar Samaj Onnati Mandal Office,6th floor Suma Paradise, Shivakalin Kumbhar wada Pune, Maharashtra</p>
            <p className="fs-5 mb-2"><strong>📞 Phone:</strong> +91 9405886389</p>
            <p className="fs-5 mb-3"><strong>📧 Email:</strong> kumbharsamajonnatimandal13@gmail.com</p>

            <form className="mt-4">
              <div className="mb-3">
                <input type="text" className="form-control" placeholder="Your Name" required />
              </div>
              <div className="mb-3">
                <input type="email" className="form-control" placeholder="Your Email" required />
              </div>
              <div className="mb-3">
                <textarea className="form-control" rows="4" placeholder="Your Message" required></textarea>
              </div>
              <button type="submit" className="btn btn-primary w-100">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
