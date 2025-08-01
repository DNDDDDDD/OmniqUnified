import { Link, useLocation } from "wouter";
import { GraduationCap, Menu, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useQuery } from "@tanstack/react-query";
import { t } from "@/lib/translations";
import LanguageSelector from "@/components/language-selector";

interface User {
  id: string;
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
}

export default function Header() {
  const [location] = useLocation();
  
  const { data: user } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  const navigation = [
    { name: t('nav.home'), href: "/" },
    { name: "Start Practice", href: "/select-country" },
    { name: t('nav.progress'), href: "/progress" },
    { name: t('nav.aiTutor'), href: "/ai-tutor" },
  ];

  return (
    <header className="bg-yellow-50 shadow-lg border-b border-green-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-400 rounded-lg flex items-center justify-center shadow-lg">
              <GraduationCap className="text-white" size={20} />
            </div>
            <h1 className="text-2xl font-bold text-green-500">Omniq</h1>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-2">
            {navigation.map((item) => (
              <Link key={item.name} href={item.href}>
                <span
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 cursor-pointer ${
                    isActive(item.href)
                      ? "bg-blue-300 text-gray-800 shadow-lg"
                      : "text-gray-600 hover:text-green-500 hover:bg-green-50"
                  }`}
                >
                  {item.name}
                </span>
              </Link>
            ))}
          </nav>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="flex flex-col space-y-4 mt-6">
                {navigation.map((item) => (
                  <Link key={item.name} href={item.href}>
                    <span
                      className={`block py-2 px-3 rounded-lg transition-colors cursor-pointer ${
                        isActive(item.href)
                          ? "bg-primary text-white font-medium"
                          : "text-textSecondary hover:bg-gray-100"
                      }`}
                    >
                      {item.name}
                    </span>
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>

          {/* Language Selector and User Profile or Login */}
          <div className="hidden md:flex items-center space-x-3">
            <LanguageSelector />
            {user ? (
              <>
                <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                  <User className="text-white" size={14} />
                </div>
                <span className="text-sm font-medium">
                  {user?.firstName || user?.email || "User"}
                </span>
                <Button 
                  onClick={() => window.location.href = '/api/logout'}
                  variant="outline"
                  size="sm"
                >
                  {t('nav.logout')}
                </Button>
              </>
            ) : (
              <Button 
                onClick={() => window.location.href = '/api/login'}
                className="bg-orange-500 hover:bg-orange-600 text-white"
                size="sm"
              >
                {t('nav.login')}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Tabs */}
      <div className="md:hidden bg-white border-b border-gray-200">
        <div className="flex overflow-x-auto px-4 py-2 space-x-6">
          {navigation.map((item) => (
            <Link key={item.name} href={item.href}>
              <span
                className={`whitespace-nowrap pb-1 transition-colors cursor-pointer ${
                  isActive(item.href)
                    ? "text-primary font-medium border-b-2 border-primary"
                    : "text-textSecondary"
                }`}
              >
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
