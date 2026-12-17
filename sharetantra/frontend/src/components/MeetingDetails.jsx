
import { useState } from "react";

import {
  MapPin,
  Clock3,
  CalendarDays,
  Mail,
  Copy,
  Check,
  Info
} from "lucide-react";

function formatTime(value) {
  if (!value) return "Not specified";

  const [hours, minutes] = value.split(":");

  const hour = Number(hours);

  const period = hour >= 12 ? "PM" : "AM";

  return `${hour % 12 || 12}:${minutes} ${period}`;
}

function formatDate(value) {
  if (!value) return "Not specified";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function MeetingDetails({ request, role }) {

  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const isOwner = role === "owner";

  const visible = [
    "approved",
    "active",
    "returned"
  ].includes(request.status);

  if (!visible) return null;

  const contactEmail = isOwner
    ? request.borrower_email
    : request.owner_email;

  const contactName = isOwner
    ? request.borrower_name
    : request.owner_name;

  const copyEmail = async () => {
    try {
      setCopyError("");

      await navigator.clipboard.writeText(contactEmail);

      setCopied(true);

    } catch {
      setCopyError("Unable to copy. Select the email manually.");
    }
  };

  return (
    <section className="mt-6 border border-st-border
                        bg-st-background rounded-lg p-5">

      <div className="flex items-center gap-2 mb-5">

        <MapPin
          size={20}
          className="text-st-accent"
        />

        <h3 className="font-semibold text-st-text">
          Pickup arrangements
        </h3>

      </div>

      <div className="space-y-5">

        {/* Exact location */}

        <div className="flex items-start gap-3">

          <MapPin
            size={18}
            className="text-st-accent shrink-0 mt-1"
          />

          <div className="min-w-0">

            <p className="text-xs text-st-muted">
              Exact meeting location
            </p>

            <p className="font-semibold mt-1 break-words">

              {request.meeting_location ||
                "Exact location not specified"}

            </p>

            <p className="text-xs text-st-muted mt-1">
              KIET Campus
            </p>

            {!request.meeting_location && (
              <p className="text-xs text-st-muted mt-1">
                General area: {request.pickup_location || "Not specified"}
              </p>
            )}

          </div>

        </div>

        {/* Date and time */}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <div className="flex items-start gap-3">

            <CalendarDays
              size={18}
              className="text-st-accent shrink-0"
            />

            <div>

              <p className="text-xs text-st-muted">
                Pickup date
              </p>

              <p className="text-sm font-medium mt-1">
                {formatDate(request.start_date)}
              </p>

            </div>

          </div>

          <div className="flex items-start gap-3">

            <Clock3
              size={18}
              className="text-st-accent shrink-0"
            />

            <div>

              <p className="text-xs text-st-muted">
                Preferred pickup time
              </p>

              <p className="text-sm font-medium mt-1">
                {formatTime(request.meeting_time)}
              </p>

            </div>

          </div>

        </div>

        {/* Additional instructions */}

        {request.meeting_instructions && (

          <div className="border-t border-st-border pt-4">

            <p className="text-xs text-st-muted mb-2">
              Additional instructions
            </p>

            <p className="text-sm leading-relaxed
                          break-words whitespace-pre-wrap">

              {request.meeting_instructions}

            </p>

          </div>

        )}

        {/* Contact details */}

        {contactEmail && (

          <div className="border-t border-st-border pt-4">

            <div className="flex items-center gap-2">

              <Mail
                size={18}
                className="text-st-accent"
              />

              <p className="text-sm font-semibold">

                Contact {isOwner ? "borrower" : "owner"}

              </p>

            </div>

            <p className="text-sm mt-3">
              {contactName}
            </p>

            <div className="flex items-center gap-2 mt-2">

              <p className="flex-1 min-w-0 text-sm
                            text-st-muted break-all">

                {contactEmail}

              </p>

              <button
                type="button"
                onClick={copyEmail}
                title="Copy email address"
                aria-label="Copy email address"
                className="p-2 border border-st-border
                           rounded-md hover:border-st-accent"
              >

                {copied
                  ? <Check size={16} className="text-emerald-400" />
                  : <Copy size={16} />}

              </button>

            </div>

            {copied && (
              <p className="text-xs text-emerald-400 mt-2">
                Email copied.
              </p>
            )}

            {copyError && (
              <p className="text-xs text-red-300 mt-2">
                {copyError}
              </p>
            )}

            <a
              href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                `ShareTantra - Request #${request.id}`
              )}`}
              className="mt-4 flex items-center justify-center
                         gap-2 w-full border border-st-border
                         rounded-md py-2.5 text-sm
                         hover:border-st-accent hover:text-st-accent"
            >

              <Mail size={16} />

              Send email

            </a>

          </div>

        )}

      </div>

      {request.status === "approved" && (

        <div className="mt-5 flex items-start gap-2
                        text-xs text-st-muted">

          <Info size={15} className="shrink-0" />

          <p>
            Contact the other participant if you need to
            coordinate the meeting. Confirm pickup only
            after the physical handover.
          </p>

        </div>

      )}

    </section>
  );
}

export default MeetingDetails;
