// Demo Answers page: sample answers to common application questions.
// Add, edit, delete and copy all work, but nothing is saved.
import DemoAnswers from "@/components/DemoAnswers";
import PageHeader from "@/components/PageHeader";
import { DEMO_ANSWERS } from "@/lib/demoAnswers";

export const metadata = { title: "Demo answers · Job Tracker" };

export default function DemoAnswersPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Answers (demo)"
        subtitle="Save answers to common application questions, then copy them in one click. These are sample answers and nothing is saved — reload to start again."
      />
      <DemoAnswers initialAnswers={DEMO_ANSWERS} />
    </div>
  );
}
