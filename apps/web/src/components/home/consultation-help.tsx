import { Link } from 'wouter';
const questions = [
  ['Do I need to choose products before booking?', 'No. You can request a consultation with an empty shortlist. If you have seen styles you like, add them so we can discuss them during your visit.'],
  ['Is my requested time confirmed immediately?', 'Your chosen date and time are a preference. We contact you to confirm the appointment before visiting.'],
  ['Do I need to measure my windows?', 'Our consultation includes measuring your windows. You can bring ideas and questions; final measurements are taken before your order is prepared.'],
  ['Can I see materials before deciding?', 'During the home consultation, you can discuss materials and samples in the light of your own room.'],
];
export function ConsultationHelp() {
  return <section className="container mx-auto px-4 py-16 md:px-6">
    <div className="max-w-3xl"><h2 className="font-serif text-3xl md:text-4xl">Before your home consultation</h2>
      <p className="mt-4 text-muted-foreground">A few details to help you plan your visit.</p>
      <div className="mt-6 divide-y border-y">{questions.map(([question, answer]) => <details key={question} className="py-4"><summary className="cursor-pointer py-2 font-medium">{question}</summary><p className="mt-3 leading-relaxed text-muted-foreground">{answer}</p></details>)}</div>
      <Link href="/checkout" className="mt-6 inline-flex min-h-12 items-center bg-primary px-6 text-primary-foreground">Request a free consultation</Link>
    </div>
  </section>;
}
