export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold mb-4">Inventory Aide</h1>
      <p className="text-muted-foreground mb-8">
        Multi-tenant inventory management
      </p>
      <a
        href="/dashboard"
        className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/80"
      >
        Go to Dashboard
      </a>
    </main>
  );
}
