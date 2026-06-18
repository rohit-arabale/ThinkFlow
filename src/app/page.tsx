import HeroSection from "./components/HeroSection";
import LatestQuestions from "./components/LatestQuestion";
import TopContributers from "./components/TopContributors";

export default function Home() {
    return (
        <div>
            <HeroSection />
        <div className="container mx-auto flex flex-col gap-8 px-4 py-8 md:flex-row md:gap-10 md:py-10">
                <div className="w-full md:w-2/3">
                    <h2 className="mb-4 text-2xl font-bold md:mb-6 md:text-3xl">Latest Questions</h2>
                    <LatestQuestions />
                </div>
                <div className="w-full md:w-1/3">
                    <h2 className="mb-4 text-2xl font-bold md:mb-6 md:text-3xl">Top Contributors</h2>
                    <TopContributers />
                </div>
            </div>
        </div>
    );
}
