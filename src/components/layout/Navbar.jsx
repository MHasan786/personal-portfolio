import React, { useState, useEffect } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import {
  Sun,
  Moon,
  Menu,
  X,
  Shield,
  Lock,
  ArrowRight,
  Github,
} from "lucide-react";

const NAV_LINKS = [
  { label: "Home", shortLabel: "Home", href: "#hero", id: "hero" },
  { label: "About", shortLabel: "About", href: "#about", id: "about" },
  { label: "Skills", shortLabel: "Skills", href: "#skills", id: "skills" },
  {
    label: "Services",
    shortLabel: "Services",
    href: "#services",
    id: "services",
  },
  {
    label: "Projects",
    shortLabel: "Projects",
    href: "#projects",
    id: "projects",
  },
  {
    label: "Education",
    shortLabel: "Education",
    href: "#experience",
    id: "experience",
  },
  {
    label: "Certificates & CV",
    shortLabel: "Certs & CV",
    href: "#certifications",
    id: "certifications",
  },
  { label: "Contact", shortLabel: "Contact", href: "#contact", id: "contact" },
];

export default function Navbar({ onOpenAdmin, onOpenAdminLogin }) {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);

      const sections = NAV_LINKS.map((l) =>
        document.getElementById(l.id),
      ).filter(Boolean);
      const scrollPos = window.scrollY + 180;
      for (let i = sections.length - 1; i >= 0; i--) {
        const sec = sections[i];
        if (sec.offsetTop <= scrollPos) {
          setActiveSection(sec.id);
          break;
        }
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "py-2.5 sm:py-3 bg-white/90 dark:bg-[#070A13]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/80 shadow-sm"
          : "py-3.5 sm:py-5 bg-transparent"
      }`}
    >
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-16 2xl:px-20 flex items-center justify-between gap-2 sm:gap-4 lg:gap-4 xl:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#hero"
          className="flex items-center gap-2 sm:gap-2.5 text-sm sm:text-base lg:text-base xl:text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 group"
        >
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-tr from-purple-600 via-blue-600 to-cyan-500 flex items-center justify-center text-white font-mono text-xs sm:text-sm font-bold shadow-md shadow-purple-500/20 group-hover:scale-105 transition-transform">
            M
          </div>
          <span className="font-heading font-bold tracking-tight text-slate-900 dark:text-white">
            MUHAMMAD{" "}
            <span className="text-purple-600 dark:text-cyan-400">HASAN</span>
          </span>
        </a>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-2.5 xl:gap-5 2xl:gap-6 text-xs xl:text-sm font-medium text-slate-600 dark:text-slate-300">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  isActive
                    ? "text-purple-600 dark:text-cyan-400 border-purple-600 dark:border-cyan-400 font-semibold"
                    : "border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {link.shortLabel !== link.label ? (
                  <>
                    <span className="xl:hidden">{link.shortLabel}</span>
                    <span className="hidden xl:inline">{link.label}</span>
                  </>
                ) : (
                  link.label
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Actions & Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 xl:gap-3 shrink-0">
          {/* GitHub Repository Shortcut */}
          <a
            href="https://github.com/MHasan786/personal-portfolio"
            target="_blank"
            rel="noreferrer"
            className="p-1.5 sm:p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-cyan-400 border border-slate-200 dark:border-slate-800 transition-colors"
            title="GitHub Repository: MHasan786/personal-portfolio"
            aria-label="GitHub Repository"
          >
            <Github className="w-4 h-4" />
          </a>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="p-1.5 sm:p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500/40"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-purple-600" />
            )}
          </button>

          {/* Admin Dashboard shortcut */}
          {isAuthenticated ? (
            <button
              onClick={onOpenAdmin}
              className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-600/30 dark:text-purple-300 border border-purple-200 dark:border-purple-500/40 hover:opacity-90 transition-opacity"
              title="Open Admin Dashboard"
            >
              <Shield className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span className="hidden xs:inline">Admin</span>
            </button>
          ) : (
            <button
              onClick={onOpenAdminLogin}
              className="p-1.5 sm:p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/60 dark:hover:bg-slate-800 text-slate-600 hover:text-purple-600 dark:text-slate-400 dark:hover:text-purple-400 border border-slate-200 dark:border-slate-800 transition-colors"
              title="Admin Login"
              aria-label="Admin Login"
            >
              <Lock className="w-4 h-4" />
            </button>
          )}

          {/* CV Download button */}
          <a
            href="/Muhammad_Hasan_CV.pdf"
            target="_blank"
            rel="noreferrer"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-semibold rounded-xl text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/80 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors shadow-2xs whitespace-nowrap"
            title="Download Muhammad Hasan CV"
          >
            <span>CV (PDF)</span>
          </a>

          {/* Contact link */}
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold rounded-xl text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 transition-all shadow-sm active:scale-95 whitespace-nowrap"
          >
            <span>Let's Talk</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>

          {/* Mobile hamburger menu */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 sm:p-2 rounded-xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute inset-x-0 top-full bg-white/95 dark:bg-[#070A13]/95 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-2xl transition-all max-h-[calc(100vh-4rem)] overflow-y-auto">
          <nav className="flex flex-col gap-2 text-sm sm:text-base font-medium">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2 px-3 rounded-lg transition-colors ${
                  activeSection === link.id
                    ? "text-purple-600 dark:text-cyan-400 bg-purple-50 dark:bg-slate-800/50 font-semibold"
                    : "text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/30"
                }`}
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2.5">
              <a
                href="https://github.com/MHasan786/personal-portfolio"
                target="_blank"
                rel="noreferrer"
                className="w-full text-center py-2.5 rounded-xl font-medium text-xs sm:text-sm text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2"
              >
                <Github className="w-4 h-4" />
                <span>GitHub Repository</span>
              </a>
              <a
                href="/Muhammad_Hasan_CV.pdf"
                target="_blank"
                rel="noreferrer"
                className="w-full text-center py-2.5 rounded-xl font-mono text-xs font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800"
              >
                Download CV (PDF)
              </a>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl font-medium text-xs sm:text-sm text-white bg-gradient-to-r from-purple-600 to-blue-600 shadow-md"
              >
                Get In Touch
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
