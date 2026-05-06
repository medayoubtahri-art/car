import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, Bus, Instagram, Leaf, MapPin, Moon, Sun, User, LogOut, Star, UserCircle, QrCode } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Switch } from "@/components/ui/switch.tsx";
import { useEcoMode } from "@/contexts/EcoModeProvider.tsx";
import { useTheme } from "@/contexts/ThemeProvider.tsx";
import { useAuth } from "@/contexts/AuthProvider.tsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog.tsx";
import QRScanner from "./QRScanner";
import DigitalTicket from "./DigitalTicket";
import { scanToPay } from "@/services/firebase";
import { toast } from "@/components/ui/sonner";
import { useState } from "react";
import type { Ticket } from "@/data/mockData";

const Header = () => {
  const { t, lang, setLang, dir } = useI18n();
  const { eco, toggle, savedKB } = useEcoMode();
  const { theme, toggleTheme } = useTheme();
  const { user, logout, isAdmin, firebaseUser, userProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [showScanner, setShowScanner] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [showTicket, setShowTicket] = useState(false);
  const [scannedData, setScannedData] = useState<any>(null);
  const [currentTicket, setCurrentTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(false);

  const isLanding = location.pathname === "/";
  const instagramUrl = import.meta.env.VITE_INSTAGRAM_URL || "https://www.instagram.com/_maxim_09";

  const savedLabel =
    savedKB > 1024 ? `${(savedKB / 1024).toFixed(1)} MB` : `${Math.round(savedKB)} KB`;

  const handleScanQR = () => {
    if (!firebaseUser) {
      toast.error("Please login first");
      return;
    }
    setShowScanner(true);
  };

  const handleQRCodeScanned = (data: string) => {
    try {
      const parsed = JSON.parse(data);
      if (parsed.busId && parsed.price) {
        setScannedData(parsed);
        setShowScanner(false);
        setShowPaymentDialog(true);
      } else {
        toast.error("Invalid QR code");
      }
    } catch (e) {
      toast.error("Invalid QR code format");
    }
  };

  const handleConfirmPayment = async () => {
    if (!firebaseUser || !scannedData) return;
    
    setLoading(true);
    try {
      const ticket = await scanToPay(
        firebaseUser.uid,
        scannedData.busId,
        scannedData.price
      );
      
      setCurrentTicket({
        id: ticket.ticketId,
        userId: ticket.userId,
        type: ticket.type,
        price: ticket.price,
        purchaseDate: new Date(),
        validUntil: new Date(ticket.validUntil),
        isUsed: false
      });
      
      setShowPaymentDialog(false);
      setShowTicket(true);
      toast.success("Payment successful!");
    } catch (error: any) {
      console.error("Payment error:", error);
      toast.error(error.message || "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 glass border-b border-border/40" dir={dir}>
      <div className="container mx-auto px-4 h-16 flex items-center gap-3 md:gap-4 overflow-x-hidden">
        {!isLanding && (
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 px-3 py-2 rounded-xl glass border border-white/20 text-foreground hover:bg-white/10 transition-smooth group"
            aria-label={t("nav.back")}
          >
            <ArrowLeft className={`w-4 h-4 transition-transform group-hover:-translate-x-1 ${dir === "rtl" ? "rotate-180 group-hover:translate-x-1" : ""}`} />
            <span className="text-sm font-bold hidden sm:inline">{t("nav.back")}</span>
          </button>
        )}

        <button 
          onClick={() => navigate("/")} 
          className="flex shrink-0 items-center gap-2.5 group min-w-0 bg-transparent border-none p-0 cursor-pointer"
        >
          <div className="relative w-10 h-10 rounded-xl bg-gradient-hero flex items-center justify-center shadow-glow transition-bounce group-hover:scale-110">
            <Bus className="w-5 h-5 text-white" strokeWidth={2.5} />
            <span className="absolute -top-0.5 -end-0.5 w-2.5 h-2.5 bg-accent rounded-full pulse-live" />
          </div>
          <div className="leading-tight text-start">
            <div className="font-bold text-base text-foreground">{t("app.name")}</div>
            <div className="text-[10px] text-muted-foreground hidden sm:block">{t("app.tagline")}</div>
          </div>
        </button>

        <nav className="hidden md:flex flex-1 items-center justify-center gap-1 min-w-0 text-sm font-medium">
          {!isLanding && (
            <>
              <a
                href="#map"
                className="shrink-0 whitespace-nowrap rounded-lg px-3 py-2 transition-smooth text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                {t("nav.live")}
              </a>
              <a
                href="#routes"
                className="shrink-0 whitespace-nowrap rounded-lg px-3 py-2 transition-smooth text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                {t("nav.routes")}
              </a>
            </>
          )}
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="shrink-0 inline-flex items-center justify-center rounded-lg px-3 py-2 transition-smooth text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Instagram className="size-4 shrink-0" strokeWidth={2} aria-hidden />
          </a>
          {isLanding && (
            <button
              onClick={() => navigate("/dashboard")}
              className="shrink-0 whitespace-nowrap flex items-center gap-2 rounded-lg px-3 py-2 transition-smooth text-primary hover:bg-primary/10 font-bold"
            >
              <MapPin className="w-4 h-4" />
              Gabès
            </button>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {!isLanding && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleScanQR}
              className="hidden sm:flex gap-2 rounded-full"
            >
              <QrCode className="w-4 h-4" />
              Scan QR
            </Button>
          )}
          {!isLanding && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleScanQR}
              className="sm:hidden p-2 rounded-full"
            >
              <QrCode className="w-4 h-4" />
            </Button>
          )}
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="md:hidden flex shrink-0 items-center justify-center w-9 h-9 rounded-full bg-secondary text-muted-foreground hover:text-foreground transition-smooth"
          >
            <Instagram className="w-4 h-4" strokeWidth={2} />
          </a>
          {/* Eco-Mode toggle */}
          <div
            role="button"
            tabIndex={0}
            onClick={toggle}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggle();
              }
            }}
            title={t("eco.toggle")}
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-full border transition-smooth cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              eco
                ? "bg-success/15 border-success/40 text-success"
                : "bg-secondary border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Leaf className={`w-3.5 h-3.5 ${eco ? "text-success" : ""}`} />
            <Switch 
              checked={eco} 
              onCheckedChange={toggle} 
              className="scale-75 -mx-1 pointer-events-none" 
              tabIndex={-1}
              dir={dir}
            />
            {eco && savedKB > 0 && (
              <span className="hidden sm:inline text-[10px] font-bold tabular-nums" dir="ltr">
                −{savedLabel}
              </span>
            )}
          </div>

          <div className="flex items-center bg-secondary rounded-full p-1 text-xs font-semibold">
            <button
              onClick={() => setLang("ar")}
              className={`px-3 py-1.5 rounded-full transition-smooth ${lang === "ar" ? "bg-primary text-primary-foreground shadow-soft" : "text-muted-foreground hover:text-foreground"}`}
            >
              ع
            </button>
            <button
              onClick={() => setLang("fr")}
              className={`px-3 py-1.5 rounded-full transition-smooth ${lang === "fr" ? "bg-primary text-primary-foreground shadow-soft" : "text-muted-foreground hover:text-foreground"}`}
            >
              FR
            </button>
          </div>

          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-muted-foreground hover:text-foreground transition-smooth"
            aria-label={theme === "dark" ? "Light Mode" : "Dark Mode"}
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <DropdownMenu dir={dir}>
            <DropdownMenuTrigger asChild>
              <Button size="sm" className="bg-gradient-hero hover:opacity-90 shadow-soft gap-2 rounded-full px-4">
                <UserCircle className="w-4 h-4" />
                <span className="hidden sm:inline">{t("nav.signin")}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 glass rounded-2xl border-white/20 p-2 mt-2">
              <DropdownMenuLabel className="p-3">
                <div className="flex items-center gap-3">
                  <img src={user?.picture} alt={user?.name} className="w-10 h-10 rounded-full border-2 border-primary/20" />
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-foreground truncate">{user?.name}</span>
                    <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
                    <span className="text-xs text-primary font-medium">ID: {firebaseUser?.uid?.slice(0, 6) || "000000"}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem 
                onClick={() => navigate("/profile")}
                className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-white/10 transition-smooth"
              >
                <User className="w-4 h-4 text-primary" />
                <span className="font-medium">{t("menu.profile")}</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => navigate("/tickets")}
                className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-white/10 transition-smooth"
              >
                <Star className="w-4 h-4 text-accent" />
                <span className="font-medium">Tickets</span>
              </DropdownMenuItem>
              {isAdmin && (
                <DropdownMenuItem 
                  onClick={() => navigate("/admin")}
                  className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-white/10 transition-smooth"
                >
                  <Bus className="w-4 h-4 text-primary" />
                  <span className="font-medium">Admin Dashboard</span>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem 
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-red-500/10 text-red-500 transition-smooth"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-bold">{t("menu.logout")}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      {showScanner && (
        <QRScanner
          onScan={handleQRCodeScanned}
          onClose={() => setShowScanner(false)}
        />
      )}

      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Payment</DialogTitle>
            <DialogDescription>
              You are about to pay for your bus ride using Mobile Balance (Puce).
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Bus ID</span>
              <span className="font-semibold">{scannedData?.busId}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Amount</span>
              <span className="text-2xl font-bold text-blue-600">{scannedData?.price} DT</span>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setShowPaymentDialog(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={handleConfirmPayment}
              disabled={loading}
            >
              {loading ? "Processing..." : "Pay Now"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {showTicket && currentTicket && (
        <DigitalTicket
          ticketId={currentTicket.id}
          type={currentTicket.type}
          price={currentTicket.price}
          purchaseDate={currentTicket.purchaseDate}
          validUntil={currentTicket.validUntil}
          isUsed={currentTicket.isUsed}
          onClose={() => setShowTicket(false)}
        />
      )}
    </header>
  );
};

export default Header;
