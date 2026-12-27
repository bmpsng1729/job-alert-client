import { site } from '../config/site.js'

export default function Policy({ policy }) {
  return (
    <article className="mx-auto max-w-2xl py-14">
      <h1 className="text-4xl font-semibold">{policy.title}</h1>
      <p className="mt-2 text-sm text-mute">Last updated {site.updated}</p>
      {site.policiesAreDraft && (
        <p className="mt-6 rounded-xl border border-stamp/50 p-4 text-sm text-stamp-text">
          Draft. This text is not yet in force and still needs review.
        </p>
      )}
      <p className="mt-6 text-lg">{policy.intro}</p>
      {policy.sections.map((section) => (
        <section key={section.heading} className="mt-8">
          <h2 className="text-xl font-semibold">{section.heading}</h2>
          {section.text?.map((line) => (
            <p key={line} className="mt-3 leading-relaxed text-mute">{line}</p>
          ))}
          {section.list && (
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-mute">
              {section.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </article>
  )
}
