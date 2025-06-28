import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionService, Transaction } from '../services/transactions';

/**
 * Custom hook for managing transactions with React Query
 * 
 * This hook centralizes all transaction-related data fetching and mutations,
 * implementing optimistic updates to provide a responsive user experience.
 */
export function useTransactions(statementId?: string) {
  const queryClient = useQueryClient();

  // Fetch all transactions
  // This query will be automatically refreshed when mutations succeed
  const { data: transactions = [], isLoading, error } = useQuery<Transaction[], Error>({ 
    queryKey: ['transactions', statementId], 
    queryFn: () => transactionService.fetchTransactions(statementId),
    enabled: !!statementId // Only fetch if statementId is provided
  });

  // Mutation for uploading a bill to a transaction
  // Uses optimistic updates to immediately show feedback in the UI
  const uploadBillMutation = useMutation<void, Error, { transactionId: string; bill: File }, { previousTransactions: Transaction[] | undefined }>({ 
    // The actual API call
    mutationFn: ({ transactionId, bill }) => transactionService.uploadBill(transactionId, bill),
    
    // Before making the API call, update the UI optimistically
    onMutate: async ({ transactionId, bill }) => {
      // Cancel any outgoing refetches to avoid overwriting our optimistic update
      await queryClient.cancelQueries({ queryKey: ['transactions', statementId] });
      
      // Snapshot the current state for potential rollback
      const previousTransactions = queryClient.getQueryData<Transaction[]>(['transactions', statementId]);
      
      // Optimistically update the cache with our expected result
      // Mark the bill as 'uploading' to show immediate feedback
      queryClient.setQueryData<Transaction[]>(['transactions', statementId], (old) =>
        old ? old.map(t => t.id === transactionId ? { ...t, bill: 'uploading' } : t) : []
      );
      
      // Return context with the previous state for potential rollback
      return { previousTransactions };
    },
    
    // If the mutation fails, roll back to the previous state
    onError: (err, variables, context) => {
      if (context?.previousTransactions) {
        queryClient.setQueryData(['transactions', statementId], context.previousTransactions);
      }
    },
    
    // After the mutation (success or failure), refetch to ensure data consistency
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', statementId] });
    },
  });

  // Mutation for deleting a bill from a transaction
  // Similar pattern to uploadBillMutation with optimistic updates
  const deleteBillMutation = useMutation<void, Error, Transaction, { previousTransactions: Transaction[] | undefined }>({
    // The actual API call
    mutationFn: (transaction: Transaction) => transactionService.deleteBill(transaction),
    
    // Before making the API call, update the UI optimistically
    onMutate: async (deletedTransaction) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['transactions', statementId] });
      
      // Snapshot current state
      const previousTransactions = queryClient.getQueryData<Transaction[]>(['transactions', statementId]);
      
      // Optimistically update to show 'deleting' state
      queryClient.setQueryData<Transaction[]>(['transactions', statementId], (old) =>
        old ? old.map(t => t.id === deletedTransaction.id ? { ...t, bill: 'deleting' } : t) : []
      );
      
      // Return context for potential rollback
      return { previousTransactions };
    },
    
    // Roll back on error
    onError: (err, variables, context) => {
      if (context?.previousTransactions) {
        queryClient.setQueryData(['transactions', statementId], context.previousTransactions);
      }
    },
    
    // Refetch after completion
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', statementId] });
    },
  });

  // Mutation for uploading a statement
  const uploadStatementMutation = useMutation<string, Error, File>({
    // The actual API call to upload the statement file and return the statement ID
    mutationFn: (file: File) => transactionService.uploadStatement(file),
    onSuccess: () => {
      // Refresh statements list when a new statement is uploaded
      queryClient.invalidateQueries({ queryKey: ['statements'] });
    },
  });

  // Mutation for processing a statement after upload
  const processStatementMutation = useMutation<any, Error, { file: File, statementId: string }>({
    // The actual API call to process the statement on the server
    mutationFn: ({ file, statementId }) => transactionService.processStatement(file, statementId),
    // After successful processing, refresh the transactions list
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', statementId] });
    },
  });

  // Mutation for deleting a single transaction
  const deleteTransactionMutation = useMutation<void, Error, string, { previousTransactions: Transaction[] | undefined }>({
    // The actual API call to delete a transaction
    mutationFn: (transactionId: string) => transactionService.deleteTransaction(transactionId),
    
    // Before making the API call, update the UI optimistically
    onMutate: async (transactionId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['transactions', statementId] });
      
      // Snapshot current state
      const previousTransactions = queryClient.getQueryData<Transaction[]>(['transactions', statementId]);
      
      // Optimistically update by removing the transaction from the list
      queryClient.setQueryData<Transaction[]>(['transactions', statementId], (old) =>
        old ? old.filter(t => t.id !== transactionId) : []
      );
      
      // Return context for potential rollback
      return { previousTransactions };
    },
    
    // Roll back on error
    onError: (err, variables, context) => {
      if (context?.previousTransactions) {
        queryClient.setQueryData(['transactions', statementId], context.previousTransactions);
      }
    },
    
    // Refetch after completion
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions', statementId] });
    },
  });


  // Function to handle deleting multiple transactions (with optional bill deletion)
  /**
   * Deletes multiple transactions and their associated bills in a single operation
   * 
   * This function:
   * 1. Optimistically updates the UI by removing the selected transactions
   * 2. Deletes any associated bills first (if they exist)
   * 3. Deletes each transaction
   * 4. Refreshes the transaction list on completion
   * 5. Rolls back the UI on error
   * 
   * @param ids Array of transaction IDs to delete
   * @returns Promise that resolves to true on success
   */
  const deleteSelectedTransactions = async (ids: string[]) => {
    // Snapshot current state for potential rollback
    const previousTransactions = queryClient.getQueryData<Transaction[]>(['transactions', statementId]);
    
    try {
      // Optimistically update the UI by removing the selected transactions
      queryClient.setQueryData<Transaction[]>(['transactions', statementId], (old) =>
        old ? old.filter(t => !ids.includes(t.id)) : []
      );
      
      // Process each transaction - delete bill first if it exists, then delete the transaction
      await Promise.all(
        ids.map(async id => {
          const transaction = transactions.find(t => t.id === id);
          if (transaction?.bill) {
            await transactionService.deleteBill(transaction);
          }
          await deleteTransactionMutation.mutateAsync(id);
        })
      );
      
      // Refresh the transactions list to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['transactions', statementId] });
      
      return true;
    } catch (error) {
      // Roll back on error
      if (previousTransactions) {
        queryClient.setQueryData(['transactions', statementId], previousTransactions);
      }
      throw error;
    }
  };

  
  /**
   * Deletes bills for multiple transactions without deleting the transactions themselves
   * 
   * This function:
   * 1. Optimistically updates the UI by marking bills as deleted
   * 2. Deletes the bill for each selected transaction that has one
   * 3. Refreshes the transaction list on completion
   * 4. Rolls back the UI on error
   * 
   * @param ids Array of transaction IDs to delete bills for
   * @returns Promise that resolves to the count of bills deleted
   */
  const deleteSelectedBills = async (ids: string[]) => {
    // Snapshot current state for potential rollback
    const previousTransactions = queryClient.getQueryData<Transaction[]>(['transactions', statementId]);
    
    try {
      // Find transactions with bills
      const transactionsWithBills = transactions.filter(t => ids.includes(t.id) && t.bill);
      
      if (transactionsWithBills.length === 0) {
        throw new Error('No bills found in selected transactions');
      }
      
      // Optimistically update to show bills as deleted
      queryClient.setQueryData<Transaction[]>(['transactions', statementId], (old) =>
        old ? old.map(t => ids.includes(t.id) && t.bill ? { ...t, bill: null } : t) : []
      );
      
      // Delete bills for each transaction
      await Promise.all(
        transactionsWithBills.map(transaction => transactionService.deleteBill(transaction))
      );
      
      // Refresh the transactions list to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['transactions', statementId] });
      
      return transactionsWithBills.length;
    } catch (error) {
      // Roll back on error
      if (previousTransactions) {
        queryClient.setQueryData(['transactions', statementId], previousTransactions);
      }
      throw error;
    }
  };

  // Return everything needed by components
  return {
    transactions,
    isLoading,
    error,
    uploadBill: uploadBillMutation.mutateAsync,
    deleteBill: deleteBillMutation.mutateAsync,
    isUploadingBill: uploadBillMutation.isPending,
    isDeletingBill: deleteBillMutation.isPending,
    // Statement-related mutations and states
    uploadStatement: uploadStatementMutation.mutateAsync,
    processStatement: processStatementMutation.mutateAsync,
    isUploadingStatement: uploadStatementMutation.isPending,
    isProcessingStatement: processStatementMutation.isPending,
    statementError: uploadStatementMutation.error || processStatementMutation.error,
    // Transaction deletion
    deleteTransaction: deleteTransactionMutation.mutateAsync,
    isDeletingTransaction: deleteTransactionMutation.isPending,
    // Batch operations
    deleteSelectedTransactions,
    deleteSelectedBills,
  };
}
