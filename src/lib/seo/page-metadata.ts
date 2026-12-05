import type { Metadata } from "next";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

const ogImage = {
  url: absoluteUrl("/logo.png"),
  alt: SITE_NAME,
};

export function publicPageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: `/${string}` | "/";
}): Metadata {
  const canonical = path;
  const url = absoluteUrl(path === "/" ? "/" : path);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "es_CL",
      url,
      siteName: SITE_NAME,
      title,
      description,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage.url],
    },
  };
}