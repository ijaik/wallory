import { useState } from "react";
import { Routes, Route } from "react-router";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Explore from "./pages/Explore.jsx";
import Customize from "./pages/Customize.jsx";
import NotFound from "./pages/NotFound.jsx";
import Intro from "./components/Intro.jsx";
export default function App() {
  const [showIntro, setShowIntro] = useState(
    () => !localStorage.getItem("hasSeenIntro")
  );
  const handleIntroComplete = () => {
    localStorage.setItem("hasSeenIntro", "true");
    setShowIntro(false);
  };
  return showIntro ? (
    <Intro onComplete={handleIntroComplete} />
  ) : (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/customize" element={<Customize />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}