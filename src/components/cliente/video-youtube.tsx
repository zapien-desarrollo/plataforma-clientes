/** Video no listado de YouTube, sin cookies de seguimiento hasta que se reproduce. */
export function VideoYoutube({ id, titulo }: { id: string; titulo: string }) {
  return (
    <div className="aspect-video w-full overflow-hidden rounded-brand border border-line bg-ink">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0`}
        title={titulo}
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        className="h-full w-full"
      />
    </div>
  );
}
