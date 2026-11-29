"use client";

import { Header, Footer } from "@/components/Header";
import { Reveal } from "@/components/Reveal";
import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const SERVICES = [
  { n: "01", title: "Corte clássico", text: "Tesoura, pente, navalha. O essencial elevado a ritual." },
  { n: "02", title: "Fade premium", text: "Degradê com precisão milimétrica. Skin, mid ou drop." },
  { n: "03", title: "Barba completa", text: "Toalha quente, óleos e o silêncio da navalha." },
  { n: "04", title: "Ritual Studio", text: "Tempo de sobra. Corte, barba, hidratação e mãos no ombro." },
];

const BARBERS = [
  {
    name: "Rafael Moura",
    role: "Master Barber",
    img: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Camila Nunes",
    role: "Tesoura & textura",
    img: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Diego Alves",
    role: "Barba & ritual",
    img: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=80",
  },
];

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);

  return (
    <>
      <Header />
      <main>
        <section ref={heroRef} className="hero-section relative">
          <div className="sticky top-0 flex h-screen items-end overflow-hidden">
            <motion.div style={ready ? { scale } : undefined} className="absolute inset-0">
              <Image
                src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=2000&q=80"
                alt="Interior da barbearia"
                fill
                priority
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/20" />
              <div className="grain" />
            </motion.div>
            <motion.div
              style={ready ? { y, opacity } : undefined}
              className="relative z-10 w-full px-6 pb-20 md:px-16 md:pb-24"
            >
              <p className="text-xs uppercase tracking-[0.45em] text-gold">
                Vila Madalena · São Paulo
              </p>
              <h1 className="hero-title font-display mt-4 max-w-5xl leading-[0.95]">
                O corte
                <br />
                como <span className="italic text-gold-soft">ritual</span>
              </h1>
              <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <p className="max-w-md text-paper/75">
                  Escolha o barbeiro. Escolha o horário. Entre, sente, e deixe
                  o tempo do lado de fora.
                </p>
                <Link
                  href="/agendar"
                  className="inline-flex w-fit items-center gap-3 rounded-full bg-gold px-8 py-4 text-xs uppercase tracking-[0.28em] text-ink transition hover:bg-gold-soft"
                >
                  Reservar cadeira →
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        <section id="oficio" className="relative px-6 py-28 md:px-16">
          <div className="gold-line mb-20" />
          <div className="mx-auto grid max-w-7xl gap-16 md:grid-cols-2">
            <Reveal>
              <p className="text-xs uppercase tracking-[0.4em] text-gold">O ofício</p>
              <h2 className="font-display mt-4 text-5xl leading-tight md:text-7xl">
                Não é só um corte.
                <br />
                É presença.
              </h2>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="text-lg leading-relaxed text-paper/70 md:mt-16">
                Cada cadeira tem um mestre. Cada horário é só seu. O Studio
                nasceu para quem valoriza o detalhe: a tesoura no ângulo certo,
                a toalha na temperatura certa, o silêncio entre uma conversa e
                outra.
              </p>
              <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
                {[
                  ["3", "Barbeiros"],
                  ["5", "Serviços"],
                  ["12+", "Anos"],
                ].map(([n, l]) => (
                  <div key={l}>
                    <p className="font-display text-4xl text-gold">{n}</p>
                    <p className="mt-1 text-xs uppercase tracking-widest text-mute">
                      {l}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        <section className="relative h-[80vh] overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=1800&q=80"
            alt="Detalhe do ofício"
            fill
            className="hero-ken object-cover"
          />
          <div className="absolute inset-0 bg-ink/40" />
          <div className="grain" />
          <div className="relative z-10 flex h-full items-center justify-center px-6 text-center">
            <p className="font-display max-w-3xl text-4xl italic md:text-6xl">
              “O tempo aqui não corre. Ele assenta.”
            </p>
          </div>
        </section>

        <section id="servicos" className="px-6 py-28 md:px-16">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.4em] text-gold">Menu</p>
            <h2 className="font-display mt-3 text-5xl md:text-7xl">Serviços</h2>
          </Reveal>
          <div className="mx-auto mt-16 max-w-7xl divide-y divide-white/10">
                {SERVICES.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <div className="service-row group grid items-baseline gap-4 py-10 md:grid-cols-[120px_1fr_auto]">
                  <span className="font-display text-2xl text-gold/70">{s.n}</span>
                  <div>
                    <h3 className="font-display text-3xl transition group-hover:text-gold md:text-5xl">
                      {s.title}
                    </h3>
                    <p className="mt-2 max-w-xl text-paper/60">{s.text}</p>
                  </div>
                  <Link
                    href="/agendar"
                    className="text-xs uppercase tracking-[0.25em] text-mute transition group-hover:text-gold"
                  >
                    Agendar
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="mestres" className="bg-[#100e0c] px-6 py-28 md:px-16">
          <Reveal>
            <p className="text-xs uppercase tracking-[0.4em] text-gold">A equipe</p>
            <h2 className="font-display mt-3 text-5xl md:text-7xl">Seus mestres</h2>
            <p className="mt-4 max-w-lg text-paper/60">
              No agendamento, você escolhe com quem sentar. Cada um com um
              ofício — e uma assinatura.
            </p>
          </Reveal>
          <div className="mx-auto mt-16 grid max-w-7xl gap-6 md:grid-cols-3">
            {BARBERS.map((b, i) => (
              <Reveal key={b.name} delay={i * 0.12}>
                <article className="group relative overflow-hidden">
                  <div className="relative aspect-[3/4]">
                    <Image
                      src={b.img}
                      alt={b.name}
                      fill
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-gold">
                      {b.role}
                    </p>
                    <h3 className="font-display mt-1 text-3xl">{b.name}</h3>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="px-6 py-28 md:px-16">
          <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-4">
            {[
              ["01", "Escolha o serviço"],
              ["02", "Escolha o barbeiro"],
              ["03", "Veja horários livres"],
              ["04", "Confirme. Pronto."],
            ].map((item, i) => (
              <Reveal key={item[0]} delay={i * 0.1}>
                <p className="font-display text-5xl text-gold/40">{item[0]}</p>
                <p className="mt-4 text-lg">{item[1]}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="relative overflow-hidden px-6 py-32 text-center md:px-16">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(198,161,91,0.12),_transparent_60%)]" />
          <Reveal>
            <h2 className="font-display relative text-5xl md:text-8xl">
              Sua cadeira
              <br />
              está esperando.
            </h2>
            <Link
              href="/agendar"
              className="relative mt-10 inline-flex rounded-full bg-gold px-10 py-4 text-xs uppercase tracking-[0.3em] text-ink hover:bg-gold-soft"
            >
              Agendar agora
            </Link>
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}
