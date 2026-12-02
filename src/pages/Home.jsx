import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Nav from "../components/Nav";
import BottomNav from "../components/BottomNav";
import HeroSwiper from "../components/HeroSwiper";
import TabNavigationBar from "../components/TabNavigationBar";
import Footer from "../components/Footer";
export default function Home() {
  const pageRef = useRef(null);
  useGSAP(
    () => {
      gsap
        .timeline({
          defaults: {
            ease: "power3.out",
            duration: 0.45,
            clearProps: "transform,opacity",
          },
        })
        .from(".home-heading", { y: 16, opacity: 0 })
        .from(".wallory-hero", { y: 18, opacity: 0 }, "-=0.3")
        .from(".home-feed", { y: 18, opacity: 0 }, "-=0.28");
    },
    { scope: pageRef },
  );
  return (
    <div ref={pageRef} className="min-h-dvh bg-canvas text-ink">
      <Nav />
      <main id="main-content">
        <div className="home-heading mx-auto flex max-w-7xl flex-col gap-1.5 px-4 pt-7 sm:px-6">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Curated Wallpapers
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Discover high-resolution photography from Unsplash and customize it
            for your devices.
          </p>
        </div>
        <HeroSwiper showSlogans={true} />
        <div className="home-feed">
          <TabNavigationBar storageKey="home_wallpapers" />
        </div>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}