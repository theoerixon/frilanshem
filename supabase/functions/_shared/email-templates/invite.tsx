/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Button, Text } from 'npm:@react-email/components@0.0.22'
import { BrandedEmail, styles } from './branded-layout.tsx'
interface Props { siteName: string; siteUrl: string; confirmationUrl: string }
export const InviteEmail = ({ confirmationUrl }: Props) => (
  <BrandedEmail preview="Du har blivit inbjuden till Frilanshem" title="Välkommen till Frilanshem" intro="Du har fått en inbjudan. Acceptera den för att skapa ditt konto och komma igång.">
    <Button href={confirmationUrl} style={styles.button}>Acceptera inbjudan</Button>
    <Text style={styles.note}>Om du inte väntade dig inbjudan kan du ignorera mejlet.</Text>
  </BrandedEmail>
)
export default InviteEmail
