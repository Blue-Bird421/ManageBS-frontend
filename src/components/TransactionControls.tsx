import React, { useState } from 'react';
import { Upload, Download, Trash2, ChevronDown } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Combobox } from './ui/combobox';
import { TransactionFilter } from './TransactionFilter';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Table } from '@tanstack/react-table';
import { Transaction } from '../services/transactions';
import currencyCodes from '../lib/currencycode.json';

interface TransactionControlsProps {
  table: Table<Transaction>;
  uploadingStatement: boolean;
  processingStatement: boolean;
  onStatementUpload: (file: File) => Promise<void>;
  onDownloadBills: () => Promise<void>;
  onDeleteSelected: (ids: string[]) => Promise<void>;
  onDeleteSelectedBills: (ids: string[]) => Promise<void>;
  initialDateFilter?: { start: string; end: string };
  initialShowDebitOnly?: boolean;
  initialShowBillNotUploaded?: boolean;
  initialCurrency?: string;
  onFilterChange?: (filters: {
    dateFilter: { start: string; end: string };
    showDebitOnly: boolean;
    showBillNotUploaded: boolean;
    currency: string;
  }) => void;
}

export const TransactionControls: React.FC<TransactionControlsProps> = ({
  table,
  uploadingStatement,
  processingStatement,
  onStatementUpload,
  onDownloadBills,
  onDeleteSelected,
  onDeleteSelectedBills,
  initialDateFilter = { start: '', end: '' },
  initialShowDebitOnly = false,
  initialShowBillNotUploaded = false,
  initialCurrency = 'EUR',
  onFilterChange,
}) => {
  // Local state for filters
  const [dateFilter, setDateFilter] = useState(initialDateFilter);
  const [showDebitOnly, setShowDebitOnly] = useState(initialShowDebitOnly);
  const [showBillNotUploaded, setShowBillNotUploaded] = useState(initialShowBillNotUploaded);
  const [currency, setCurrency] = useState(initialCurrency);
  // Local UI state
  const [downloadingBills, setDownloadingBills] = useState(false);
  const [deletingTransactions, setDeletingTransactions] = useState(false);
  // Generate currency options within the component
  const currencyOptions = Object.entries(currencyCodes).map(([code, name]) => ({
    value: code,
    label: `${code}`,
  }));

  // Helper function to notify parent component of filter changes
  const notifyFilterChange = (
    newDateFilter = dateFilter,
    newShowDebitOnly = showDebitOnly,
    newShowBillNotUploaded = showBillNotUploaded,
    newCurrency = currency
  ) => {
    if (onFilterChange) {
      onFilterChange({
        dateFilter: newDateFilter,
        showDebitOnly: newShowDebitOnly,
        showBillNotUploaded: newShowBillNotUploaded,
        currency: newCurrency,
      });
    }
  };

  // Event handlers with notification
  const handleDateFilterChange = (field: 'start' | 'end', value: string) => {
    const newDateFilter = { ...dateFilter, [field]: value };
    setDateFilter(newDateFilter);
    notifyFilterChange(newDateFilter);
  };

  const handleDebitOnlyChange = (value: boolean) => {
    setShowDebitOnly(value);
    notifyFilterChange(undefined, value);
  };

  const handleBillNotUploadedChange = (value: boolean) => {
    setShowBillNotUploaded(value);
    notifyFilterChange(undefined, undefined, value);
  };
  
  const handleCurrencyChange = (value: string) => {
    setCurrency(value);
    notifyFilterChange(undefined, undefined, undefined, value);
  };
  
  // Handle statement upload with file input
  const handleStatementUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    onStatementUpload(file);
    
    event.target.value = '';
  };

  // Wrapped download handler to manage local loading state
  const handleDownloadBills = async () => {
    setDownloadingBills(true);
    try {
      await onDownloadBills();
    } finally {
      setDownloadingBills(false);
    }
  };

  // Wrapped delete handlers to manage local loading state
  const handleDeleteSelected = async () => {
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const selectedIds = selectedRows.map(row => row.original.id);
    
    if (selectedIds.length === 0) return;
    
    setDeletingTransactions(true);
    try {
      await onDeleteSelected(selectedIds);
    } finally {
      setDeletingTransactions(false);
    }
  };

  const handleDeleteSelectedBills = async () => {
    const selectedRows = table.getFilteredSelectedRowModel().rows;
    const rowsWithBills = selectedRows.filter(row => row.original.bill);
    const selectedIds = rowsWithBills.map(row => row.original.id);
    
    setDeletingTransactions(true);
    try {
      await onDeleteSelectedBills(selectedIds);
    } finally {
      setDeletingTransactions(false);
    }
  };

  return (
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
          {downloadingBills ? <em>Downloading...</em> : 'Download Bills'}
        </Button>

        {(table.getFilteredSelectedRowModel().rows.length > 0 || deletingTransactions) && (
          <div className="flex items-center">
            <Button
              variant="destructive"
              className="flex items-center gap-2 rounded-r-none"
              onClick={handleDeleteSelected}
              disabled={deletingTransactions}
            >
              <Trash2 className="w-4 h-4" />
              {deletingTransactions ? <em>Deleting...</em> : `Delete Selected (${table.getFilteredSelectedRowModel().rows.length})`}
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
            onChange={handleCurrencyChange}
            options={currencyOptions}
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={dateFilter.start}
            onChange={(e) => handleDateFilterChange('start', e.target.value)}
            className="w-40"
          />
          <span>to</span>
          <Input
            type="date"
            value={dateFilter.end}
            onChange={(e) => handleDateFilterChange('end', e.target.value)}
            className="w-40"
          />
        </div>

        <TransactionFilter
          showDebitOnly={showDebitOnly}
          showBillNotUploaded={showBillNotUploaded}
          onDebitOnlyChange={handleDebitOnlyChange}
          onBillNotUploadedChange={handleBillNotUploadedChange}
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
  );
};
