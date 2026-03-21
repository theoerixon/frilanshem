/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Preview,
  Text,
} from 'npm:@react-email/components@0.0.22'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
  token: string
}

const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png"

export const SignupEmail = ({
  siteName,
  recipient,
  token,
}: SignupEmailProps) => (
  <Html lang="sv" dir="ltr">
    <Head />
    <Preview>Din verifieringskod: {token} – Frilanshem</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={logoUrl} alt="Frilanshem" style={logo} />
        <Heading style={h1}>Verifiera din e-postadress</Heading>
        <Text style={text}>
          Tack för att du registrerade dig hos {siteName}! Ange koden nedan i appen för att verifiera din e-postadress för <strong>{recipient}</strong> och komma igång.
        </Text>
        <Text style={codeStyle}>{token}</Text>
        <Text style={helperText}>
          Koden är giltig i 60 minuter. Om du inte ser något mejl i inkorgen, kontrollera skräpposten eller begär en ny kod direkt i registreringsflödet.
        </Text>
        <Text style={footer}>
          Om du inte skapade ett konto kan du ignorera detta mejl.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default SignupEmail

const main = {
  backgroundColor: '#ffffff',
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif",
}
const container = { padding: '40px 32px' }
const logo = { height: '40px', marginBottom: '24px' }
const h1 = {
  fontSize: '22px',
  fontWeight: 'bold' as const,
  color: 'hsl(240, 6%, 10%)',
  margin: '0 0 16px',
  letterSpacing: '-0.02em',
}
const text = {
  fontSize: '15px',
  color: 'hsl(240, 4%, 46%)',
  lineHeight: '1.6',
  margin: '0 0 28px',
}
const codeStyle = {
  fontFamily: 'Courier, monospace',
  fontSize: '32px',
  fontWeight: 'bold' as const,
  color: 'hsl(240, 6%, 10%)',
  margin: '0 0 24px',
  letterSpacing: '0.2em',
  textAlign: 'center' as const,
  padding: '16px 0',
  backgroundColor: '#f5f5f5',
  borderRadius: '10px',
}
const helperText = {
  fontSize: '13px',
  color: 'hsl(240, 4%, 46%)',
  lineHeight: '1.5',
  margin: '0 0 24px',
}
const footer = { fontSize: '12px', color: '#999999', margin: '32px 0 0' }
