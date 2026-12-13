import { ArrowRight, Sprout, Users, MessageCircle, Bot, Star, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import AgriculturalScene from "@/components/AgriculturalScene";
import ScrollReveal from "@/components/ScrollReveal";
import Navigation from "@/components/ui/navigation";
import AIAssistant from "@/components/AIAssistant";
import { WeatherWidget } from "@/components/WeatherWidget";
import SubAdminPanel from "@/components/SubAdminPanel";
import PricingSection from "@/components/PricingSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import { Link, useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Sprout,
      title: "Mahsulot Savdosi",
      description: "Sifatli qishloq xo'jaligi mahsulotlarini to'g'ridan-to'g'ri fermerlardan sotib oling va soting",
      color: "text-primary",
      link: "/marketplace"
    },
    {
      icon: Users,
      title: "Fermerlar Jamiyati",
      description: "Bir-biringiz bilan bog'laning, tajriba almashing va hamkorlik qiling",
      color: "text-primary",
      link: "/chat"
    },
    {
      icon: MessageCircle,
      title: "Real-time Chat",
      description: "Xaridorlar va sotuvchilar o'rtasida tezkor muloqot va savol-javob",
      color: "text-primary",
      link: "/chat"
    },
    {
      icon: Bot,
      title: "AI Yordamchi",
      description: "Fermerchilik bo'yicha AI maslahatchi va savdo optimizatsiyasi",
      color: "text-primary",
      link: "#ai-assistant"
    }
  ];

  const stats = [
    { number: "500+", label: "Faol Fermerlar" },
    { number: "2,000+", label: "Mahsulotlar" },
    { number: "50,000+", label: "Muvaffaqiyatli Savdolar" },
    { number: "15+", label: "Viloyatlar" }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Sub-Admin Panel - Only visible for sub-admins */}
      <SubAdminPanel />
      
      <ScrollReveal />
      <section className="premium-hero">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-2 items-center gap-6 lg:gap-12 py-14 lg:py-24">
          <div className="relative z-10">
            <Badge variant="outline" className="mb-7 border-primary/15 bg-card/80 text-primary px-4 py-2 gap-2"><Sprout className="w-3.5 h-3.5" /> Fermerlar uchun #1 Platforma</Badge>
            <p className="eyebrow mb-4">FARMTRADE · YANGI AVLOD DEHQONCHILIGI</p>
            <h1 className="text-[clamp(2.8rem,5vw,4.6rem)] leading-[1.08] font-poppins font-semibold mb-7">Tabiatdan ilhom.<br /><span className="gradient-text">Kelajak uchun</span><br />imkoniyat.</h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-lg mb-8">Fermerlar va bog'bonlar uchun zamonaviy savdo-sotiq platformasi. Mahsulotlaringizni soting, yangi xaridorlar toping va AI yordamchi bilan muvaffaqiyatga erishing.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button onClick={() => navigate('/auth')} className="btn-farm h-12 px-6">Hoziroq Boshlash <ArrowRight className="ml-2 w-4 h-4" /></Button>
              <Button onClick={() => navigate('/marketplace')} variant="outline" className="h-12 px-6 bg-card">Bozorni Ko'rish</Button>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-8 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><Sprout size={14} className="text-primary" /> To'g'ridan-to'g'ri savdo</span><span className="flex items-center gap-1.5"><Bot size={14} className="text-primary" /> AI bilan maslahat</span></div>
          </div>
          <AgriculturalScene />
        </div>
      </section>

      {/* Stats Section */}
      <section data-reveal className="py-10 border-y border-border bg-card/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl lg:text-4xl font-semibold text-primary mb-2">
                  {stat.number}
                </div>
                <div className="text-muted-foreground font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Weather Section */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <Badge className="mb-4 bg-secondary text-secondary-foreground border-border">
              ☀️ Ob-havo Ma'lumotlari
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-poppins font-bold text-foreground mb-4">
              Hududingiz <span className="text-primary">Ob-havosi</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Fermerchilik rejalaringizni ob-havo prognoziga moslang
            </p>
          </div>
          <div className="max-w-4xl mx-auto">
            <WeatherWidget />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section data-reveal className="py-20 section-field">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-poppins font-semibold text-foreground mb-6">
              Nima uchun <span className="gradient-text">FarmTrade?</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Zamonaviy texnologiyalar yordamida fermerchilik faoliyatingizni yangi bosqichga olib chiqing
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              const handleClick = () => {
                if (feature.link.startsWith('#')) {
                  document.querySelector(feature.link)?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  navigate(feature.link);
                }
              };
              
              return (
                <Card 
                  key={index} 
                  className="product-card text-left h-full cursor-pointer"
                  onClick={handleClick}
                >
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 mb-5 rounded-2xl bg-gradient-to-r from-primary/20 to-primary/10 flex items-center justify-center ${feature.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-poppins font-semibold mb-3 text-foreground">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <HowItWorksSection />

      <PricingSection />

      {/* AI Assistant Section - Moved to bottom before footer */}
      <section id="ai-assistant" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
              🤖 AI Texnologiya
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-semibold mb-4">AI Fermer Yordamchisi</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Qishloq xo'jaligi bo'yicha savollaringizga sun'iy intellekt orqali professional maslahat oling
            </p>
          </div>
          <div className="max-w-4xl mx-auto">
            <AIAssistant />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-poppins font-semibold text-primary-foreground mb-6">
            Fermerchilikda Yangi Imkoniyatlar
          </h2>
          <p className="text-xl text-primary-foreground/75 mb-8">
            Minglab fermerlar allaqachon FarmTrade orqali o'z bizneslarini rivojlantirishmoqda. 
            Siz ham qo'shiling!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={() => navigate('/auth')} className="btn-earth text-lg px-8 py-4 h-auto">
              Ro'yxatdan O'tish
            </Button>
            <Button onClick={() => navigate('/marketplace')} variant="outline" className="text-lg px-8 py-4 h-auto bg-primary-foreground/10 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/20">
              Bozorni Ko'rish
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="premium-footer py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Sprout className="w-8 h-8 text-accent" />
                <span className="text-2xl font-poppins font-bold">FarmTrade</span>
              </div>
              <p className="text-primary-foreground/70">
                Fermerlar uchun zamonaviy savdo-sotiq platformasi
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Platforma</h4>
              <ul className="space-y-2 text-primary-foreground/70">
                <li><Link to="/marketplace">Bozor</Link></li>
                <li><a href="#ai-assistant">AI Yordamchi</a></li>
                <li><Link to="/chat">Chat</Link></li>
                <li><Link to="/profile">Profil</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Yordam</h4>
              <ul className="space-y-2 text-primary-foreground/70">
                <li><Link to="/faq" className="hover:underline underline-offset-4">FAQ</Link></li>
                <li><Link to="/support" className="hover:underline underline-offset-4">Qo'llab-quvvatlash</Link></li>
                <li><Link to="/terms" className="hover:underline underline-offset-4">Qoidalar</Link></li>
                <li><Link to="/privacy" className="hover:underline underline-offset-4">Maxfiylik</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Bog'lanish</h4>
              <ul className="space-y-2 text-primary-foreground/70">
                <li>
                  <a href="tel:+998948165566" className="hover:text-accent transition-colors">
                    +998 94 816 55 66
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:mahmudovmurodjon111@gmail.com"
                    className="hover:text-accent transition-colors break-all"
                  >
                    mahmudovmurodjon111@gmail.com
                  </a>
                </li>
                <li><a href="https://www.google.com/maps/search/?api=1&query=Toshkent%2C%20O%27zbekiston" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">Toshkent, O'zbekiston</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-primary-foreground/15 mt-8 pt-8 text-center text-primary-foreground/70">
            <p>&copy; 2024 FarmTrade. Barcha huquqlar himoyalangan.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
