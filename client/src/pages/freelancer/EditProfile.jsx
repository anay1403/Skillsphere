import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchMyProfileThunk,
  updateProfileThunk,
  addExperienceThunk,
  deleteExperienceThunk,
  addPortfolioItemThunk,
  deletePortfolioItemThunk,
  uploadResumeThunk,addCertificationThunk, deleteCertificationThunk,requestVerificationThunk,
} from '../../features/freelancerProfile/freelancerSlice';
const VerificationRequestForm = ({ onSubmit }) => {
  const [note, setNote] = useState('');
  const [file, setFile] = useState(null);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file) return alert('Please attach a document');
    const formData = new FormData();
    formData.append('document', file);
    formData.append('note', note);
    onSubmit(formData);
  };
  return (
    <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
      <div className="flex items-start justify-between mb-1">
        <h3 className="font-heading text-xl text-[#0B1F3A]">Get Verified</h3>
        <span className="text-xs bg-[#F7F5F0] text-gray-500 px-2.5 py-1 rounded-full border border-gray-200">
          Not Verified
        </span>
      </div>
      <p className="text-gray-500 text-sm mb-6">
        Upload a valid ID or professional certificate so our team can verify your profile.
        Verified freelancers get a badge shown to clients on your public profile.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">
            Document (ID / Certificate — PDF or image)
          </label>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full text-sm border border-gray-300 rounded-md p-2.5 file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-[#0B1F3A] file:text-white file:text-xs file:cursor-pointer"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">
            Note (optional)
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="E.g. Attached my government ID and AWS certification"
            className="w-full border border-gray-300 p-3 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-[#0B1F3A] text-white py-3 rounded-md text-sm font-medium tracking-wide hover:bg-[#132B4D] transition"
        >
          Submit for Verification
        </button>
      </form>
    </div>
  );
};
const EditProfile = () => {
  const dispatch = useDispatch();
  const { profile, isLoading, error } = useSelector((state) => state.freelancerProfile);

  const [bio, setBio] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [portfolioFileName, setPortfolioFileName] = useState('');
  const [skillInput, setSkillInput] = useState({ name: '', proficiency: 'Intermediate' });
  const [skills, setSkills] = useState([]);
  const [certForm, setCertForm] = useState({ title: '', issuer: '', year: '' });
  const [expForm, setExpForm] = useState({ title: '', company: '', startDate: '', endDate: '', description: '' });
  const [portfolioForm, setPortfolioForm] = useState({ title: '', description: '', projectLink: '' });
  const portfolioFileRef = useRef(null);
  const resumeFileRef = useRef(null);

  useEffect(() => {
    dispatch(fetchMyProfileThunk());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setBio(profile.bio || '');
      setHourlyRate(profile.hourlyRate || '');
      setSkills(profile.skills || []);
    }
  }, [profile]);

  // --- Basic info + skills ---
  const handleAddSkill = () => {
    if (!skillInput.name.trim()) return;
    setSkills([...skills, skillInput]);
    setSkillInput({ name: '', proficiency: 'Intermediate' });
  };

  const handleRemoveSkill = (index) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const handleSaveBasics = (e) => {
    e.preventDefault();
    dispatch(updateProfileThunk({ bio, hourlyRate: Number(hourlyRate), skills }));
  };

  // --- Experience ---
  const handleExpChange = (e) => {
    setExpForm({ ...expForm, [e.target.name]: e.target.value });
  };

  const handleAddExperience = (e) => {
    e.preventDefault();
    dispatch(addExperienceThunk(expForm));
    setExpForm({ title: '', company: '', startDate: '', endDate: '', description: '' });
  };

  const handleDeleteExperience = (expId) => {
    dispatch(deleteExperienceThunk(expId));
  };

  // --- Portfolio ---
  const handlePortfolioChange = (e) => {
    setPortfolioForm({ ...portfolioForm, [e.target.name]: e.target.value });
  };

  const handleAddPortfolio = (e) => {
    e.preventDefault();
    const file = portfolioFileRef.current.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    formData.append('title', portfolioForm.title);
    formData.append('description', portfolioForm.description);
    formData.append('projectLink', portfolioForm.projectLink);

    dispatch(addPortfolioItemThunk(formData));
    setPortfolioForm({ title: '', description: '', projectLink: '' });
    portfolioFileRef.current.value = '';
  };

  const handleDeletePortfolio = (itemId) => {
    dispatch(deletePortfolioItemThunk(itemId));
  };
  const handleCertChange = (e) => {
    setCertForm({ ...certForm, [e.target.name]: e.target.value });
  };

  const handleAddCert = (e) => {
    e.preventDefault();
    dispatch(addCertificationThunk({ ...certForm, year: Number(certForm.year) }));
    setCertForm({ title: '', issuer: '', year: '' });
  };

  const handleDeleteCert = (certId) => {
    dispatch(deleteCertificationThunk(certId));
  };
  // --- Resume ---
  const handleResumeUpload = () => {
    const file = resumeFileRef.current.files[0];
    if (file) dispatch(uploadResumeThunk(file));
  };

  if (isLoading && !profile) return <p className="text-gray-500 text-sm">Loading profile...</p>;

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">My Profile</h2>
        <p className="text-gray-500 text-sm">Build your professional presence on SkillSphere</p>
      </div>

      {/* Basic info */}
      
      <form onSubmit={handleSaveBasics} className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
        <h3 className="font-heading text-xl text-[#0B1F3A] mb-5">About You</h3>
        {error && (
        <p className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-md text-sm">
          {error}
        </p>
      )}
        <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">Bio</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
          className="w-full border border-gray-300 p-3 rounded-md mb-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          placeholder="Tell clients about your experience and expertise..."
        />

        <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">Hourly Rate (₹)</label>
        <input
          type="number"
          value={hourlyRate}
          onChange={(e) => setHourlyRate(e.target.value)}
          className="w-full border border-gray-300 p-3 rounded-md mb-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
        />

        <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">Skills</label>
        <div className="flex flex-wrap gap-2 mb-3">
          {skills.map((skill, i) => (
            <span key={i} className="text-xs bg-[#F7F5F0] text-[#0B1F3A] px-3 py-1.5 rounded-full border border-gray-200 flex items-center gap-2">
              {skill.name} · {skill.proficiency}
              <button type="button" onClick={() => handleRemoveSkill(i)} className="text-gray-400 hover:text-red-500">×</button>
            </span>
          ))}
        </div>
        <div className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="Skill name"
            value={skillInput.name}
            onChange={(e) => setSkillInput({ ...skillInput, name: e.target.value })}
            className="flex-1 border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          />
          <select
            value={skillInput.proficiency}
            onChange={(e) => setSkillInput({ ...skillInput, proficiency: e.target.value })}
            className="border border-gray-300 p-2.5 rounded-md text-sm bg-white"
          >
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
            <option>Expert</option>
          </select>
          <button
            type="button"
            onClick={handleAddSkill}
            className="border border-gray-300 text-[#0B1F3A] px-4 rounded-md text-sm font-medium hover:bg-gray-50 transition"
          >
            Add
          </button>
        </div>

        <button
          type="submit"
          className="bg-[#0B1F3A] text-white px-6 py-2.5 rounded-md text-sm font-medium hover:bg-[#132B4D] transition"
        >
          Save Changes
        </button>
      </form>
      {profile?.verificationStatus === 'unverified' && (
  <VerificationRequestForm onSubmit={(formData) => dispatch(requestVerificationThunk(formData))} />
)}
{profile?.verificationStatus === 'pending' && (
  <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 text-sm text-amber-700">
    Your verification request is under review.
  </div>
)}
{profile?.verificationStatus === 'rejected' && (
  <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-sm text-red-600 space-y-4">
    <p>Rejected: {profile.verificationRejectionReason}. You can submit a new request below.</p>
    <VerificationRequestForm onSubmit={(formData) => dispatch(requestVerificationThunk(formData))} />
  </div>
)}
{profile?.verificationStatus === 'verified' && (
        <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm flex items-center gap-3">
          <span className="text-xs bg-[#C9A24B] text-white px-2.5 py-1 rounded-full flex items-center gap-1">
            ✓ Verified
          </span>
          <p className="text-gray-600 text-sm">
            Your profile is verified! This badge is visible to clients viewing your profile.
          </p>
        </div>
      )}
      {/* Resume */}
      <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
        <h3 className="font-heading text-xl text-[#0B1F3A] mb-5">Resume</h3>
        {profile?.resumeUrl && (
          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-[#0B1F3A] underline hover:text-[#C9A24B] transition block mb-4"
          >
            View current resume
          </a>
        )}
        <input
          type="file"
          accept="application/pdf"
          ref={resumeFileRef}
          onChange={(e) => setResumeFileName(e.target.files[0]?.name || '')}
          className="hidden"
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => resumeFileRef.current.click()}
            className="border border-gray-300 text-[#0B1F3A] px-5 py-2 rounded-md text-sm font-medium hover:bg-gray-50 transition"
          >
            Choose PDF
          </button>
          {resumeFileName && <span className="text-xs text-gray-500">{resumeFileName}</span>}
        </div>
        <button
          onClick={handleResumeUpload}
          className="mt-4 bg-[#0B1F3A] text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-[#132B4D] transition"
        >
          Upload Resume
        </button>
      </div>

      {/* Experience */}
      <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
        <h3 className="font-heading text-xl text-[#0B1F3A] mb-5">Work Experience</h3>

        <div className="space-y-3 mb-6">
          {profile?.experience?.map((exp) => (
            <div key={exp._id} className="border border-gray-100 rounded-md p-4 flex justify-between items-start">
              <div>
                <p className="font-medium text-[#0B1F3A] text-sm">{exp.title} · {exp.company}</p>
                <p className="text-gray-400 text-xs mt-0.5">
                  {new Date(exp.startDate).toLocaleDateString()} — {exp.endDate ? new Date(exp.endDate).toLocaleDateString() : 'Present'}
                </p>
                {exp.description && <p className="text-gray-600 text-sm mt-1">{exp.description}</p>}
              </div>
              <button
                onClick={() => handleDeleteExperience(exp._id)}
                className="text-xs text-red-500 hover:underline"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddExperience} className="grid grid-cols-2 gap-3">
          <input
            type="text"
            name="title"
            placeholder="Job Title"
            value={expForm.title}
            onChange={handleExpChange}
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            required
          />
          <input
            type="text"
            name="company"
            placeholder="Company"
            value={expForm.company}
            onChange={handleExpChange}
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            required
          />
          <input
            type="date"
            name="startDate"
            value={expForm.startDate}
            onChange={handleExpChange}
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            required
          />
          <input
            type="date"
            name="endDate"
            value={expForm.endDate}
            onChange={handleExpChange}
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          />
          <textarea
            name="description"
            placeholder="Description"
            value={expForm.description}
            onChange={handleExpChange}
            className="col-span-2 border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            rows={2}
          />
          <button
            type="submit"
            className="col-span-2 border border-gray-300 text-[#0B1F3A] py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition"
          >
            + Add Experience
          </button>
        </form>
      </div>
      {/* Certifications */}
      <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
        <h3 className="font-heading text-xl text-[#0B1F3A] mb-5">Certifications</h3>

        <div className="space-y-3 mb-6">
          {profile?.certifications?.map((cert) => (
            <div key={cert._id} className="border border-gray-100 rounded-md p-4 flex justify-between items-start">
              <div>
                <p className="font-medium text-[#0B1F3A] text-sm">{cert.title}</p>
                <p className="text-gray-400 text-xs mt-0.5">{cert.issuer} {cert.year ? `· ${cert.year}` : ''}</p>
              </div>
              <button
                onClick={() => handleDeleteCert(cert._id)}
                className="text-xs text-red-500 hover:underline"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddCert} className="grid grid-cols-3 gap-3">
          <input
            type="text"
            name="title"
            placeholder="Certification Title"
            value={certForm.title}
            onChange={handleCertChange}
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            required
          />
          <input
            type="text"
            name="issuer"
            placeholder="Issuer"
            value={certForm.issuer}
            onChange={handleCertChange}
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            required
          />
          <input
            type="number"
            name="year"
            placeholder="Year"
            value={certForm.year}
            onChange={handleCertChange}
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          />
          <button
            type="submit"
            className="col-span-3 border border-gray-300 text-[#0B1F3A] py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition"
          >
            + Add Certification
          </button>
        </form>
      </div>
      {/* Portfolio */}
      <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
        <h3 className="font-heading text-xl text-[#0B1F3A] mb-5">Portfolio</h3>

        <div className="grid grid-cols-2 gap-4 mb-6">
          {profile?.portfolio?.map((item) => (
            <div key={item._id} className="border border-gray-100 rounded-md overflow-hidden">
              <img src={item.imageUrl} alt={item.title} className="w-full h-32 object-cover" />
              <div className="p-3">
                <div className="flex justify-between items-start">
                  <p className="font-medium text-[#0B1F3A] text-sm">{item.title}</p>
                  <button
                    onClick={() => handleDeletePortfolio(item._id)}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
                {item.description && <p className="text-gray-500 text-xs mt-1">{item.description}</p>}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddPortfolio} className="grid grid-cols-2 gap-3">
          <input
            type="text"
            name="title"
            placeholder="Project Title"
            value={portfolioForm.title}
            onChange={handlePortfolioChange}
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            required
          />
          <input
            type="text"
            name="projectLink"
            placeholder="Project Link (optional)"
            value={portfolioForm.projectLink}
            onChange={handlePortfolioChange}
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          />
          <textarea
            name="description"
            placeholder="Description"
            value={portfolioForm.description}
            onChange={handlePortfolioChange}
            className="col-span-2 border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            rows={2}
          />
          <input
            type="file"
            accept="image/*"
            ref={portfolioFileRef}
            onChange={(e) => setPortfolioFileName(e.target.files[0]?.name || '')}
            className="hidden"
          />
          <div className="col-span-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => portfolioFileRef.current.click()}
              className="border border-gray-300 text-[#0B1F3A] px-5 py-2 rounded-md text-sm font-medium hover:bg-gray-50 transition"
            >
              Choose Image
            </button>
            {portfolioFileName && <span className="text-xs text-gray-500">{portfolioFileName}</span>}
          </div>
          <button
            type="submit"
            className="col-span-2 border border-gray-300 text-[#0B1F3A] py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition"
          >
            + Add Portfolio Item
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;