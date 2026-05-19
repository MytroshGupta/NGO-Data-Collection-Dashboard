import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Users, FileText, MapPin, Activity, Search, UserPlus, CheckCircle2, AlertCircle } from 'lucide-react';

const AdminDashboard = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRegion, setFilterRegion] = useState('');
  const [filterActivity, setFilterActivity] = useState('');

  // Add Worker State
  const [newWorker, setNewWorker] = useState({ name: '', password: '' });
  const [createdWorkerData, setCreatedWorkerData] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await api.get('/reports/all');
      setReports(res.data.data);
    } catch (error) {
      console.error('Failed to fetch reports', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWorker = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    setCreateError('');
    setCreatedWorkerData(null);
    try {
      const res = await api.post('/auth/register', { 
        name: newWorker.name, 
        password: newWorker.password, 
        role: 'Field Worker' 
      });
      if (res.data.success) {
        setCreatedWorkerData(res.data);
        setNewWorker({ name: '', password: '' });
      }
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create worker');
    } finally {
      setIsCreating(false);
    }
  };

  // Calculate stats
  const totalReports = reports.length;
  const totalBeneficiaries = reports.reduce((acc, curr) => acc + curr.beneficiariesCount, 0);
  const uniqueWorkers = new Set(reports.map(r => r.workerId)).size;
  
  // Find most active region
  const regionCounts = {};
  reports.forEach(r => {
    regionCounts[r.village] = (regionCounts[r.village] || 0) + 1;
  });
  const mostActiveRegion = Object.keys(regionCounts).length > 0 
    ? Object.keys(regionCounts).reduce((a, b) => regionCounts[a] > regionCounts[b] ? a : b) 
    : 'N/A';

  // Filter logic
  const filteredReports = reports.filter(r => {
    const matchesSearch = r.workerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (r.beneficiaries && r.beneficiaries.some(b => b.name.toLowerCase().includes(searchTerm.toLowerCase())));
    const matchesRegion = filterRegion ? r.village === filterRegion : true;
    const matchesActivity = filterActivity ? r.activityType === filterActivity : true;
    
    return matchesSearch && matchesRegion && matchesActivity;
  });

  const uniqueRegions = [...new Set(reports.map(r => r.village))];
  const uniqueActivities = [...new Set(reports.map(r => r.activityType))];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Overview</h1>
        <p className="text-slate-500 mt-1">Platform wide statistics and recent field reports.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1,2,3,4].map(i => <div key={i} className="h-28 bg-slate-200 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Reports" value={totalReports} icon={FileText} color="blue" />
          <StatCard title="Beneficiaries" value={totalBeneficiaries} icon={Users} color="green" />
          <StatCard title="Active Workers" value={uniqueWorkers} icon={Activity} color="purple" />
          <StatCard title="Top Region" value={mostActiveRegion} icon={MapPin} color="orange" />
        </div>
      )}

      {/* Add Field Worker Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-8">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <UserPlus className="w-5 h-5 mr-2 text-primary-600" />
            Add New Field Worker
          </h2>
          <p className="text-sm text-slate-500 mt-1">Generate a unique ID for a new field worker.</p>
        </div>
        <div className="p-6">
          <form onSubmit={handleCreateWorker} className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="flex-1 w-full">
              <label className="block text-sm font-medium text-slate-700 mb-1">Worker Name</label>
              <input 
                type="text" 
                required 
                value={newWorker.name}
                onChange={(e) => setNewWorker({...newWorker, name: e.target.value})}
                placeholder="Ramesh Kumar" 
                className="appearance-none block w-full px-4 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500" 
              />
            </div>
            <div className="flex-1 w-full">
              <label className="block text-sm font-medium text-slate-700 mb-1">Temporary Password</label>
              <input 
                type="text" 
                required 
                value={newWorker.password}
                onChange={(e) => setNewWorker({...newWorker, password: e.target.value})}
                placeholder="Pass123" 
                className="appearance-none block w-full px-4 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500" 
              />
            </div>
            <div className="w-full sm:w-auto mt-6 sm:mt-6">
              <button 
                type="submit" 
                disabled={isCreating}
                className="w-full sm:w-auto bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors disabled:opacity-70"
              >
                {isCreating ? 'Creating...' : 'Create Worker'}
              </button>
            </div>
          </form>

          {createError && (
            <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-xl flex items-center text-sm border border-red-100">
              <AlertCircle className="w-4 h-4 mr-2" />
              {createError}
            </div>
          )}

          {createdWorkerData && (
            <div className="mt-4 p-4 bg-green-50 rounded-xl border border-green-100 flex items-start">
              <CheckCircle2 className="w-5 h-5 text-green-600 mr-3 mt-0.5" />
              <div>
                <h4 className="font-semibold text-green-800">Worker Created Successfully!</h4>
                <p className="text-sm text-green-700 mt-1">Please share these login details with the worker securely:</p>
                <div className="mt-3 bg-white p-3 rounded-lg border border-green-200">
                  <p className="text-sm text-slate-800"><strong>Worker Name:</strong> {createdWorkerData.name}</p>
                  <p className="text-sm text-slate-800"><strong>Worker ID:</strong> <span className="font-mono text-primary-600 font-bold">{createdWorkerData.workerId}</span></p>
                  <p className="text-sm text-slate-800"><strong>Password:</strong> <span className="font-mono">{createdWorkerData.plainPassword}</span></p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Field Reports Database</h2>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="Search by worker or beneficiary..."
                className="pl-10 appearance-none block w-full px-4 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="appearance-none block w-full md:w-48 px-4 py-2 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filterRegion}
              onChange={(e) => setFilterRegion(e.target.value)}
            >
              <option value="">All Regions</option>
              {uniqueRegions.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <select
              className="appearance-none block w-full md:w-48 px-4 py-2 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filterActivity}
              onChange={(e) => setFilterActivity(e.target.value)}
            >
              <option value="">All Activities</option>
              {uniqueActivities.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-medium">Worker Name</th>
                <th className="px-6 py-4 font-medium">Region</th>
                <th className="px-6 py-4 font-medium">Activity</th>
                <th className="px-6 py-4 font-medium">Beneficiaries</th>
                <th className="px-6 py-4 font-medium">Issue</th>
                <th className="px-6 py-4 font-medium">Bank Details</th>
                <th className="px-6 py-4 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((report) => (
                <tr key={report._id} className="bg-white border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{report.workerName}</td>
                  <td className="px-6 py-4 text-slate-600">{report.village}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-full whitespace-nowrap">
                      {report.activityType}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{report.beneficiariesCount}</td>
                  <td className="px-6 py-4 text-slate-600">
                    <span className="px-2 py-1 bg-orange-50 text-orange-700 text-xs rounded-full whitespace-nowrap">
                      {report.issue}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    <div className="text-xs">
                      {report.beneficiaries && report.beneficiaries.length > 0 ? (
                        <span className="font-semibold">{report.beneficiaries.length} Beneficiaries</span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                    {new Date(report.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {filteredReports.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-slate-500">
                    No reports match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color }) => {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100 group-hover:bg-blue-100',
    green: 'bg-green-50 text-green-600 border-green-100 group-hover:bg-green-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100 group-hover:bg-purple-100',
    orange: 'bg-orange-50 text-orange-600 border-orange-100 group-hover:bg-orange-100',
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center group transition-all hover:shadow-md">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 transition-colors ${colorMap[color]}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 mt-1 truncate max-w-[120px]">{value}</h3>
      </div>
    </div>
  );
};

export default AdminDashboard;
