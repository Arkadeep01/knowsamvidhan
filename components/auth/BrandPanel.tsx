"use client";

import Image from "next/image";

interface BrandPanelProps {
  variant: "login" | "signup";
}

export default function BrandPanel({ variant }: BrandPanelProps) {
  const isLogin = variant === "login";

  return (
    <section className="relative flex min-h-screen w-full h-full flex-col overflow-hidden bg-gradient-to-br from-[#fff7ed] via-[#fffdf8] to-[#fef3e2] hidden lg:block">
      {/* Single large low-opacity Ashoka Chakra watermark, bottom-right */}
      <div className="absolute -bottom-16 -right-16 w-[520px] h-[520px] opacity-[0.07] pointer-events-none select-none">
        <Image
          src="/image/ashoka.png"
          alt="Ashoka Chakra"
          width={600}
          height={600}
          className="w-full h-full object-contain"
        />
      </div>

      <div className="relative z-10 flex flex-1 flex-col justify-between px-10 py-12">
        {/* Brand lockup */}
        <div className="flex items-center gap-3 mb-1">
          <div className="relative">
            <Image
              src="/image/logo.png"
              alt="KnowSamvidhan logo"
              width={34}
              height={34}
              className="relative rounded-full border border-[#f97316]/50 bg-white shadow-[0_0_0_1px_rgba(249,115,22,0.20)]"
            />
            <div className="absolute -inset-0.5 rounded-full border border-[#f97316]/30" aria-hidden="true" />
          </div>
          <div>
            <div className="text-[17px] font-bold tracking-tight text-slate-900">
              Know<span className="text-[#f97316]">Samvidhan</span>
            </div>
            <div className="text-[8.5px] tracking-[0.3em] uppercase text-[#f97316]/80">
              Constitution &middot; Learn &middot; Master
            </div>
          </div>
        </div>

        {isLogin ? (
          <div className="mt-12">
            <div className="text-xs font-bold tracking-wider text-orange-600 mb-3">
              WELCOME BACK
            </div>
            <h1 className="font-serif text-[30px] font-bold text-slate-900 leading-[1.15] mb-4">
              Continue your journey through the Constitution.
            </h1>
            <p className="max-w-md text-neutral-700 leading-relaxed mb-8">
              Pick up where you left off — your bookmarks, quiz streaks and
              constitutional progress are waiting.
            </p>

            {/* Today's Article card */}
            <div className="bg-white rounded-xl border border-orange-200 shadow-sm p-5 mb-6 max-w-lg">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-7 h-7 rounded-md bg-[#f97316] flex items-center justify-center text-[10px] font-bold text-white">
                  21
                </div>
                <div className="text-sm font-semibold text-slate-900">Today&rsquo;s Article</div>
              </div>
              <div className="text-xs font-bold text-[#f97316] mb-1.5 tracking-tight">
                Article 21 &mdash; Protection of Life and Personal Liberty
              </div>
              <p className="text-neutral-700/80 text-[11px] leading-relaxed italic">
                &ldquo;No person shall be deprived of his life or personal liberty
                except according to procedure established by law.&rdquo;
              </p>
            </div>

            {/* Platform Stats Strip */}
            <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-lg border border-orange-200/80 bg-white/60 text-sm text-neutral-700">
              <span className="font-bold">25</span>
              <span className="text-neutral-500">Parts</span>
              <span className="w-[1px] h-3 bg-orange-200 mx-1" aria-hidden="true" />
              <span className="font-bold">12</span>
              <span className="text-neutral-500">Schedules</span>
              <span className="w-[1px] h-3 bg-orange-200 mx-1" aria-hidden="true" />
              <span className="font-bold">448</span>
              <span className="text-neutral-500">Articles</span>
            </div>
          </div>
        ) : (
          <div className="mt-12">
            <div className="text-xs font-bold tracking-wider text-orange-600 mb-3">
              JOIN THOUSANDS LEARNING EVERY DAY
            </div>
            <h1 className="font-serif text-[30px] font-bold text-slate-900 leading-[1.15] mb-4">
              Master the Constitution, one Article at a time.
            </h1>
            <p className="max-w-md text-neutral-700 leading-relaxed mb-8">
              Simple explanations, an AI tutor for your constitutional doubts,
              and adaptive quizzes that track your progress.
            </p>

            <div className="space-y-3.5">
              {[
                "Articles with simple explanations",
                "AI tutor for constitutional doubts",
                "Adaptive quizzes and progress tracking",
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#f97316]/20 flex items-center justify-center text-[10px] font-bold text-[#f97316]">
                    {i + 1}
                  </div>
                  <span className="text-neutral-700 text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Quote */}
        <div className="mt-auto pt-10 pb-2 bottom-0 fixed">
          <p className="text-[10.5px] italic text-neutral-600 leading-relaxed">
            &ldquo;We the people of India&rdquo; &mdash; Preamble of the
            Constitution of India
          </p>
        </div>
      </div>
    </section>
  );
}
