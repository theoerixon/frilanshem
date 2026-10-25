/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Button, Text } from 'npm:@react-email/components@0.0.22'
import { BrandedEmail, styles } from './branded-layout.tsx'
interface Props { siteName: string; confirmationUrl: string }
export const RecoveryEmail = ({ confirmationUrl }: Props) => (
  <BrandedEmail preview="Återställ ditt lösenord till Frilanshem" title="Återställ ditt lösenord" intro="Vi tog emot en begäran om att välja ett nytt lösenord för ditt konto.">
    <Button href={confirmationUrl} style={styles.button}>Välj nytt lösenord</Button>
    <Text style={styles.note}>Om du inte begärde återställningen kan du ignorera mejlet. Ditt lösenord ändras inte.</Text>
  </BrandedEmail>
)
export default RecoveryEmail
