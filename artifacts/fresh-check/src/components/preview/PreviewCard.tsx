type PreviewCardProps = {
  image?: string;
  title: string;
  description: string;
  domain: string;
};

export function PreviewCard({ image, title, description, domain }: PreviewCardProps) {
  return (
    <div className="bg-card border border-white/8 rounded-2xl overflow-hidden">
      {image && (
        <img
          src={image}
          alt={title}
          className="w-full h-[160px] object-cover"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      )}
      <div className="p-4">
        <p className="text-[11px] text-white/35 mb-1 uppercase tracking-wide">{domain}</p>
        <p className="text-sm font-bold text-white leading-snug mb-1.5 line-clamp-2">{title}</p>
        <p className="text-[12px] text-white/50 leading-relaxed line-clamp-3">{description}</p>
      </div>
    </div>
  );
}
