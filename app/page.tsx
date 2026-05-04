import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { StudioWrapper } from "./components/StudioWrapper";
import { HowItWorks } from "./components/HowItWorks";
import { Testimonials } from "./components/Testimonials";
import { WhyChooseUs } from "./components/WhyChooseUs";
import { FAQ } from "./components/FAQ";
import { Footer } from "./components/Footer";
import { listAllProviderInfo, listAllServerVoices } from "./lib/providers/registry";

export const dynamic = "force-dynamic";

export default function Home() {
  const providers = listAllProviderInfo();
  const serverVoices = listAllServerVoices();
  return (
    <>
      <Header />
      <main className="flex-1">
        <Hero />
        <StudioWrapper serverVoices={serverVoices} providers={providers} />
        <HowItWorks />
        <WhyChooseUs />
        <Testimonials />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
