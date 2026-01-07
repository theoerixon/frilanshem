import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import SignaturePad from './SignaturePad';
import { useSignature } from '@/hooks/useSignature';

interface SignatureModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentReference: string;
  documentTitle: string;
  documentDescription?: string;
  signerName: string;
  signerEmail?: string;
  onSignatureComplete?: (signatureId: string) => void;
}

const SignatureModal: React.FC<SignatureModalProps> = ({
  open,
  onOpenChange,
  documentReference,
  documentTitle,
  documentDescription,
  signerName,
  signerEmail,
  onSignatureComplete,
}) => {
  const [agreed, setAgreed] = useState(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const { saveSignature, isSaving } = useSignature();

  const handleSignatureSave = (data: string) => {
    setSignatureData(data);
  };

  const handleConfirm = async () => {
    if (!agreed) {
      toast.error('Du måste godkänna villkoren för att signera');
      return;
    }

    if (!signatureData) {
      toast.error('Vänligen rita din signatur först');
      return;
    }

    try {
      const result = await saveSignature({
        documentReference,
        signatureData,
        signerName,
        signerEmail,
      });

      if (result?.id) {
        toast.success('Dokumentet har signerats!');
        onSignatureComplete?.(result.id);
        onOpenChange(false);
        // Reset state
        setAgreed(false);
        setSignatureData(null);
      }
    } catch (error) {
      toast.error('Kunde inte spara signaturen. Försök igen.');
    }
  };

  const handleClear = () => {
    setSignatureData(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Signera dokument</DialogTitle>
          <DialogDescription>
            {documentDescription || `Signera "${documentTitle}"`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Document info */}
          <div className="p-4 bg-muted rounded-lg">
            <h4 className="font-medium text-sm mb-1">Dokument</h4>
            <p className="text-sm text-muted-foreground">{documentTitle}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Referens: {documentReference}
            </p>
          </div>

          {/* Signer info */}
          <div className="p-4 bg-muted rounded-lg">
            <h4 className="font-medium text-sm mb-1">Undertecknare</h4>
            <p className="text-sm">{signerName}</p>
            {signerEmail && (
              <p className="text-xs text-muted-foreground">{signerEmail}</p>
            )}
          </div>

          {/* Signature pad */}
          <div className="flex justify-center">
            <SignaturePad
              onSave={handleSignatureSave}
              onClear={handleClear}
              disabled={isSaving}
            />
          </div>

          {/* Signature preview */}
          {signatureData && (
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-medium text-sm mb-2">Din signatur</h4>
              <img
                src={signatureData}
                alt="Din signatur"
                className="max-h-20 mx-auto border rounded bg-background p-2"
              />
            </div>
          )}

          {/* Agreement checkbox */}
          <div className="flex items-start space-x-3">
            <Checkbox
              id="agreement"
              checked={agreed}
              onCheckedChange={(checked) => setAgreed(checked === true)}
              disabled={isSaving}
            />
            <Label htmlFor="agreement" className="text-sm leading-relaxed cursor-pointer">
              Jag bekräftar att jag har läst och godkänner dokumentet. 
              Jag förstår att min signatur är juridiskt bindande.
            </Label>
          </div>

          {/* Submit button */}
          <button
            onClick={handleConfirm}
            disabled={!agreed || !signatureData || isSaving}
            className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? 'Sparar...' : 'Signera dokument'}
          </button>

          <p className="text-xs text-muted-foreground text-center">
            Din signatur sparas tillsammans med tidsstämpel och IP-adress för verifiering.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SignatureModal;
