import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Trash2, AlertCircle, FileText } from 'lucide-react';

const MyReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await api.get('/reports/my');
      setReports(res.data.data);
    } catch (err) {
      setError('Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      try {
        await api.delete(`/reports/${id}`);
        setReports(reports.filter((report) => report._id !== id));
      } catch (err) {
        alert('Failed to delete report');
      }
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/4 mb-6"></div>
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-slate-200 rounded-2xl"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500 pb-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Reports</h1>
        <p className="text-slate-500 mt-1">Manage all the field reports you have submitted.</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-500 p-4 rounded-xl flex items-center mb-6">
          <AlertCircle className="w-5 h-5 mr-2" />
          {error}
        </div>
      )}

      {reports.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-medium text-slate-900">No reports found</h3>
          <p className="text-slate-500 mt-1">You haven't submitted any reports yet.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {reports.map((report) => (
            <div key={report._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between group transition-all hover:shadow-md">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="px-3 py-1 bg-primary-50 text-primary-700 text-xs font-semibold rounded-full">
                    {report.activityType}
                  </span>
                  <span className="text-sm text-slate-500">
                    {new Date(report.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">
                  {report.beneficiaries && report.beneficiaries.length > 0
                    ? report.beneficiaries.map(b => b.name).join(', ')
                    : 'No beneficiaries'}
                  <span className="text-slate-400 font-normal ml-2">({report.beneficiariesCount} total)</span>
                </h3>
                <p className="text-slate-600 text-sm">
                  <span className="font-medium text-slate-700">Location:</span> {report.village}, {report.district} &bull; 
                  <span className="font-medium text-slate-700 ml-2">Issue:</span> {report.issue}
                </p>
              </div>
              <div className="mt-4 md:mt-0 flex items-center">
                <button
                  onClick={() => handleDelete(report._id)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors focus:outline-none"
                  title="Delete Report"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReports;
