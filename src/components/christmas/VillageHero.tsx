export function VillageHero({
    caption,
    compact = false,
}: {
    caption?: string
    compact?: boolean
}) {
    return (
        <div className="village-shelf">
            <img
                src="/images/christmas-village-hero.jpg"
                alt="Poble nevat nadalenc"
                className={`w-full object-cover object-[center_35%] ${compact ? 'h-40 sm:h-48' : 'h-56 sm:h-72'}`}
            />
            {caption ? (
                <div className="absolute inset-x-0 bottom-8 bg-gradient-to-t from-[#16382c]/90 via-[#16382c]/40 to-transparent px-4 pb-2 pt-10">
                    <p className="font-display text-lg text-cream">{caption}</p>
                </div>
            ) : null}
        </div>
    )
}
