/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Text } from 'npm:@react-email/components@0.0.22'
import { BrandedEmail, styles } from './branded-layout.tsx'
interface Props { siteName: string; siteUrl: string; recipient: string; confirmationUrl: string; token: string }
export const SignupEmail = ({ recipient, token }: Props) => (
  <BrandedEmail preview={`Din verifieringskod: ${token}`} title="Verifiera din e-postadress" intro={<>Tack för att du registrerade dig. Ange koden för att verifiera <strong style={{ color: '#ffffff' }}>{recipient}</strong>.</>}>
    <Text style={styles.code}>{token}</Text>
    <Text style={styles.note}>Koden är giltig i 60 minuter. Om du inte skapade kontot kan du ignorera mejlet.</Text>
  </BrandedEmail>
)
export default SignupEmail
