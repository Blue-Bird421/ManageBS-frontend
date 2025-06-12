// import React from 'react';
// import {
//   ColumnDef,
//   ColumnFiltersState,
//   SortingState,
//   VisibilityState,
//   flexRender,
//   getCoreRowModel,
//   getFilteredRowModel,
//   getPaginationRowModel,
//   getSortedRowModel,
//   useReactTable,
// } from "@tanstack/react-table";
// import { ArrowUpDown, ChevronDown, MoreHorizontal, Receipt, Trash2 } from "lucide-react";
// import { format } from 'date-fns';

// import { Button } from "./ui/button";
// import { Checkbox } from "./ui/checkbox";
// import {
//   DropdownMenu,
//   DropdownMenuCheckboxItem,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "./ui/dropdown-menu";
// import { Input } from "./ui/input";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "./ui/table";
// import { Transaction } from '../services/transactions';

// interface TransactionsTableProps {
//   data: Transaction[];
//   currency: string;
//   onDeleteTransactions: (ids: string[]) => void;
//   onUploadBill: (e : React.ChangeEvent<HTMLInputElement>, transactionId: string) => Promise<void>;
//   onDeleteBill: (transactionId: string) => Promise<void>;
// }

// export function TransactionsTable({ 
//   data, 
//   currency,
//   onDeleteTransactions, 
//   onUploadBill,
//   onDeleteBill 
// }: TransactionsTableProps) {
//   const [sorting, setSorting] = React.useState<SortingState>([]);
//   const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
//   const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
//   const [rowSelection, setRowSelection] = React.useState({});
//   const [dateRange, setDateRange] = React.useState({ start: '', end: '' });
//   const [uploadingBill, setUploadingBill] = React.useState<string | null>(null);
//   const [pagination, setPagination] = React.useState({
//       pageIndex: 0, 
//       pageSize: 50,
//     });

//   const columns: ColumnDef<Transaction>[] = [
//       {
//         id: "select",
//         header: ({ table }) => (
//           <Checkbox
//             checked={
//               table.getIsAllPageRowsSelected() ||
//               (table.getIsSomePageRowsSelected() && "indeterminate")
//             }
//             onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
//             aria-label="Select all"
//           />
//         ),
//         cell: ({ row }) => (
//           <Checkbox
//             checked={row.getIsSelected()}
//             onCheckedChange={(value) => row.toggleSelected(!!value)}
//             aria-label="Select row"
//           />
//         ),
//         enableSorting: false,
//         enableHiding: false,
//       },
//       {
//         accessorKey: "date",
//         header: ({ column }) => {
//           return (
//             <Button
//               variant="ghost"
//               onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
//             >
//               Date
//               <ArrowUpDown className="ml-2 h-4 w-4" />
//             </Button>
//           );
//         },
//         cell: ({ row }) => format(new Date(row.getValue("date")), 'MMM d, yyyy'),
//       },
//       {
//         accessorKey: "description",
//         header: "Description",
//         cell: ({ row }) => <div>{row.getValue("description")}</div>,
//       },
//       {
//         accessorKey: "amount",
//         header: () => <div className="text-right">Amount</div>,
//         cell: ({ row }) => {
//           const amount = parseFloat(row.getValue("amount"));
//           return <div className="text-right font-medium">{amount.toFixed(2)} {currency}</div>;
//         },
//       },
//       {
//         id: "bill",
//         header: "Bill",
//         cell: ({ row }) => {
//           const transaction = row.original;
//           return (
//             <div className="flex items-center justify-center">
//               {transaction.bill ? (
//                 <div className="flex items-center gap-2">
//                   <span className="text-green-600">Uploaded</span>
//                   <Button
//                     variant="ghost"
//                     size="icon"
//                     onClick={() => onDeleteBill(transaction.id)}
//                     className="text-destructive hover:text-destructive/90"
//                   >
//                     <Trash2 className="w-4 h-4" />
//                   </Button>
//                 </div>
//               ) : (
//                 <div className="relative">
//                   <input
//                     type="file"
//                     accept=".pdf,image/*"
//                     onChange={(e) => onUploadBill(e, transaction.id)}
//                     className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
//                     disabled={uploadingBill === transaction.id}
//                   />
//                   <Button
//                     variant="ghost"
//                     disabled={uploadingBill === transaction.id}
//                     className="flex items-center gap-2"
//                   >
//                     <Receipt className="w-4 h-4" />
//                     {uploadingBill === transaction.id ? 'Uploading...' : 'Upload'}
//                   </Button>
//                 </div>
//               )}
//             </div>
//           );
//         },
//       },
//     ];

  

