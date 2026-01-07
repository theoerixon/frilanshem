import React, { useRef, useCallback } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Button } from '@/components/ui/button';
import { Eraser, Check } from 'lucide-react';

interface SignaturePadProps {
  onSave: (signatureData: string) => void;
  onClear?: () => void;
  width?: number;
  height?: number;
  disabled?: boolean;
}

const SignaturePad: React.FC<SignaturePadProps> = ({
  onSave,
  onClear,
  width = 400,
  height = 200,
  disabled = false,
}) => {
  const signatureRef = useRef<SignatureCanvas>(null);

  const handleClear = useCallback(() => {
    signatureRef.current?.clear();
    onClear?.();
  }, [onClear]);

  const handleSave = useCallback(() => {
    if (signatureRef.current?.isEmpty()) {
      return;
    }
    const dataUrl = signatureRef.current?.toDataURL('image/png');
    if (dataUrl) {
      onSave(dataUrl);
    }
  }, [onSave]);

  const isEmpty = () => signatureRef.current?.isEmpty() ?? true;

  return (
    <div className="flex flex-col gap-3">
      <div 
        className="border-2 border-dashed border-muted-foreground/30 rounded-lg bg-background overflow-hidden"
        style={{ width, height }}
      >
        <SignatureCanvas
          ref={signatureRef}
          canvasProps={{
            width,
            height,
            className: 'signature-canvas',
            style: { 
              width: '100%', 
              height: '100%',
              cursor: disabled ? 'not-allowed' : 'crosshair',
            },
          }}
          penColor="hsl(var(--foreground))"
          backgroundColor="transparent"
        />
      </div>
      <p className="text-xs text-muted-foreground text-center">
        Rita din signatur ovan
      </p>
      <div className="flex gap-2 justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleClear}
          disabled={disabled}
        >
          <Eraser className="h-4 w-4 mr-1" />
          Rensa
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={handleSave}
          disabled={disabled}
        >
          <Check className="h-4 w-4 mr-1" />
          Bekräfta signatur
        </Button>
      </div>
    </div>
  );
};

export default SignaturePad;
