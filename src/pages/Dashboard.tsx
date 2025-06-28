import React, { useState } from 'react';
import Header from "../components/Header";
import { StatementSidebar } from "../components/StatementSidebar";
import { StatementView } from "../components/StatementView";
import { EmptyState } from "../components/EmptyState";
import { useTransactions } from '../hooks/useTransactions';
import { useStatements } from '../hooks/useStatements';

export default function Dashboard() {
  const [selectedStatementId, setSelectedStatementId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');

  const { uploadStatement, processStatement, isUploadingStatement, isProcessingStatement } = useTransactions();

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
      
      // Auto-select the newly uploaded statement
      setSelectedStatementId(statementId);
      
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

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        <StatementSidebar
          selectedStatementId={selectedStatementId}
          onStatementSelect={setSelectedStatementId}
          onStatementUpload={handleStatementUpload}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          uploadProgress={uploadProgress}
          isUploadingStatement={isUploadingStatement}
          isProcessingStatement={isProcessingStatement}
        />

        <main className="flex-1 flex flex-col overflow-hidden">
          {error && (
            <div className="m-4 bg-destructive/10 text-destructive p-4 rounded-lg flex justify-between items-center">
              Error: {error}
              <button 
                onClick={() => setError('')}
                className="text-destructive hover:text-destructive/80"
              >
                ×
              </button>
            </div>
          )}

          {selectedStatementId ? (
            <StatementView statementId={selectedStatementId} />
          ) : (
            <EmptyState
              onStatementUpload={handleStatementUpload}
              isUploadingStatement={isUploadingStatement}
              isProcessingStatement={isProcessingStatement}
            />
          )}
        </main>
      </div>
    </div>
  );
}