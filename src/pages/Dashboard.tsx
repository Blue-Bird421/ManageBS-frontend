import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Upload, Download, Trash2, Receipt, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { transactionService, Transaction } from '../services/transactions';
import { authService } from '../services/auth';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { supabase } from '../config/supabase'; // Assuming you have a supabase config file
import { file } from 'jszip';

export default function Dashboard() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadingStatement, setUploadingStatement] = useState(false);
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });
  const [merchantFilter, setMerchantFilter] = useState('');
  const [uploadingBill, setUploadingBill] = useState<string | null>(null);
  const [currency, setCurrency] = useState('EUR'); // Assuming all transactions are in EUR


  useEffect(() => {
    fetchTransactions();
  }, [dateFilter, merchantFilter]);

  const fetchTransactions = async () => {
    try {
      const data = await transactionService.fetchTransactions();
      setTransactions(data.filter((transaction: Transaction) => {
        const transactionDate = new Date(transaction.date);
        const startDate = dateFilter.start ? new Date(dateFilter.start) : null;
        const endDate = dateFilter.end ? new Date(dateFilter.end) : null;
        const isWithinDateRange = (!startDate || transactionDate >= startDate) && (!endDate || transactionDate <= endDate);
        const matchesMerchant = transaction.description.toLowerCase().includes(merchantFilter.toLowerCase());
        return isWithinDateRange && matchesMerchant;
      }));
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch transactions');
      console.error(err);
    }
  };

  const handleStatementUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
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
  };

  const handleBillUpload = async (event: React.ChangeEvent<HTMLInputElement>, transactionId: string) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingBill(transactionId);
    setError('');

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        await transactionService.uploadBill(
          transactionId,
          reader.result as ArrayBuffer,
          file.type 
        );
        setUploadingBill(null);
        await fetchTransactions();
      };
      reader.readAsArrayBuffer(file);
    } catch (err) {
      setError('Failed to upload bill');
      console.error(err);
    } finally {
      // setUploadingBill(null);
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
    console.log('Downloading bills...');
    setError('');
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      // const currency = 'EUR'; // Assuming all transactions are in EUR
      // Process each transaction with a bill
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error('User not authenticated');
      }

      const billPromises = transactions
        .filter((t) => t.bill)
        .map(async (transaction) => {

          const { data: billName, error: billError } = await supabase
            .storage
            .from('bills')
            .list(`${user.id}`, { search:  `${transaction.id}` });
          if (billError) {
            console.error('Error listing bills:', billError);
            throw billError;
          } 

          const fileNameSearch = billName[0]?.name;
          if (!fileNameSearch) {
            throw new Error('Bill not found');
          }

          const billData = await transactionService.fetchBill(fileNameSearch);
          if (!billData) {
            throw new Error(`Failed to fetch bill for transaction ${transaction.id}`);
          }
          console.log(billData);

          const extension = fileNameSearch.split('.').pop(); 
          const fileName = `${format(
            new Date(transaction.date),
            'yyyy-MM-dd'
          )}-${transaction.description.substring(0,10)}-${currency} ${transaction.amount}-${transaction.id}.${extension}`;

          
          zip.file(fileName, billData, { binary: true }); // Add binary data to the ZIP
        });

      await Promise.all(billPromises);

      // Generate the ZIP file
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);

      console.log('URL created: ', url);

      // Trigger download
      const link = document.createElement('a');
      link.href = url;
      link.download = 'bills.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError('Failed to download bills');
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Bank Statement Manager</h1>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {error && (
          <div className="mb-4 bg-destructive/10 text-destructive p-4 rounded-lg">
            {error}
          </div>
        )}

        <div className="mb-8 flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <input
              type="file"
              accept=".pdf"
              onChange={handleStatementUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={uploadingStatement}
            />
            <Button disabled={uploadingStatement} className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              {uploadingStatement ? 'Uploading...' : 'Upload Statement'}
            </Button>
          </div>

          <Button variant="secondary" className="flex items-center gap-2" onClick={handleDownloadBills}>
            <Download className="w-4 h-4" />
            Download Bills
          </Button>
        </div>

        <div className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Start Date</label>
            <Input
              type="date"
              value={dateFilter.start}
              onChange={(e) => setDateFilter(prev => ({ ...prev, start: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">End Date</label>
            <Input
              type="date"
              value={dateFilter.end}
              onChange={(e) => setDateFilter(prev => ({ ...prev, end: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Merchant Name</label>
            <Input
              type="text"
              value={merchantFilter}
              onChange={(e) => setMerchantFilter(e.target.value)}
              placeholder="Search merchants..."
            />
          </div>
        </div>

        <div className="rounded-lg border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b transition-colors hover:bg-muted/50">
                  <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Date</th>
                  <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Description</th>
                  <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Amount</th>
                  {/* <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Merchant</th> */}
                  <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Bill</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.id} className="border-b transition-colors hover:bg-muted/50">
                    <td className="p-4 align-middle">
                      {format(new Date(transaction.date), 'MMM d, yyyy')}
                    </td>
                    <td className="p-4 align-middle">{transaction.description}</td>
                    <td className="p-4 align-middle">{transaction.amount.toFixed(2)}</td>
                    {/* <td className="p-4 align-middle">{transaction.merchant_name}</td> */}
                    <td className="p-4 align-middle">
                      {transaction.bill ? (
                        <div className="flex items-center gap-2">
                          <span className="text-green-600">Uploaded</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteBill(transaction.id)}
                            className="text-destructive hover:text-destructive/90"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="relative">
                          <input
                          type="file"
                          accept=".pdf,image/*"
                          onChange={(e) => handleBillUpload(e, transaction.id)}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          disabled={uploadingBill === transaction.id}
                          />
                          <Button
                          variant="ghost"
                          disabled={uploadingBill === transaction.id}
                          className="flex items-center gap-2"
                          >
                          <Receipt className="w-4 h-4" />
                          {uploadingBill === transaction.id ? 'Uploading...' : 'Upload Bill'}
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}