import { resolveCountry } from "../lib/resolveCountry";
import HomeClient from "../components/HomeClient";

export async function generateMetadata({ searchParams }) {
  const country = await resolveCountry(searchParams);

  return {
    title: country.siteTitle,
    description: country.description,
  };
}

export default async function Page({ searchParams }) {
  const country = await resolveCountry(searchParams);

  return <HomeClient country={country} />;
}
