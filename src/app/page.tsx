"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { galleryNames, Language, wedding } from "@/config/wedding";

type PhotoSlotProps = {
  name: string;
  url?: string;
  src?: string;
  priority?: boolean;
  className?: string;
};

function PhotoSlot({ name, url, src, priority = false, className = "" }: PhotoSlotProps) {
  const [available, setAvailable] = useState(true);
  const imageUrl = url || src || `/images/${name}.jpg`;

  if (!available) {
    return (
      <div className={`photo-placeholder ${className}`} role="img" aria-label={`Photo placeholder: ${name}`}>
        <span>Put photo here: {name}</span>
      </div>
    );
  }

  return (
    // The native image keeps the placeholder fallback and lazy-loading behavior simple.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageUrl}
      alt=""
      className={className}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      onError={() => setAvailable(false)}
    />
  );
}

function CoupleGif() {
  const [gifState, setGifState] = useState<"checking" | "ready" | "missing">("checking");

  useEffect(() => {
    let cancelled = false;

    fetch(wedding.coupleGif, { method: "HEAD" })
      .then((response) => {
        if (!cancelled) setGifState(response.ok ? "ready" : "missing");
      })
      .catch(() => {
        if (!cancelled) setGifState("missing");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (gifState === "ready") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={wedding.coupleGif}
        alt="Animated portrait of Cúc & Việt"
        className="couple-gif"
        loading="eager"
        onError={() => setGifState("missing")}
      />
    );
  }

  return (
    <div className="couple-gif-placeholder" role="img" aria-label="Cúc & Việt">
      <span className="couple-heart" aria-hidden="true">♥</span>
      <span className="couple-monogram">C <b>&amp;</b> V</span>
    </div>
  );
}

function OrnamentDivider() {
  return (
    <div className="ornament-divider" aria-hidden="true">
      <svg width="200" height="22" viewBox="0 0 200 22" fill="none">
        <circle cx="18" cy="11" r="9" fill="currentColor" fillOpacity="0.15" />
        <line x1="31" y1="11" x2="88" y2="11" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.3" />
        <path d="M88,11 L100,1 L112,11 L100,21 Z" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.4" fill="currentColor" fillOpacity="0.08" />
        <circle cx="100" cy="11" r="2.2" fill="currentColor" fillOpacity="0.55" />
        <line x1="112" y1="11" x2="169" y2="11" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.3" />
        <circle cx="182" cy="11" r="9" fill="currentColor" fillOpacity="0.15" />
      </svg>
    </div>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow?: string; title: string }) {
  return (
    <header className="section-heading">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      <OrnamentDivider />
    </header>
  );
}

function HomeInner() {
  const searchParams = useSearchParams();
  const groomOnly = searchParams.get("side") === "groom";
  const langParam = searchParams.get("lang");

  const [language, setLanguage] = useState<Language>(() =>
    langParam === "en" || langParam === "vi" ? langParam : "vi"
  );
  const [opened, setOpened] = useState(false);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isGroomCountdown, setIsGroomCountdown] = useState(groomOnly);
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(pointer: coarse)").matches
    ) return;

    let lastX = 0;
    let lastY = 0;
    let lastTime = 0;
    let particleIndex = 0;

    const moveCursor = (event: PointerEvent) => {
      const now = performance.now();
      const distance = Math.hypot(event.clientX - lastX, event.clientY - lastY);

      document.documentElement.style.setProperty("--cursor-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${event.clientY}px`);

      if (distance > 10 && now - lastTime > 45) {
        for (let i = 0; i < 3; i++) {
          const particle = document.createElement("span");
          particle.className = "cursor-petal";
          particle.style.left = `${event.clientX + (Math.random() - 0.5) * 14}px`;
          particle.style.top = `${event.clientY + (Math.random() - 0.5) * 14}px`;
          particle.style.setProperty("--particle-rotation", `${particleIndex * 31 + i * 55}deg`);
          const driftX = (Math.random() - 0.5) * 32 + 10;
          const driftY = Math.random() * 28 + 24;
          particle.style.setProperty("--particle-dx", `${driftX}px`);
          particle.style.setProperty("--particle-dy", `${driftY}px`);
          particleIndex += 1;
          document.body.appendChild(particle);
          window.setTimeout(() => particle.remove(), 950);
        }
        lastX = event.clientX;
        lastY = event.clientY;
        lastTime = now;
      }
    };

    window.addEventListener("pointermove", moveCursor, { passive: true });
    return () => window.removeEventListener("pointermove", moveCursor);
  }, []);

  useEffect(() => {
    const brideTime = new Date(wedding.dateISO).getTime();
    const groomTime = new Date(wedding.groomDateISO).getTime();
    const update = () => {
      if (groomOnly) {
        const distance = Math.max(0, groomTime - Date.now());
        setIsGroomCountdown(true);
        setCountdown({
          days: Math.floor(distance / 86400000),
          hours: Math.floor((distance / 3600000) % 24),
          minutes: Math.floor((distance / 60000) % 60),
          seconds: Math.floor((distance / 1000) % 60),
        });
      } else {
        const past = Date.now() >= brideTime;
        const target = past ? groomTime : brideTime;
        const distance = Math.max(0, target - Date.now());
        setIsGroomCountdown(past);
        setCountdown({
          days: Math.floor(distance / 86400000),
          hours: Math.floor((distance / 3600000) % 24),
          minutes: Math.floor((distance / 60000) % 60),
          seconds: Math.floor((distance / 1000) % 60),
        });
      }
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [groomOnly]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (opened) return;

    const previousOverflow = document.body.style.overflow;
    const previousTouchAction = document.body.style.touchAction;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.touchAction = previousTouchAction;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [opened]);

  useEffect(() => {
    const elements = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [opened, language]);

  useEffect(() => {
    if (!lightbox) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setLightbox(null);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [lightbox]);

  const t = (copy: { en: string; vi: string }) => copy[language];

  return (
    <>
      {!opened && (
        <div
          className="cover"
          aria-label={t(wedding.open)}
          onClick={() => setOpened(true)}
        >
          <div className="petals" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, index) => <i key={index} style={{ "--i": index } as React.CSSProperties} />)}
          </div>
          <div className="cover-inner">
            <p className="cover-kicker">{t(wedding.loading)}</p>
            <button className="envelope" type="button" onClick={() => setOpened(true)} aria-label={t(wedding.open)}>
              <span className="envelope-flap" />
              <span className="wax-seal">C<span>&amp;</span>V</span>
            </button>
            <div className="cover-couple"><CoupleGif /></div>
            <p className="cover-hint">{t(wedding.open)}</p>
            <div className="cover-language" aria-label="Language">
              <button
                type="button"
                className={language === "en" ? "active" : ""}
                onClick={(event) => {
                  event.stopPropagation();
                  setLanguage("en");
                }}
              >
                EN
              </button>
              <button
                type="button"
                className={language === "vi" ? "active" : ""}
                onClick={(event) => {
                  event.stopPropagation();
                  setLanguage("vi");
                }}
              >
                VI
              </button>
            </div>
          </div>
        </div>
      )}

      <main>
        <div className="page-petals" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, index) => <i key={index} style={{ "--i": index } as React.CSSProperties} />)}
        </div>
        <nav className="language-nav" aria-label="Language">
          <button type="button" className={language === "en" ? "active" : ""} onClick={() => setLanguage("en")}>EN</button>
          <button type="button" className={language === "vi" ? "active" : ""} onClick={() => setLanguage("vi")}>VI</button>
        </nav>

        <section className="hero" id="top">
          <div className="hero-photo">
            <PhotoSlot name="hero" url={wedding.photos.hero} priority />
          </div>
          <div className="hero-content">
            <p className="eyebrow">{groomOnly ? t(wedding.scheduleGroomDays[1].date) : t(wedding.date)}</p>
            <h1>{t(wedding.couple)}</h1>
            <div className="hero-couple"><CoupleGif /></div>
            <p className="hero-venue">{groomOnly ? t(wedding.groomVenueTitle) : t(wedding.venue)}</p>
            <p className="tagline">{t(wedding.tagline)}</p>
            <a className="text-link" href="#fun-story">{language === "en" ? "Our story" : "Câu chuyện của chúng mình"} <span>↓</span></a>
          </div>
        </section>

        <section className="story section reveal invite-section" id="story">
          <SectionTitle eyebrow={language === "en" ? "How we got here" : "Hành trình của chúng mình"} title={t(wedding.storyTitle)} />
          <div className="story-grid">
            {wedding.story.map((moment, index) => (
              <article className="story-card" key={moment.name}>
                <div className="story-photo">
                  <PhotoSlot name={moment.name} url={wedding.photos[moment.name as keyof typeof wedding.photos]} />
                  <span className="story-number">0{index + 1}</span>
                </div>
                {/* <p className="moment-date">{t(moment.date)}</p> */}
                <h3>{t(moment.title)}</h3>
                <p>{t(moment.caption)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="details section reveal invite-section" id="details">
          <SectionTitle eyebrow={groomOnly
            ? (language === "en" ? "Groom's celebration" : "Tiệc nhà trai")
            : (language === "en" ? "The wedding day" : "Ngày cưới")
          } title={t(wedding.detailsTitle)} />
          <div className="countdown" aria-label={t(isGroomCountdown ? wedding.countdownGroom : wedding.countdown)}>
            {[
              [countdown.days, language === "en" ? "Days" : "Ngày"],
              [countdown.hours, language === "en" ? "Hours" : "Giờ"],
              [countdown.minutes, language === "en" ? "Minutes" : "Phút"],
              [countdown.seconds, language === "en" ? "Seconds" : "Giây"],
            ].map(([value, label]) => (
              <div key={String(label)}><strong>{String(value).padStart(2, "0")}</strong><span>{label}</span></div>
            ))}
          </div>

          {!groomOnly && (
            <div className="details-grid">
              <div className="venue-photo"><PhotoSlot name="venue" url={wedding.photos.venue} /></div>
              <div className="venue-info">
                <p className="eyebrow">{t(wedding.ceremony)}</p>
                <h3>{t(wedding.venue)}</h3>
                <p>{t(wedding.date)}</p>
                <p>{wedding.ceremonyTime}</p>
                <address>{t(wedding.address)}</address>
                <ol className="venue-schedule">
                  {wedding.schedule.map((item) => (
                    <li key={item.time}><time>{item.time}</time><span>{t(item.label)}</span></li>
                  ))}
                </ol>
                <a className="button" href={wedding.mapsUrl} target="_blank" rel="noreferrer">
                  {language === "en" ? "View on Google Maps" : "Xem trên Google Maps"} ↗
                </a>
              </div>
            </div>
          )}

          <div className="details-grid details-grid--groom">
            <div className="venue-info">
              <p className="eyebrow">{language === "en" ? "Groom's side" : "Nhà trai"}</p>
              <h3>{t(wedding.groomVenueTitle)}</h3>
              <address>{t(wedding.groomAddress)}</address>
              <ol className="venue-schedule">
                {wedding.scheduleGroomDays.map((day) => (
                  <React.Fragment key={t(day.date)}>
                    <li className="venue-schedule-date">{t(day.date)}</li>
                    {day.items.map((item) => (
                      <li key={item.time || t(item.label)}>
                        <time>{item.time}</time>
                        <span>
                          {t(item.label)}
                          {item.note && <small className="schedule-note">{t(item.note)}</small>}
                        </span>
                      </li>
                    ))}
                  </React.Fragment>
                ))}
              </ol>
              <a className="button" href={wedding.groomMapsUrl} target="_blank" rel="noreferrer">
                {language === "en" ? "View on Google Maps" : "Xem trên Google Maps"} ↗
              </a>
            </div>
            <div className="venue-photo">
              <PhotoSlot name="groom-venue" url={wedding.photos["groom-venue"]} />
            </div>
          </div>
        </section>

        <section className="video-section section reveal" id="film">
          <SectionTitle
            eyebrow={language === "en" ? "Before the big day" : "Trước ngày trọng đại"}
            title={t(wedding.videoTitle)}
          />
          <p className="video-intro">{t(wedding.videoIntro)}</p>
          <div className="video-frame">
            <iframe
              src="https://www.youtube.com/embed/5b7OIRJpsbY?si=7RmqaX4px69zrwtm"
              title={t(wedding.videoTitle)}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              loading="lazy"
            />
          </div>
        </section>

        <section className="fun-story section reveal" id="fun-story">
          <SectionTitle
            eyebrow={language === "en" ? "A few little highlights" : "Những mẩu chuyện nhỏ"}
            title={t(wedding.funStoryTitle)}
          />
          <p className="fun-story-intro">{t(wedding.funStoryIntro)}</p>
          <div className="fun-facts">
            {wedding.funFacts.map((fact, index) => (
              <article key={fact.value} style={{ "--fact-index": index } as React.CSSProperties}>
                <strong>{fact.value}</strong>
                <h3>{t(fact.label)}</h3>
                <p>{t(fact.note)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="faq section reveal" id="faq">
          <SectionTitle eyebrow="FAQ" title={t(wedding.faqTitle)} />
          <div className="accordion">
            {wedding.faq.map((item, index) => (
              <details key={index} name="wedding-faq" open={index === 0 ? true : undefined}>
                <summary>
                  <span className="faq-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <span className="faq-question">{t(item.q)}</span>
                  <i aria-hidden="true" />
                </summary>
                <p>{t(item.a)}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="gallery section reveal" id="gallery">
          <SectionTitle eyebrow={language === "en" ? "Through the years" : "Theo từng khoảnh khắc"} title={t(wedding.galleryTitle)} />
          <div className="gallery-grid">
            {galleryNames.map((name) => (
              <button key={name} type="button" onClick={() => setLightbox(name)} aria-label={language === "en" ? "Open photo" : "Mở ảnh"}>
                <PhotoSlot name={name} url={wedding.photos[name]} />
              </button>
            ))}
          </div>
        </section>

        {lightbox && (
          <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setLightbox(null)}>
            <button type="button" aria-label="Close photo" onClick={() => setLightbox(null)}>×</button>
            <div onClick={(event) => event.stopPropagation()}>
              <PhotoSlot name={lightbox} url={wedding.photos[lightbox as keyof typeof wedding.photos]} />
            </div>
          </div>
        )}

        <footer>
          <p className="footer-names">{t(wedding.couple)}</p>
          <p>{t(wedding.footerText)}</p>
          <p className="gift">{t(wedding.gift)}</p>
        </footer>
      </main>
    </>
  );
}

export default function Home() {
  return (
    <Suspense>
      <HomeInner />
    </Suspense>
  );
}
