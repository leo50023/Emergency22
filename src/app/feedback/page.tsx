import AppLayout from "@/components/layout/app-layout";
import FeedbackForm from "@/components/feedback/feedback-form";

export default function FeedbackPage() {
  return (
    <AppLayout>
      <div className="flex justify-center p-4 md:p-6">
        <FeedbackForm />
      </div>
    </AppLayout>
  );
}
