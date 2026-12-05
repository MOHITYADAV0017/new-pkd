import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Bell,
  Check,
  CloudRain,
  CloudSun,
  Droplets,
  Gauge,
  Layers,
  Lightbulb,
  LineChart,
  MapPin,
  MousePointer2,
  PieChart,
  Sparkles,
  Sprout,
  ThermometerSun,
  Waves,
  WifiOff,
  Wind,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ks/Logo";
import { ThemeToggle } from "@/components/ks/ThemeToggle";
import { LocationSearch } from "@/components/ks/LocationSearch";
import { AboutDataModal } from "@/components/ks/AboutDataModal";
import { FarmScene3D } from "@/components/ks/FarmScene3D";
import { TiltCard } from "@/components/ks/TiltCard";
import { Reveal } from "@/components/ks/Reveal";
import { setActiveLocation } from "@/lib/locationStore";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KrishiSense — Weather + Soil Intelligence for Smarter Farming" },
      {
        name: "description",
        content:
          "Free live weather, soil moisture and temperature at multiple depths, soil composition and crop advice for any farm location.",
      },
      { property: "og:title", content: "KrishiSense — Weather + Soil Intelligence" },
      {
        property: "og:description",
        content: "Live weather, soil data and crop advice for smarter farming.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const features = [
  {
    icon: CloudSun,
    title: "Live Weather",
    text: "Current conditions, hourly charts and a 7-day forecast for your exact farm.",
    tone: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
  {
    icon: Layers,
    title: "Multi-depth Soil Data",
    text: "Soil temperature and moisture from the surface down to 81 cm.",
    tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    icon: PieChart,
    title: "Soil Composition",
    text: "Sand, silt and clay mix, texture class, pH and organic carbon.",
    tone: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  {
    icon: Sprout,
    title: "AI Crop Recommendation",
    text: "Top crops ranked for your soil, weather and season — with reasons.",
    tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    icon: Bell,
    title: "Smart Alerts",
    text: "Frost, heatwave, heavy rain, wind, drought and disease risk warnings.",
    tone: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    icon: WifiOff,
    title: "Offline-safe Cache",
    text: "Last known data stays available when the network is weak.",
    tone: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
];

const steps = [
  {
    icon: MapPin,
    title: "Pick your location",
    text: "Search your village or town, or save several fields.",
  },
  {
    icon: LineChart,
    title: "See weather + soil",
    text: "We combine weather models and global soil maps for your spot.",
  },
  {
    icon: Lightbulb,
    title: "Act with confidence",
    text: "Get crop suggestions and alerts tuned to your own thresholds.",
  },
];

const stats = [
  { value: "7-day", label: "Forecast horizon", icon: CloudSun },
  { value: "81 cm", label: "Soil depth profile", icon: Waves },
  { value: "250 m", label: "Soil map resolution", icon: Gauge },
  { value: "6 types", label: "Field risk alerts", icon: Bell },
];

const soilLayers = [
  {
    name: "Topsoil",
    depth: "0–5 cm",
    text: "Organic carbon, pH and texture class.",
    color: "#5d3f26",
  },
  {
    name: "Root zone",
    depth: "5–20 cm",
    text: "Seedbed moisture and temperature.",
    color: "#7a5232",
  },
  { name: "Subsoil", depth: "20–50 cm", text: "Water storage for dry spells.", color: "#9a6842" },
  {
    name: "Deep profile",
    depth: "50–81 cm",
    text: "Long-term moisture reserve.",
    color: "#b58458",
  },
];

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing-page relative min-h-screen overflow-x-clip">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[1180px] overflow-hidden"
        aria-hidden="true"
      >
        <div className="hero-sky" />
        <div className="hero-aurora" />
        <div className="grid-floor" />
      </div>

      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            <a
              href="#features"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Features
            </a>
            <a
              href="#soil"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Soil layers
            </a>
            <a
              href="#how"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              How it works
            </a>
          </nav>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button asChild variant="ghost" className="hidden h-11 px-4 sm:inline-flex">
              <Link to="/login">Log in</Link>
            </Button>
            <Button asChild className="h-11 gap-1.5 px-4 sm:px-5">
              <Link to="/register">
                Get started
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* ------------------------------------------------------------ hero */}
        <section className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 lg:grid-cols-[0.94fr_1.06fr] lg:gap-8 lg:pb-24 lg:pt-14">
          <div className="relative">
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-sm font-medium text-primary">
                <Sparkles className="size-4" aria-hidden />
                Free · No sensors needed
              </p>
            </Reveal>

            <Reveal delay={70}>
              <h1 className="mt-5 max-w-3xl text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl xl:text-7xl">
                Weather + Soil <span className="text-gradient">Intelligence</span> for Smarter
                Farming
              </h1>
            </Reveal>

            <Reveal delay={140}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
                Know your field before you sow, spray or irrigate. Live forecasts and soil
                conditions for any location — presented in a living 3D field.
              </p>
            </Reveal>

            <Reveal delay={210}>
              <div className="mt-8 max-w-xl rounded-2xl border border-border/80 bg-card/70 p-2 shadow-card backdrop-blur-xl">
                <LocationSearch
                  size="lg"
                  placeholder="Search your village or town to begin…"
                  onSelect={(r) => {
                    setActiveLocation({
                      id: r.id,
                      name: r.name,
                      latitude: r.latitude,
                      longitude: r.longitude,
                      ...(r.admin1 ? { admin1: r.admin1 } : {}),
                      ...(r.country ? { country: r.country } : {}),
                    });
                    navigate({ to: "/dashboard" });
                  }}
                />
              </div>
            </Reveal>

            <Reveal delay={280}>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {["Free forever", "No field hardware", "Works on weak networks"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <span className="grid size-4 place-items-center rounded-full bg-primary/15 text-primary">
                      <Check className="size-3" aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* 3D scene */}
          <Reveal delay={160} className="relative mx-auto w-full max-w-[620px] lg:max-w-none">
            <div className="scene-halo" aria-hidden="true" />

            <div
              className="scene-stage relative aspect-square select-none"
              data-cursor="grab"
              data-cursor-label="Drag"
            >
              <FarmScene3D />

              <div className="pointer-events-none absolute inset-0 z-10">
                <div
                  className="float-chip scene-chip absolute left-1 top-4 flex items-center gap-2 rounded-2xl px-3 py-2 sm:left-0 sm:top-6"
                  style={{ animationDelay: "0s" }}
                >
                  <CloudSun className="size-5 text-amber-500" aria-hidden />
                  <span className="text-xs leading-tight">
                    <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
                      Right now
                    </span>
                    <span className="font-semibold">24°C · Clear sky</span>
                  </span>
                </div>

                <div
                  className="float-chip scene-chip absolute right-0 top-[34%] flex items-center gap-2 rounded-2xl px-3 py-2 sm:-right-2"
                  style={{ animationDelay: "1.4s" }}
                >
                  <Droplets className="size-5 text-cyan-500" aria-hidden />
                  <span className="text-xs leading-tight">
                    <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
                      Root zone
                    </span>
                    <span className="font-semibold">38% moisture</span>
                  </span>
                </div>

                <div
                  className="float-chip scene-chip absolute bottom-[20%] left-0 hidden items-center gap-2 rounded-2xl px-3 py-2 sm:flex"
                  style={{ animationDelay: "2.2s" }}
                >
                  <CloudRain className="size-5 text-sky-500" aria-hidden />
                  <span className="text-xs leading-tight">
                    <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
                      Next 24 hours
                    </span>
                    <span className="font-semibold">12 mm rain</span>
                  </span>
                </div>

                <div
                  className="float-chip scene-chip absolute bottom-[24%] right-0 hidden items-center gap-2 rounded-2xl px-3 py-2 sm:flex"
                  style={{ animationDelay: "0.8s" }}
                >
                  <Wind className="size-5 text-emerald-500" aria-hidden />
                  <span className="text-xs leading-tight">
                    <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
                      Wind
                    </span>
                    <span className="font-semibold">11 km/h</span>
                  </span>
                </div>

                <div className="scene-hint absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-medium">
                  <MousePointer2 className="size-3.5" aria-hidden />
                  <span className="sm:hidden">Tap the pond to ripple</span>
                  <span className="hidden sm:inline">Drag to spin · scroll to orbit</span>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between px-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-primary" />
                </span>
                Live 3D field · drag to orbit
              </span>
              <span className="hidden items-center gap-1 sm:inline-flex">
                <ThermometerSun className="size-3.5" aria-hidden /> Weather + soil model
              </span>
            </div>
          </Reveal>
        </section>

        {/* ----------------------------------------------------------- stats */}
        <section className="mx-auto max-w-7xl px-4 pb-20" aria-label="Coverage at a glance">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <Reveal key={stat.label} delay={index * 70}>
                <div className="group relative h-full overflow-hidden rounded-2xl border bg-card/70 p-5 shadow-card backdrop-blur transition-colors hover:border-primary/40">
                  <div className="absolute -right-6 -top-6 size-20 rounded-full bg-primary/10 blur-2xl transition-transform duration-500 group-hover:scale-150" />
                  <stat.icon className="size-5 text-primary" aria-hidden />
                  <p className="mt-4 text-3xl font-extrabold tracking-tight">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* -------------------------------------------------------- features */}
        <section
          id="features"
          className="relative mx-auto max-w-7xl px-4 pb-24"
          aria-labelledby="features"
        >
          <div
            className="pointer-events-none absolute right-4 top-24 -z-10 size-80 rounded-full bg-primary/10 blur-3xl"
            aria-hidden="true"
          />

          <Reveal className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              <span className="h-px w-6 bg-primary/50" aria-hidden="true" />
              Field intelligence
            </p>
            <h2
              id="features"
              className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Everything your field needs to know
            </h2>
            <p className="mt-3 text-muted-foreground">
              Tilt, hover and explore each card — every layer of data is built to be understood at a
              glance.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <Reveal key={feature.title} delay={(index % 3) * 90}>
                <TiltCard
                  className="h-full"
                  innerClassName="group relative h-full overflow-hidden rounded-3xl border bg-card/80 p-6 shadow-card backdrop-blur transition-colors duration-300 hover:border-primary/40"
                >
                  <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
                  <span
                    className="pointer-events-none absolute right-5 top-5 text-[11px] font-semibold tracking-[0.22em] text-muted-foreground/40 transition-colors group-hover:text-primary/60"
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`tilt-depth grid size-12 place-items-center rounded-2xl transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 ${feature.tone}`}
                  >
                    <feature.icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="tilt-depth mt-5 text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{feature.text}</p>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100">
                    Included free <ArrowRight className="size-3.5" aria-hidden />
                  </span>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------------------ soil */}
        <section id="soil" className="mx-auto max-w-7xl px-4 pb-24" aria-labelledby="soil-heading">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] border bg-gradient-to-br from-card via-card to-secondary/60 p-6 shadow-card sm:p-10 lg:p-14">
              <div
                className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/10 blur-3xl"
                aria-hidden="true"
              />

              <div className="relative grid items-center gap-12 lg:grid-cols-[1fr_0.85fr]">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                    Below the surface
                  </p>
                  <h2
                    id="soil-heading"
                    className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl"
                  >
                    See the soil your roots actually feel
                  </h2>
                  <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">
                    Most apps stop at the surface. KrishiSense profiles temperature and moisture at
                    four depths, so you can time irrigation, sowing and spraying with real root-zone
                    context.
                  </p>

                  <ul className="mt-8 space-y-3">
                    {soilLayers.map((layer) => (
                      <li
                        key={layer.name}
                        className="flex items-start gap-3 rounded-2xl border border-transparent p-2 transition-colors hover:border-border hover:bg-card/70"
                      >
                        <span
                          className="mt-1 size-3 shrink-0 rounded-full ring-2 ring-white/40"
                          style={{ backgroundColor: layer.color }}
                          aria-hidden="true"
                        />
                        <span>
                          <span className="flex flex-wrap items-baseline gap-x-2">
                            <span className="font-semibold">{layer.name}</span>
                            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                              {layer.depth}
                            </span>
                          </span>
                          <span className="block text-sm text-muted-foreground">{layer.text}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative flex min-h-[440px] items-center justify-center pb-20 pt-8 perspective-[1200px]">
                  <div
                    className="absolute size-64 rounded-full bg-primary/20 blur-3xl"
                    aria-hidden="true"
                  />
                  <div className="soil-float w-full max-w-[340px]">
                    <div
                      className="soil-stack -translate-y-4 scale-90"
                      role="img"
                      aria-label="Isometric cross-section of soil layers from topsoil down to 81 cm"
                    >
                      {soilLayers.map((layer, index) => (
                        <div
                          key={layer.name}
                          className="soil-layer mx-auto flex h-16 items-end justify-between rounded-2xl border border-white/20 px-4 shadow-2xl"
                          style={{
                            ["--layer" as string]: index,
                            width: `${100 - index * 7}%`,
                            backgroundColor: layer.color,
                            boxShadow: "0 26px 40px -24px oklch(0 0 0 / 65%)",
                          }}
                        >
                          <span className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/75">
                            {layer.depth}
                          </span>
                          <Sprout className="mb-1 size-4 text-white/70" aria-hidden="true" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="absolute right-0 top-1/2 hidden -translate-y-1/2 rotate-90 text-[10px] font-semibold uppercase tracking-[0.35em] text-muted-foreground xl:block">
                    81 cm profile
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ------------------------------------------------------------- how */}
        <section id="how" className="relative px-4 pb-24" aria-labelledby="how-heading">
          <div className="mx-auto max-w-7xl">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                Three steps
              </p>
              <h2
                id="how-heading"
                className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl"
              >
                From your village to a field plan
              </h2>
              <p className="mt-3 text-muted-foreground">
                No setup, no wiring, no subscriptions. Just search and go.
              </p>
            </Reveal>

            <div className="relative mt-12 grid gap-4 md:grid-cols-3">
              <div
                className="step-connector pointer-events-none absolute left-[16%] right-[16%] top-12 hidden h-px md:block"
                aria-hidden="true"
              />
              {steps.map((step, index) => (
                <Reveal key={step.title} delay={index * 90}>
                  <TiltCard
                    className="h-full"
                    innerClassName="relative h-full rounded-3xl border bg-card/80 p-6 pt-8 shadow-card backdrop-blur"
                  >
                    <span className="tilt-depth absolute -top-5 left-6 grid size-12 place-items-center rounded-2xl bg-primary text-lg font-extrabold text-primary-foreground shadow-lg">
                      {index + 1}
                    </span>
                    <span
                      className="absolute right-5 top-4 text-6xl font-black leading-none text-primary/10"
                      aria-hidden="true"
                    >
                      0{index + 1}
                    </span>
                    <step.icon className="mt-4 size-7 text-primary" aria-hidden="true" />
                    <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted-foreground">{step.text}</p>
                  </TiltCard>
                </Reveal>
              ))}
            </div>

            <Reveal className="mt-10 flex justify-center" delay={120}>
              <Button asChild size="lg" className="h-12 gap-2 px-6 text-base">
                <Link to="/register">
                  Create free account <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
            </Reveal>
          </div>
        </section>

        {/* ------------------------------------------------------------- cta */}
        <section className="mx-auto max-w-7xl px-4 pb-24" aria-labelledby="cta-heading">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] bg-hero px-6 py-14 text-white shadow-2xl sm:px-12 sm:py-16">
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="orbit-slow absolute -right-24 -top-24 size-80 rounded-full border border-white/15" />
                <div
                  className="orbit-slow absolute -right-10 top-10 size-56 rounded-full border border-white/10"
                  style={{ animationDirection: "reverse" }}
                />
                <div className="absolute -bottom-24 -left-16 size-72 rounded-full bg-white/10 blur-3xl" />
              </div>
              <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_auto]">
                <div>
                  <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm font-medium backdrop-blur">
                    <Sparkles className="size-4" aria-hidden /> Start before the next sowing window
                  </p>
                  <h2
                    id="cta-heading"
                    className="mt-5 max-w-2xl text-balance text-3xl font-extrabold tracking-tight sm:text-4xl"
                  >
                    Your field already has a story. Read it in 3D.
                  </h2>
                  <p className="mt-3 max-w-xl text-white/85">
                    Save multiple fields, set your own alert thresholds and get crop advice that
                    respects your soil.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                  <Button
                    asChild
                    size="lg"
                    className="h-12 gap-2 bg-white px-6 text-base text-emerald-950 hover:bg-white/90"
                  >
                    <Link to="/register">
                      Get started free <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="h-12 border-white/40 bg-white/10 px-6 text-base text-white hover:bg-white/20 hover:text-white"
                  >
                    <Link to="/login">I already have an account</Link>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="relative z-10 border-t bg-background/60 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center">
          <div>
            <Logo />
            <p className="mt-2 max-w-md">
              Data: Open-Meteo · ISRIC SoilGrids. Model-based, not field sensors.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#features"
              className="rounded-lg px-3 py-2 transition-colors hover:text-foreground"
            >
              Features
            </a>
            <a
              href="#soil"
              className="rounded-lg px-3 py-2 transition-colors hover:text-foreground"
            >
              Soil
            </a>
            <a href="#how" className="rounded-lg px-3 py-2 transition-colors hover:text-foreground">
              How it works
            </a>
            <AboutDataModal />
          </div>
        </div>
      </footer>
    </div>
  );
}
