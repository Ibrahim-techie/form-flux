import { api } from "~/trpc/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const health = await api.health.getHealth.query().catch(() => null);
  return (
    <main className="min-h-screen min-w-screen flex justify-center items-center">
      <div>
        <h1 className="text-3xl">Streamyst - Stream in Style</h1>
        <h2>Server Status: {health?.status ?? "API unavailable"}</h2>
      </div>
    </main>
  );
}
