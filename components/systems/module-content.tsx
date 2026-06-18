import type { ModuleBundle } from "@/types/domain";

export function ModuleContent({ module }: { module: ModuleBundle }) {
  return (
    <div className="space-y-4 sm:space-y-6">
      <section className="surface-card p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold sm:text-sm">Mission</p>
        <p className="mt-3 text-base leading-8 sm:text-lg">{module.mission}</p>
      </section>

      <section className="surface-card p-5 sm:p-6">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Lesson</h2>
        <p className="mt-4 text-sm leading-8 text-muted sm:text-base">{module.lesson}</p>
      </section>

      <section className="surface-card p-5 sm:p-6">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Steps</h2>
        <ol className="mt-4 space-y-3 text-sm leading-8 text-muted sm:text-base">
          {module.steps.map((step, index) => (
            <li key={`${module.id}-step-${index}`} className="flex gap-3">
              <span className="font-semibold text-charcoal">{index + 1}.</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        <section className="surface-card border-l-4 border-l-gold p-5 sm:p-6">
          <h3 className="text-lg font-semibold">Do This</h3>
          <p className="mt-3 text-sm leading-8 text-muted sm:text-base">{module.do_this}</p>
        </section>
        <section className="surface-card border-l-4 border-l-charcoal p-5 sm:p-6">
          <h3 className="text-lg font-semibold">Avoid This</h3>
          <p className="mt-3 text-sm leading-8 text-muted sm:text-base">{module.avoid_this}</p>
        </section>
      </div>

      <section className="surface-card p-5 sm:p-6">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Transition</h2>
        <p className="mt-4 text-sm leading-8 text-muted sm:text-base">{module.transition}</p>
      </section>
    </div>
  );
}
