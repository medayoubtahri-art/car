import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Ticket, Calendar, Clock } from 'lucide-react';
import { Button } from './ui/button';

interface DigitalTicketProps {
  ticketId: string;
  type: string;
  price: number;
  purchaseDate: Date;
  validUntil: Date;
  isUsed: boolean;
  onClose: () => void;
}

const DigitalTicket: React.FC<DigitalTicketProps> = ({
  ticketId,
  type,
  price,
  purchaseDate,
  validUntil,
  isUsed,
  onClose
}) => {
  const typeLabels = {
    single: 'Ticket Simple',
    monthly: 'Abonnement Mensuel',
    student: 'Abonnement Étudiant'
  };

  const getStatusColor = () => {
    if (isUsed) return 'bg-red-100 text-red-800';
    if (new Date() > validUntil) return 'bg-gray-100 text-gray-800';
    return 'bg-green-100 text-green-800';
  };

  const getStatusText = () => {
    if (isUsed) return 'Used';
    if (new Date() > validUntil) return 'Expired';
    return 'Valid';
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-white">
                <Ticket className="w-6 h-6" />
                {typeLabels[type as keyof typeof typeLabels]}
              </CardTitle>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor()}`}>
                {getStatusText()}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="flex justify-center">
              <div className="bg-white p-4 rounded-xl border-2 border-dashed border-gray-300">
                <QRCodeSVG
                  value={JSON.stringify({ ticketId, type })}
                  size={200}
                  level="H"
                  includeMargin={true}
                />
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Ticket ID</span>
                <span className="font-mono font-semibold text-gray-900">{ticketId.slice(0, 8)}...</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Price</span>
                <span className="font-bold text-gray-900">{price} DT</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Purchase Date
                </span>
                <span className="text-gray-900">{purchaseDate.toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Valid Until
                </span>
                <span className="text-gray-900">{validUntil.toLocaleDateString()}</span>
              </div>
            </div>
            <Button className="w-full" onClick={onClose}>
              Close
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DigitalTicket;
