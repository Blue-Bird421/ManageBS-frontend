import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  PaginationState,
} from "@tanstack/react-table";
import { Upload, Download, ArrowUpDown, Receipt, Trash2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ChevronDown } from 'lucide-react';
import { transactionService, Transaction } from '../services/transactions';
import Header from "../components/Header";
import { LoadingScreen } from "../components/LoadingScreen";
import { TransactionFilter } from "../components/TransactionFilter";
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Checkbox } from "../components/ui/checkbox";
import { Combobox } from "../components/ui/combobox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { supabase } from '../config/supabase';
import currencyCodes from '../lib/currencycode.json';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";

export default function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  
  // Custom filter states
  const [showDebitOnly, setShowDebitOnly] = useState(false);
  const [showBillNotUploaded, setShowBillNotUploaded] = useState(false);
  
  const [error, setError] = useState('');
  const [deletesuccess, setDeleteSuccess] = useState('');

  const [loading, setLoading] = useState(false);
  const [uploadingStatement, setUploadingStatement] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingStatement, setProcessingStatement] = useState(false);
  const [uploadingBill, setUploadingBill] = useState<string[]>([]);
  const [downloadingBills, setDownloadingBills] = useState(false);
  const [deletingTransactions, setDeletingTransactions] = useState(false);
  
  const [{ pageIndex, pageSize }, setPagination] = React.useState<PaginationState>({ pageIndex: 0, pageSize: 25, })
  const pagination = React.useMemo( () => ({ pageIndex, pageSize, }), [pageIndex, pageSize] )

  const [currency, setCurrency] = useState('EUR');
  const currencyOptions = Object.entries(currencyCodes).map(([code, name]) => ({
    value: code,
    label: `${code}`,
  }));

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
          <div className="flex items-center justify-center">
            {transaction.bill ? (
              <div className="flex items-center gap-2">
                <span className="text-green-600">Uploaded</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteBill(transaction)}
                  className="text-destructive hover:text-destructive/90"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="relative">
                {uploadingBill.includes(transaction.id) ? (
                  <span className="text-muted-foreground">Uploading...</span>
                ) : (
                <>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => handleBillUpload(e, transaction.id)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={uploadingBill.includes(transaction.id)}
                />
                <Button
                  variant="ghost"
                  disabled={uploadingBill.includes(transaction.id)}
                  className="flex items-center gap-2 btn-outline"
                >
                  <Receipt className="w-4 h-4" />
                  Upload
                </Button>
                </>)}
              </div>
            )}
          </div>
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
  }, [transactions, dateFilter,showDebitOnly, showBillNotUploaded]);

  useEffect(() => {
    fetchTransactions();
  }, [deletesuccess]);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const data = await transactionService.fetchTransactions();
      setTransactions(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch transactions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatementUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingStatement(true);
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

      await transactionService.uploadStatement(file);
      
      // Complete the progress
      clearInterval(progressInterval);
      setUploadProgress(100);
      setTimeout(() => {
        setUploadingStatement(false);
        setUploadProgress(0);
      }, 500);

      setProcessingStatement(true);
      await transactionService.processStatement(file);
      setProcessingStatement(false);

      await fetchTransactions();
    } catch (err) {
      // Handle specific error types
      if (err instanceof Error) {
        if (err.message === 'File already exists') {
          setError(`${file.name} has already been uploaded. Please select a different file or rename this file before uploading.`);
        } else if (err.message === 'Failed to process statement') {
          setError('Failed to process statement. Please ensure the file is in the correct format.');
        } else {
          setError(`Failed to upload statement: ${err.message}`);
        }
      } else {
        setError('Failed to upload statement. Please try again.');
      }
    } finally {
      setUploadingStatement(false);
      setProcessingStatement(false);
      setUploadProgress(0);
      (event.target as HTMLInputElement).value = '';
    }
  };

  const handleBillUpload = async (event: React.ChangeEvent<HTMLInputElement>, transactionId: string) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingBill(prev => [...prev, transactionId]);
    setError('');

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        await transactionService.uploadBill(
          transactionId,
          file
        );
        setUploadingBill(prev => prev.filter(id => id !== transactionId));
        await fetchTransactions();
      };
      reader.readAsArrayBuffer(file);
    } catch (err) {
      setError('Failed to upload bill');
      setUploadingBill(prev => prev.filter(id => id !== transactionId));
      console.error(err);
    }
  };

  const handleDeleteBill = async (transaction: Transaction) => {
    try {
      await transactionService.deleteBill(transaction);
      await fetchTransactions();
    } catch (err) {
      setError('Failed to delete bill');  
      console.error(err);
    }
  };

  const handleDownloadBills = async () => {
    setDownloadingBills(true);
    setError('');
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
    } finally {
      setDownloadingBills(false);
    }
  };

  const handleDeleteSelected = async () => {
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    setDeletingTransactions(true);
    try {
      await Promise.all(
        selectedRows.map(async row => {
          if (row.original.bill)
            await transactionService.deleteBill(row.original);
          await transactionService.deleteTransaction(row.original.id);
          await fetchTransactions();
        })
      )
      setDeleteSuccess('Selected transactions deleted successfully!');
      setRowSelection({});
      setTimeout(() => setDeleteSuccess(''), 3000);
      
    } catch (err) {
      setError('Failed to delete selected transactions');
      console.error(err);
    } finally {
      setDeletingTransactions(false);
    }
  };

  const handleDeleteSelectedBills = async () => {
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const rowsWithBills = selectedRows.filter(row => row.original.bill);
    
    if (rowsWithBills.length === 0) {
      setError('No bills found in selected transactions');
      setRowSelection({});
      setTimeout(() => setError(''), 3000);
      return;
    }

    setDeletingTransactions(true);
    try {
      await Promise.all(
        rowsWithBills.map(row => transactionService.deleteBill(row.original))
      );

      setDeleteSuccess(`${rowsWithBills.length} bill(s) deleted successfully!`);
      setRowSelection({});
      setTimeout(() => setDeleteSuccess(''), 3000);

      await fetchTransactions();
    } catch (err) {
      setError('Failed to delete selected bills');
      console.error(err);
    } finally {
      setDeletingTransactions(false);
    }
  };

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

  return (
    <div className="min-h-screen bg-background">
      {uploadingStatement && <LoadingScreen progress={uploadProgress} />}

      <Header />

      <main className="w-[90%] mx-auto px-4 pt-8">
        {error && (
          <div className="mb-4 bg-destructive/10 text-destructive p-4 rounded-lg">
        Error: {error}
          </div>
        )}

        {deletesuccess && (
          <div className="mb-4 bg-green-100 text-green-800 p-4 rounded-lg">
        {deletesuccess}
          </div>
        )}

        <div className="sticky-controls py-4 mb-4">
          <div className="flex gap-4 mb-4">
            <div className="relative">
              <input
                type="file"
                accept=".pdf"
                onChange={handleStatementUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={uploadingStatement || processingStatement}
              />
              <Button 
                disabled={uploadingStatement || processingStatement} 
                className="flex items-center gap-2 text-primary-foreground"
              >
                <Upload className="w-4 h-4" />
                {uploadingStatement ? 'Uploading...' : processingStatement ? 'Processing...' : 'Upload Statement'}
              </Button>
            </div>

            <Button 
              variant="secondary" 
              className="flex items-center gap-2" 
              onClick={handleDownloadBills}
              disabled={downloadingBills}
            >
              <Download className="w-4 h-4" />
              {downloadingBills ? 'Downloading...' : 'Download Bills'}
            </Button>

            {table.getFilteredSelectedRowModel().rows.length > 0 && (
              <div className="flex items-center">
                <Button
                  variant="destructive"
                  className="flex items-center gap-2 rounded-r-none"
                  onClick={handleDeleteSelected}
                  disabled={deletingTransactions}
                >
                  <Trash2 className="w-4 h-4" />
                  {deletingTransactions ? 'Deleting...' : `Delete Selected (${table.getFilteredSelectedRowModel().rows.length})`}
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="destructive"
                      className="px-2 rounded-l-none border-l border-destructive-foreground/20"
                      disabled={deletingTransactions}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={handleDeleteSelectedBills}
                      disabled={deletingTransactions}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Bills from Selected
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
            <div className="ml-auto flex items-center gap-2">
              <span className="text-sm font-medium">Currency:</span>
              <Combobox
                value={currency}
                onChange={setCurrency}
                options={currencyOptions}
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={dateFilter.start}
            onChange={(e) => setDateFilter(prev => ({ ...prev, start: e.target.value }))}
            className="w-40"
          />
          <span>to</span>
          <Input
            type="date"
            value={dateFilter.end}
            onChange={(e) => setDateFilter(prev => ({ ...prev, end: e.target.value }))}
            className="w-40"
          />
        </div>

        <TransactionFilter
          showDebitOnly={showDebitOnly}
          showBillNotUploaded={showBillNotUploaded}
          onDebitOnlyChange={setShowDebitOnly}
          onBillNotUploadedChange={setShowBillNotUploaded}
        />

        <Input
          placeholder="Search transactions..."
          value={(table.getColumn("description")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("description")?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
          </div>
        </div>

        <div>
          <div className="rounded-t-md border border-b-0">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead key={header.id}>
            {header.isPlaceholder
              ? null
              : flexRender(
              header.column.columnDef.header,
              header.getContext()
                )}
              </TableHead>
            ))}
          </TableRow>
            ))}
          </TableHeader>
          <TableBody>
          {processingStatement && (
            <TableRow>
          <TableCell
            colSpan={columns.length}
            className="h-24 text-center"
          >
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
              <p className="font-medium text-base">Processing statement data...</p>
              <p className="text-sm text-muted-foreground">New transactions will be appended to the current list. This may take a few minutes.</p>
            </div>
          </TableCell>
            </TableRow>
          )}
            {table.getRowModel().rows?.length ? (
          table.getRowModel().rows.map((row) => (
            <TableRow
              key={row.id}
              data-state={row.getIsSelected() && "selected"}
              onClick={(e) => {
                // Don't toggle if clicking on interactive elements
                if (
                  // Skip row selection if we're not in multi-select mode
                  table.getFilteredSelectedRowModel().rows.length === 0 ||
                  // Skip row selection when clicking on interactive elements
                  (e.target instanceof HTMLElement && 
                    (e.target.closest('button') || 
                      e.target.closest('input') || 
                      e.target.closest('[role="checkbox"]')))
                ) {
                  return;
                }
                row.toggleSelected();
              }}
              className="cursor-default"
            >
              {row.getVisibleCells().map((cell) => (
            <TableCell key={cell.id} >
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </TableCell>
              ))}
            </TableRow>
          ))
          ) : (<>
            {!processingStatement && (
          <TableRow>
            <TableCell
              colSpan={columns.length}
              className="h-24 text-center"
            >
              <span className="text-sm text-muted-foreground">
              {loading ? "Loading transactions..." : "No transactions found"}
              </span>
            </TableCell>
          </TableRow>
            )}
          </>)}
          </TableBody>
        </Table>
          </div>
        </div>

        <div className="sticky-pagination py-4">
          <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="flex border rounded-md overflow-hidden">
          {[25, 50, 100].map((size) => (
            <Button
              key={size}
              className={`h-8 px-3 text-xs transition-colors rounded-none outline outline-1 outline-border ${
            pageSize === size
            ? 'bg-primary text-primary-foreground'
            : 'bg-background hover:bg-muted text-muted-foreground'
                          }`
                      }
              onClick={() => table.setPageSize(size)}
            >
              {size}
            </Button>
          ))}
            </div>
            <span className="text-sm text-muted-foreground">
          transactions per page
            </span>
          </div>
          {/* <div className="text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} row(s) selected
          </div> */}
        </div>
        
        <div className="flex items-center gap-4">
          {/* <div className="text-xs font-medium">
            Page {pageIndex + 1} of{" "}
            {table.getPageCount()}
          </div> */}
          <div className="text-xs text-muted-foreground">
            {pageIndex * pageSize + 1}-
            {Math.min(
          (pageIndex + 1) * pageSize,
          table.getFilteredRowModel().rows.length
            )} of {table.getFilteredRowModel().rows.length}
          </div>
          <div className="flex items-center gap-2">
            <Button
          variant="outline"
          className="h-8 w-8 p-0 btn-outline"
          onClick={() => table.setPageIndex(0)}
          disabled={!table.getCanPreviousPage()}
            >
          <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
          variant="outline"
          className="h-8 w-8 p-0 btn-outline"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
            >
          <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
          variant="outline"
          className="h-8 w-8 p-0 btn-outline"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
            >
          <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
          variant="outline"
          className="h-8 w-8 p-0 btn-outline"
          onClick={() => table.setPageIndex(table.getPageCount() - 1)}
          disabled={!table.getCanNextPage()}
            >
          <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
          </div>
        </div>
      </main>
    </div>
  );
}