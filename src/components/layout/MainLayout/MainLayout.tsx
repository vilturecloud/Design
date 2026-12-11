import { useEffect } from "react";

import { Outlet, useLocation } from "react-router-dom";

import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";

import PageTransition from "../../animation/PageTransition/PageTransition";

import styles from "./MainLayout.module.css";

export default function MainLayout() {
  const { pathname } = useLocation();

  const isHome = pathname === "/";

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, [pathname]);

  return (
    <div className={styles.layout}>
      <Navbar />

      <main
        id="main-content"
        className={[styles.main, isHome ? styles.homeMain : ""].join(" ")}
      >
        <PageTransition key={pathname}>
          <Outlet />
        </PageTransition>
      </main>

      <Footer />
    </div>
  );
}
