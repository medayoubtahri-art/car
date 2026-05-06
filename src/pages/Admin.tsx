import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthProvider";
import { useSiteSettings } from "@/contexts/SiteSettingsProvider";
import {
  subscribeToAllBuses,
  subscribeToAllSales,
  subscribeToAllRoutes,
  subscribeToUserTickets,
  getAllSales,
  getAllRoutes,
  getSiteSettings,
  addRoute,
  updateRoute,
  deleteRoute,
  issueTicket,
  updateSiteSettings,
} from "@/services/firebase";
import type { LiveBus, Sale, Route, TicketType, UserProfile } from "@/data/mockData";
import { GOVERNORATE_COORDINATES } from "@/data/mockData";
import { Bus, Ticket, TrendingUp, Settings, Plus, Edit, Trash2, User, CreditCard, Shield, MapPin } from "lucide-react";
import { toast } from "@/components/ui/sonner";
import Header from "@/components/Header.tsx";
import Footer from "@/components/Footer.tsx";

const tunisianGovernorates = [
  { fr: "Tunis", ar: "تونس" },
  { fr: "Ariana", ar: "أريانة" },
  { fr: "Ben Arous", ar: "بن عروس" },
  { fr: "Manouba", ar: "منوبة" },
  { fr: "Nabeul", ar: "نابل" },
  { fr: "Zaghouan", ar: "زغوان" },
  { fr: "Bizerte", ar: "بنزرت" },
  { fr: "Béja", ar: "باجة" },
  { fr: "Jendouba", ar: "جندوبة" },
  { fr: "Le Kef", ar: "الكاف" },
  { fr: "Siliana", ar: "سليانة" },
  { fr: "Kairouan", ar: "قيروان" },
  { fr: "Kasserine", ar: "قصرين" },
  { fr: "Sidi Bouzid", ar: "سيدي بوزيد" },
  { fr: "Sousse", ar: "سوسة" },
  { fr: "Monastir", ar: "منستير" },
  { fr: "Mahdia", ar: "المهدية" },
  { fr: "Sfax", ar: "صفاقس" },
  { fr: "Gafsa", ar: "قفصة" },
  { fr: "Tozeur", ar: "توزر" },
  { fr: "Kebili", ar: "قبلي" },
  { fr: "Gabès", ar: "قابس" },
  { fr: "Medenine", ar: "مدنين" },
  { fr: "Tataouine", ar: "تطاوين" },
];

