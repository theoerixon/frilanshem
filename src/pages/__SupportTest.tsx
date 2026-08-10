import SupportContactForm from "@/components/dashboard/SupportContactForm";

export default function SupportTest() {
  return (
    <SupportContactForm
      open
      onOpenChange={() => {}}
      profile={{ id: "1", user_id: "1", email: "test@example.se", full_name: "Theo Åke Erik Erixon", phone: "0701234567" }}
    />
  );
}
