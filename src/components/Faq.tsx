export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Are my videos uploaded to a server?",
    answer:
      "No. Bijily runs completely in your browser using WebAssembly. Your video never leaves your device.",
  },
  {
    question: "Why is the sound saved separately?",
    answer:
      "Standard WhatsApp animated stickers are silent WebP files. Bijily saves your animated sticker and also extracts the matching MP3 audio clip so you can keep or share the sound.",
  },
  {
    question: "How do I add the sticker to WhatsApp?",
    answer:
      "Download the WebP sticker file, then open a sticker maker app on your phone (or WhatsApp's sticker import flow) to add it to a sticker pack.",
  },
  {
    question: "Why is there a 6 second and 500 KB limit?",
    answer:
      "WhatsApp requires animated stickers to be 512 x 512 pixels and under 500 KB. Keeping clips to 6 seconds or less helps them fit cleanly.",
  },
  {
    question: "What video formats are supported?",
    answer:
      "You can upload MP4, MOV, WebM, and GIF files up to 50 MB and 5 minutes long.",
  },
  {
    question: "Do I need an account or sign up?",
    answer:
      "No. Bijily is free to use with no login, no watermarks, and no sign-up walls.",
  },
];

export function Faq() {
  return (
    <section aria-labelledby="faq-heading" className="mt-16">
      <h2
        id="faq-heading"
        className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100"
      >
        Frequently asked questions
      </h2>
      <dl className="mt-6 space-y-6">
        {FAQ_ITEMS.map((item) => (
          <div
            key={item.question}
            className="border-b border-neutral-200 pb-5 dark:border-neutral-800"
          >
            <dt className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              {item.question}
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {item.answer}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
