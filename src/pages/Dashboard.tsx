import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  PaginationState,
} from "@tanstack/react-table";
import { ArrowUpDown } from 'lucide-react';
import { Transaction, transactionService } from '../services/transactions';
import Header from "../components/Header";
import { LoadingScreen } from "../components/LoadingScreen";
import { TransactionControls } from "../components/TransactionControls";
import { TransactionTable } from "../components/TransactionTable";
import { TransactionPagination } from "../components/TransactionPagination";
import { BillUpload } from "../components/BillUpload";
import { Button } from '../components/ui/button';
import { Checkbox } from "../components/ui/checkbox";
import { supabase } from '../config/supabase';
import currencyCodes from '../lib/currencycode.json';
import { useTransactions } from '../hooks/useTransactions';

export default function Dashboard() {
  const { transactions, isLoading, uploadBill, deleteBill, uploadStatement, processStatement, isUploadingStatement, isProcessingStatement, deleteSelectedTransactions, deleteSelectedBills } = useTransactions();
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [currency, setCurrency] = useState('EUR');
  
  // Custom filter states
  const [showDebitOnly, setShowDebitOnly] = useState(false);
  const [showBillNotUploaded, setShowBillNotUploaded] = useState(false);
  
  const [error, setError] = useState('');
  const [deletesuccess, setDeleteSuccess] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const [{ pageIndex, pageSize }, setPagination] = React.useState<PaginationState>({ pageIndex: 0, pageSize: 25, });
  const pagination = React.useMemo( () => ({ pageIndex, pageSize, }), [pageIndex, pageSize] );

  const columns: ColumnDef<Transaction>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => <div className="min-w-0 max-w-md break-words">{row.getValue("description")}</div>,
    },
    {
      accessorKey: "date",
      header: ({ column }) => (
        <div className="w-[80px]">
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="w-full"
          >
            Date
            {column.getIsSorted() === "asc" ? " ↑" : column.getIsSorted() === "desc" ? " ↓" : <ArrowUpDown className="ml-1 h-3 w-3" />}
          </Button>
        </div>
      ),
      cell: ({ row }) => (
        <div className="w-[80px] whitespace-nowrap">
          {format(new Date(row.getValue("date")), 'MMM d, yyyy')}
        </div>
      ),
    },
    {
      accessorKey: "amount",
      header: ({column}) => (
        <div className="flex w-full items-center justify-end">
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="text-right"
          >
            Amount
            {column.getIsSorted() === "asc" ? " ↑" : column.getIsSorted() === "desc" ? " ↓" : <ArrowUpDown className="ml-1 h-3 w-3" />}
          </Button>
        </div>
      ),
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("amount"));
        return <div className="text-right font-medium">{amount.toFixed(2)} {currency}</div>;
      },
    },
    {
      id: "bill",      
      header: () => <div className="text-center">Bill</div>,
      cell: ({ row }) => {
        const transaction = row.original;
        return (
          <BillUpload
            transaction={transaction}
            onBillUpload={(file) => uploadBill({ transactionId: transaction.id, bill: file })}
            onDeleteBill={() => deleteBill(transaction)}
          />
        );
      },
    },
  ];

  // Filter transactions based on custom filters
  const filteredTransactions = React.useMemo(() => {
    let filtered = transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      const startDate = dateFilter.start ? new Date(dateFilter.start) : null;
      const endDate = dateFilter.end ? new Date(dateFilter.end) : null;
      
      return (!startDate || transactionDate >= startDate) && 
              (!endDate || transactionDate <= endDate);
    });

    if (showDebitOnly) {
      filtered = filtered.filter(transaction => parseFloat(transaction.amount.toString()) < 0);
    }

    if (showBillNotUploaded) {
      filtered = filtered.filter(transaction => !transaction.bill);
    }

    return filtered;
  }, [transactions, dateFilter, showDebitOnly, showBillNotUploaded]);

  const table = useReactTable({
    data: filteredTransactions,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      pagination
    },
  });

  // Pagination UI changes
  useEffect(() => {
    // Reset pagination when data changes
    setPagination({ pageIndex: 0, pageSize });
  }, [filteredTransactions]);

  useEffect(() => {
    // Reset row selection when page index changes
    setRowSelection({});
  }, [pageIndex]);

  useEffect(() => {
    // De-select paginated rows when page size changes
    if (Object.keys(rowSelection).length === 0) return;
    
    // Get current visible row ids
    const visibleRowIds = table?.getRowModel().rows.map(row => row.id);
    
    if (visibleRowIds) {
      setRowSelection(prev => {
        const updatedSelection = { ...prev };
        
        // Remove selections for rows that are no longer visible
        Object.keys(updatedSelection).forEach(rowId => {
          if (!visibleRowIds.includes(rowId)) {
            delete updatedSelection[rowId];
          }
        });

        return updatedSelection;
      });
    }
  }, [pageSize, table]);

  const handleStatementUpload = async (file: File) => {
    setError('');
    
    try {
      // Simulate progress updates
      setUploadProgress(0);
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 500);

      const statementId = await uploadStatement(file);
      
      // Complete the progress
      clearInterval(progressInterval);
      setUploadProgress(100);
      setTimeout(() => {
        setUploadProgress(0);
      }, 500);

      await processStatement({ file, statementId });
      
    } catch (err) {
      // Handle specific error types
      if (err instanceof Error) {
        if (err.message === 'File already exists') {
          setError(`${file.name} has already been uploaded. Please select a different file or rename this file before uploading.`);
        } else if (err.message === 'Failed to process statement') {
          setError('Failed to process statement. Internal server error.');
        } else {
          setError(`Failed to upload statement: ${err.message}`);
        }
      } else {
        setError('Failed to upload statement. Please try again.');
      }
    } finally {
      setUploadProgress(0);
    }
  };

  const handleDownloadBills = async () => {
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error('User not authenticated');
      }
      const billedTransactions = transactions.filter((t) => t.bill);
      if (billedTransactions.length === 0) {
        setError('No bills available to download');
        return;
      }
      const billPromises = billedTransactions
        .map(async (transaction) => {
          const { data: billName, error: billError } = await supabase
            .storage
            .from('bills')
            .list(`${user.id}`, { search: `${transaction.id}` });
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

          const extension = fileNameSearch.split('.').pop(); 
          const fileName = `[${transaction.bill}] ${format(new Date(transaction.date), 'yyyy-MM-dd')}-${transaction.description.substring(0,10)}-${currency} ${transaction.amount}.${extension}`;
          
          zip.file(fileName, billData, { binary: true });
        });

      await Promise.all(billPromises);
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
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

  const handleDeleteSelected = async (ids: string[]) => {
    if (ids.length === 0) {
      setError('No transactions selected');
      setTimeout(() => setError(''), 3000);
      return;
    }

    // Store current selection before clearing it
    const previousSelection = {...rowSelection};
    
    try {
      // Optimistically clear selection
      setRowSelection({});

      await deleteSelectedTransactions(ids);
      
      // Show success message
      setDeleteSuccess('Selected transactions deleted successfully!');
      setTimeout(() => setDeleteSuccess(''), 3000);
    } catch (err) {
      // Restore the previous selection on error
      setRowSelection(previousSelection);
      setError('Failed to delete selected transactions');
      console.error(err);
    }
  };  
  
  const handleDeleteSelectedBills = async (ids: string[]) => {
    if (ids.length === 0) {
      setError('No bills found in selected transactions');
      setTimeout(() => setError(''), 3000);
      return;
    }

    // Store current selection before clearing it
    const previousSelection = {...rowSelection};

    try {
      // Optimistically clear selection
      setRowSelection({});
      
      // Use the new deleteSelectedBills function from useTransactions
      const count = await deleteSelectedBills(ids);
      
      // Show success message
      setDeleteSuccess(`${count} bill(s) deleted successfully!`);
      setTimeout(() => setDeleteSuccess(''), 3000);
    } catch (err) {
      // Restore the previous selection on error
      setRowSelection(previousSelection);
      
      if (err instanceof Error && err.message === 'No bills found in selected transactions') {
        setError(err.message);
      } else {
        setError('Failed to delete selected bills');
      }
      console.error(err);
      setTimeout(() => setError(''), 3000);
    }
  };


  return (
    <div className="min-h-screen bg-background">
      {isUploadingStatement && <LoadingScreen progress={uploadProgress} />}

      <Header />

      <main className="w-[90%] mx-auto px-4 pt-8">
        {error && (() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return (
            <div className="mb-4 bg-destructive/10 text-destructive p-4 rounded-lg flex justify-between items-center">
              Error: {error}
            </div>
          );
        })()}

        {deletesuccess && (() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return (
            <div className="mb-4 bg-green-100 text-green-800 p-4 rounded-lg">
              {deletesuccess}
            </div>
          );
        })()}

        <TransactionControls
          table={table}
          uploadingStatement={isUploadingStatement}
          processingStatement={isProcessingStatement}
          onStatementUpload={handleStatementUpload}
          onDownloadBills={handleDownloadBills}
          onDeleteSelected={handleDeleteSelected}
          onDeleteSelectedBills={handleDeleteSelectedBills}
          initialDateFilter={dateFilter}
          initialShowDebitOnly={showDebitOnly}
          initialShowBillNotUploaded={showBillNotUploaded}
          initialCurrency={currency}
          onFilterChange={(filters) => {
            setDateFilter(filters.dateFilter);
            setShowDebitOnly(filters.showDebitOnly);
            setShowBillNotUploaded(filters.showBillNotUploaded);
            setCurrency(filters.currency);
          }}
        />
        
        <TransactionTable
          table={table}
          processingStatement={isProcessingStatement}
          loading={isLoading}
          columns={columns}
        />

        <TransactionPagination
          table={table}
          pageIndex={pageIndex}
          pageSize={pageSize}
        />
      </main>
    </div>
  );
}