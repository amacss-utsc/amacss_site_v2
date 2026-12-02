import Link from "next/link"

export default function EventUnavailable() {
  return (
    <main className="flex min-h-full items-center justify-center bg-gray-90 px-7 py-12 text-gray-02 lg:rounded-tl-[32px]">
      <section className="max-w-xl text-center">
        <h1 className="text-3xl font-black">Couldn’t load this event</h1>
        <p className="mt-4">Please try again shortly.</p>
        <Link
          href="/events"
          className="mt-6 inline-block text-blue-10 underline"
        >
          Back to events
        </Link>
      </section>
    </main>
  )
}
