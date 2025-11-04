import React from 'react';

const Section8Contact = ({ formData, handleChange, handleFileChange }) => (
    <div className="fade-in">
        <h4 className="mb-3">8. Profile Photo & Contact</h4>
        <div className="mb-3">
            <label className="form-label">Profile Photo <span className="text-danger">*</span></label>
            <input type="file" name="image" onChange={handleFileChange} className="form-control" accept="image/*" />
            {formData.profilePhotoUrl && <small className="text-muted">A photo is already saved. Upload a new one to replace it.</small>}
        </div>
        <hr />
        <p className="text-muted">Your contact details will only be shared with matches you approve. They are not publicly visible.</p>
        <div className="row">
            <div className="col-md-6 mb-3">
                <label className="form-label">Contact Number <span className="text-danger">*</span></label>
                <input type="tel" name="contactNumber" value={formData.contactNumber} onChange={handleChange} className="form-control" required />
            </div>
            <div className="col-md-6 mb-3">
                <label className="form-label">Email Address <span className="text-danger">*</span></label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className="form-control" required />
            </div>
        </div>
    </div>
);

export default Section8Contact;