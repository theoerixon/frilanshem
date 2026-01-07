import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface SaveSignatureParams {
  documentReference: string;
  signatureData: string;
  signerName: string;
  signerEmail?: string;
}

interface SignatureRecord {
  id: string;
  user_id: string | null;
  document_reference: string;
  signature_data: string;
  signer_name: string;
  signer_email: string | null;
  ip_address: string | null;
  user_agent: string | null;
  signed_at: string;
  created_at: string;
}

export function useSignature() {
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  const saveSignature = async (params: SaveSignatureParams): Promise<SignatureRecord | null> => {
    if (!user) {
      throw new Error('Du måste vara inloggad för att signera');
    }

    setIsSaving(true);

    try {
      // Get user agent
      const userAgent = navigator.userAgent;

      // Try to get IP address (this will be the client's visible IP)
      let ipAddress: string | null = null;
      try {
        const ipResponse = await fetch('https://api.ipify.org?format=json');
        const ipData = await ipResponse.json();
        ipAddress = ipData.ip;
      } catch {
        // IP fetch failed, continue without it
        console.warn('Could not fetch IP address');
      }

      const { data, error } = await supabase
        .from('signatures')
        .insert({
          user_id: user.id,
          document_reference: params.documentReference,
          signature_data: params.signatureData,
          signer_name: params.signerName,
          signer_email: params.signerEmail || null,
          ip_address: ipAddress,
          user_agent: userAgent,
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data as SignatureRecord;
    } finally {
      setIsSaving(false);
    }
  };

  const getSignature = async (signatureId: string): Promise<SignatureRecord | null> => {
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('signatures')
        .select('*')
        .eq('id', signatureId)
        .single();

      if (error) {
        throw error;
      }

      return data as SignatureRecord;
    } finally {
      setIsLoading(false);
    }
  };

  const getSignaturesForDocument = async (documentReference: string): Promise<SignatureRecord[]> => {
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('signatures')
        .select('*')
        .eq('document_reference', documentReference)
        .order('signed_at', { ascending: false });

      if (error) {
        throw error;
      }

      return (data || []) as SignatureRecord[];
    } finally {
      setIsLoading(false);
    }
  };

  const getUserSignatures = async (): Promise<SignatureRecord[]> => {
    if (!user) {
      return [];
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('signatures')
        .select('*')
        .eq('user_id', user.id)
        .order('signed_at', { ascending: false });

      if (error) {
        throw error;
      }

      return (data || []) as SignatureRecord[];
    } finally {
      setIsLoading(false);
    }
  };

  const hasSignedDocument = async (documentReference: string): Promise<boolean> => {
    if (!user) {
      return false;
    }

    const { data, error } = await supabase
      .from('signatures')
      .select('id')
      .eq('document_reference', documentReference)
      .eq('user_id', user.id)
      .limit(1);

    if (error) {
      console.error('Error checking signature:', error);
      return false;
    }

    return (data?.length || 0) > 0;
  };

  return {
    saveSignature,
    getSignature,
    getSignaturesForDocument,
    getUserSignatures,
    hasSignedDocument,
    isSaving,
    isLoading,
  };
}
