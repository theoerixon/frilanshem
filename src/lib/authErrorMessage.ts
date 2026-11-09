export function authErrorMessage(error: { message: string; code?: string; status?: number }, fallback: string): string {
  const message = error.message.toLowerCase();
  if (error.code === "over_email_send_rate_limit" || message.includes("email rate limit")) {
    return "Gränsen för verifieringsmejl är tillfälligt nådd. Vänta en stund och försök igen. Kontrollera även om ett mejl redan finns i inkorgen eller skräpposten.";
  }
  if (error.status === 429 || message.includes("too many requests") || message.includes("rate limit")) {
    return "För många försök på kort tid. Vänta en minut innan du försöker igen.";
  }
  if (message.includes("already registered")) return "Det finns redan ett konto med denna e-postadress. Logga in eller återställ lösenordet.";
  if (error.code === "weak_password" || message.includes("password should be at least")) return "Välj ett starkare lösenord med minst 6 tecken.";
  if (message.includes("invalid email")) return "Kontrollera att e-postadressen är rätt skriven.";
  if (message.includes("fetch") || message.includes("network")) return "Kontrollera din internetanslutning och försök igen.";
  return fallback;
}