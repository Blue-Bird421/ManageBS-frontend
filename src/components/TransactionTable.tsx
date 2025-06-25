import React from 'react';
import { Table as TanStackTable, flexRender } from '@tanstack/react-table';
import { Transaction } from '../services/transactions';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';

interface TransactionTableProps {
  table: TanStackTable<Transaction>;
  processingStatement: boolean;
  loading: boolean;
  columns: any[];
}

export const TransactionTable: React.FC<TransactionTableProps> = ({
  table,
  processingStatement,
  loading,
  columns,
}) => {
  return (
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
                    <p className="text-sm text-muted-foreground"><em>This may take a few minutes. New transactions will be appended to existing data.</em></p>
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
                      {loading ? <em>Loading transactions...</em> : "No transactions found"}
                    </span>
                  </TableCell>
                </TableRow>
              )}
            </>)}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
