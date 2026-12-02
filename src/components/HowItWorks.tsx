const STEPS = [
  {
    title: "1. Pick your clip",
    body: "Choose an MP4, MOV, WebM, or GIF from your device. Everything stays in your browser.",
  },
  {
    title: "2. Trim up to 6 seconds",
    body: "Select the exact start and end time, then choose Show all or Fill square.",
  },
  {
    title: "3. Download and import",
    body: "Save your under-500 KB animated WebP sticker and optional MP3 audio, then import the sticker using your favourite sticker maker app.",
  },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading" className="mt-16">
      <h2
        id="how-it-works-heading"
        className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100"
      >
        How it works
      </h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-3">
        {STEPS.map((step) => (
          <div
            key={step.title}
            className="rounded-xl border border-neutral-200 p-5 dark:border-neutral-800"
          >
            <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {step.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
