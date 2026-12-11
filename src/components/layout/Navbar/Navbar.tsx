import { useEffect, useRef, useState } from "react";

import { NavLink, Link, useLocation } from "react-router-dom";

import { ChevronDown, Heart, Menu, X, ArrowUpRight } from "lucide-react";

import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

import { useTranslation } from "react-i18next";

import {
  primaryNavigation,
  secondaryNavigation,
} from "../../../config/navigation";

import Logo from "../../branding/Logo/Logo";
import ThemeToggle from "../../ui/ThemeToggle/ThemeToggle";
import LanguageSwitcher from "../../ui/LanguageSwitcher/LanguageSwitcher";

import styles from "./Navbar.module.css";

export default function Navbar() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();

  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navbarRef = useRef<HTMLElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const mobileRef = useRef<HTMLButtonElement>(null);

  function closeMenus() {
    setMoreOpen(false);
    setMobileOpen(false);
  }

  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !navbarRef.current?.contains(event.target)
      ) {
        setMoreOpen(false);
        setMobileOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (moreOpen) moreRef.current?.focus();
        if (mobileOpen) mobileRef.current?.focus();

        setMoreOpen(false);
        setMobileOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);

      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [moreOpen, mobileOpen]);

  const isMoreActive = secondaryNavigation.some((item) =>
    pathname.startsWith(item.path),
  );

  return (
    <header ref={navbarRef} className={styles.navbar}>
      <Link
        to="/"
        className={styles.brand}
        onClick={closeMenus}
        aria-label="JATI."
      >
        <Logo size="small" />
      </Link>

      <nav className={styles.desktopNavigation}>
        {primaryNavigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            onClick={closeMenus}
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ""}`
            }
          >
            {({ isActive }) => (
              <>
                {t(item.label)}

                {isActive && (
                  <motion.span
                    layoutId="navigation-indicator"
                    className={styles.indicator}
                    transition={{
                      duration: reduceMotion ? 0 : 0.35,
                    }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}

        <div className={styles.dropdownWrapper}>
          <button
            ref={moreRef}
            type="button"
            className={`${styles.navLink} ${
              isMoreActive || moreOpen ? styles.active : ""
            }`}
            onClick={() => setMoreOpen(!moreOpen)}
            aria-expanded={moreOpen}
            aria-controls="desktop-more-menu"
          >
            {t("layout.more")}

            <ChevronDown
              size={13}
              className={moreOpen ? styles.chevronOpen : ""}
            />
          </button>

          <AnimatePresence>
            {moreOpen && (
              <motion.div
                id="desktop-more-menu"
                className={styles.dropdown}
                initial={{
                  opacity: 0,
                  y: reduceMotion ? 0 : -8,
                }}
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  y: reduceMotion ? 0 : -8,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.2,
                }}
              >
                {secondaryNavigation.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={closeMenus}
                    className={styles.dropdownLink}
                  >
                    {t(item.label)}

                    <ArrowUpRight size={14} />
                  </NavLink>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      <div className={styles.actions}>
        <NavLink
          to="/favorites"
          className={styles.favorite}
          aria-label={t("navigation.favorites")}
          onClick={closeMenus}
        >
          <Heart size={19} strokeWidth={1.5} />
        </NavLink>

        <LanguageSwitcher />

        <span className={styles.separator} aria-hidden="true" />

        <ThemeToggle />

        <button
          ref={mobileRef}
          type="button"
          className={styles.menuButton}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? t("layout.closeMenu") : t("layout.openMenu")}
        >
          {mobileOpen ? (
            <X size={23} strokeWidth={1.5} />
          ) : (
            <Menu size={23} strokeWidth={1.5} />
          )}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-navigation"
            className={styles.mobileNavigation}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
          >
            {[...primaryNavigation, ...secondaryNavigation].map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={styles.mobileLink}
                onClick={closeMenus}
              >
                {t(item.label)}

                <ArrowUpRight size={18} strokeWidth={1.5} />
              </NavLink>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