//   const table = useReactTable({
//       data,
//       columns,
//       onSortingChange: setSorting,
//       onColumnFiltersChange: setColumnFilters,
//       getCoreRowModel: getCoreRowModel(),
//       getPaginationRowModel: getPaginationRowModel(),
//       getSortedRowModel: getSortedRowModel(),
//       getFilteredRowModel: getFilteredRowModel(),
//       onColumnVisibilityChange: setColumnVisibility,
//       onRowSelectionChange: setRowSelection,
//       state: {
//         sorting,
//         columnFilters,
//         columnVisibility,
//         rowSelection,
//         pagination
//       },
//     });
  

//   return (
//     <div className="w-full">
//       <div className="flex items-center justify-between py-4">
//         <div className="flex items-center gap-4">
//           <Input
//             placeholder="Filter descriptions..."
//             value={(table.getColumn("description")?.getFilterValue() as string) ?? ""}
//             onChange={(event) =>
//               table.getColumn("description")?.setFilterValue(event.target.value)
//             }
//             className="max-w-sm"
//           />
//           <div className="flex items-center gap-2">
//             <Input
//               type="date"
//               value={dateRange.start}
//               onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
//               className="w-40"
//             />
//             <span>to</span>
//             <Input
//               type="date"
//               value={dateRange.end}
//               onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
//               className="w-40"
//             />
//           </div>
//         </div>
//         <div className="flex items-center gap-2">
//           {table.getFilteredSelectedRowModel().rows.length > 0 && (
//             <Button
//               variant="destructive"
//               size="sm"
//               onClick={handleDeleteSelected}
//               className="flex items-center gap-2"
//             >
//               <Trash2 className="h-4 w-4" />
//               Delete Selected
//             </Button>
//           )}
//           <DropdownMenu>
//             <DropdownMenuTrigger asChild>
//               <Button variant="outline" className="ml-auto">
//                 Columns <ChevronDown className="ml-2 h-4 w-4" />
//               </Button>
//             </DropdownMenuTrigger>
//             <DropdownMenuContent align="end">
//               {table
//                 .getAllColumns()
//                 .filter((column) => column.getCanHide())
//                 .map((column) => {
//                   return (
//                     <DropdownMenuCheckboxItem
//                       key={column.id}
//                       className="capitalize"
//                       checked={column.getIsVisible()}
//                       onCheckedChange={(value) =>
//                         column.toggleVisibility(!!value)
//                       }
//                     >
//                       {column.id}
//                     </DropdownMenuCheckboxItem>
//                   )
//                 })}
//             </DropdownMenuContent>
//           </DropdownMenu>
//         </div>
//       </div>
//       <div className="rounded-md border">
//         <Table>
//           <TableHeader>
//             {table.getHeaderGroups().map((headerGroup) => (
//               <TableRow key={headerGroup.id}>
//                 {headerGroup.headers.map((header) => (
//                   <TableHead key={header.id}>
//                     {header.isPlaceholder
//                       ? null
//                       : flexRender(
//                           header.column.columnDef.header,
//                           header.getContext()
//                         )}
//                   </TableHead>
//                 ))}
//               </TableRow>
//             ))}
//           </TableHeader>
//           <TableBody>
//             {table.getRowModel().rows?.length ? (
//               table.getRowModel().rows.map((row) => (
//                 <TableRow
//                   key={row.id}
//                   data-state={row.getIsSelected() && "selected"}
//                 >
//                   {row.getVisibleCells().map((cell) => (
//                     <TableCell key={cell.id}>
//                       {flexRender(cell.column.columnDef.cell, cell.getContext())}
//                     </TableCell>
//                   ))}
//                 </TableRow>
//               ))
//             ) : (
//               <TableRow>
//                 <TableCell
//                   colSpan={columns.length}
//                   className="h-24 text-center"
//                 >
//                   No results.
//                 </TableCell>
//               </TableRow>
//             )}
//           </TableBody>
//         </Table>
//       </div>
//       <div className="flex items-center justify-between space-x-2 py-4">
//         <div className="flex-1 text-sm text-muted-foreground">
//           {table.getFilteredSelectedRowModel().rows.length} of{" "}
//           {table.getFilteredRowModel().rows.length} row(s) selected.
//         </div>
//         <div className="space-x-2">
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={() => table.previousPage()}
//             disabled={!table.getCanPreviousPage()}
//           >
//             Previous
//           </Button>
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={() => table.nextPage()}
//             disabled={!table.getCanNextPage()}
//           >
//             Next
//           </Button>
//         </div>
//       </div>
//     </div>
//   );
// }