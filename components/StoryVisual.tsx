import Link from "next/link";
import CategoryArt from "./CategoryArt";
import { assetSrc } from "@/lib/content";

type Props = {
  slug: string;
  headline: string;
  category: string;
  image?: { src: string; alt: string; credit: string; width: number; height: number };
  tall?: boolean;
  eager?: boolean;
};

export default function StoryVisual({ slug, headline, category, image, tall = false, eager = false }: Props) {
  return (
    <Link href={`/article/${slug}/`} className="card-visual-link" aria-label={headline}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="card-visual"
          src={assetSrc(image.src)}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading={eager ? "eager" : "lazy"}
        />
      ) : (
        <CategoryArt category={category} title={headline} seed={slug.length} tall={tall} />
      )}
    </Link>
  );
}
