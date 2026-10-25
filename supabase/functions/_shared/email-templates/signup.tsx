/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Button, Text } from 'npm:@react-email/components@0.0.22'
import { BrandedEmail, styles } from './branded-layout.tsx'
interface Props { siteName: string; siteUrl: string; recipient: string; confirmationUrl: string; token: string }
// Account confirmation uses the Cloud Auth single-use link.
export const SignupEmail = ({ recipient, confirmationUrl }: Props) => (
  <BrandedEmail preview="Verifiera din e-postadress" title="Verifiera din e-postadress" intro={<>Tack för att du registrerade dig. Klicka på länken för att verifiera <strong style={{ color: '#ffffff' }}>{recipient}</strong>.</>}>
    <Button href={confirmationUrl} style={styles.button}>Verifiera e-postadress</Button>
    <Text style={styles.note}>Länken kan bara användas en gång. Om du inte skapade kontot kan du ignorera mejlet.</Text>
  </BrandedEmail>
)
export default SignupEmail
