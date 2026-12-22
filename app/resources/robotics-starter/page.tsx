import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Robotics Starter Guide: Plan a First Microcontroller Project",
  description: "A practical beginner guide to planning a safe, testable robotics project with a microcontroller, sensors, motors and a clear budget.",
};

const sections = [
  { title: "1. Start with one measurable problem", body: "Choose a small task such as detecting an obstacle, measuring room temperature or moving a lightweight model through a simple route. Write down what the system should detect, what output it should produce and how you will know it worked." },
  { title: "2. Draw the system before buying parts", body: "Sketch the controller, power source, inputs and outputs. A typical learning project may use a microcontroller board, one sensor, an indicator such as an LED, and a suitable power source. Add motors only when movement is essential to the task." },
  { title: "3. Check electrical compatibility", body: "Read the exact board and component datasheets. Confirm operating voltage, logic levels, current requirements and pin limits. Motors and servos often need a separate suitable supply; do not assume a microcontroller pin can power them directly. Connect grounds together when the circuit design requires a shared reference." },
  { title: "4. Build and test in small stages", body: "Test the controller first, then one input, then one output. Record expected and observed readings. Change one thing at a time so faults are easier to isolate. Keep wiring tidy and disconnect power before changing connections." },
  { title: "5. Keep a project log and budget", body: "Record the part name, exact model, quantity, price, source, wiring notes and test result. Include power supplies, connectors, mounting materials and replacement parts in the budget—not just the controller board." },
];

export default function RoboticsStarterGuide() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-stone-900">
      <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <Link href="/resources" className="text-sm font-semibold text-emerald-700">← Techies Learning Centre</Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[.18em] text-emerald-700">Robotics & electronics</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Plan your first microcontroller robotics project</h1>
        <p className="mt-5 text-lg leading-8 text-stone-600">A reliable project starts with a clear problem, compatible components and small tests—not with a long shopping list.</p>
        <div className="mt-10 space-y-8">
          {sections.map((section) => <section key={section.title}><h2 className="text-xl font-bold">{section.title}</h2><p className="mt-3 leading-7 text-stone-700">{section.body}</p></section>)}
        </div>
        <aside className="mt-10 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950"><strong>Safety note:</strong> Use low-voltage learning circuits, follow component documentation, and ask a knowledgeable adult or teacher to review power wiring and moving mechanisms. Never experiment with mains electricity or damaged batteries.</aside>
        <p className="mt-8 text-xs leading-5 text-stone-500">Educational information only. Component requirements vary by exact model; verify the manufacturer's documentation before wiring.</p>
      </article>
    </main>
  );
}
