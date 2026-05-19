import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { History, Search } from 'lucide-react';

const PaymentHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await api.get('/payments/history');
      setHistory(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter(p => 
    p.beneficiaryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.workerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.accountNumber.includes(searchTerm)
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Payment History</h1>
        <p className="text-slate-500 mt-1">Ledger of all past fund disbursements.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search by name or account..."
              className="pl-10 block w-full px-4 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Beneficiary</th>
                <th className="px-6 py-4 font-medium">Bank A/C</th>
                <th className="px-6 py-4 font-medium">Worker</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="px-6 py-8 text-center text-slate-500">Loading history...</td></tr>
              ) : filteredHistory.length === 0 ? (
                <tr><td colSpan="6" className="px-6 py-8 text-center text-slate-500">No records found.</td></tr>
              ) : (
                filteredHistory.map((payment) => (
                  <tr key={payment._id} className="bg-white border-b border-slate-50 hover:bg-slate-50/50">
                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                      {new Date(payment.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">{payment.beneficiaryName}</td>
                    <td className="px-6 py-4">
                      <div className="text-xs">
                        <p className="font-semibold text-slate-700">{payment.bankName}</p>
                        <p className="font-mono text-slate-500">{payment.accountNumber}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{payment.workerName}</td>
                    <td className="px-6 py-4 font-bold text-green-600">₹{payment.amount}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                        {payment.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PaymentHistory;
