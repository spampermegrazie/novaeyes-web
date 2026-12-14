import type { Metadata } from "next";
import { connection } from "next/server";
import { NewQuestion, QuestionControls } from "@/components/dashboard/master-forms";
import { Empty, PageTitle, Pill } from "@/components/dashboard/ui";
import { listQuestions } from "@/lib/dashboard/admin-data";
import { typeLabel } from "@/lib/dashboard/questions";

export const metadata: Metadata = { title: "Onboarding form" };
export const instant = false;

export default async function OnboardingQuestionsPage() {
  await connection();
  const qs = (await listQuestions()).sort((a, b) => a.sort_order - b.sort_order);
  const next = (qs[qs.length - 1]?.sort_order ?? -1) + 1;

  return (
    <div className="space-y-12">
      <PageTitle
        title="Onboarding form"
        muted="The questions every new client answers. Changes apply to forms you send from now on."
        aside={<NewQuestion nextOrder={next} />}
      />
      {qs.length === 0 ? (
        <Empty>No questions yet.</Empty>
      ) : (
        <ol className="space-y-3">
          {qs.map((q, i) => (
            <li key={q.id} className={`rounded-[1.75rem] bg-white/[0.035] ring-1 ring-inset ring-white/[0.05] glow-tile p-5 ${q.is_active ? "bg-bg-raised/30" : "opacity-60"}`}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <span className="min-w-0 sm:flex-1">
                  <span className="font-display text-[12px] font-semibold text-muted">
                    Question {i + 1}, {typeLabel(q.type).toLowerCase()}
                  </span>
                  <span className="mt-2 block font-display font-semibold">{q.label}</span>
                  {q.help && <span className="mt-1 block text-sm text-muted">{q.help}</span>}
                  {q.options?.length > 0 && <span className="mt-2 block text-xs text-muted">{q.options.join(", ")}</span>}
                  {(q.required || !q.is_active) && (
                    <span className="mt-3 flex flex-wrap gap-2">
                      {q.required && <Pill on>Required</Pill>}
                      {!q.is_active && <Pill>Hidden from the form</Pill>}
                    </span>
                  )}
                </span>
                <QuestionControls q={q} prev={qs[i - 1]} next={qs[i + 1]} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
