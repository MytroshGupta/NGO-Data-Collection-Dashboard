import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { Send, CheckCircle2, AlertCircle, Mic, MicOff, Languages, FileText } from 'lucide-react';

const SubmitReport = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    state: '',
    district: '',
    village: '',
    activityType: '',
    beneficiariesCount: '',
    issue: '',
    description: '',
    image: '',
    beneficiaries: [{ name: '', age: '', gender: '', phone: '', bankName: '', accountNumber: '', ifscCode: '' }]
  });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  // AI Voice State
  const [language, setLanguage] = useState('en-IN');
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [translatedData, setTranslatedData] = useState(null);
  const [isProcessingAI, setIsProcessingAI] = useState(false);

  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
        setStatus({ type: 'error', message: 'Speech recognition error. Please try again.' });
      };
    }
  }, []);

  const toggleListen = () => {
    if (!recognitionRef.current) {
      setStatus({ type: 'error', message: 'Voice recognition is not supported in this browser.' });
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      if (transcript.trim() !== '') {
        processTranscript(transcript);
      }
    } else {
      setTranscript('');
      setTranslatedData(null);
      recognitionRef.current.lang = language;
      recognitionRef.current.start();
      setIsListening(true);
      setStatus({ type: '', message: '' });
    }
  };

  const processTranscript = async (finalText) => {
    setIsProcessingAI(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await api.post('/ai/translate-and-extract', { transcript: finalText });
      if (res.data.success) {
        const aiData = res.data.data;
        setTranslatedData(aiData);
        
        setFormData(prev => ({
          ...prev,
          state: aiData.state || prev.state,
          district: aiData.district || prev.district,
          village: aiData.village || aiData.region || prev.village,
          activityType: aiData.activityType || prev.activityType,
          beneficiariesCount: aiData.beneficiaryCount || prev.beneficiariesCount,
          issue: aiData.mainIssue || prev.issue,
          description: aiData.summary || prev.description,
          beneficiaries: aiData.beneficiaries && aiData.beneficiaries.length > 0 ? aiData.beneficiaries : prev.beneficiaries
        }));
        setStatus({ type: 'success', message: 'Voice data translated and form auto-filled!' });
      }
    } catch (error) {
      setStatus({ 
        type: 'error', 
        message: 'Failed to process voice data with AI.' 
      });
    } finally {
      setIsProcessingAI(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBeneficiaryChange = (index, e) => {
    const { name, value } = e.target;
    const newBeneficiaries = [...formData.beneficiaries];
    newBeneficiaries[index][name] = value;
    setFormData({ ...formData, beneficiaries: newBeneficiaries });
  };

  const addBeneficiary = () => {
    setFormData({
      ...formData,
      beneficiaries: [...formData.beneficiaries, { name: '', age: '', gender: '', phone: '', bankName: '', accountNumber: '', ifscCode: '' }]
    });
  };

  const removeBeneficiary = (index) => {
    if (formData.beneficiaries.length === 1) return;
    const newBeneficiaries = formData.beneficiaries.filter((_, i) => i !== index);
    setFormData({ ...formData, beneficiaries: newBeneficiaries });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    try {
      const payload = {
        ...formData,
        age: Number(formData.age),
        beneficiariesCount: Number(formData.beneficiariesCount)
      };

      const res = await api.post('/reports/create', payload);
      
      if (res.data.success) {
        setStatus({ type: 'success', message: 'Report submitted successfully!' });
        setTimeout(() => navigate('/worker/my-reports'), 2000);
      }
    } catch (error) {
      setStatus({ 
        type: 'error', 
        message: error.response?.data?.message || 'Failed to submit report' 
      });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "appearance-none block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all";
  const labelClass = "block text-sm font-medium text-slate-700 mb-1";

  return (
    <div className="max-w-3xl mx-auto pb-10 animate-in fade-in duration-500">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Submit New Report</h1>
        <p className="text-slate-500 mt-1">Speak in your local language or fill out the form manually.</p>
      </div>

      {status.message && (
        <div className={`p-4 mb-6 rounded-xl flex items-center ${status.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {status.type === 'success' ? <CheckCircle2 className="w-5 h-5 mr-2" /> : <AlertCircle className="w-5 h-5 mr-2" />}
          <span className="font-medium">{status.message}</span>
        </div>
      )}

      {/* Voice Assistant Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-6 space-y-4">
        <h3 className="font-semibold text-slate-800 flex items-center">
          <Languages className="w-5 h-5 mr-2 text-primary-600" />
          AI Voice Assistant
        </h3>
        
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <select 
            value={language} 
            onChange={(e) => setLanguage(e.target.value)}
            disabled={isListening}
            className="w-full sm:w-auto px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="en-IN">English (India)</option>
            <option value="te-IN">Telugu (India)</option>
            <option value="hi-IN">Hindi (India)</option>
            <option value="ta-IN">Tamil (India)</option>
          </select>

          <button
            type="button"
            onClick={toggleListen}
            className={`flex-1 flex justify-center items-center py-3 px-6 rounded-xl text-white font-medium transition-all ${
              isListening 
                ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                : 'bg-primary-600 hover:bg-primary-700'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="w-5 h-5 mr-2" />
                Stop Listening & Process
              </>
            ) : (
              <>
                <Mic className="w-5 h-5 mr-2" />
                Start Speaking
              </>
            )}
          </button>
        </div>

        {transcript && (
          <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Live Transcript</h4>
            <p className="text-slate-800">{transcript}</p>
          </div>
        )}

        {isProcessingAI && (
          <div className="flex items-center text-primary-600 mt-4">
            <div className="w-4 h-4 border-2 border-primary-600 border-t-transparent rounded-full animate-spin mr-2"></div>
            Translating and analyzing with AI...
          </div>
        )}

        {translatedData && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded-xl">
            <h4 className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2 flex items-center">
              <FileText className="w-4 h-4 mr-1" /> AI Translation & Extraction
            </h4>
            <div className="space-y-2 text-sm text-blue-900">
              <p><strong>English Translation:</strong> {translatedData.summary}</p>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-blue-200/50">
                {translatedData.beneficiaryName && <p><strong>Name:</strong> {translatedData.beneficiaryName}</p>}
                {translatedData.age && <p><strong>Age:</strong> {translatedData.age}</p>}
                {translatedData.gender && <p><strong>Gender:</strong> {translatedData.gender}</p>}
                {translatedData.phone && <p><strong>Phone:</strong> {translatedData.phone}</p>}
                <p><strong>Activity:</strong> {translatedData.activityType}</p>
                <p><strong>Region:</strong> {translatedData.village || translatedData.region}</p>
                <p><strong>Total Beneficiaries Count:</strong> {translatedData.beneficiaryCount}</p>
                <p><strong>Issue:</strong> {translatedData.mainIssue}</p>
                
                {translatedData.beneficiaries && translatedData.beneficiaries.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-blue-200">
                    <p className="font-semibold mb-2">Detected Beneficiaries:</p>
                    {translatedData.beneficiaries.map((b, i) => (
                      <div key={i} className="mb-2 text-xs bg-white/50 p-2 rounded">
                        <p><strong>{b.name}</strong> (Age {b.age}, {b.gender})</p>
                        <p>Bank: {b.bankName} | A/C: {b.accountNumber}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Beneficiaries List */}
          <div className="md:col-span-2 space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="font-semibold text-slate-800">Beneficiaries</h3>
              <button type="button" onClick={addBeneficiary} className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center">
                + Add Another
              </button>
            </div>
            
            {formData.beneficiaries.map((ben, index) => (
              <div key={index} className="bg-slate-50 p-4 rounded-xl border border-slate-100 relative">
                {formData.beneficiaries.length > 1 && (
                  <button type="button" onClick={() => removeBeneficiary(index)} className="absolute top-4 right-4 text-red-500 hover:text-red-700 text-sm font-medium">Remove</button>
                )}
                <h4 className="font-medium text-slate-700 mb-4">Beneficiary {index + 1}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Name *</label>
                    <input type="text" name="name" value={ben.name} required pattern="[A-Za-z\s]+" title="Only letters and spaces are allowed" className={inputClass} placeholder="Jane Doe" onChange={(e) => handleBeneficiaryChange(index, e)} />
                  </div>
                  <div>
                    <label className={labelClass}>Age *</label>
                    <input type="number" name="age" value={ben.age} required min="0" className={inputClass} placeholder="35" onChange={(e) => handleBeneficiaryChange(index, e)} />
                  </div>
                  <div>
                    <label className={labelClass}>Gender *</label>
                    <select name="gender" value={ben.gender} required className={inputClass} onChange={(e) => handleBeneficiaryChange(index, e)}>
                      <option value="" disabled>Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Phone *</label>
                    <input type="tel" name="phone" value={ben.phone} required className={inputClass} placeholder="+1234567890" onChange={(e) => handleBeneficiaryChange(index, e)} />
                  </div>
                  <div>
                    <label className={labelClass}>Bank Name *</label>
                    <input type="text" name="bankName" value={ben.bankName} required className={inputClass} placeholder="State Bank of India" onChange={(e) => handleBeneficiaryChange(index, e)} />
                  </div>
                  <div>
                    <label className={labelClass}>Account Number *</label>
                    <input type="text" name="accountNumber" value={ben.accountNumber} required className={inputClass} placeholder="1234567890" onChange={(e) => handleBeneficiaryChange(index, e)} />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelClass}>IFSC Code *</label>
                    <input type="text" name="ifscCode" value={ben.ifscCode} required className={inputClass} placeholder="SBIN0001234" onChange={(e) => handleBeneficiaryChange(index, e)} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Location Info */}
          <div className="md:col-span-2 pt-4 border-t border-slate-100">
            <h3 className="font-semibold text-slate-800 mb-4">Location Details</h3>
          </div>
          <div>
            <label className={labelClass}>State *</label>
            <input type="text" name="state" value={formData.state} required className={inputClass} placeholder="California" onChange={handleChange} />
          </div>
          <div>
            <label className={labelClass}>District *</label>
            <input type="text" name="district" value={formData.district} required className={inputClass} placeholder="Los Angeles" onChange={handleChange} />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>Village / Region *</label>
            <input type="text" name="village" value={formData.village} required className={inputClass} placeholder="Compton" onChange={handleChange} />
          </div>

          {/* Activity Info */}
          <div className="md:col-span-2 pt-4 border-t border-slate-100">
            <h3 className="font-semibold text-slate-800 mb-4">Activity Details</h3>
          </div>
          <div>
            <label className={labelClass}>Activity Type *</label>
            <select name="activityType" value={formData.activityType} required className={inputClass} onChange={handleChange}>
              <option value="" disabled>Select Activity</option>
              <option value="Farmer Training">Farmer Training</option>
              <option value="Medical Camp">Medical Camp</option>
              <option value="Awareness Program">Awareness Program</option>
              <option value="Food Distribution">Food Distribution</option>
              <option value="Education Program">Education Program</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Number of Beneficiaries *</label>
            <input type="number" name="beneficiariesCount" value={formData.beneficiariesCount} required min="1" className={inputClass} placeholder="50" onChange={handleChange} />
          </div>
          <div>
            <label className={labelClass}>Primary Issue Identified *</label>
            <select name="issue" value={formData.issue} required className={inputClass} onChange={handleChange}>
              <option value="" disabled>Select Issue</option>
              <option value="Water shortage">Water shortage</option>
              <option value="Transport issue">Transport issue</option>
              <option value="Low attendance">Low attendance</option>
              <option value="Health issue">Health issue</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Image URL (Optional)</label>
            <input type="url" name="image" value={formData.image} className={inputClass} placeholder="https://example.com/image.jpg" onChange={handleChange} />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Description / Notes *</label>
            <textarea 
              name="description" 
              value={formData.description}
              required 
              rows="4" 
              className={inputClass} 
              placeholder="Provide details about the activity..." 
              onChange={handleChange} 
            ></textarea>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center py-4 px-4 border border-transparent text-sm font-medium rounded-xl text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all disabled:opacity-70"
          >
            {loading ? (
              'Submitting...'
            ) : (
              <>
                <Send className="w-5 h-5 mr-2" />
                Submit Report
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SubmitReport;
