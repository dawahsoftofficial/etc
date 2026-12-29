import NextImage, { type ImageProps } from "next/image";
import { MEDIA_PREFIX } from "@/lib/media-path";

/**
 * next/image, but only media (/media/…) goes through the optimizer. Its internal fetch of a local file carries no
 * headers, so the private-preview login gate would refuse files from public/ and the image would break.
 */
export default function Image(props: ImageProps) {
  const skip = typeof props.src === "string" && !props.src.startsWith(MEDIA_PREFIX);
  return <NextImage {...props} unoptimized={props.unoptimized || skip} />;
}
