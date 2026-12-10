export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-4 px-6 py-12">
      <h1 className="text-3xl font-semibold">Reservas</h1>
      <p className="text-muted-foreground">
        Fundação pronta. O domínio será definido na entrevista da implementação.
      </p>
      <a
        className="inline-flex min-h-touch w-fit items-center rounded-md bg-primary px-4 text-primary-foreground"
        href="/api/health"
      >
        Ver status da API
      </a>
    </main>
  );
}
