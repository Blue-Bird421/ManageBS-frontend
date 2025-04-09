import { supabase } from '../config/supabase';

const server_URL = import.meta.env.VITE_SERVER_URL;

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  merchant_name: string;
  bill: ArrayBuffer | null;
}

export const transactionService = {
  async fetchTransactions(): Promise<any> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: true });

    if (error) throw error;
    return data;
  },

  async uploadStatement(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);

    // Retrieve the user ID from Supabase
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error('User not authenticated');
    }
    formData.append('userId', user.id); // Add user ID to the form data

    const response = await fetch(`${server_URL}/api/transactions/statement`, {
      method: 'POST',
      body: formData,
    });

    console.log('Response from server:', response);
    if (!response.ok) {
      throw new Error('Failed to upload statement here');
    }

    const statementData = await response.json();

    const { error } = await supabase
      .from('transactions')
      .insert(
        statementData.map((item: { date: string; description: string; amount: string }) => {
          const numericAmount = parseFloat(item.amount.replace('.', '').replace(',', '.'));
          return {
            date: item.date,
            description: item.description,
            amount: numericAmount
          };
        })
      );
    if (error) {
      console.error('Error inserting transactions:', error);
      throw error;
    }

    return statementData;
  },

  async uploadBill(transactionId: string, bill: ArrayBuffer) {
    const { error } = await supabase
      .from('transactions')
      .update({ bill })
      .eq('id', transactionId);

    if (error) throw error;
  },

  async deleteBill(transactionId: string) {
    const { error } = await supabase
      .from('transactions')
      .update({ bill: null })
      .eq('id', transactionId);

    if (error) throw error;
  }
};