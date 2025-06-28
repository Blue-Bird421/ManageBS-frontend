import { supabase } from '../config/supabase';

export interface Statement {
  id: string;
  user_id: string;
  file_name: string;
  created_at: string;
}

export const statementService = {
  async fetchStatements(): Promise<Statement[]> {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error('User not authenticated');
    }

    const { data, error } = await supabase
      .from('statements')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async deleteStatement(statementId: string): Promise<void> {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error('User not authenticated');
    }

    // First delete all transactions for this statement
    const { error: transactionsError } = await supabase
      .from('transactions')
      .delete()
      .eq('statement_id', statementId);

    if (transactionsError) throw transactionsError;

    // Then delete the statement
    const { error: statementError } = await supabase
      .from('statements')
      .delete()
      .eq('id', statementId)
      .eq('user_id', user.id);

    if (statementError) throw statementError;

    // Finally delete the file from storage
    const { data: statementData } = await supabase
      .from('statements')
      .select('file_name')
      .eq('id', statementId)
      .single();

    if (statementData) {
      const filePath = `${user.id}/${statementData.file_name}`;
      await supabase.storage
        .from('statements')
        .remove([filePath]);
    }
  }
};