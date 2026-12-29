type Props = {
  /** Path under /images, without the ending. There is also a smaller "-s" version. */
  name: string;
  /** Widths in pixels of the small and the large version. */
  widths: [number, number];
  sizes: string;
  alt?: string;
  className?: string;
};

/** A photo that loads the small or the large file, depending on the screen. */
export function Picture({ name, widths, sizes, alt = "", className }: Props) {
  return (
    <img
      className={className}
      src={`/images/${name}.webp`}
      srcSet={`/images/${name}-s.webp ${widths[0]}w, /images/${name}.webp ${widths[1]}w`}
      sizes={sizes}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  );
}
