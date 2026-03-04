/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Button,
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
}

const logoUrl = "https://erepyjwzrwhyvrnttale.supabase.co/storage/v1/object/public/avatars/logo.png"

export const SignupEmail = ({
  siteName,
  siteUrl,
  recipient,
  confirmationUrl,
}: SignupEmailProps) => (
  <Html lang="sv" dir="ltr">
    <Head />
    <Preview>Verifiera din e-postadress – Frilanshem</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={logoUrl} alt="Frilanshem" style={logo} />
        <Heading style={h1}>Verifiera din e-postadress</Heading>
        <Text style={text}>
          Tack för att du registrerade dig hos Frilanshem! Klicka på knappen nedan för att verifiera din e-postadress och komma igång.
        </Text>
        <Button style={button} href={confirmationUrl}>
          Verifiera e-post →
        </Button>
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
const button = {
  backgroundColor: 'hsl(240, 6%, 10%)',
  color: 'hsl(240, 6%, 97%)',
  fontSize: '15px',
  fontWeight: '600' as const,
  borderRadius: '10px',
  padding: '14px 28px',
  textDecoration: 'none',
}
const footer = { fontSize: '12px', color: '#999999', margin: '32px 0 0' }
