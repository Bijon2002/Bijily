import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { UploadZone } from "./components/UploadZone";
import { HowItWorks } from "./components/HowItWorks";
import { Faq } from "./components/Faq";
import { Footer } from "./components/Footer";

export function App() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
        <Hero />
        <section aria-label="Sticker maker tool" className="mt-8">
          <UploadZone onFileSelect={() => {}} error={null} />
        </section>
        <HowItWorks />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
