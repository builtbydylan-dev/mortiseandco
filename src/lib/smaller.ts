import { getImageProps } from "next/image";

/** The address of a smaller copy of a picture (at least `width` pixels wide), made by Next.js. */
export function smaller(src: string, width: number) {
  const { props } = getImageProps({ src, alt: "", width, height: width });
  return props.srcSet?.split(" ")[0] ?? src;
}
