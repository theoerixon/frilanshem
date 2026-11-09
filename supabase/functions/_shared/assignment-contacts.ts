export function assignmentContacts(
  assignment: { company_name: string; contact_person?: string | null; contact_email: string; contact_phone: string | null },
  freelancer: { full_name: string; email: string; phone: string | null },
) {
  return {
    customer: { name: assignment.contact_person?.trim() || assignment.company_name, email: assignment.contact_email, phone: assignment.contact_phone },
    freelancer: { name: freelancer.full_name, email: freelancer.email, phone: freelancer.phone },
  };
}