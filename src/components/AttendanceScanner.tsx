import React, { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QrCode, RefreshCw } from "lucide-react";

interface AttendanceScannerProps {
  onScan: (data: string) => void;
  isScanning: boolean;
}

export function AttendanceScanner({ onScan, isScanning }: AttendanceScannerProps) {
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (isScanning) {
      scannerRef.current = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        /* verbose= */ false
      );

      scannerRef.current.render(
        (decodedText) => {
          onScan(decodedText);
          if (scannerRef.current) {
            scannerRef.current.clear();
          }
        },
        (errorMessage) => {
          // console.warn(errorMessage);
        }
      );
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch((err) => console.error("Failed to clear scanner", err));
      }
    };
  }, [isScanning, onScan]);

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="w-5 h-5" />
          Attendance Scanner
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div id="reader" className="overflow-hidden rounded-lg border bg-muted aspect-square flex items-center justify-center">
          {!isScanning && (
            <div className="text-center p-6">
              <QrCode className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p className="text-sm text-muted-foreground">Scanner is currently inactive</p>
            </div>
          )}
        </div>
        {error && <p className="text-sm text-destructive mt-2">{error}</p>}
        <div className="mt-4 flex justify-center">
          <Button variant="outline" size="sm" onClick={() => window.location.reload()} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Reset Scanner
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
