/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Button, Link, Text } from 'npm:@react-email/components@0.0.22'
import { BrandedEmail, styles } from './branded-layout.tsx'
interface Props { siteName: string; email: string; newEmail: string; confirmationUrl: string }
export const EmailChangeEmail = ({ email, newEmail, confirmationUrl }: Props) => (
  <BrandedEmail preview="Bekräfta din nya e-postadress" title="Bekräfta din nya e-postadress" intro={<>Du har begärt att ändra e-postadress från <Link href={`mailto:${email}`} style={styles.link}>{email}</Link> till <Link href={`mailto:${newEmail}`} style={styles.link}>{newEmail}</Link>.</>}>
    <Button href={confirmationUrl} style={styles.button}>Bekräfta ändringen</Button>
    <Text style={styles.note}>Om du inte gjorde ändringen bör du säkra ditt konto och kontakta supporten.</Text>
  </BrandedEmail>
)
export default EmailChangeEmail
