import React, { useState } from 'react';
import api from '../../api/axios';
import { BrainCircuit, Loader2, Lightbulb, AlertTriangle, MapPin, CheckCircle2 } from 'lucide-react';

const AISummary = () => {
  const [summaryData, setSummaryData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/ai/summary');
      if (res.data.success) {
        setSummaryData(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate AI summary. Ensure API key is correct and reports exist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Weekly Summary</h1>
          <p className="text-slate-500 mt-1">Get intelligent insights from all field reports using Google Gemini AI.</p>
        </div>
        <button
          onClick={generateSummary}
          disabled={loading}
          className="flex items-center justify-center px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium rounded-xl shadow-sm transition-all disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
          ) : (
            <BrainCircuit className="w-5 h-5 mr-2" />
          )}
          {loading ? 'Analyzing Data...' : 'Generate AI Summary'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-500 p-4 rounded-xl flex items-center">
          <AlertTriangle className="w-5 h-5 mr-2" />
          {error}
        </div>
      )}

      {!summaryData && !loading && !error && (
        <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center shadow-sm">
          <div className="w-20 h-20 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <BrainCircuit className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Ready to analyze</h3>
          <p className="text-slate-500 max-w-md mx-auto">
            Click the button above to let Gemini AI analyze your field database and extract actionable insights, main issues, and suggestions.
          </p>
        </div>
      )}

      {summaryData && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          
          {/* Executive Summary */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -z-0"></div>
            <h2 className="text-xl font-bold text-slate-900 mb-4 relative z-10 flex items-center">
              <CheckCircle2 className="w-6 h-6 text-indigo-600 mr-2" />
              Executive Summary
            </h2>
            <p className="text-slate-700 leading-relaxed relative z-10 text-lg">
              {summaryData.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Main Issues */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                <AlertTriangle className="w-5 h-5 text-orange-500 mr-2" />
                Main Issues Identified
              </h3>
              <ul className="space-y-3">
                {summaryData.mainIssues?.map((issue, i) => (
                  <li key={i} className="flex items-start">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold mr-3 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-slate-600">{issue}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Low Engagement Regions */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                <MapPin className="w-5 h-5 text-red-500 mr-2" />
                Low Engagement Regions
              </h3>
              {summaryData.lowEngagementRegions?.length > 0 ? (
                <ul className="space-y-3">
                  {summaryData.lowEngagementRegions.map((region, i) => (
                    <li key={i} className="flex items-center p-3 bg-slate-50 rounded-xl text-slate-700">
                      <div className="w-2 h-2 rounded-full bg-red-400 mr-3"></div>
                      {region}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-slate-500">No low engagement regions identified.</p>
              )}
            </div>

            {/* Suggestions */}
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-2xl shadow-sm border border-indigo-100 md:col-span-2">
              <h3 className="text-lg font-bold text-indigo-900 mb-4 flex items-center">
                <Lightbulb className="w-5 h-5 text-indigo-600 mr-2" />
                Actionable Suggestions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {summaryData.suggestions?.map((suggestion, i) => (
                  <div key={i} className="bg-white/60 backdrop-blur-sm p-4 rounded-xl border border-white flex items-start">
                    <CheckCircle2 className="w-5 h-5 text-indigo-500 mr-3 flex-shrink-0 mt-0.5" />
                    <p className="text-indigo-900 text-sm">{suggestion}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default AISummary;
