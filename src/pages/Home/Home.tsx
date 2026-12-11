import HeroSection from "../../components/home/HeroSection/HeroSection";

import AboutSection from "../../components/home/AboutSection/AboutSection";

import FeaturedSection from "../../components/home/FeaturedSection/FeaturedSection";

import ArchiveOverview from "../../components/home/ArchiveOverview/ArchiveOverview";

import LocationSection from "../../components/home/LocationSection/LocationSection";

import styles from "./Home.module.css";

export default function Home() {
  return (
    <div className={styles.home}>
      <HeroSection />

      <AboutSection />

      <FeaturedSection />

      <ArchiveOverview />

      <LocationSection />
    </div>
  );
}
