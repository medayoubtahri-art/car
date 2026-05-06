import React, { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';
import { X, Camera } from 'lucide-react';
import { Button } from './ui/button';

interface QRScannerProps {
  onScan: (data: string) => void;
  onClose: () => void;
}

const QRScanner: React.FC<QRScannerProps> = ({ onScan, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [scanning, setScanning] = useState(true);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);

  useEffect(() => {
    codeReaderRef.current = new BrowserMultiFormatReader();
    
    const startScanner = async () => {
      try {
        if (videoRef.current) {
          const decodeCallback = (result: any, error: any) => {
            if (result) {
              setScanning(false);
              onScan(result.getText());
            }
            if (error && !(error instanceof NotFoundException)) {
              console.error(error);
            }
          };
          await codeReaderRef.current?.decodeFromVideoDevice(
            undefined,
            videoRef.current,
            decodeCallback
          );
        }
      } catch (error) {
        console.error('Error starting scanner:', error);
      }
    };

    startScanner();

    return () => {
      codeReaderRef.current?.reset();
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      <div className="flex items-center justify-between p-4 bg-black/80">
        <h2 className="text-white text-lg font-semibold">Scan QR Code</h2>
        <Button variant="ghost" size="sm" onClick={onClose} className="text-white">
          <X className="w-6 h-6" />
        </Button>
      </div>
      <div className="flex-1 flex items-center justify-center">
        <div className="relative w-full max-w-md">
          <video ref={videoRef} className="w-full aspect-square object-cover" />
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-white rounded-xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-500 rounded-tl-lg" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-500 rounded-tr-lg" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-500 rounded-bl-lg" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-500 rounded-br-lg" />
            </div>
          </div>
        </div>
      </div>
      <div className="p-4 bg-black/80 text-center">
        <p className="text-white text-sm">Align the QR code within the frame</p>
      </div>
    </div>
  );
};

export default QRScanner;
