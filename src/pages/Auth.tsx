import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Tractor, User, Gift } from "lucide-react";
import { signupFeedback } from "@/lib/signup-feedback";


const PHONE_RE = /^\+?998\d{9}$/;

const Auth = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [signupNotice, setSignupNotice] = useState<ReturnType<typeof signupFeedback> | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [userType, setUserType] = useState<"buyer" | "farmer">("buyer");

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) {
      const code = ref.toUpperCase().trim();
      setReferralCode(code);
      localStorage.setItem("pending_referral", code);
    } else {
      const stored = localStorage.getItem("pending_referral");
      if (stored) setReferralCode(stored);
    }
  }, [searchParams]);

  const normalizePhone = (v: string) => v.replace(/[\s()-]/g, "");

  const authErrorMessage = (error: unknown) => {
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
    if (code === "invalid_credentials") return "Email yoki parol noto'g'ri. Ma'lumotlarni tekshiring. Emailingizni hali tasdiqlamagan bo'lsangiz, tasdiqlash xatini qayta yuboring.";
    if (code === "email_not_confirmed") return "Emailingiz hali tasdiqlanmagan. Pochtangizdagi tasdiqlash havolasini oching yoki xatni qayta yuboring.";
    if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit") return "Juda ko'p urinish bo'ldi. Biroz kutib, qayta urinib ko'ring.";
    if (code === "user_already_exists") return "Bu email bilan hisob mavjud. Kirish bo'limidan foydalaning.";
    if (code === "weak_password") return "Kuchliroq parol tanlang. Harflar, raqamlar va belgilarni ishlating.";
    return "Amalni bajarib bo'lmadi. Internet aloqasini tekshiring va qayta urinib ko'ring.";
  };

  const resendConfirmation = async () => {
    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast({ title: "Emailni kiriting", description: "Tasdiqlash xati uchun email manzilingizni to'g'ri kiriting.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resend({ type: "signup", email: cleanEmail, options: { emailRedirectTo: `${window.location.origin}/auth` } });
      if (error) throw error;
      toast({ title: "Pochtangizni tekshiring", description: "Agar hisob tasdiqlashni kutayotgan bo'lsa, havola yuboriladi. Spam papkasini ham tekshiring." });
    } catch (error: unknown) {
      toast({ title: "Xatolik", description: authErrorMessage(error), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent, isFarmer: boolean = false) => {
    e.preventDefault();

    const cleanPhone = normalizePhone(phone);
    if (!PHONE_RE.test(cleanPhone)) {
      toast({
        title: "Telefon raqam noto'g'ri",
        description: "Raqamni +998XXXXXXXXX formatida kiriting",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            full_name: fullName,
            phone: cleanPhone,
            referral_code: referralCode || undefined,
          },
        },
      });

      if (error) throw error;

      const feedback = signupFeedback(data);
      setSignupNotice(feedback);

      if (data.user && data.user.identities?.length !== 0) {
        if (data.session) {
          await supabase
            .from("profiles")
            .update({ phone: cleanPhone, location })
            .eq("user_id", data.user.id);
        }

        localStorage.removeItem("pending_referral");

      }
      toast(feedback);
    } catch (error: unknown) {
      toast({ title: "Xatolik", description: authErrorMessage(error), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent, checkFarmerRole: boolean = false) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;

      if (data.user) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("is_blocked, block_reason, phone")
          .eq("user_id", data.user.id)
          .maybeSingle();

        if (profileData?.is_blocked) {
          await supabase.auth.signOut();
          toast({
            title: "Hisob bloklangan",
            description: profileData.block_reason
              ? `Sabab: ${profileData.block_reason}`
              : "Sizning hisobingiz bloklangan. Iltimos, admin bilan bog'laning.",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }

        if (checkFarmerRole) {
          const { data: roleData } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", data.user.id)
            .eq("role", "farmer")
            .maybeSingle();

          if (!roleData) {
            await supabase.auth.signOut();
            toast({
              title: "Ruxsat yo'q",
              description: "Bu hisob fermer sifatida ro'yxatdan o'tmagan",
              variant: "destructive",
            });
            setLoading(false);
            return;
          }
        }

        toast({
          title: "Muvaffaqiyatli kirdingiz!",
          description: "Xush kelibsiz",
        });
        navigate(checkFarmerRole ? "/farmer" : "/");
      }
    } catch (error: unknown) {
      toast({ title: "Xatolik", description: authErrorMessage(error), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSignupNotice(null);
    setEmail("");
    setPassword("");
    setFullName("");
    setPhone("");
    setLocation("");
  };



  return (
    <div className="min-h-screen flex items-center justify-center premium-hero bg-background p-4">
      <div className="w-full max-w-md space-y-6 py-10">
        {/* User Type Selection */}
        <div className="flex justify-center gap-4">
          <Button
            variant={userType === "buyer" ? "default" : "outline"}
            onClick={() => { setUserType("buyer"); resetForm(); }}
            className="flex items-center gap-2"
          >
            <User className="w-4 h-4" />
            Xaridor
          </Button>
          <Button
            variant={userType === "farmer" ? "default" : "outline"}
            onClick={() => { setUserType("farmer"); resetForm(); }}
            className="flex items-center gap-2 bg-farm hover:bg-farm-dark"
          >
            <Tractor className="w-4 h-4" />
            Fermer
          </Button>
        </div>

        <Card className={userType === "farmer" ? "border-farm/50 shadow-soft shadow-farm/10" : ""}>
          <CardHeader>
            <CardTitle className="text-2xl text-center flex items-center justify-center gap-2">
              {userType === "farmer" && <Tractor className="w-6 h-6 text-farm" />}
              FarmTrade
            </CardTitle>
            <CardDescription className="text-center">
              {userType === "farmer"
                ? "Fermerlar uchun maxsus kirish"
                : "Qishloq xo'jaligi mahsulotlari savdosi"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {userType === "buyer" ? (
              <Tabs defaultValue="signin" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="signin">Kirish</TabsTrigger>
                  <TabsTrigger value="signup">Ro'yxatdan o'tish</TabsTrigger>
                </TabsList>

                <TabsContent value="signin">
                  <form onSubmit={(e) => handleSignIn(e, false)} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="signin-email">Email</Label>
                      <Input
                        id="signin-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signin-password">Parol</Label>
                      <Input
                        id="signin-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Kirish
                    </Button>
                    <Button type="button" variant="link" className="w-full whitespace-normal h-auto" disabled={loading} onClick={resendConfirmation}>
                      Tasdiqlash xatini qayta yuborish
                    </Button>
                    <Button type="button" variant="link" className="w-full h-auto" onClick={() => navigate("/forgot-password")}>
                      Parolni unutdingizmi?
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="signup">
                  <form onSubmit={(e) => handleSignUp(e, false)} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="signup-name">To'liq ism</Label>
                      <Input
                        id="signup-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-email">Email</Label>
                      <Input
                        id="signup-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-password">Parol</Label>
                      <Input
                        id="signup-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-phone">Telefon raqam *</Label>
                      <Input
                        id="signup-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+998901234567"
                        required
                      />
                      <p className="text-xs text-muted-foreground">Format: +998XXXXXXXXX</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-location">Joylashuv (ixtiyoriy)</Label>
                      <Input
                        id="signup-location"
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-referral" className="flex items-center gap-2">
                        <Gift className="w-4 h-4 text-primary" />
                        Taklif kodi (ixtiyoriy)
                      </Label>
                      <Input
                        id="signup-referral"
                        type="text"
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                        placeholder="ABCD1234"
                        maxLength={8}
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Ro'yxatdan o'tish
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            ) : (
              /* Farmer Section */
              <Tabs defaultValue="signin" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="signin">Fermer kirish</TabsTrigger>
                  <TabsTrigger value="signup">Fermer ro'yxat</TabsTrigger>
                </TabsList>

                <TabsContent value="signin">
                  <form onSubmit={(e) => handleSignIn(e, true)} className="space-y-4">
                    <div className="p-3 bg-farm/10 rounded-xl border border-farm/20 mb-4">
                      <p className="text-sm text-muted-foreground">
                        🌾 Fermer sifatida kiring va o'z mahsulotlaringizni boshqaring
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="farmer-signin-email">Email</Label>
                      <Input
                        id="farmer-signin-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="farmer-signin-password">Parol</Label>
                      <Input
                        id="farmer-signin-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full bg-farm hover:bg-farm-dark" disabled={loading}>
                      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      <Tractor className="mr-2 h-4 w-4" />
                      Fermer kirish
                    </Button>
                    <Button type="button" variant="link" className="w-full whitespace-normal h-auto" disabled={loading} onClick={resendConfirmation}>
                      Tasdiqlash xatini qayta yuborish
                    </Button>
                    <Button type="button" variant="link" className="w-full h-auto" onClick={() => navigate("/forgot-password")}>
                      Parolni unutdingizmi?
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="signup">
                  <form onSubmit={(e) => handleSignUp(e, true)} className="space-y-4">
                    <div className="p-3 bg-farm/10 rounded-xl border border-farm/20 mb-4">
                      <p className="text-sm text-muted-foreground">
                        🚜 Fermer sifatida ro'yxatdan o'ting va mahsulotlaringizni sotishni boshlang
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="farmer-signup-name">To'liq ism</Label>
                      <Input
                        id="farmer-signup-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="farmer-signup-email">Email</Label>
                      <Input
                        id="farmer-signup-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="farmer-signup-password">Parol</Label>
                      <Input
                        id="farmer-signup-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="farmer-signup-phone">Telefon raqam *</Label>
                      <Input
                        id="farmer-signup-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+998901234567"
                        required
                      />
                      <p className="text-xs text-muted-foreground">Format: +998XXXXXXXXX</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="farmer-signup-location">Ferma joylashuvi</Label>
                      <Input
                        id="farmer-signup-location"
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Toshkent viloyati"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="farmer-signup-referral" className="flex items-center gap-2">
                        <Gift className="w-4 h-4 text-farm" />
                        Taklif kodi (ixtiyoriy)
                      </Label>
                      <Input
                        id="farmer-signup-referral"
                        type="text"
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                        placeholder="ABCD1234"
                        maxLength={8}
                      />
                    </div>
                    <Button type="submit" className="w-full bg-farm hover:bg-farm-dark" disabled={loading}>
                      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      <Tractor className="mr-2 h-4 w-4" />
                      Fermer ro'yxatdan o'tish
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            )}
            {signupNotice && (
              <div role="status" className="mt-4 rounded-xl border bg-muted/40 p-4 space-y-2">
                <p className="font-medium">{signupNotice.title}</p>
                <p className="text-sm text-muted-foreground">{signupNotice.description}</p>
                <Button type="button" variant="outline" className="w-full whitespace-normal h-auto" disabled={loading} onClick={resendConfirmation}>
                  Tasdiqlash xatini qayta yuborish
                </Button>
                <Button type="button" variant="link" className="w-full h-auto" onClick={() => navigate("/forgot-password")}>
                  Parolni unutdingizmi?
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Auth;