const Admin = () => {
  const { user, logout, firebaseUser } = useAuth();
  const { settings, loading: settingsLoading, updateSiteSettings: updateSettings } = useSiteSettings();

  const [buses, setBuses] = useState<LiveBus[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [activeTab, setActiveTab] = useState("dashboard");

  const [routeDialogOpen, setRouteDialogOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState<Route | null>(null);
  const [newRoute, setNewRoute] = useState<Partial<Route>>({
    number: "",
    nameAr: "",
    nameFr: "",
    color: "205 85% 45%",
    fromAr: "",
    fromFr: "",
    toAr: "",
    toFr: "",
    frequencyMin: 10,
    activeBuses: 5,
    isInterCity: false,
    isActive: true,
  });

  const [ticketDialogOpen, setTicketDialogOpen] = useState(false);
  const [issuingTicket, setIssuingTicket] = useState({
    userId: "",
    type: "single" as TicketType,
    routeId: "any",
  });

  const [walletTransfer, setWalletTransfer] = useState({
    userGmail: "",
    numericId: "",
    amount: "",
    notes: "",
  });

  // State for map centering in route creation
  const [selectedFromCoords, setSelectedFromCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedToCoords, setSelectedToCoords] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    // Keep real-time for buses (live data)
    const unsubscribeBuses = subscribeToAllBuses((allBuses) => {
      setBuses(allBuses);
    });

    // Use getDocs for sales and routes (non-real-time data)
    const loadSalesAndRoutes = async () => {
      try {
        const [salesData, routesData] = await Promise.all([
          getAllSales(20), // Limit to 20 recent sales
          getAllRoutes(20)  // Limit to 20 routes
        ]);
        setSales(salesData);
        setRoutes(routesData);
      } catch (error) {
        console.error("Error loading sales and routes:", error);
        toast.error("Failed to load data");
      }
    };

    loadSalesAndRoutes();

    return () => {
      unsubscribeBuses();
    };
  }, []);

  const handleSaveRoute = async () => {
    try {
      if (editingRoute) {
        await updateRoute(editingRoute.id, newRoute);
        toast.success("Route updated successfully!");
      } else {
        await addRoute(newRoute as Omit<Route, "id" | "createdAt" | "updatedAt">);
        toast.success("Route added successfully!");
      }
      setRouteDialogOpen(false);
      resetRouteForm();
      // Refresh routes data
      refreshSalesAndRoutes();
    } catch (error) {
      console.error("Route save error:", error);
      toast.error("Failed to save route");
    }
  };

  const handleDeleteRoute = async (routeId: string) => {
    if (confirm("Are you sure you want to delete this route?")) {
      try {
        await deleteRoute(routeId);
        toast.success("Route deleted successfully!");
        // Refresh routes data
        refreshSalesAndRoutes();
      } catch (error) {
        console.error("Delete route error:", error);
        toast.error("Failed to delete route");
      }
    }
  };

  const handleIssueTicket = async () => {
    if (!firebaseUser) return;
    try {
      const routeId = issuingTicket.routeId !== "any" ? issuingTicket.routeId : undefined;
      await issueTicket(
        issuingTicket.userId,
        issuingTicket.type,
        firebaseUser.uid,
        routeId,
        routeId ? routes.find(r => r.id === routeId)?.number : undefined
      );
      toast.success("Ticket issued successfully!");
      setTicketDialogOpen(false);
      setIssuingTicket({ userId: "", type: "single", routeId: "any" });
      // Refresh sales data
      refreshSalesAndRoutes();
    } catch (error) {
      console.error("Issue ticket error:", error);
      toast.error("Failed to issue ticket");
    }
  };

  const resetRouteForm = () => {
    setNewRoute({
      number: "",
      nameAr: "",
      nameFr: "",
      color: "205 85% 45%",
      fromAr: "",
      fromFr: "",
      toAr: "",
      toFr: "",
      frequencyMin: 10,
      activeBuses: 5,
      isInterCity: false,
      isActive: true,
    });
    setEditingRoute(null);
  };

  const refreshSalesAndRoutes = async () => {
    try {
      const [salesData, routesData] = await Promise.all([
        getAllSales(20),
        getAllRoutes(20)
      ]);
      setSales(salesData);
      setRoutes(routesData);
      toast.success("Data refreshed successfully!");
    } catch (error) {
      console.error("Error refreshing data:", error);
      toast.error("Failed to refresh data");
    }
  };

  const handleEditRoute = (route: Route) => {
    setEditingRoute(route);
    setNewRoute(route);
    setRouteDialogOpen(true);
  };

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.price, 0);
  const totalTickets = sales.length;
  const singleTickets = sales.filter(s => s.type === "single").length;
  const monthlySubscriptions = sales.filter(s => s.type === "monthly").length;

  const handleSendBalance = async () => {
    if (!walletTransfer.userGmail && !walletTransfer.numericId) {
      toast.error("الرجاء إدخال Gmail أو الرقم التعريفي");
      return;
    }
    
    if (!walletTransfer.amount || parseFloat(walletTransfer.amount) <= 0) {
      toast.error("الرجاء إدخال مبلغ صحيح");
      return;
    }

    try {
      // Find user by Gmail or Numeric ID
      let targetUser = users.find(u => 
        u.email === walletTransfer.userGmail || 
        u.id?.slice(0, 6) === walletTransfer.numericId ||
        u.id === walletTransfer.numericId
      );

      if (!targetUser) {
        toast.error("لم يتم العثور على المستخدم");
        return;
      }

      // Update user's wallet_balance in Firestore
      const { doc, updateDoc, getDoc, setDoc } = await import("firebase/firestore");
      const { db } = await import("@/services/firebase");
      
      const userRef = doc(db, "users", targetUser.id);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const currentBalance = userDoc.data()?.wallet_balance || 0;
        const newBalance = currentBalance + parseFloat(walletTransfer.amount);
        
        await updateDoc(userRef, {
          wallet_balance: newBalance,
          last_wallet_update: new Date(),
          wallet_update_notes: walletTransfer.notes || `Added ${walletTransfer.amount} TND by admin`
        });
        
        toast.success(`تم إرسال ${walletTransfer.amount} د.ت إلى ${targetUser.name || targetUser.email}`);
        
        // Reset form
        setWalletTransfer({
          userGmail: "",
          userId: "",
          amount: "",
          notes: "",
        });
      } else {
        toast.error("لم يتم العثور على بيانات المستخدم");
      }
    } catch (error) {
      console.error("Error sending balance:", error);
      toast.error("فشل إرسال الرصيد");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                <Shield className="w-8 h-8 text-blue-600" />
                لوحة التحكم
              </h1>
              <p className="text-slate-500 mt-1">مرحباً بعودتك، {user?.name}</p>
            </div>
            <Button onClick={logout}>تسجيل الخروج</Button>
          </div>

          <Tabs defaultValue="dashboard" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="dashboard" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                لوحة التحكم
              </TabsTrigger>
              <TabsTrigger value="routes" className="flex items-center gap-2">
                <Bus className="w-4 h-4" />
                المسارات
              </TabsTrigger>
              <TabsTrigger value="tickets" className="flex items-center gap-2">
                <Ticket className="w-4 h-4" />
                التذاكر
              </TabsTrigger>
              <TabsTrigger value="wallet" className="flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                المحفظة
              </TabsTrigger>
              <TabsTrigger value="sales" className="flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                المبيعات
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                الإعدادات
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-slate-500">إجمالي الدخل</CardTitle>
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{totalRevenue.toFixed(2)} د.ت</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-slate-500">إجمالي التذاكر المباعة</CardTitle>
                    <Ticket className="h-4 w-4 text-blue-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{totalTickets}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-slate-500">تذاكر واحدة</CardTitle>
                    <Ticket className="h-4 w-4 text-purple-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{singleTickets}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-slate-500">الاشتراكات الشهرية</CardTitle>
                    <Ticket className="h-4 w-4 text-orange-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{monthlySubscriptions}</div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>أحدث المبيعات</CardTitle>
                    <CardDescription>آخر 10 عمليات بيع للتذاكر</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableCell>النوع</TableCell>
                            <TableCell>السعر</TableCell>
                            <TableCell>التاريخ</TableCell>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {sales.slice(-10).reverse().map((sale) => (
                            <TableRow key={sale.id}>
                              <TableCell>
                                {sale.type === "single" ? "مرة واحدة" : "شهري"}
                              </TableCell>
                              <TableCell>{sale.price.toFixed(2)} د.ت</TableCell>
                              <TableCell>{sale.purchaseDate.toLocaleString()}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>المسارات النشطة</CardTitle>
                    <CardDescription>جميع مسارات الحافلات النشطة</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableCell>الرقم</TableCell>
                            <TableCell>الاسم</TableCell>
                            <TableCell>الحافلات النشطة</TableCell>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {routes.filter(r => r.isActive).map((route) => (
                            <TableRow key={route.id}>
                              <TableCell className="font-medium">{route.number}</TableCell>
                              <TableCell>{route.nameFr}</TableCell>
                              <TableCell>{route.activeBuses}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="routes" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>إدارة المسارات</CardTitle>
                    <CardDescription>إضافة أو تعديل أو حذف مسارات الحافلات</CardDescription>
                  </div>
                  <Dialog open={routeDialogOpen} onOpenChange={(open) => {
                    setRouteDialogOpen(open);
                    if (!open) resetRouteForm();
                  }}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="w-4 h-4 mr-2" />
                        إضافة مسار
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-[90vw] md:max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>{editingRoute ? "تعديل المسار" : "إضافة مسار جديد"}</DialogTitle>
                        <DialogDescription>
                          {editingRoute ? "تحديث تفاصيل المسار أدناه" : "إنشاء مسار حافلة جديد"}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="routeNumber">رقم المسار</Label>
                          <Input
                            id="routeNumber"
                            value={newRoute.number}
                            onChange={(e) => setNewRoute({ ...newRoute, number: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="routeColor">اللون (HSL)</Label>
                          <Input
                            id="routeColor"
                            value={newRoute.color}
                            onChange={(e) => setNewRoute({ ...newRoute, color: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="nameFr">الاسم (بالفرنسية)</Label>
                          <Input
                            id="nameFr"
                            value={newRoute.nameFr}
                            onChange={(e) => setNewRoute({ ...newRoute, nameFr: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="nameAr">الاسم (بالعربية)</Label>
                          <Input
                            id="nameAr"
                            value={newRoute.nameAr}
                            onChange={(e) => setNewRoute({ ...newRoute, nameAr: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="fromGov">من (الولاية)</Label>
                          <Select
                            value={newRoute.fromFr || ""}
                            onValueChange={(value) => {
                              const gov = tunisianGovernorates.find(g => g.fr === value);
                              if (gov) {
                                setNewRoute({ 
                                  ...newRoute, 
                                  fromFr: gov.fr,
                                  fromAr: gov.ar
                                });
                                // Set coordinates for map centering
                                const coords = GOVERNORATE_COORDINATES[gov.ar];
                                if (coords) {
                                  setSelectedFromCoords(coords);
                                }
                              }
                            }}
                          >
                            <SelectTrigger id="fromGov">
                              <SelectValue placeholder="اختر الولاية" />
                            </SelectTrigger>
                            <SelectContent>
                              {tunisianGovernorates.map((gov, index) => (
                                <SelectItem key={`from-${index}`} value={gov.fr}>
                                  {gov.ar}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="toGov">إلى (الولاية)</Label>
                          <Select
                            value={newRoute.toFr || ""}
                            onValueChange={(value) => {
                              const gov = tunisianGovernorates.find(g => g.fr === value);
                              if (gov) {
                                setNewRoute({ 
                                  ...newRoute, 
                                  toFr: gov.fr,
                                  toAr: gov.ar
                                });
                                // Set coordinates for map centering
                                const coords = GOVERNORATE_COORDINATES[gov.ar];
                                if (coords) {
                                  setSelectedToCoords(coords);
                                }
                              }
                            }}
                          >
                            <SelectTrigger id="toGov">
                              <SelectValue placeholder="اختر الولاية" />
                            </SelectTrigger>
                            <SelectContent>
                              {tunisianGovernorates.map((gov, index) => (
                                <SelectItem key={`to-${index}`} value={gov.fr}>
                                  {gov.ar}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="frequency">التكرار (دقائق)</Label>
                          <Input
                            id="frequency"
                            type="number"
                            value={newRoute.frequencyMin}
                            onChange={(e) => setNewRoute({ ...newRoute, frequencyMin: parseInt(e.target.value) })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="activeBuses">الحافلات النشطة</Label>
                          <Input
                            id="activeBuses"
                            type="number"
                            value={newRoute.activeBuses}
                            onChange={(e) => setNewRoute({ ...newRoute, activeBuses: parseInt(e.target.value) })}
                          />
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="isInterCity"
                            checked={newRoute.isInterCity}
                            onCheckedChange={(checked) => setNewRoute({ ...newRoute, isInterCity: checked })}
                          />
                          <Label htmlFor="isInterCity">مسار بين المدن</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="isActive"
                            checked={newRoute.isActive}
                            onCheckedChange={(checked) => setNewRoute({ ...newRoute, isActive: checked })}
                          />
                          <Label htmlFor="isActive">المسار نشط</Label>
                        </div>
                      </div>
                      
                      {/* Map Preview Section */}
                      <div className="border-t pt-4">
                        <div className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          معاينة موقع المسار
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div className="p-3 bg-muted/50 rounded-lg border">
                            <div className="font-medium text-muted-foreground mb-1">من:</div>
                            <div className="text-foreground">
                              {selectedFromCoords ? (
                                <>
                                  <div>{newRoute.fromAr || "غير محدد"}</div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    الإحداثيات: {selectedFromCoords.lat.toFixed(4)}, {selectedFromCoords.lng.toFixed(4)}
                                  </div>
                                </>
                              ) : (
                                <span className="text-muted-foreground">اختر ولاية المصدر</span>
                              )}
                            </div>
                          </div>
                          <div className="p-3 bg-muted/50 rounded-lg border">
                            <div className="font-medium text-muted-foreground mb-1">إلى:</div>
                            <div className="text-foreground">
                              {selectedToCoords ? (
                                <>
                                  <div>{newRoute.toAr || "غير محدد"}</div>
                                  <div className="text-xs text-muted-foreground mt-1">
                                    الإحداثيات: {selectedToCoords.lat.toFixed(4)}, {selectedToCoords.lng.toFixed(4)}
                                  </div>
                                </>
                              ) : (
                                <span className="text-muted-foreground">اختر ولاية الوجهة</span>
                              )}
                            </div>
                          </div>
                        </div>
                        {selectedFromCoords && selectedToCoords && (
                          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                            <div className="text-sm text-blue-800 dark:text-blue-200">
                              ✓ تم تحديد إحداثيات المسار بنجاح
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setRouteDialogOpen(false)}>
                          إلغاء
                        </Button>
                        <Button onClick={handleSaveRoute}>
                          {editingRoute ? "تحديث المسار" : "حفظ المسار"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableCell>الرقم</TableCell>
                          <TableCell>الاسم (بالفرنسية)</TableCell>
                          <TableCell>الاسم (بالعربية)</TableCell>
                          <TableCell>الحافلات النشطة</TableCell>
                          <TableCell>الحالة</TableCell>
                          <TableCell>الإجراءات</TableCell>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {routes.map((route) => (
                          <TableRow key={route.id}>
                            <TableCell className="font-medium">{route.number}</TableCell>
                            <TableCell>{route.nameFr}</TableCell>
                            <TableCell>{route.nameAr}</TableCell>
                            <TableCell>{route.activeBuses}</TableCell>
                            <TableCell>
                              {route.isActive ? (
                                <span className="text-green-600 font-medium">نشط</span>
                              ) : (
                                <span className="text-red-600 font-medium">غير نشط</span>
                              )}
                            </TableCell>
                            <TableCell className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditRoute(route)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteRoute(route.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tickets" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>إصدار التذاكر</CardTitle>
                      <CardDescription>إصدار تذاكر رقمية واشتراكات للمستخدمين</CardDescription>
                    </div>
                    <Dialog open={ticketDialogOpen} onOpenChange={setTicketDialogOpen}>
                      <DialogTrigger asChild>
                        <Button>
                          <Plus className="w-4 h-4 mr-2" />
                          إصدار تذكرة
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-[90vw] md:max-w-lg max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>إصدار تذكرة جديدة</DialogTitle>
                          <DialogDescription>
                            إنشاء تذكرة أو اشتراك جديد للمستخدم
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="userId">معرف المستخدم</Label>
                            <Input
                              id="userId"
                              value={issuingTicket.userId}
                              onChange={(e) => setIssuingTicket({ ...issuingTicket, userId: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="ticketType">نوع التذكرة</Label>
                            <Select
                              value={issuingTicket.type}
                              onValueChange={(value: TicketType) => 
                                setIssuingTicket({ ...issuingTicket, type: value })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="single">تذكرة واحدة ({settings?.singleTicketPrice || 1} د.ت)</SelectItem>
                                <SelectItem value="monthly">اشتراك شهري ({settings?.monthlySubscriptionPrice || 30} د.ت)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="routeId">المسار (اختياري)</Label>
                            <Select
                              value={issuingTicket.routeId}
                              onValueChange={(value) => 
                                setIssuingTicket({ ...issuingTicket, routeId: value })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="أي مسار" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="any">أي مسار</SelectItem>
                                {routes.map((route) => (
                                  <SelectItem key={route.id} value={route.id}>
                                    مسار {route.number} - {route.nameFr}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setTicketDialogOpen(false)}>
                            إلغاء
                          </Button>
                          <Button onClick={handleIssueTicket}>
                            إصدار التذكرة
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-500 mb-4">
                      استخدم النموذج أعلاه لإصدار تذاكر للمستخدمين. ستحتاج إلى معرف Firebase الخاص بالمستخدم.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>إدارة أسعار التذاكر</CardTitle>
                    <CardDescription>تحديث أسعار التذاكر والاشتراكات</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="singleTicketPrice">سعر التذكرة الواحدة (د.ت)</Label>
                      <Input
                        id="singleTicketPrice"
                        type="number"
                        step="0.01"
                        value={settings?.singleTicketPrice || 1}
                        onChange={(e) => updateSettings({ singleTicketPrice: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="monthlySubscriptionPrice">سعر الاشتراك الشهري (د.ت)</Label>
                      <Input
                        id="monthlySubscriptionPrice"
                        type="number"
                        step="0.01"
                        value={settings?.monthlySubscriptionPrice || 30}
                        onChange={(e) => updateSettings({ monthlySubscriptionPrice: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="studentSubscriptionPrice">سعر اشتراك الطلاب (د.ت)</Label>
                      <Input
                        id="studentSubscriptionPrice"
                        type="number"
                        step="0.01"
                        value={settings?.studentSubscriptionPrice || 20}
                        onChange={(e) => updateSettings({ studentSubscriptionPrice: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div className="pt-4">
                      <Button 
                        onClick={() => {
                          toast.success("تم تحديث أسعار التذاكر بنجاح!");
                        }}
                        className="w-full"
                      >
                        تحديث الأسعار
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="sales" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>سجل المبيعات</CardTitle>
                  <CardDescription>عرض جميع مبيعات التذاكر</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableCell>معرف البيع</TableCell>
                          <TableCell>معرف المستخدم</TableCell>
                          <TableCell>نوع التذكرة</TableCell>
                          <TableCell>السعر</TableCell>
                          <TableCell>تاريخ الشراء</TableCell>
                          {sales.some(s => s.soldBy) && <TableCell>باع بواسطة</TableCell>}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sales.map((sale) => (
                          <TableRow key={sale.id}>
                            <TableCell className="font-medium">{sale.id}</TableCell>
                            <TableCell>{sale.userId.slice(0, 8)}...</TableCell>
                            <TableCell>
                              {sale.type === "single" ? "تذكرة واحدة" : "اشتراك شهري"}
                            </TableCell>
                            <TableCell>{sale.price.toFixed(2)} د.ت</TableCell>
                            <TableCell>{sale.purchaseDate.toLocaleString()}</TableCell>
                            {sales.some(s => s.soldBy) && (
                              <TableCell>{sale.soldBy ? `${sale.soldBy.slice(0, 8)}...` : "-"}</TableCell>
                            )}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>إعدادات الموقع</CardTitle>
                  <CardDescription>إدارة إعدادات التطبيق (تحديثات فورية)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="appName">اسم التطبيق</Label>
                      <Input
                        id="appName"
                        value={settings?.appName || "SmartBus Gabès"}
                        onChange={(e) => updateSettings({ appName: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="theme">السمة</Label>
                      <Select
                        value={settings?.theme || "system"}
                        onValueChange={(value: any) => updateSettings({ theme: value })}
                      >
                        <SelectTrigger id="theme">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">فاتح</SelectItem>
                          <SelectItem value="dark">داكن</SelectItem>
                          <SelectItem value="system">النظام</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between space-x-2">
                      <div>
                        <Label htmlFor="devoEnabled">وضع المطور</Label>
                        <p className="text-sm text-slate-500">تمكين ميزات المطور</p>
                      </div>
                      <Switch
                        id="devoEnabled"
                        checked={settings?.devoEnabled || false}
                        onCheckedChange={(checked) => updateSettings({ devoEnabled: checked })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="primaryColor">اللون الأساسي (HSL)</Label>
                      <Input
                        id="primaryColor"
                        value={settings?.primaryColor || "205 85% 45%"}
                        onChange={(e) => updateSettings({ primaryColor: e.target.value })}
                      />
                    </div>
                  </div>
                  
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-4">إدارة الأسعار</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="singlePrice">سعر التذكرة الواحدة (د.ت)</Label>
                        <Input
                          id="singlePrice"
                          type="number"
                          step="0.01"
                          value={settings?.singleTicketPrice || 1}
                          onChange={(e) => updateSettings({ singleTicketPrice: parseFloat(e.target.value) })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="monthlyPrice">سعر الاشتراك الشهري (د.ت)</Label>
                        <Input
                          id="monthlyPrice"
                          type="number"
                          step="0.01"
                          value={settings?.monthlySubscriptionPrice || 30}
                          onChange={(e) => updateSettings({ monthlySubscriptionPrice: parseFloat(e.target.value) })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="studentPrice">سعر اشتراك الطلاب (د.ت)</Label>
                        <Input
                          id="studentPrice"
                          type="number"
                          step="0.01"
                          value={settings?.studentSubscriptionPrice || 20}
                          onChange={(e) => updateSettings({ studentSubscriptionPrice: parseFloat(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="border-t pt-6">
                    <Button 
                      onClick={() => {
                        toast.success("تم تطبيق الإعدادات بنجاح!");
                      }}
                      className="w-full"
                    >
                      تطبيق التغييرات
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="wallet" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    إرسال رصيد
                  </CardTitle>
                  <CardDescription>
                    إرسال رصيد إلى حساب المستخدم عبر Gmail أو معرف المستخدم
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="userGmail">Gmail المستخدم</Label>
                        <Input
                          id="userGmail"
                          type="email"
                          placeholder="user@example.com"
                          value={walletTransfer.userGmail}
                          onChange={(e) => setWalletTransfer({ ...walletTransfer, userGmail: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="numericId">الرقم التعريفي</Label>
                        <Input
                          id="numericId"
                          placeholder="8372"
                          value={walletTransfer.numericId}
                          onChange={(e) => setWalletTransfer({ ...walletTransfer, numericId: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="amount">المبلغ (د.ت)</Label>
                        <Input
                          id="amount"
                          type="number"
                          placeholder="0.00"
                          step="0.01"
                          min="0.01"
                          value={walletTransfer.amount}
                          onChange={(e) => setWalletTransfer({ ...walletTransfer, amount: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="notes">ملاحظات (اختياري)</Label>
                        <Input
                          id="notes"
                          placeholder="إضافة رصيد يدوي"
                          value={walletTransfer.notes}
                          onChange={(e) => setWalletTransfer({ ...walletTransfer, notes: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="text-sm text-muted-foreground">
                      سيتم تحديث رصيد المستخدم في Firestore
                    </div>
                    <Button 
                      onClick={handleSendBalance}
                      disabled={!walletTransfer.userGmail && !walletTransfer.userId || !walletTransfer.amount || parseFloat(walletTransfer.amount) <= 0}
                      className="flex items-center gap-2"
                    >
                      <CreditCard className="w-4 h-4" />
                      إرسال الرصيد
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Admin;
