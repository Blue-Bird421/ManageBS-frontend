import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { statementService, Statement } from '../services/statements';

export function useStatements() {
  const queryClient = useQueryClient();

  const { data: statements = [], isLoading, error } = useQuery<Statement[], Error>({
    queryKey: ['statements'],
    queryFn: statementService.fetchStatements
  });

  const deleteStatementMutation = useMutation<void, Error, string>({
    mutationFn: (statementId: string) => statementService.deleteStatement(statementId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['statements'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });

  return {
    statements,
    isLoading,
    error,
    deleteStatement: deleteStatementMutation.mutateAsync,
    isDeletingStatement: deleteStatementMutation.isPending,
  };
}