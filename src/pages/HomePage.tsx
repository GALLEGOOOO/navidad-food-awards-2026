import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { Button } from '../components/ui/Button'

export function HomePage() {
    return (
        <AppShell>
            <header className="mb-5 text-center">
                <p className="mb-2 text-sm uppercase tracking-[0.28em] text-gold/80">Nadal 2026</p>
                <h1 className="text-balance font-display text-4xl leading-tight text-cream sm:text-5xl">
                    Food Awards
                </h1>
                <p className="mx-auto mt-3 max-w-sm text-base text-cream/80">
                    La gala gastronòmica familiar: vota, comparteix i celebra els plats guanyadors.
                </p>
            </header>

            <div className="postcard-frame relative overflow-hidden rounded-[1.75rem] bg-fir/50">
                <img
                    src="/images/christmas-village-hero.jpg"
                    alt="Poble nevat nadalenc il·lustrat"
                    className="h-56 w-full object-cover object-center sm:h-72"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-pine via-pine/70 to-transparent p-4 pt-16">
                    <p className="font-display text-lg text-cream">Tapes · Canelons · Postres</p>
                </div>
            </div>

            <div className="mt-6 grid gap-3">
                <Link to="/crear" className="block">
                    <Button className="w-full">Crear sala de competició</Button>
                </Link>
                <p className="text-center text-sm text-cream/70">
                    T&apos;han enviat un enllaç? Obre&apos;l i escriu només el teu nom.
                </p>
            </div>

            <section className="mt-8 rounded-3xl border border-gold/20 bg-fir/40 p-5">
                <h2 className="font-display text-xl text-gold">Com funciona</h2>
                <ol className="mt-3 space-y-2 text-sm text-cream/85">
                    <li>1. L&apos;amfitrió tria els concursos (Tapes, Canelons i/o Postres).</li>
                    <li>2. Comparteix l&apos;enllaç; tothom entra només amb el nom.</li>
                    <li>3. Es voten els plats amb estrelles (també mitges).</li>
                    <li>4. La gala fa un podium (3r–2n–1r) per cada categoria triada.</li>
                </ol>
            </section>
        </AppShell>
    )
}
