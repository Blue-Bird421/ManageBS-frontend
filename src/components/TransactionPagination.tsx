import React from 'react';
import { Button } from './ui/button';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Table } from '@tanstack/react-table';
import { Transaction } from '../services/transactions';

interface TransactionPaginationProps {
  table: Table<Transaction>;
  pageIndex: number;
  pageSize: number;
}

export const TransactionPagination: React.FC<TransactionPaginationProps> = ({
  table,
  pageIndex,
  pageSize,
}) => {
  return (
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
                  }`}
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
        </div>
    
        <div className="flex items-center gap-4">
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
  );
};
