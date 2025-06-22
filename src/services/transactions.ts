import { FileType } from 'lucide-react';
import { supabase } from '../config/supabase';

const server_URL = import.meta.env.VITE_SERVER_URL;

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  merchant_name: string;
  bill: string | null;
}

export const transactionService = {
  async fetchTransactions(): Promise<any> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: true })
      .order('amount', { ascending: false });

    if (error) throw error;
    return data;
  },

  async uploadStatement(file: File): Promise<any> {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error('User not authenticated');
    }
    
    const fileType = file.type;
    const fileName = file.name;
    const filePath = `${user.id}/${fileName}`;

    // Check if file exists in the 'statements' bucket
    const { data: existingFile, error: existingFileError } = await supabase.storage
      .from('statements')
      .list(user.id, {
      search: fileName
      });
    if (existingFileError) {
      console.error('Error checking for existing file:', existingFileError);
      throw existingFileError;
    }

    if (existingFile && existingFile.length > 0) {
      console.warn('File already exists in the statements bucket:', fileName);
      throw new Error('File already exists');
    }

    // Convert ArrayBuffer to Blob for upload
    const blob = new Blob([file], { type: fileType });
    
    // Upload the bill to the 'bills' bucket in Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('statements')
      .upload(filePath, blob, {
        contentType: fileType,
      });

      if (uploadError) {
      console.error('Error uploading Statement:', uploadError);
      throw uploadError;
    }
  },
  
  async processStatement(file: File): Promise<any> {
    // Retrieve the user ID from Supabase
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error('User not authenticated');
    }
    
    const formData = new FormData();
    formData.append('fileName', file.name); // Add file name to the form data
    formData.append('userId', user.id); // Add user ID to the form data
    
    const response = await fetch(`${server_URL}/api/transactions/statement`, {
      method: 'POST',
      body: formData,
    });

    // console.log('Response from server:', response);
    if (!response.ok) {
      throw new Error('Failed to process statement');
    }

    const statementResponse = await response.json();
    return statementResponse;
  },

  async uploadBill(transactionId: string, bill: File) {
    // Retrieve the user ID from Supabase
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error('User not authenticated');
    }

    const billName = bill.name;
    const billType = bill.type;
    const userId = user.id;
    // Determine file extension based on fileType
    let extension = 'pdf';
    if (billType.startsWith('image/')) {
      extension = billName.split('.').pop() || 'jpg'; 
    }
    const fileName = `${transactionId}.${extension}`;
    const filePath = `${userId}/${fileName}`;

    // Convert ArrayBuffer to Blob for upload
    const blob = new Blob([bill], { type: billType });

    // Upload the bill to the 'bills' bucket in Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('bills')
      .upload(filePath, blob, {
        contentType: billType,
        upsert: true,
      });

    if (uploadError) {
      console.error('Error uploading bill:', uploadError);
      throw uploadError;
    }

    // Update the transaction record in the database to set the bill to true
    const { error } = await supabase
      .from('transactions')
      .update({ bill: billName })
      .eq('id', transactionId);

    if (error) {
      console.error('Error updating transaction record:', error);
      throw error;
    }

    console.log(`Bill uploaded successfully to path: ${filePath}`);
  },

  async fetchBill(fileName: string): Promise<any> {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error('User not authenticated');
    }

    // Fetch the bill from Supabase Storage
    const { data, error } = await supabase
      .storage
      .from('bills')
      .download(`${user.id}/${fileName}`);
    if (error) {
      console.error('Error downloading bill:', error);
      throw error;
    }

    // Convert the downloaded data to ArrayBuffer
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
      reader.onload = () => {
        const arrayBuffer = reader.result;
        resolve(arrayBuffer);
      };
      reader.onerror = (err) => {
        console.error('Error reading bill:', err);
        reject(err);
      };
      reader.readAsArrayBuffer(data);
    });
  },

  async deleteBill(transaction: Transaction) {
    // Retrieve the user ID from Supabase
    const { data: {user}, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error('User not authenticated');
    }

    const extention = transaction.bill?.split('.').pop() || 'pdf';
    const userId = user.id; // Get the user ID
    const filePath = `${userId}/${transaction.id}.${extention}`; // Path in the bucket: userId/transactionId.pdf

    // Delete the bill from the 'bills' bucket in Supabase Storage
    const { error: deleteError } = await supabase.storage
      .from('bills')
      .remove([filePath]);

    if (deleteError) {
      console.error('Error deleting bill from storage:', deleteError);
      throw deleteError;
    }

    console.log(`Bill deleted successfully from path: ${filePath}`);

    // Update the transaction record in the database to set the bill to null
    const { error } = await supabase
      .from('transactions')
      .update({ bill: null })
      .eq('id', transaction.id);

    if (error) {
      console.error('Error updating transaction record:', error);
      throw error;
    }
  },

  async deleteTransaction(transactionId: string): Promise<void> {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', transactionId);

    if (error) throw error;
  }

};