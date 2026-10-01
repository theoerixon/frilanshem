/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Button, Text } from 'npm:@react-email/components@0.0.22'
import { BrandedEmail, styles } from './branded-layout.tsx'
interface Props { siteName: string; confirmationUrl: string }
export const MagicLinkEmail = ({ confirmationUrl }: Props) => (
  <BrandedEmail preview="Din inloggningslänk till Frilanshem" title="Logga in på Frilanshem" intro="Använd knappen nedan för att logga in säkert. Länken är personlig och gäller under en begränsad tid.">
    <Button href={confirmationUrl} style={styles.button}>Logga in</Button>
    <Text style={styles.note}>Om du inte begärde länken kan du ignorera mejlet.</Text>
  </BrandedEmail>
)
export default MagicLinkEmail
