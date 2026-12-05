import HeroPortfolio from "@/components/HeroPortfolio";
import SmoothScroll from "@/components/SmoothScroll";

export default function Home() {
  return (
    <SmoothScroll>
      <main className="relative min-h-screen bg-transparent text-black font-vanga selection:bg-[#d92626] selection:text-white">
        <HeroPortfolio />
      </main>
    </SmoothScroll>
  );
}
