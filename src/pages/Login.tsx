import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthProvider.tsx";
import { useI18n } from "@/i18n/I18nProvider.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import { Bus, Chrome, Mail, Lock, User } from "lucide-react";
import HeroAnimatedBg from "@/components/HeroAnimatedBg.tsx";
import { toast } from "@/components/ui/sonner";

const Login = () => {
  const { login, loginWithEmail, loginAsGuest, isAuthenticated } = useAuth();
  const { t, dir } = useI18n();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      // Clear the manual logout flag on successful login
      localStorage.removeItem('smartbus_manual_logout');
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      // Check if user manually logged out
      const manualLogout = localStorage.getItem('smartbus_manual_logout') === 'true';
      
      // Force account selection if manual logout, otherwise allow auto-login
      await login(manualLogout);
    } catch (error) {
      toast.error("Failed to login with Google");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (!email || !password) {
        toast.error("Please fill in all fields");
        return;
      }
      
      await loginWithEmail(email, password);
      toast.success("Login successful!");
    } catch (error: any) {
      console.error("Email login error:", error);
      let errorMessage = "Failed to login";
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = "User not found";
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = "Incorrect password";
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = "Invalid email address";
      } else if (error.code === 'auth/user-disabled') {
        errorMessage = "Account disabled";
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = "Too many failed attempts. Try again later";
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setLoading(true);
    try {
      await loginAsGuest();
      toast.success("Continuing as guest!");
    } catch (error: any) {
      console.error("Guest login error:", error);
      toast.error("Failed to continue as guest");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = () => {
    // For now, show a toast. In a real app, this would navigate to a registration page
    toast.info("Account creation feature coming soon!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-blue-400 flex items-center justify-center relative overflow-hidden px-4" dir={dir}>
      <HeroAnimatedBg />
      
      <div className="relative z-10 w-full max-w-md">
        <div className="glass rounded-[2rem] p-8 md:p-10 shadow-2xl border-white/20 text-center fade-up">
          <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-8 shadow-glow transition-bounce hover:scale-110">
            <Bus className="w-10 h-10 text-white" strokeWidth={2.5} />
          </div>
          
          <h1 className="text-3xl font-extrabold text-white mb-4">
            Welcome to SmartBus
          </h1>
          <p className="text-white/70 mb-8 leading-relaxed">
            Sign in to access your tickets and manage your travel
          </p>

          {/* Email/Password Form */}
          <form onSubmit={handleEmailLogin} className="space-y-4 mb-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white/80 text-sm font-medium">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-4 h-4" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="pl-10 bg-white/10 border-white/20 text-white placeholder-white/50 focus:border-white/40 focus:ring-2 focus:ring-white/20"
                  disabled={loading}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-white/80 text-sm font-medium">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-4 h-4" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="pl-10 bg-white/10 border-white/20 text-white placeholder-white/50 focus:border-white/40 focus:ring-2 focus:ring-white/20"
                  disabled={loading}
                />
              </div>
            </div>

            <Button 
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-white text-blue-600 hover:bg-white/90 font-bold text-base shadow-lg transition-all active:scale-95"
            >
              <Mail className="w-5 h-5 mr-2" />
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {/* Create Account Link */}
          <div className="mb-6">
            <button
              onClick={handleCreateAccount}
              className="text-white/80 hover:text-white text-sm underline transition-colors"
            >
              Don't have an account? Create one
            </button>
          </div>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/20"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-transparent text-white/60">Or continue with</span>
            </div>
          </div>

          {/* Google Login Button */}
          <Button 
            onClick={handleGoogleLogin}
            disabled={loading}
            variant="outline"
            className="w-full h-12 rounded-xl bg-white/10 border-white/20 text-white hover:bg-white/20 font-medium text-base transition-all active:scale-95 mb-4"
          >
            <Chrome className="w-5 h-5 mr-2" />
            {loading ? "Signing in..." : "Sign in with Google"}
          </Button>

          {/* Continue as Guest Button */}
          <Button 
            onClick={handleGuestLogin}
            disabled={loading}
            variant="ghost"
            className="w-full h-12 rounded-xl text-white/80 hover:text-white hover:bg-white/10 font-medium text-base transition-all active:scale-95"
          >
            <User className="w-5 h-5 mr-2" />
            {loading ? "Loading..." : "Continue as Guest"}
          </Button>

          <p className="mt-8 text-xs text-white/40 italic">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>

      {/* Decorative blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-white/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-white/10 blur-[120px] pointer-events-none" />
    </div>
  );
};

export default Login;
