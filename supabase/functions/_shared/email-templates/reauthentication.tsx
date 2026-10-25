/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Text } from 'npm:@react-email/components@0.0.22'
import { BrandedEmail, styles } from './branded-layout.tsx'
interface Props { token: string }
export const ReauthenticationEmail = ({ token }: Props) => (
  <BrandedEmail preview={`Din säkerhetskod: ${token}`} title="Bekräfta din identitet" intro="Ange säkerhetskoden nedan för att fortsätta.">
    <Text style={styles.code}>{token}</Text>
    <Text style={styles.note}>Koden gäller under en begränsad tid. Om du inte begärde den kan du ignorera mejlet.</Text>
  </BrandedEmail>
)
export default ReauthenticationEmail
