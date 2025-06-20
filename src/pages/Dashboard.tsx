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
import { Upload, Download, LogOut, ArrowUpDown, ChevronDown, Receipt, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { transactionService, Transaction } from '../services/transactions';
import { authService } from '../services/auth';
import Header from "../components/Header";
import { LoadingScreen } from "../components/LoadingScreen";
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Checkbox } from "../components/ui/checkbox";
import { Combobox } from "../components/ui/combobox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../components/ui/pagination";
import { supabase } from '../config/supabase';
import currencyCodes from '../lib/currencycode.json';

export default function Dashboard() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  
  const [error, setError] = useState('');
  const [deletesuccess, setDeleteSuccess] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [uploadingStatement, setUploadingStatement] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingStatement, setProcessingStatement] = useState(false);
  const [uploadingBill, setUploadingBill] = useState<string | null>(null);
  const [downloadingBills, setDownloadingBills] = useState(false);
  
  const [{ pageIndex, pageSize }, setPagination] = React.useState<PaginationState>({ pageIndex: 0, pageSize: 20, })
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
      accessorKey: "date",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Date
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => format(new Date(row.getValue("date")), 'MMM d, yyyy'),
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => <div>{row.getValue("description")}</div>,
    },
    {
      accessorKey: "amount",
      header: () => <div className="text-right">Amount</div>,
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("amount"));
        return <div className="text-right font-medium">{amount.toFixed(2)} {currency}</div>;
      },
    },
    {
      id: "bill",
      header: "Bill",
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
                  {uploadingBill === transaction.id ? 'Uploading...' : 'Upload'}
                </Button>
              </div>
            )}
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    fetchTransactions();
  }, [dateFilter, deletesuccess]);

  const fetchTransactions = async () => {
    setLoading(true);

    try {
      const data = await transactionService.fetchTransactions();
      const filteredData = data.filter((transaction: Transaction) => {
        const transactionDate = new Date(transaction.date);
        const startDate = dateFilter.start ? new Date(dateFilter.start) : null;
        const endDate = dateFilter.end ? new Date(dateFilter.end) : null;
        
        return (!startDate || transactionDate >= startDate) && 
               (!endDate || transactionDate <= endDate);
      });
      setTransactions(filteredData);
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
      setError('Failed to upload statement. Please try again.'); // TODO: pdf reupload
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
          const fileName = `${format(new Date(transaction.date), 'yyyy-MM-dd')}-${transaction.description.substring(0,10)}-${currency} ${transaction.amount}-${transaction.id}.${extension}`;
          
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
    }finally {
      setDownloadingBills(false);
    }
  };

  const handleDeleteSelected = async () => {
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    try {
      await Promise.all(
        selectedRows.map(async row =>{ 
          if(row.original.bill)
            transactionService.deleteBill(row.original.id) ;
          transactionService.deleteTransaction(row.original.id)
          await fetchTransactions();
        })
      )
      setDeleteSuccess('Selected transactions deleted successfully!');
      setRowSelection({});
      setTimeout(() => setDeleteSuccess(''), 3000);
      
    } catch (err) {
      setError('Failed to delete selected transactions');
      console.error(err);
    } 
  };

  const handleLogout = async () => {
    await authService.logout();
    navigate('/');
  };

  const table = useReactTable({
    data: transactions,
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

  const totalPages = table.getPageCount();
  const currentPage = table.getState().pagination.pageIndex + 1;

  const getPageNumbers = () => {
    const pages: (number|null)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      
      if (currentPage >= 4) {
        pages.push(null);
      }
      
      for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
        pages.push(i);
      }
      
      if (currentPage <= totalPages - 3) {
        pages.push(null);
      }
      
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="min-h-screen bg-background">
      {uploadingStatement && <LoadingScreen progress={uploadProgress} />}
      <Header />

      <main className="w-4/5 mx-auto px-4 pt-8">
        {error && (
          <div className="mb-4 bg-destructive/10 text-destructive p-4 rounded-lg">
            {error}
          </div>
        )}

        {deletesuccess && (
          <div className="mb-4 bg-green-100 text-green-800 p-4 rounded-lg">
            {deletesuccess}
          </div>
        )}

        <div className="mb-8 flex gap-4">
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
              className="flex items-center gap-2"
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
            <Button
              variant="destructive"
              className="flex items-center gap-2"
              onClick={handleDeleteSelected}
            >
              <Trash2 className="w-4 h-4" />
              Delete Selected ({table.getFilteredSelectedRowModel().rows.length})
            </Button>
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

        <div className="flex items-center gap-4 mb-6">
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

          <Input
            placeholder="Search transactions..."
            value={(table.getColumn("description")?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn("description")?.setFilterValue(event.target.value)
            }
            className="max-w-sm"
          />
        </div>

        <div className="rounded-md border">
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
                      <p className="text-sm text-muted-foreground">This may take a few minutes</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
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
        <div className="grid grid-cols-3 items-center py-4">
          {/* Left column - Page size controls */}
          <div className="flex items-center gap-2 whitespace-nowrap">
            <div className="flex rounded-md border">
              {[25, 50, 100].map((size) => (
                <Button
                  key={size}
                  variant={pageSize === size ? "secondary" : "ghost"}
                  className={`h-7 px-2 rounded-none text-xs ${
                    pageSize === size ? "bg-muted" : ""
                  }`}
                  onClick={() => table.setPageSize(size)}
                >
                  {size}
                </Button>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              transactions per page
            </span>
          </div>
          
          {/* Center column - Pagination */}
          <div className="flex justify-center">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                  />
                </PaginationItem>
                
                {getPageNumbers().map((pageNum, idx) => (
                  <PaginationItem key={idx}>
                    {pageNum === null ? (
                      <PaginationEllipsis />
                    ) : (
                      <PaginationLink
                        isActive={currentPage === pageNum}
                        onClick={() => table.setPageIndex(pageNum - 1)}
                      >
                        {pageNum}
                      </PaginationLink>
                    )}
                  </PaginationItem>
                ))}

                <PaginationItem>
                  <PaginationNext
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
          
          {/* Right column - Empty to balance the layout */}
          <div></div>
        </div>
      </main>
    </div>
  );
}