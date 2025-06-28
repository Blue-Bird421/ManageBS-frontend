import React from 'react';
import { Upload, FileText } from 'lucide-react';
import { Button } from './ui/button';

interface EmptyStateProps {
  onStatementUpload: (file: File) => Promise<void>;
  isUploadingStatement: boolean;
  isProcessingStatement: boolean;
}

export function EmptyState({ onStatementUpload, isUploadingStatement, isProcessingStatement }: EmptyStateProps) {
  const handleStatementUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    onStatementUpload(file);
    event.target.value = '';
  };

  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center space-y-8 max-w-md">
        <div className="space-y-4">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <FileText className="w-12 h-12 text-primary" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Welcome to ManageBS</h2>
            <p className="text-muted-foreground">
              Upload your first bank statement to get started with organizing your transactions and bills.
            </p>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="relative">
            <input
              type="file"
              accept=".pdf"
              onChange={handleStatementUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={isUploadingStatement || isProcessingStatement}
            />
            <Button 
              size="lg"
              className="w-full flex items-center gap-2 h-12"
              disabled={isUploadingStatement || isProcessingStatement}
            >
              <Upload className="w-5 h-5" />
              {isUploadingStatement ? 'Uploading...' : isProcessingStatement ? 'Processing...' : 'Upload Bank Statement'}
            </Button>
          </div>
          
          <div className="text-sm text-muted-foreground space-y-1">
            <p>• Supports PDF bank statements</p>
            <p>• Your files are processed securely</p>
            <p>• Get organized in minutes</p>
          </div>
        </div>
      </div>
    </div>
  );
}