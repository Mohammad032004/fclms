import { AdmissionsBoard } from "@/components/modules/admissions/AdmissionsBoard";

export default function AdmittedPage() {
  return (
    <AdmissionsBoard
      mode="admitted"
      title="Admitted Students"
      subtitle="Leads successfully converted into student records."
    />
  );
}
