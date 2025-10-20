// frontend/src/components/AddVolunteerForm.js (Corrected)
import React, { useState } from 'react';
import axios from 'axios';
import './AddVolunteerForm.css';

const AddVolunteerForm = ({ userInfo, onSuccess, onError }) => {
    const isAdmin = userInfo?.role === 'admin';
    
    // State to hold the email of the volunteer the Admin wants to update
    const [targetEmail, setTargetEmail] = useState(''); 

    const [formData, setFormData] = useState({
        wardNo: '',
        wardName: '',
        name: '',
        email: '',
        address: '',
        phone: '',
        age: '',
        gender: '',
        maritalStatus: '',
        educationalQualification: '',
        occupation: '',
    });
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);
    
    const handleFormChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        setImage(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        // --- VALIDATION ---
        if (isAdmin && !targetEmail) {
            onError('Admin must provide the target Volunteer\'s Email.');
            setLoading(false);
            return;
        }
        
        // Check required fields
        const requiredFields = ['wardNo', 'wardName', 'name', 'email', 'address', 'phone', 'age', 'gender', 'maritalStatus'];
        const missingFields = requiredFields.filter(field => !formData[field]);
        
        if (missingFields.length > 0) {
            onError(`Please fill in all required fields: ${missingFields.join(', ')}`);
            setLoading(false);
            return;
        }
        // ------------------------

        try {
            console.log('🔍 Form submission started...', { isAdmin, targetEmail });
            
            const data = new FormData();
            
            // Append form data
            for (const key in formData) {
                if (formData[key]) { // Only append non-empty values
                    data.append(key, formData[key]);
                }
            }
            if (image) {
                data.append('image', image);
            }
            
            // Determine API endpoint
            let apiEndpoint = 'http://localhost:5000/api/volunteer/details';

            if (isAdmin) {
                apiEndpoint = 'http://localhost:5000/api/users/volunteer-details-update'; 
                data.append('targetEmail', targetEmail);
            }
            
            console.log('🔍 API Endpoint:', apiEndpoint);
            console.log('🔍 FormData entries:');
            for (let [key, value] of data.entries()) {
                console.log(`  ${key}: ${value}`);
            }
            
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${userInfo.token}`,
                },
            };

            const response = await axios.put(apiEndpoint, data, config);
            console.log('✅ Success response:', response.data); 
            
            // Clear form after successful submission
            setFormData({
                wardNo: '', wardName: '', name: '', email: '', address: '', phone: '',
                age: '', gender: '', maritalStatus: '', educationalQualification: '', occupation: '',
            });
            if (isAdmin) setTargetEmail(''); 
            
            // 🛠️ FIX 2: Call the now-correctly-destructured 'onSuccess' function
            onSuccess?.(); 
            setLoading(false);
        } catch (err) {
            console.error('Failed to submit volunteer details.', err.response || err);
            console.error('Error status:', err.response?.status);
            console.error('Error data:', err.response?.data);
            
            let msg = 'Failed to submit volunteer details. Please try again.';
            if (err.response?.data?.message) {
                msg = err.response.data.message;
                if (err.response.data.error) {
                    msg += ` (${err.response.data.error})`;
                }
            }
            
            onError?.(msg);
            setLoading(false);
        }
    };

    return (
        <div className="volunteer-form-container">
            <h2>{isAdmin ? 'Update Volunteer Profile' : 'Add Volunteer Details'}</h2>
            
            <form onSubmit={handleSubmit}>
                
                {/* Admin Target Email Section */}
                {isAdmin && (
                    <div className="form-section">
                        <label className="form-label">Target Volunteer Email</label>
                        <input 
                            type="email" 
                            placeholder="Enter volunteer's email address to update their profile" 
                            value={targetEmail} 
                            onChange={(e) => setTargetEmail(e.target.value)} 
                            required 
                            className="admin-target-email"
                        />
                    </div>
                )}

                {/* Personal Information Section */}
                <div className="personal-info-section">
                    <h3 className="section-header">Personal Information</h3>
                    
                    <div className="form-row">
                        <div>
                            <label className="form-label">Full Name</label>
                            <input 
                                type="text" 
                                placeholder="Enter full name" 
                                name="name" 
                                value={formData.name} 
                                onChange={handleFormChange} 
                                required 
                            />
                        </div>
                        <div>
                            <label className="form-label">Age</label>
                            <input 
                                type="number" 
                                placeholder="Enter age" 
                                name="age" 
                                value={formData.age} 
                                onChange={handleFormChange} 
                                required 
                                min="18"
                                max="100"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div>
                            <label className="form-label">Gender</label>
                            <select name="gender" value={formData.gender} onChange={handleFormChange} required>
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="form-label">Marital Status</label>
                            <select name="maritalStatus" value={formData.maritalStatus} onChange={handleFormChange} required>
                                <option value="">Select Status</option>
                                <option value="Single">Single</option>
                                <option value="Married">Married</option>
                                <option value="Divorced">Divorced</option>
                                <option value="Widowed">Widowed</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Contact Information Section */}
                <div className="contact-info-section">
                    <h3 className="section-header">Contact Information</h3>
                    
                    <div className="form-row">
                        <div>
                            <label className="form-label">Email Address</label>
                            <input 
                                type="email" 
                                placeholder="Enter email address" 
                                name="email" 
                                value={formData.email} 
                                onChange={handleFormChange} 
                                required 
                            />
                        </div>
                        <div>
                            <label className="form-label">Phone Number</label>
                            <input 
                                type="tel" 
                                placeholder="Enter phone number" 
                                name="phone" 
                                value={formData.phone} 
                                onChange={handleFormChange} 
                                required 
                            />
                        </div>
                    </div>

                    <div className="form-row single">
                        <div>
                            <label className="form-label">Address</label>
                            <input 
                                type="text" 
                                placeholder="Enter complete address" 
                                name="address" 
                                value={formData.address} 
                                onChange={handleFormChange} 
                                required 
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div>
                            <label className="form-label">Ward Number</label>
                            <input 
                                type="text" 
                                placeholder="Enter ward number" 
                                name="wardNo" 
                                value={formData.wardNo} 
                                onChange={handleFormChange} 
                                required 
                            />
                        </div>
                        <div>
                            <label className="form-label">Ward Name</label>
                            <input 
                                type="text" 
                                placeholder="Enter ward name" 
                                name="wardName" 
                                value={formData.wardName} 
                                onChange={handleFormChange} 
                                required 
                            />
                        </div>
                    </div>
                </div>

                {/* Additional Information Section */}
                <div className="additional-info-section">
                    <h3 className="section-header">Additional Information</h3>
                    
                    <div className="form-row">
                        <div>
                            <label className="form-label">Educational Qualification</label>
                            <input 
                                type="text" 
                                placeholder="Enter educational qualification" 
                                name="educationalQualification" 
                                value={formData.educationalQualification} 
                                onChange={handleFormChange} 
                            />
                        </div>
                        <div>
                            <label className="form-label">Occupation</label>
                            <input 
                                type="text" 
                                placeholder="Enter occupation" 
                                name="occupation" 
                                value={formData.occupation} 
                                onChange={handleFormChange} 
                            />
                        </div>
                    </div>

                    <div className="form-row single">
                        <div>
                            <label className="form-label">Profile Image</label>
                            <input 
                                type="file" 
                                onChange={handleImageChange} 
                                accept="image/*"
                            />
                        </div>
                    </div>
                </div>
                
                <button type="submit" className="submit-button" disabled={loading}>
                    {loading ? 'Submitting...' : (isAdmin ? 'Update Volunteer Profile' : 'Submit Volunteer Details')}
                </button>
            </form>
        </div>
    );
};

export default AddVolunteerForm;