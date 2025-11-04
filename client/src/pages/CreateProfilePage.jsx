import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

import Section1BasicInfo from "../components/matrimony-form/Section1BasicInfo";
import Section2CommunityInfo from "../components/matrimony-form/Section2CommunityInfo";
import Section3ProfessionalInfo from "../components/matrimony-form/Section3ProfessionalInfo";
import Section4Lifestyle from "../components/matrimony-form/Section4Lifestyle";
import Section5FamilyDetails from "../components/matrimony-form/Section5FamilyDetails";
import Section6Astro from "../components/matrimony-form/Section6Astro";
import Section7PartnerPrefs from "../components/matrimony-form/Section7PartnerPrefs";
import Section8Contact from "../components/matrimony-form/Section8Contact";

const steps = [
  "Basic Information",
  "Community & Religion",
  "Education & Profession",
  "Lifestyle",
  "Family Details",
  "Astrological Details",
  "Partner Preferences",
  "Contact & Photo",
];
const totalSteps = steps.length;

const CreateProfilePage = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: "",
    gender: "",
    dob: "",
    age: "",
    height: "",
    weight: "",
    bloodGroup: "",
    motherTongue: "Marathi",
    maritalStatus: "Never Married",
    children: 0,
    caste: "Kumbhar",
    subCaste: "",
    gotra: "",
    kuldaivat: "",
    religion: "Hindu",
    education: "",
    occupation: "",
    company: "",
    workLocation: "",
    annualIncome: "",
    diet: "Vegetarian",
    drinking: "No",
    smoking: "No",
    hobbies: "",
    languages: "",
    fatherName: "",
    fatherOccupation: "",
    motherName: "",
    motherOccupation: "",
    brothers: 0,
    sisters: 0,
    familyStatus: "Middle Class",
    nativePlace: "",
    currentResidence: "",
    birthDate: "",
    birthTime: "",
    birthPlace: "",
    manglik: "No",
    partnerAgeRange: "",
    partnerHeight: "",
    partnerEducation: "",
    partnerOccupation: "",
    partnerLocation: "",
    partnerLifestyle: "",
    partnerBio: "",
    profilePhotoUrl: "",
    contactNumber: "",
    email: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMyProfile = async () => {
      if (currentUser) {
        try {
          const { data } = await api.get(`/matrimony/profiles`);
          const myProfile = data.find((p) => p.userId === currentUser.uid);
          if (myProfile) {
            setFormData((prev) => ({
              ...prev,
              ...myProfile,
              email: currentUser.email,
            }));
          } else {
            setFormData((prev) => ({
              ...prev,
              fullName: currentUser.displayName,
              email: currentUser.email,
            }));
          }
        } catch (err) {
          console.log("No existing profile found.");
        }
      }
    };
    fetchMyProfile();
  }, [currentUser]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleFileChange = (e) => setImageFile(e.target.files[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (currentStep !== totalSteps) return;
    setLoading(true);
    setError("");
    try {
      let finalImageUrl = formData.profilePhotoUrl;
      if (imageFile) {
        const uploadFormData = new FormData();
        uploadFormData.append("image", imageFile);
        const uploadRes = await api.post("/upload", uploadFormData);
        finalImageUrl = uploadRes.data.filePath;
      }
      const profileData = { ...formData, profilePhotoUrl: finalImageUrl };
      await api.post("/matrimony/profile", profileData);
      navigate("/matrimony");
    } catch (error) {
      setError(
        "Failed to save profile. Please ensure all required fields are correct."
      );
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Section1BasicInfo formData={formData} handleChange={handleChange} />;
      case 2:
        return <Section2CommunityInfo formData={formData} handleChange={handleChange} />;
      case 3:
        return <Section3ProfessionalInfo formData={formData} handleChange={handleChange} />;
      case 4:
        return <Section4Lifestyle formData={formData} handleChange={handleChange} />;
      case 5:
        return <Section5FamilyDetails formData={formData} handleChange={handleChange} />;
      case 6:
        return <Section6Astro formData={formData} handleChange={handleChange} />;
      case 7:
        return <Section7PartnerPrefs formData={formData} handleChange={handleChange} />;
      case 8:
        return (
          <Section8Contact
            formData={formData}
            handleChange={handleChange}
            handleFileChange={handleFileChange}
          />
        );
      default:
        return null;
    }
  };

  if (!currentUser) {
    return (
      <main className="container py-5">
        <div className="text-center form-card shadow fade-in">
          <h2 className="fw-bold">Access Denied</h2>
          <p>You must be logged in to create a matrimony profile.</p>
          <Link to="/login" className="btn btn-primary">
            Login
          </Link>
        </div>
      </main>
    );
  }

  const progress = ((currentStep - 1) / totalSteps) * 100;

  return (
    <div className="fade-in create-profile-wrapper">
      {/* Header */}
      <div className="matrimony-hero mb-5 text-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="70"
          height="70"
          fill="currentColor"
          className="bi bi-heart-fill mb-3 text-danger"
          viewBox="0 0 16 16"
        >
          <path
            fillRule="evenodd"
            d="M8 1.314C12.438-3.248 23.534 4.735 8 15-7.534 4.736 3.562-3.248 8 1.314z"
          />
        </svg>
        <h1 className="display-5 fw-bold mb-2">Create Your Matrimony Profile</h1>
        <p className="fs-5 text-muted">
          Complete each step to share your story and find your perfect match.
        </p>
      </div>

      {/* Step Wizard */}
      <div className="wizard-content-card shadow-sm p-5 mb-5">
        <div className="progress-section mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="fw-bold">Step {currentStep} of {totalSteps}</span>
            <span className="text-muted">{Math.round(progress)}% Complete</span>
          </div>

          {/* Improved Progress Bar */}
          <div className="wizard-progress-bar rounded-pill">
            <div
              className="wizard-progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Step Indicators */}
        <div className="wizard-steps d-none d-md-flex justify-content-between mb-4">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`step-item text-center ${
                currentStep === index + 1 ? "active" : ""
              }`}
            >
              <div className="step-number">{index + 1}</div>
              <small>{step}</small>
            </div>
          ))}
        </div>

        <hr />

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit} className="mt-4">
          {renderStep()}

          <div className="d-flex justify-content-between mt-5">
            <button
              type="button"
              className="btn btn-secondary px-4"
              onClick={() => setCurrentStep((p) => (p > 1 ? p - 1 : 1))}
              disabled={currentStep === 1}
            >
              ← Previous
            </button>
            {currentStep < totalSteps ? (
              <button
                type="button"
                className="btn btn-primary px-4"
                onClick={() =>
                  setCurrentStep((p) => (p < totalSteps ? p + 1 : p))
                }
              >
                Next Step →
              </button>
            ) : (
              <button type="submit" className="btn btn-primary px-4" disabled={loading}>
                {loading ? "Saving Profile..." : "Submit Profile"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProfilePage;
