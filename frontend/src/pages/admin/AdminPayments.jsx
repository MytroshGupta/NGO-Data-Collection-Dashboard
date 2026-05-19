import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { CreditCard, CheckCircle2, AlertCircle } from 'lucide-react';

const AdminPayments = () => {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payAmount, setPayAmount] = useState({});
  const [processing, setProcessing] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      const res = await api.get('/payments/pending');
      setPending(res.data.data);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to fetch pending payments.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (ben) => {
    const amount = payAmount[ben.beneficiaryId];
    if (!amount || amount <= 0) {
      setMessage({ type: 'error', text: 'Please enter a valid amount.' });
      return;
    }

    setProcessing(ben.beneficiaryId);
    setMessage({ type: '', text: '' });

    try {
      const res = await api.post('/payments/pay', {
        reportId: ben.reportId,
        beneficiaryId: ben.beneficiaryId,
        amount: Number(amount)
      });

      if (res.data.success) {
        setMessage({ type: 'success', text: `Payment of ₹${amount} sent to ${ben.name} successfully.` });
        setPayAmount(prev => ({ ...prev, [ben.beneficiaryId]: '' }));
        fetchPending();
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Payment failed.' });
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Disburse Funds</h1>
        <p className="text-slate-500 mt-1">Review pending beneficiaries and send payments.</p>
      </div>

      {message.text && (
        <div className={`p-4 rounded-xl flex items-center ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {message.type === 'error' ? <AlertCircle className="w-5 h-5 mr-2" /> : <CheckCircle2 className="w-5 h-5 mr-2" />}
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-medium">Beneficiary</th>
                <th className="px-6 py-4 font-medium">Worker (Report)</th>
                <th className="px-6 py-4 font-medium">Bank Details</th>
                <th className="px-6 py-4 font-medium">Amount (₹)</th>
                <th className="px-6 py-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">Loading pending payments...</td>
                </tr>
              ) : pending.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">No pending payments. All caught up!</td>
                </tr>
              ) : (
                pending.map((ben) => (
                  <tr key={ben.beneficiaryId} className="bg-white border-b border-slate-50">
                    <td className="px-6 py-4 font-semibold text-slate-900">{ben.name}</td>
                    <td className="px-6 py-4 text-slate-600">{ben.workerName}</td>
                    <td className="px-6 py-4 text-slate-600">
                      <div className="text-xs">
                        <p className="font-semibold text-slate-800">{ben.bankName}</p>
                        <p className="font-mono text-slate-500">A/C: {ben.accountNumber}</p>
                        <p className="font-mono text-slate-500">IFSC: {ben.ifscCode}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <input 
                        type="number" 
                        min="1"
                        className="w-24 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="0.00"
                        value={payAmount[ben.beneficiaryId] || ''}
                        onChange={(e) => setPayAmount({...payAmount, [ben.beneficiaryId]: e.target.value})}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handlePay(ben)}
                        disabled={processing === ben.beneficiaryId}
                        className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
                      >
                        <CreditCard className="w-4 h-4 mr-2" />
                        {processing === ben.beneficiaryId ? 'Sending...' : 'Pay Now'}
                      </button>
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

export default AdminPayments;
