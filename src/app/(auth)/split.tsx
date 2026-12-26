import Image from "next/image";
import desk from "./photos/desk.webp";
import hands from "./photos/hands.webp";
import scope from "./photos/scope.webp";
import talk from "./photos/talk.webp";

const scenes = {
  hands: { src: hands, words: "Everything about your care, in one place.", at: "50% 50%" },
  talk: { src: talk, words: "Say what’s wrong. We’ll keep the notes.", at: "38% 50%" },
  desk: { src: desk, words: "The desk can help too, until 9 pm.", at: "72% 50%" },
  scope: { src: scope, words: "Only you and your doctor can open your notes.", at: "62% 50%" },
};

/** The words and form on the left, one large photo on the right. On a phone the photo is a strip on top. */
export function Split({ scene, children }: { scene: keyof typeof scenes; children: React.ReactNode }) {
  const { src, words, at } = scenes[scene];
  return (
    <div className="grid lg:min-h-[calc(100svh-73px)] lg:grid-cols-[minmax(0,1fr)_minmax(360px,46%)]">
      <div className="w-full max-w-[800px] px-[clamp(18px,4.5vw,72px)] pt-9 pb-[70px] lg:justify-self-end lg:pt-[clamp(50px,11vh,120px)] lg:pr-[clamp(18px,6vw,104px)]">
        {children}
      </div>
      <aside
        aria-hidden
        className="scene relative h-[190px] overflow-hidden bg-[#0d2036] max-lg:row-start-1 lg:sticky lg:top-0 lg:h-[calc(100svh-73px)] lg:max-h-[1100px] lg:min-h-[600px]"
      >
        <div className="absolute inset-0">
          <Image
            src={src}
            alt=""
            fill
            preload
            placeholder="blur"
            sizes="(max-width: 1000px) 100vw, 46vw"
            className="object-cover"
            style={{ objectPosition: at }}
          />
        </div>
        <div className="absolute inset-0 bg-linear-to-t from-[rgb(8_20_36/0.88)] to-transparent to-56%" />
        <p className="absolute bottom-[18px] left-[clamp(18px,4.5vw,72px)] max-w-[15em] font-display text-[22px] leading-[1.12] font-semibold tracking-[-0.03em] text-balance text-white lg:right-10 lg:bottom-10 lg:left-10 lg:text-[clamp(26px,2.7vw,42px)]">
          {words}
        </p>
      </aside>
    </div>
  );
}
