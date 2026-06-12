import TaxForm from "@/components/TaxForm";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-zinc-50 tracking-tight">
            Tech Salary Tax Calculator
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-zinc-400">
            Estimate your take-home pay, including RSUs, bonuses, and deductions.
          </p>
        </header>

        <main>
          <TaxForm />
        </main>
      </div>
    </div>
  );
}
