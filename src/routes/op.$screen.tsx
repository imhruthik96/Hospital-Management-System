import { createFileRoute, notFound } from "@tanstack/react-router";
import { Shell } from "@/components/hims/Shell";
import { ScreenForm } from "@/components/hims/ScreenForm";
import { findScreen } from "@/lib/op-screens";

export const Route = createFileRoute("/op/$screen")({
  loader: ({ params }) => {
    const s = findScreen(params.screen);
    if (!s) throw notFound();
    return { title: s.title };
  },
  head: ({ loaderData }) => {
    const t = `${loaderData?.title ?? "Out-Patient"} — Gouthami HIMS`;
    const d = "Gouthami Multi Speciality Hospital Out-Patient module.";
    return { meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] };
  },
  component: OpScreen,
  notFoundComponent: () => <Shell><p className="p-6 text-sm">This screen does not exist.</p></Shell>,
  errorComponent: () => <Shell><p className="p-6 text-sm">This screen didn't load.</p></Shell>,
});

function OpScreen() {
  const { screen } = Route.useParams();
  const s = findScreen(screen);
  if (!s) return null;
  return <Shell><ScreenForm key={s.slug} screen={s} /></Shell>;
}
