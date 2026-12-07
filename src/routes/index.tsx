import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/op/$screen", params: { screen: "registration" } });
  },
  head: () => ({
    meta: [
      { title: "Gouthami Multi Speciality Hospital — HIMS" },
      { name: "description", content: "Out-Patient module: registration, consultation, procedures, billing and due collection." },
      { property: "og:title", content: "Gouthami Multi Speciality Hospital — HIMS" },
      { property: "og:description", content: "Out-Patient module: registration, consultation, procedures, billing and due collection." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
