import React, { useState } from 'react';
import { Upload, FileText, Trash2, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Button } from './ui/button';
import { Sidebar, SidebarHeader, SidebarContent } from './ui/sidebar';
import { useStatements } from '../hooks/useStatements';
import { useTransactions } from '../hooks/useTransactions';
import { LoadingScreen } from './LoadingScreen';
import { format } from 'date-fns';

interface StatementSidebarProps {
  selectedStatementId: string | null;
  onStatementSelect: (statementId: string | null) => void;
  onStatementUpload: (file: File) => Promise<void>;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  uploadProgress: number;
  isUploadingStatement: boolean;
  isProcessingStatement: boolean;
}

export function StatementSidebar({
  selectedStatementId,
  onStatementSelect,
  onStatementUpload,
  isCollapsed,
  onToggleCollapse,
  uploadProgress,
  isUploadingStatement,
  isProcessingStatement,
}: StatementSidebarProps) {
  const { statements, isLoading, deleteStatement, isDeletingStatement } = useStatements();
  const [deletingStatementId, setDeletingStatementId] = useState<string | null>(null);

  const handleStatementUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    onStatementUpload(file);
    event.target.value = '';
  };

  const handleDeleteStatement = async (statementId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    
    if (confirm('Are you sure you want to delete this statement and all its transactions?')) {
      setDeletingStatementId(statementId);
      try {
        await deleteStatement(statementId);
        if (selectedStatementId === statementId) {
          onStatementSelect(null);
        }
      } catch (error) {
        console.error('Failed to delete statement:', error);
      } finally {
        setDeletingStatementId(null);
      }
    }
  };

  const getStatementDisplayName = (fileName: string) => {
    // Remove file extension and truncate if too long
    const nameWithoutExt = fileName.replace(/\.[^/.]+$/, '');
    return nameWithoutExt.length > 20 ? nameWithoutExt.substring(0, 20) + '...' : nameWithoutExt;
  };

  return (
    <>
      {isUploadingStatement && <LoadingScreen progress={uploadProgress} />}
      
      <div className={`transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-80'} border-r bg-background`}>
        <Sidebar className="h-full">
          <SidebarHeader className="border-b">
            <div className="flex items-center justify-between">
              {!isCollapsed && (
                <h2 className="text-lg font-semibold">Statements</h2>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={onToggleCollapse}
                className="h-8 w-8"
              >
                {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </Button>
            </div>
            
            {!isCollapsed && (
              <div className="relative mt-4">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleStatementUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={isUploadingStatement || isProcessingStatement}
                />
                <Button 
                  className="w-full flex items-center gap-2"
                  disabled={isUploadingStatement || isProcessingStatement}
                >
                  <Upload className="w-4 h-4" />
                  {isUploadingStatement ? 'Uploading...' : isProcessingStatement ? 'Processing...' : 'Upload Statement'}
                </Button>
              </div>
            )}
            
            {isCollapsed && (
              <div className="relative mt-2">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleStatementUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={isUploadingStatement || isProcessingStatement}
                />
                <Button 
                  size="icon"
                  className="w-full"
                  disabled={isUploadingStatement || isProcessingStatement}
                  title="Upload Statement"
                >
                  <Upload className="w-4 h-4" />
                </Button>
              </div>
            )}
          </SidebarHeader>

          <SidebarContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-muted-foreground text-sm">
                  <em>Loading statements...</em>
                </div>
              </div>
            ) : statements.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                {!isCollapsed && (
                  <>
                    <FileText className="w-12 h-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground text-sm">
                      No statements uploaded yet
                    </p>
                    <p className="text-muted-foreground text-xs mt-2">
                      Upload your first statement to get started
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {statements.map((statement) => (
                  <div
                    key={statement.id}
                    className={`group relative flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedStatementId === statement.id
                        ? 'bg-primary/10 border border-primary/20'
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => onStatementSelect(statement.id)}
                  >
                    <FileText className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    
                    {!isCollapsed && (
                      <>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">
                            {getStatementDisplayName(statement.file_name)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(statement.created_at), 'MMM d, yyyy')}
                          </p>
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => handleDeleteStatement(statement.id, e)}
                          disabled={isDeletingStatement || deletingStatementId === statement.id}
                          title="Delete statement"
                        >
                          {deletingStatementId === statement.id ? (
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-destructive"></div>
                          ) : (
                            <Trash2 className="w-3 h-3 text-destructive" />
                          )}
                        </Button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </SidebarContent>
        </Sidebar>
      </div>
    </>
  );
}