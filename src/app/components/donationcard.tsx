type DonationCardProps = {
    title: string
    description: string
    image?: string
}
export default function DonationCard({ title, description, image }: DonationCardProps) {
    return (
        <div className="rounded-2xl border overflow-hidden hover:shadow transition">
            {image && <img src={image} alt={title} className="h-40 w-full object-cover" />}
            <div className="p-4">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-gray-600 mt-1">{description}</p>
                <a href="/donate" className="inline-block mt-3 text-sm px-3 py-1.5 rounded-md bg-black text-white">Donasikan</a>
            </div>
        </div>
    )
}