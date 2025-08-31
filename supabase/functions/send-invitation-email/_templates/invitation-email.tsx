import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
  Hr,
} from '@react-email/components'
import * as React from 'react'

interface InvitationEmailProps {
  guestName: string
  hostName: string
  eventTitle: string
  eventDate: string
  eventTime: string
  eventLocation: string
}

export const InvitationEmail = ({
  guestName,
  hostName,
  eventTitle,
  eventDate,
  eventTime,
  eventLocation,
}: InvitationEmailProps) => (
  <Html>
    <Head />
    <Preview>You're invited! We're excited to have you join us.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Dear {guestName},</Heading>
        
        <Text style={text}>
          I hope this message finds you in great health and high spirits.
        </Text>

        <Text style={text}>
          It gives me immense joy to extend this heartfelt invitation to you — your presence would truly mean the world to us.
        </Text>

        <Text style={text}>
          Whether it's a moment of celebration, a meaningful gathering, or just time spent with loved ones, it's never quite complete without someone as special as you.
        </Text>

        <Text style={text}>
          Please join us as we come together for <strong>{eventTitle}</strong>, and make memories that will stay with us forever.
        </Text>

        {/* Event details block */}
        <div style={eventDetails}>
          <Text style={eventDetailItem}>📅 <strong>Date:</strong> {eventDate}</Text>
          <Text style={eventDetailItem}>📍 <strong>Location:</strong> {eventLocation}</Text>
          <Text style={eventDetailItem}>⏰ <strong>Time:</strong> {eventTime}</Text>
        </div>

        <Text style={text}>
          It would be such an honor to have you with us.
        </Text>

        <Text style={text}>
          Let us know if you'll be able to join — we're truly looking forward to seeing you.
        </Text>

        <Hr style={hr} />

        <Text style={signature}>
          Warm regards,<br />
          <strong>{hostName}</strong>
        </Text>
      </Container>
    </Body>
  </Html>
)

export default InvitationEmail

// =================== Styles ===================

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
}

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
  maxWidth: '600px',
  borderRadius: '8px',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
}

const h1 = {
  color: '#333',
  fontSize: '20px',
  fontWeight: 'bold',
  margin: '20px 20px',
  padding: '0',
}

const text = {
  color: '#333',
  fontSize: '16px',
  lineHeight: '26px',
  margin: '16px 20px',
}

const eventDetails = {
  backgroundColor: '#f8fafc',
  border: '1px solid #e2e8f0',
  borderRadius: '8px',
  margin: '24px 20px',
  padding: '20px',
}

const eventDetailItem = {
  color: '#374151',
  fontSize: '16px',
  lineHeight: '24px',
  margin: '8px 0',
}

const hr = {
  borderColor: '#e6ebf1',
  margin: '20px 0',
}

const signature = {
  color: '#333',
  fontSize: '16px',
  lineHeight: '26px',
  margin: '16px 20px',
  fontStyle: 'italic',
}
