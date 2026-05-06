import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthProvider";
import { subscribeToUserTickets, useTicket } from "@/services/firebase";
import type { Ticket } from "@/data/mockData";
import { Ticket as TicketIcon, CheckCircle, Clock, XCircle } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header.tsx";
import Footer from "@/components/Footer.tsx";

const MyWallet = () => {
  const { firebaseUser, userProfile } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseUser) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeToUserTickets(firebaseUser.uid, (userTickets) => {
      setTickets(userTickets);
      setLoading(false);
    });

    return unsubscribe;
  }, [firebaseUser]);

  const handleUseTicket = async (ticketId: string) => {
    try {
      await useTicket(ticketId);
      toast.success("Ticket used successfully!");
    } catch (error) {
      console.error("Use ticket error:", error);
      toast.error("Failed to use ticket");
    }
  };

  const getTicketStatus = (ticket: Ticket) => {
    if (ticket.isUsed) return "used";
    if (new Date() > ticket.validUntil) return "expired";
    return "active";
  };

  const getStatusBadge = (ticket: Ticket) => {
    const status = getTicketStatus(ticket);
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>;
      case "used":
        return <Badge className="bg-slate-100 text-slate-800 hover:bg-slate-100">Used</Badge>;
      case "expired":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Expired</Badge>;
      default:
        return null;
    }
  };

  const getStatusIcon = (ticket: Ticket) => {
    const status = getTicketStatus(ticket);
    switch (status) {
      case "active":
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "used":
        return <XCircle className="w-5 h-5 text-slate-400" />;
      case "expired":
        return <Clock className="w-5 h-5 text-red-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">My Wallet</h1>
            <p className="text-slate-500">View and manage your active tickets and subscriptions</p>
          </div>

          {/* Wallet Balance Card */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TicketIcon className="w-5 h-5 text-green-600" />
                Wallet Balance
              </CardTitle>
              <CardDescription>Your current wallet balance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {userProfile?.mobileBalance || 0} TND
              </div>
              <p className="text-sm text-slate-500 mt-2">
                Balance updated by admin will appear here
              </p>
            </CardContent>
          </Card>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
                <p className="text-slate-600">Loading your tickets...</p>
              </div>
            </div>
          ) : tickets.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <TicketIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-800 mb-2">No tickets yet</h3>
                <p className="text-slate-500 mb-6">Purchase your first ticket to get started</p>
                <Button onClick={() => navigate("/tickets")}>
                  Buy Tickets
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {tickets.map((ticket) => (
                <Card key={ticket.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <TicketIcon className="w-6 h-6 text-blue-600" />
                        <div>
                          <CardTitle className="text-lg">
                            {ticket.type === "single" ? "One-Time Ticket" : "Monthly Subscription"}
                          </CardTitle>
                          <CardDescription>
                            {ticket.routeNumber ? `Route ${ticket.routeNumber}` : "Any route"}
                          </CardDescription>
                        </div>
                      </div>
                      {getStatusBadge(ticket)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-slate-500 block">Price</span>
                        <span className="font-semibold">{ticket.price.toFixed(2)} TND</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Purchased</span>
                        <span className="font-semibold">
                          {ticket.purchaseDate.toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Valid Until</span>
                        <span className="font-semibold">
                          {ticket.validUntil.toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(ticket)}
                      </div>
                    </div>
                    {getTicketStatus(ticket) === "active" && (
                      <div className="mt-4 pt-4 border-t">
                        <Button onClick={() => handleUseTicket(ticket.id)}>
                          Use Ticket
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default MyWallet;
