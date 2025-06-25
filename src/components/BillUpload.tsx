import React from 'react';
import { Receipt, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Transaction } from '../services/transactions';

export function BillUpload({
  transaction,
  onBillUpload,
  onDeleteBill,
}: {
  transaction: Transaction;
  onBillUpload: (file: File) => Promise<void>;
  onDeleteBill: () => Promise<void>;
}) {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onBillUpload(file);
    }
  };

  if (transaction.bill) {
    return (
      <div className="flex items-center justify-center">
        <div className="flex items-center gap-2">
          {transaction.bill === 'deleting' ? (
            <span className="text-muted-foreground"><em>Deleting...</em></span>
          ) : transaction.bill === 'uploading' ? (
            <span className="text-muted-foreground"><em>Uploading...</em></span>
          ) : (
            <>
              <span className="text-green-600">Uploaded</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={onDeleteBill}
                className="text-destructive hover:text-destructive/90"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }
  
  // Upload button view  
  return (
    <div className="flex items-center justify-center">
      <div className="relative">
        <input
          type="file"
          accept=".pdf,image/*"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <Button
          variant="ghost"
          className="flex items-center gap-2 btn-outline"
        >
          <Receipt className="w-4 h-4" />
          Upload
        </Button>
      </div>
    </div>
  );
}
