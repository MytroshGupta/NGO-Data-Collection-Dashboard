import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api/axios';
import { Link } from 'react-router-dom';
import { ClipboardList, Calendar, PlusCircle, ArrowRight } from 'lucide-react';

const WorkerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({ total: 0, today: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/reports/my');
        const reports = res.data.data;
        
        const todayStr = new Date().toISOString().split('T')[0];
        const todayCount = reports.filter(r => r.createdAt.startsWith(todayStr)).length;

        setStats({
          total: reports.length,
          today: todayCount
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}!</h1>
        <p className="text-slate-500 mt-1">Here's an overview of your fieldwork data collection.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-32 bg-slate-200 animate-pulse rounded-2xl"></div>
          <div className="h-32 bg-slate-200 animate-pulse rounded-2xl"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Total Submissions Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center group transition-all hover:shadow-md hover:border-primary-100">
            <div className="w-14 h-14 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center mr-6 group-hover:scale-110 group-hover:bg-primary-100 transition-all">
              <ClipboardList className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Submissions</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.total}</h3>
            </div>
          </div>

          {/* Today's Submissions Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center group transition-all hover:shadow-md hover:border-secondary-100">
            <div className="w-14 h-14 rounded-xl bg-secondary-50 text-secondary-600 flex items-center justify-center mr-6 group-hover:scale-110 group-hover:bg-secondary-100 transition-all">
              <Calendar className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Today's Submissions</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-1">{stats.today}</h3>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/worker/submit-report"
            className="flex items-center justify-between p-4 bg-primary-600 text-white rounded-2xl shadow-sm hover:bg-primary-700 transition-colors group"
          >
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mr-4">
                <PlusCircle className="w-5 h-5" />
              </div>
              <span className="font-medium">Submit New Report</span>
            </div>
            <ArrowRight className="w-5 h-5 opacity-70 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link
            to="/worker/my-reports"
            className="flex items-center justify-between p-4 bg-white text-slate-700 border border-slate-200 rounded-2xl shadow-sm hover:bg-slate-50 transition-colors group"
          >
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mr-4">
                <ClipboardList className="w-5 h-5 text-slate-500" />
              </div>
              <span className="font-medium">View My Reports</span>
            </div>
            <ArrowRight className="w-5 h-5 opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default WorkerDashboard;
