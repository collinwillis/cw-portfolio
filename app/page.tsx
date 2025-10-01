import LandingHero from "../src/components/sections/LandingHero";
import HeroIntroduction from "../src/components/sections/HeroIntroduction";
import AboutMe from "../src/components/sections/AboutMe";
import TechStack from "../src/components/sections/TechStack";

export default function Home() {
  return (
    <div className="min-h-screen">
      <LandingHero />
      <HeroIntroduction />
      <AboutMe />
      <TechStack />

      {/* Add some content below to enable scrolling */}
      <div className="h-screen bg-gray-100 flex items-center justify-center">
        <h2 className="text-4xl font-bold text-gray-800">Next section content</h2>
      </div>

      <div className="h-screen bg-gray-200 flex items-center justify-center">
        <h2 className="text-4xl font-bold text-gray-800">More content here</h2>
      </div>
    </div>
  );
}
