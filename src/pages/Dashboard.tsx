import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Upload, Download, Trash2, Receipt, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { transactionService, Transaction } from '../services/transactions';
import { authService } from '../services/auth';
// import OpenAI from 'openai';

// const openai = new OpenAI({
//   baseURL: 'https://api.deepseek.com',
//   apiKey: process.env.DEEPSEEK_API_KEY,
//   dangerouslyAllowBrowser: true,
// });

export default function Dashboard() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadingStatement, setUploadingStatement] = useState(false);
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });
  const [merchantFilter, setMerchantFilter] = useState('');
  const [uploadingBill, setUploadingBill] = useState<string | null>(null);

  useEffect(() => {
    fetchTransactions();
  }, [dateFilter, merchantFilter]);

  const fetchTransactions = async () => {
    try {
      const data = await transactionService.fetchTransactions();
      setTransactions(data);
    } catch (err) {
      setError('Failed to fetch transactions');
      console.error(err);
    }
  };

  const handleStatementUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingStatement(true);
    setError('');
    
    try {
      await transactionService.uploadStatement(file);
      await fetchTransactions();
    } catch (err) {
      setError('Failed to upload statement');
    } finally {
      setUploadingStatement(false);
    }

    // try {
    //   const response = await openai.files.create({
    //     file: fs.createReadStream('yourfile.pdf'),
    //     purpose: 'fine-tune',
    //   });
    //   console.log('File Uploaded:', response);
    // } catch (error) {
    //   console.error('Error uploading file:', error);
    // }
  };

  const handleBillUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    transactionId: string
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingBill(transactionId);
    setError('');

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        await transactionService.uploadBill(
          transactionId,
          reader.result as ArrayBuffer
        );
        await fetchTransactions();
      };
      reader.readAsArrayBuffer(file);
    } catch (err) {
      setError('Failed to upload bill');
      console.error(err);
    } finally {
      setUploadingBill(null);
    }
  };

  const handleDeleteBill = async (transactionId: string) => {
    try {
      await transactionService.deleteBill(transactionId);
      await fetchTransactions();
    } catch (err) {
      setError('Failed to delete bill');
      console.error(err);
    }
  };

  const handleDownloadBills = async () => {
    // try {
    //   const JSZip = (await import('jszip')).default;
    //   const zip = new JSZip();
    //   const billPromises = transactions
    //     .filter((t) => t.bill)
    //     .map(async (transaction) => {
    //       const fileName = `bill_${transaction.id}_${format(
    //         new Date(transaction.date),
    //         'yyyy-MM-dd'
    //       )}.pdf`;
    //       zip.file(fileName, transaction.bill);
    //     });
    //   await Promise.all(billPromises);
    //   const content = await zip.generateAsync({ type: 'blob' });
    //   const url = URL.createObjectURL(content);
    //   const link = document.createElement('a');
    //   link.href = url;
    //   link.download = 'bills.zip';
    //   document.body.appendChild(link);
    //   link.click();
    //   document.body.removeChild(link);
    //   URL.revokeObjectURL(url);
    // } catch (err) {
    //   setError('Failed to download bills');
    //   console.error(err);
    // }
  };

  const handleLogout = async () => {
    await authService.logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">
            Bank Statement Manager
          </h1>
          <button
            onClick={handleLogout}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Logout
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-4 bg-red-50 text-red-500 p-4 rounded-lg">
            {error}
          </div>
        )}

        <div className="mb-8 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="relative">
            <input
              type="file"
              accept=".pdf"
              onChange={handleStatementUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={uploadingStatement}
            />
            <button
              className={`flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                uploadingStatement ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <Upload className="w-5 h-5 mr-2" />
              {uploadingStatement ? 'Uploading...' : 'Upload Statement'}
            </button>
          </div>

          <button
            onClick={handleDownloadBills}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            <Download className="w-5 h-5 mr-2" />
            Download Bills
          </button>
        </div>

        <div className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={dateFilter.start}
              onChange={(e) =>
                setDateFilter((prev) => ({ ...prev, start: e.target.value }))
              }
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={dateFilter.end}
              onChange={(e) =>
                setDateFilter((prev) => ({ ...prev, end: e.target.value }))
              }
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Merchant Name
            </label>
            <input
              type="text"
              value={merchantFilter}
              onChange={(e) => setMerchantFilter(e.target.value)}
              placeholder="Search merchants..."
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            />
          </div>
        </div>

        <div className="bg-white shadow-sm rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Merchant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bill
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {format(new Date(transaction.date), 'MMM d, yyyy')}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {transaction.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transaction.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {transaction.merchant_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {transaction.bill ? (
                      <div className="flex items-center space-x-2">
                        <span className="text-green-600">Uploaded</span>
                        <button
                          onClick={() => handleDeleteBill(transaction.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="relative">
                        <input
                          type="file"
                          accept=".pdf"
                          onChange={(e) => handleBillUpload(e, transaction.id)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          disabled={uploadingBill === transaction.id}
                        />
                        <button
                          className={`flex items-center text-indigo-600 hover:text-indigo-700 ${
                            uploadingBill === transaction.id
                              ? 'opacity-50 cursor-not-allowed'
                              : ''
                          }`}
                        >
                          <Receipt className="w-4 h-4 mr-1" />
                          {uploadingBill === transaction.id
                            ? 'Extracting...'
                            : 'Upload Bill'}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
