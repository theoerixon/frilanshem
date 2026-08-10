import SupportContactForm from "@/components/dashboard/SupportContactForm";

export default function SupportTest() {
  return (
    <div className="min-h-screen bg-[#0F0F10]">
      <SupportContactForm
        open
        onOpenChange={() => {}}
        profile={{ id: "1", user_id: "1", email: "test@frilanshem.se", full_name: "Test Person", phone: "0701234567" }}
      />
    </div>
  );
}
