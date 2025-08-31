// @ts-nocheck  // <- isse VS Code ke sab errors chup ho jaayenge

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@4.0.0";
import { renderAsync } from "npm:@react-email/components@0.0.22";
import React from "npm:react@18.3.1";
import { InvitationEmail } from "./_templates/invitation-email.tsx";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface InvitationEmailRequest {
  eventId: string;
  guestEmail: string;
  guestName: string;
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: {
          headers: { Authorization: req.headers.get("Authorization")! },
        },
      }
    );

    const { eventId, guestEmail, guestName }: InvitationEmailRequest =
      await req.json();

    // Fetch event details
    const { data: event, error: eventError } = await supabaseClient
      .from("events")
      .select(
        `
        title,
        description,
        date,
        time,
        location,
        host:profiles(full_name)
      `
      )
      .eq("id", eventId)
      .single();

    if (eventError || !event) {
      throw new Error("Event not found");
    }

    // Format date
    const eventDate = new Date(event.date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // Render email template
    const html = await renderAsync(
      React.createElement(InvitationEmail, {
        guestName,
        hostName: event.host?.full_name || "Event Host",
        eventTitle: event.title,
        eventDate,
        eventTime: event.time,
        eventLocation: event.location,
      })
    );

    // Send email
    const emailResponse = await resend.emails.send({
      from: "Event Invitation <onboarding@resend.dev>",
      to: [guestEmail],
      subject: `You're Invited! ${event.title}`,
      html,
    });

    console.log("Invitation email sent successfully:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-invitation-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
