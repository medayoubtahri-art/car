import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Search, User, CreditCard, Wallet } from "lucide-react";
import Header from "@/components/Header.tsx";
import Footer from "@/components/Footer.tsx";
import { useI18n } from "@/i18n/I18nProvider.tsx";
import { cn } from "@/lib/utils";

interface User {
  id: string;
  username: string;
  email: string;
  wallet: number;
  role: "user" | "admin";
}

const AdminTopup = () => {
  const { t, lang, dir } = useI18n();
  const navigate = useNavigate();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [amount, setAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  
  // Mock user data - in real app this would come from API
  const [users, setUsers] = useState<User[]>([
    { id: "1", username: "user1", email: "user1@example.com", wallet: 50.50, role: "user" },
    { id: "2", username: "user2", email: "user2@example.com", wallet: 25.75, role: "user" },
    { id: "3", username: "user3", email: "user3@example.com", wallet: 100.00, role: "user" },
    { id: "4", username: "admin1", email: "admin1@example.com", wallet: 0.00, role: "admin" },
    { id: "5", username: "user4", email: "user4@example.com", wallet: 75.25, role: "user" },
    { id: "6", username: "user5", email: "user5@example.com", wallet: 12.00, role: "user" },
  ]);

  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleTopUp = async () => {
    if (!selectedUser || !amount || parseFloat(amount) <= 0) {
      return;
    }

    setIsProcessing(true);
    setSuccessMessage("");

    try {
      // Simulate API call - in real app this would call backend
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update user wallet
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user.id === selectedUser.id 
            ? { ...user, wallet: user.wallet + parseFloat(amount) }
            : user
        )
      );

      setSuccessMessage(`Successfully added ${parseFloat(amount).toFixed(2)} TND to ${selectedUser.username}'s wallet`);
      setSelectedUser(null);
      setAmount("");
    } catch (error) {
      console.error("Top-up failed:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBack = () => {
    navigate("/admin");
  };

  return (
    <div className="min-h-screen bg-background" dir={dir}>
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {t("admin.back")}
            </button>
            <h1 className="text-2xl font-bold text-foreground">
              {t("admin.topup.title")}
            </h1>
          </div>
          
          <div className="text-sm text-muted-foreground">
            {t("admin.topup.subtitle")}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* User Selection */}
          <div className="bg-card rounded-xl p-6 border border-border">
            <div className="flex items-center gap-3 mb-6">
              <User className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">
                {t("admin.topup.selectUser")}
              </h2>
            </div>

            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder={t("admin.topup.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={cn(
                  "w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
                  lang === "ar" && "text-right font-ar"
                )}
              />
            </div>

            {/* User List */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredUsers.map(user => (
                <div
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={cn(
                    "p-4 rounded-lg border cursor-pointer transition-all hover:bg-secondary/50",
                    selectedUser?.id === user.id 
                      ? "border-primary bg-primary/10" 
                      : "border-border bg-card"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-foreground">{user.username}</div>
                      <div className="text-sm text-muted-foreground">{user.email}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">{t("admin.topup.wallet")}</div>
                      <div className="font-semibold text-foreground">{user.wallet.toFixed(2)} TND</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top-up Form */}
          <div className="bg-card rounded-xl p-6 border border-border">
            <div className="flex items-center gap-3 mb-6">
              <Wallet className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold text-foreground">
                {t("admin.topup.addFunds")}
              </h2>
            </div>

            {selectedUser ? (
              <div className="space-y-6">
                {/* Selected User Info */}
                <div className="p-4 bg-secondary/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">{t("admin.topup.selectedUser")}</span>
                    <span className="font-medium text-foreground">{selectedUser.username}</span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">{t("admin.topup.currentBalance")}</span>
                    <span className="font-medium text-foreground">{selectedUser.wallet.toFixed(2)} TND</span>
                  </div>
                </div>

                {/* Amount Input */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    {t("admin.topup.amount")}
                  </label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="number"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      step="0.01"
                      min="0.01"
                      className={cn(
                        "w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
                        lang === "ar" && "text-right font-ar"
                      )}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4">
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="flex-1 px-4 py-3 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors"
                  >
                    {t("admin.topup.cancel")}
                  </button>
                  <button
                    onClick={handleTopUp}
                    disabled={isProcessing || !amount || parseFloat(amount) <= 0}
                    className="flex-1 px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
                        {t("admin.topup.processing")}
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        {t("admin.topup.confirm")}
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {t("admin.topup.selectUserFirst")}
                </p>
              </div>
            )}

            {/* Success Message */}
            {successMessage && (
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  <span className="text-green-700 font-medium">{successMessage}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AdminTopup;
