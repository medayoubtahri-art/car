import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthProvider";
import { purchaseTicket } from "@/services/firebase";
import { toast } from "@/components/ui/sonner";
import { Ticket, CreditCard, Calendar, GraduationCap, MapPin } from "lucide-react";
import { routes } from "@/data/mockData";
import { GOVERNORATE_COORDINATES } from "@/data/mockData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Header from "@/components/Header.tsx";
import Footer from "@/components/Footer.tsx";
import { useSiteSettings } from "@/contexts/SiteSettingsProvider";
import LiveMap from "@/components/LiveMap.tsx";

const Tickets = () => {
  const { user, firebaseUser } = useAuth();
  const { settings } = useSiteSettings();
  const [searchParams] = useSearchParams();
  const [selectedRoute, setSelectedRoute] = useState<string>("any");
  const [loading, setLoading] = useState(false);
  const [selectedGovernorate, setSelectedGovernorate] = useState<string>("");
  const [governorateName, setGovernorateName] = useState<string>("");

  // Handle governorate filter from URL parameters
  useEffect(() => {
    const govParam = searchParams.get("governorate");
    if (govParam) {
      setSelectedGovernorate(govParam);
      // Map governorate ID to Arabic name
      const govNameMap: Record<string, string> = {
        "tunis": "تونس",
        "ariana": "أريانة",
        "ben_arous": "بن عروس",
        "manouba": "منوبة",
        "nabeul": "نابل",
        "zaghouan": "زغوان",
        "bizerte": "بنزرت",
        "beja": "باجة",
        "jendouba": "جندوبة",
        "kef": "الكاف",
        "siliana": "سليانة",
        "kairouan": "قيروان",
        "kasserine": "قصرين",
        "sidi_bouzid": "سيدي بوزيد",
        "sousse": "سوسة",
        "monastir": "منستير",
        "mahdia": "المهدية",
        "sfax": "صفاقس",
        "gafsa": "قفصة",
        "tozeur": "توزر",
        "kebili": "قبلي",
        "gabes": "قابس",
        "medenine": "مدنين",
        "tataouine": "تطاوين",
      };
      setGovernorateName(govNameMap[govParam] || "");
    }
  }, [searchParams]);

  const handlePurchase = async (type: "single" | "monthly" | "student") => {
    if (!firebaseUser) {
      toast.error("Please login first");
      return;
    }

    if (!settings) {
      toast.error("Settings not loaded. Please try again.");
      return;
    }

    setLoading(true);
    try {
      const route = selectedRoute !== "any" ? routes.find(r => r.id === selectedRoute) : undefined;
      await purchaseTicket(
        firebaseUser.uid,
        type,
        route?.id,
        route?.number,
        {
          single: settings.singleTicketPrice,
          monthly: settings.monthlySubscriptionPrice,
          student: settings.studentSubscriptionPrice
        }
      );
      const typeLabels = {
        single: "Ticket Simple",
        monthly: "Abonnement Mensuel",
        student: "Abonnement Étudiant"
      };
      toast.success(`${typeLabels[type]} purchased successfully!`);
    } catch (error) {
      console.error("Purchase error:", error);
      toast.error("Failed to purchase ticket");
    } finally {
      setLoading(false);
    }
  };

  if (!settings) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 bg-gradient-to-br from-slate-50 to-slate-100 p-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-slate-500">Loading ticket prices...</p>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Buy Tickets</h1>
            <p className="text-slate-500">Purchase one-time tickets or monthly subscriptions for SmartBus Gabès</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ticket className="w-6 h-6 text-blue-600" />
                  Ticket Simple
                </CardTitle>
                <CardDescription>Valid for 24 hours from purchase</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-4xl font-bold text-slate-900">{settings?.singleTicketPrice ?? 1} DT</div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Select Route (Optional)</label>
                    <Select value={selectedRoute} onValueChange={setSelectedRoute}>
                      <SelectTrigger>
                        <SelectValue placeholder="Any route" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any route</SelectItem>
                        {routes.map(route => (
                          <SelectItem key={route.id} value={route.id}>
                            Route {route.number} - {route.nameFr}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full"
                  onClick={() => handlePurchase("single")}
                  disabled={loading}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  {loading ? "Purchasing..." : "Buy Now"}
                </Button>
              </CardFooter>
            </Card>

            <Card className="hover:shadow-lg transition-shadow border-2 border-blue-500">
              <CardHeader>
                <div className="absolute top-4 right-4 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                  POPULAR
                </div>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-6 h-6 text-blue-600" />
                  Abonnement Mensuel
                </CardTitle>
                <CardDescription>Unlimited rides for 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-4xl font-bold text-blue-600">{settings?.monthlySubscriptionPrice ?? 30} DT</div>
                  <div className="text-sm text-green-600 font-medium">
                    Save money with unlimited rides!
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={() => handlePurchase("monthly")}
                  disabled={loading}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  {loading ? "Purchasing..." : "Subscribe Now"}
                </Button>
              </CardFooter>
            </Card>

            <Card className="hover:shadow-lg transition-shadow border-2 border-emerald-500">
              <CardHeader>
                <div className="absolute top-4 right-4 bg-emerald-500 text-white text-xs px-2 py-1 rounded-full">
                  ÉTUDIANT
                </div>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-6 h-6 text-emerald-600" />
                  Abonnement Étudiant
                </CardTitle>
                <CardDescription>Unlimited rides for 30 days (student only)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-4xl font-bold text-emerald-600">20 DT</div>
                  <div className="text-sm text-emerald-600 font-medium">
                    Special discount for students!
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                  onClick={() => handlePurchase("student")}
                  disabled={loading}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  {loading ? "Purchasing..." : "Subscribe Now"}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>

        {/* Governorate Map Section */}
        {selectedGovernorate && governorateName && (
          <div className="container mx-auto px-4 py-8">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-6 h-6 text-primary" />
                  {governorateName} - خريطة المواقع
                </CardTitle>
                <CardDescription>
                  عرض محطة الحافلات والمسارات المتاحة في {governorateName}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-96 rounded-lg overflow-hidden border">
                  <LiveMap 
                    mode="city" 
                    governorateId={governorateName}
                    filteredRoutes={routes.filter(route => 
                      route.fromAr === governorateName || route.toAr === governorateName
                    )}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Tickets;
