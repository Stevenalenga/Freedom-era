import { AdminNav } from '@/components/admin-nav';
import { QuestionEditor, EditableQuestion } from '@/components/question-editor';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const blank: EditableQuestion = {
  key: '',
  text: '',
  type: 'single',
  weight: 1,
  required: true,
  sortOrder: 99,
  active: true,
  options: [
    { label: '', points: 0, sortOrder: 0, active: true },
    { label: '', points: 0, sortOrder: 1, active: true },
  ],
};

export default async function AdminQuestionsPage() {
  const questions = await prisma.scoreQuestion.findMany({
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    include: { options: { orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] } },
  });

  return (
    <main className="min-h-screen bg-[#f8f4ef] px-4 py-10 text-slate-800">
      <div className="container-shell max-w-4xl">
        <AdminNav />
        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <h1 className="text-3xl font-black text-navy">Scoring questions</h1>
          <p className="mt-2 text-sm text-slate-600">
            Option points are multiplied by the question weight. Edits apply to new leads only; existing scores are unchanged.
          </p>

          <div className="mt-6 space-y-4">
            {questions.map((question) => (
              <QuestionEditor
                key={`${question.id}-${question.options.map((o) => o.id).join('-')}`}
                initial={{
                  id: question.id,
                  key: question.key,
                  text: question.text,
                  type: question.type,
                  weight: question.weight,
                  required: question.required,
                  sortOrder: question.sortOrder,
                  active: question.active,
                  options: question.options.map((o) => ({ id: o.id, label: o.label, points: o.points, sortOrder: o.sortOrder, active: o.active })),
                }}
              />
            ))}
          </div>

          <h2 className="mt-8 text-xl font-black text-navy">Add a question</h2>
          <div className="mt-3">
            <QuestionEditor initial={blank} />
          </div>
        </section>
      </div>
    </main>
  );
}
