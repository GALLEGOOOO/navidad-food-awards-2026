import { Link } from 'react-router-dom'
import { CategoryMedals } from '../components/christmas/CategoryMedals'
import { VillageHero } from '../components/christmas/VillageHero'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'

export function HomePage() {
    return (
        <AppShell>
            <header className="mb-4 text-center">
                <p className="mb-2 text-[11px] uppercase tracking-[0.35em] text-copper">
                    Nadal 2026
                </p>
                <h1 className="brand-title text-4xl sm:text-5xl">Food Awards</h1>
                <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-cream/75">
                    La gala gastronòmica familiar: vota, comparteix i celebra els plats guanyadors.
                </p>
            </header>

            <VillageHero />

            <div className="mt-7">
                <p className="mb-4 text-center font-display text-xl tracking-wide text-cream/90">
                    Els concursos
                </p>
                <CategoryMedals />
            </div>

            <div className="mt-8 soft-panel rounded-[1.75rem] p-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="cream-pill flex flex-1 items-center text-sm text-pine/55">
                        Tria Tapes, Canelons i/o Postres
                    </div>
                    <Link to="/crear" className="block sm:shrink-0">
                        <Button className="w-full min-w-[10rem] sm:w-auto">Crear sala</Button>
                    </Link>
                </div>
                <p className="mt-3 px-1 text-center text-xs text-cream/60">
                    T&apos;han enviat un enllaç? Obre&apos;l i escriu només el teu nom.
                </p>
            </div>

            <section className="mt-6 soft-panel rounded-[1.75rem] p-5">
                <h2 className="font-display text-lg tracking-wide text-gold">Com funciona</h2>
                <ol className="mt-3 space-y-2 text-sm leading-relaxed text-cream/80">
                    <li>1. L&apos;amfitrió tria els concursos (un, dos o tres).</li>
                    <li>2. Comparteix l&apos;enllaç; tothom entra amb el nom.</li>
                    <li>3. Es voten els plats amb estrelles (també mitges).</li>
                    <li>4. La gala fa un podium per cada categoria triada.</li>
                </ol>
            </section>
        </AppShell>
    )
}
