import { useState, useCallback, useEffect } from "react";

import { BrowserRouter } from "react-router-dom";

import { AnimatePresence, useReducedMotion } from "framer-motion";

import { ThemeProvider } from "./context/ThemeProvider";

import CinematicIntro from "./components/animation/CinematicIntro/CinematicIntro";

import AppRoutes from "./routes/AppRoutes";

function AppContent() {
  const reduceMotion = useReducedMotion();

  const [showIntro, setShowIntro] = useState(true);

  const [introFinished, setIntroFinished] = useState(false);

  const completeIntro = useCallback(() => {
    setShowIntro(false);
  }, []);

  const introVisible = showIntro && !reduceMotion;

  const homeReady = introFinished || Boolean(reduceMotion);

  useEffect(() => {
    if (homeReady) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [homeReady]);

  return (
    <>
      {homeReady && <AppRoutes />}

      <AnimatePresence
        onExitComplete={() => {
          setIntroFinished(true);
        }}
      >
        {introVisible && (
          <CinematicIntro key="jati-intro" onComplete={completeIntro} />
        )}
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </ThemeProvider>
  );
}
