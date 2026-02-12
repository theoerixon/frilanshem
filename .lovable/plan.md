

# Ny Resend-konfiguration for Frilanshem

## Vad som behover goras

### Steg 1: Uppdatera RESEND_API_KEY
Byta ut den nuvarande API-nyckeln mot din nya fran ditt nya Resend-konto. Du kommer att bli ombedd att klistra in nyckeln sakerhet via Lovable.

### Steg 2: Verifiera domanen i Resend
I ditt nya Resend-konto maste du verifiera domanen `frilanshem.se` genom att lagga till DNS-poster (SPF, DKIM, DMARC). Detta ar nodvandigt for att e-post fran `noreply@frilanshem.se` ska levereras korrekt.

### Steg 3: Testa kontaktformularet
Nar nyckeln ar uppdaterad och domanen verifierad skickar vi ett testmeddelande via kontaktformularet for att bekrafta att:
- Meddelandet sparas i databasen
- Adminnotifiering nar `support@frilanshem.se`
- Bekraftelsemail nar avsandaren

## Tekniska detaljer

Alla 11 edge functions som anvander Resend laser `RESEND_API_KEY` fran environment-variabler. Genom att byta ut nyckeln paverkas alla funktioner automatiskt -- ingen koddandring behovs.

**Funktioner som paverkas:**
1. `contact-form` -- kontaktformularet
2. `notify-admin-new-signup`
3. `notify-admin-new-request`
4. `notify-freelancer-approved`
5. `notify-freelancer-decision`
6. `notify-customer-confirmation`
7. `notify-assignment-completed`
8. `notify-new-assignment`
9. `notify-negotiation`
10. `send-conversation-code`
11. `subscription-webhook`

