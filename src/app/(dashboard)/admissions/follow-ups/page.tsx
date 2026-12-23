import { AdmissionsBoard } from "@/components/modules/admissions/AdmissionsBoard";

export default function FollowUpsPage() {
  return (
    <AdmissionsBoard
      mode="follow-ups"
      title="Follow-ups"
      subtitle="Leads with scheduled follow-up reminders."
    />
  );
}
