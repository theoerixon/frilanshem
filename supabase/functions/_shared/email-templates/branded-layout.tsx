/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Img, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { EMAIL_DARK_CSS } from '../email-colors.ts'

// This fixed endpoint cannot expose any other storage object.
const logoUrl = 'https://erepyjwzrwhyvrnttale.supabase.co/functions/v1/public-logo'

interface BrandedEmailProps {
  preview: string
  title: string
  intro: React.ReactNode
  children: React.ReactNode
  footer?: string
}

export const BrandedEmail = ({ preview, title, intro, children, footer }: BrandedEmailProps) => (
  <Html lang="sv" dir="ltr">
    <Head>
      <meta name="color-scheme" content="light dark" />
      <meta name="supported-color-schemes" content="light dark" />
      <style>{EMAIL_DARK_CSS}</style>
    </Head>
    <Preview>{preview}</Preview>
    <Body className="body" style={main}>
      <Section className="email-dark" style={outer}>
      <Container style={shell}>
        <Section style={header}>
          <Img src={logoUrl} width="48" height="48" alt="Frilanshem" style={logo} />
          <Text style={brand}>Frilanshem</Text>
          <Text style={tagline}>DIN VÄG TILL RÄTT FRILANSARE</Text>
        </Section>
        <Section style={content}>
          <Heading style={heading}>{title}</Heading>
          <Text style={introText}>{intro}</Text>
          {children}
        </Section>
        <Section style={footerStyle}>
          <Text style={footerBrand}>Frilanshem</Text>
          <Text style={footerText}>{footer || 'Behöver du hjälp? support@frilanshem.se'}</Text>
        </Section>
      </Container>
      </Section>
    </Body>
  </Html>
)

export const styles = {
  button: { backgroundColor: '#000000', color: '#ffffff', border: '1px solid #ffffff', fontSize: '15px', fontWeight: '700' as const, borderRadius: '10px', padding: '14px 28px', textDecoration: 'none', display: 'inline-block' },
  code: { backgroundColor: '#1c1c1e', border: '1px solid #38383a', borderRadius: '12px', color: '#ffffff', fontFamily: "'SFMono-Regular', Consolas, monospace", fontSize: '32px', fontWeight: '700' as const, letterSpacing: '8px', margin: '0 0 22px', padding: '20px 12px', textAlign: 'center' as const },
  note: { color: '#ffffff', fontSize: '13px', lineHeight: '1.65', margin: '24px 0 0' },
  link: { color: '#ffffff', textDecoration: 'underline' },
}

// Keep the auth Body's compatibility fallback white; its full-width shell is always black.
const main = { backgroundColor: '#ffffff', fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif", margin: '0', padding: '0' }
const outer = { backgroundColor: '#000000', backgroundImage: 'linear-gradient(#000000, #000000)', margin: '0', padding: '28px 10px' }
const shell = { backgroundColor: '#000000', border: '1px solid #2c2c2e', borderRadius: '18px', maxWidth: '560px', overflow: 'hidden' as const }
const header = { backgroundColor: '#000000', borderBottom: '1px solid #2c2c2e', padding: '34px 28px 26px', textAlign: 'center' as const }
const logo = { display: 'block', margin: '0 auto 12px' }
const brand = { color: '#ffffff', fontSize: '17px', fontWeight: '700' as const, margin: '0 0 5px' }
const tagline = { color: '#ffffff', fontSize: '11px', letterSpacing: '1.4px', margin: '0' }
const content = { backgroundColor: '#000000', padding: '36px 28px 32px' }
const heading = { color: '#ffffff', fontSize: '25px', fontWeight: '700' as const, letterSpacing: '0', lineHeight: '1.25', margin: '0 0 10px' }
const introText = { color: '#ffffff', fontSize: '15px', lineHeight: '1.7', margin: '0 0 28px' }
const footerStyle = { backgroundColor: '#000000', borderTop: '1px solid #2c2c2e', padding: '22px 28px', textAlign: 'center' as const }
const footerBrand = { color: '#ffffff', fontSize: '13px', fontWeight: '600' as const, margin: '0 0 5px' }
const footerText = { color: '#ffffff', fontSize: '11px', lineHeight: '1.5', margin: '0' }
