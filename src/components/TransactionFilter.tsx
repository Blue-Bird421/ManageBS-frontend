import React from 'react';
import { Filter } from 'lucide-react';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './ui/popover';

interface TransactionFilterProps {
  showDebitOnly: boolean;
  showBillNotUploaded: boolean;
  onDebitOnlyChange: (checked: boolean) => void;
  onBillNotUploadedChange: (checked: boolean) => void;
}

export function TransactionFilter({
  showDebitOnly,
  showBillNotUploaded,
  onDebitOnlyChange,
  onBillNotUploadedChange,
}: TransactionFilterProps) {
  const activeFiltersCount = [showDebitOnly, showBillNotUploaded].filter(Boolean).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center gap-2 btn-outline relative"
        >
          <Filter className="w-4 h-4" />
          Custom Filter
          {activeFiltersCount > 0 && (
            <span className="ml-1 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-4" align="start">
        <div className="space-y-4">
          <div className="space-y-3">
            
            <div className="flex items-center space-x-3">
              <Checkbox
                id="debit-only"
                checked={showDebitOnly}
                onCheckedChange={onDebitOnlyChange}
              />
              <label
                htmlFor="debit-only"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                Debit transactions
              </label>
            </div>
            
            <div className="flex items-center space-x-3">
              <Checkbox
                id="bill-not-uploaded"
                checked={showBillNotUploaded}
                onCheckedChange={onBillNotUploadedChange}
              />
              <label
                htmlFor="bill-not-uploaded"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                Bill not uploaded
              </label>
            </div>
          </div>
          
          {activeFiltersCount > 0 && (
            <div className="pt-2 border-t">
              <span
                onClick={() => {
                  onDebitOnlyChange(false);
                  onBillNotUploadedChange(false);
                }}
                className="w-full text-xs text-center block text-sm font-medium cursor-pointer hover:text-primary hover:underline"
              >
                Clear all filters
              </span>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}