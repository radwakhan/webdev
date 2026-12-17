
import { useState } from "react";
import {
  CheckCircle2,
  Clock3,
  PackageCheck,
  AlertCircle,
  ArrowRight
} from "lucide-react";

import { apiRequest } from "../services/api";

function HandoverActions({
  request,
  role,
  onConfirmed
}) {

  const [condition, setCondition] = useState("");
  const [note, setNote] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isOwner = role === "owner";

  const type =
    request.status === "approved"
      ? "pickup"
      : request.status === "active"
        ? "return"
        : null;

  if (!type) return null;

  const isPickup = type === "pickup";

  const ownerConfirmed = Boolean(
    Number(request[`owner_${type}_confirmed`])
  );

  const borrowerConfirmed = Boolean(
    Number(request[`borrower_${type}_confirmed`])
  );

  const myConfirmed = isOwner
    ? ownerConfirmed
    : borrowerConfirmed;

  const otherConfirmed = isOwner
    ? borrowerConfirmed
    : ownerConfirmed;

  const otherPerson = isOwner ? "borrower" : "owner";

  const actionText = isPickup
    ? isOwner
      ? "Confirm item handed over"
      : "Confirm item received"
    : isOwner
      ? "Confirm item received back"
      : "Confirm item returned";

  const confirmationText = isPickup
    ? isOwner
      ? "I have physically handed over this item to the borrower."
      : "I have physically received this item from the owner."
    : isOwner
      ? "I have physically received my item back."
      : "I have physically returned this item to the owner.";

  const instructions = isPickup
    ? isOwner
      ? "Meet the borrower at the pickup location. Confirm only after handing over the item."
      : "Meet the owner at the pickup location. Inspect the item before confirming receipt."
    : isOwner
      ? "Confirm only after receiving your item back and inspecting its condition."
      : "Return the item to its owner by the agreed return date.";

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      loading ||
      myConfirmed ||
      !acknowledged ||
      !condition
    ) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await apiRequest(
        `/handovers/${request.id}/${type}`,
        {
          method: "POST",
          body: JSON.stringify({
            condition_reported: condition,
            note: note.trim()
          })
        }
      );

      setExpanded(false);
      setAcknowledged(false);
      setCondition("");
      setNote("");

      onConfirmed(data, type);

    } catch (err) {
      setError(err.message || "Unable to confirm handover.");
    } finally {
      setLoading(false);
    }
  };

  const ConfirmationRow = ({ label, confirmed }) => (
    <div className="flex items-center justify-between
                    gap-3 py-3">

      <div className="flex items-center gap-2 text-sm">

        {confirmed ? (
          <CheckCircle2
            size={18}
            className="text-emerald-400"
          />
        ) : (
          <Clock3
            size={18}
            className="text-st-muted"
          />
        )}

        {label}

      </div>

      <span
        className={`text-xs font-medium
          ${confirmed
            ? "text-emerald-400"
            : "text-st-muted"}`}
      >
        {confirmed ? "Confirmed" : "Awaiting confirmation"}
      </span>

    </div>
  );

  return (
    <section className="mt-6 border-t border-st-border pt-6">

      <div className="flex items-center gap-2">

        <PackageCheck
          size={20}
          className="text-st-accent"
        />

        <h3 className="font-semibold text-st-text">
          {isPickup
            ? "Pickup confirmation"
            : "Return confirmation"}
        </h3>

      </div>

      <p className="text-sm text-st-muted mt-2 leading-relaxed">
        {instructions}
      </p>

      {/* Individual confirmation states */}

      <div className="mt-4 border border-st-border
                      rounded-md px-4 divide-y
                      divide-st-border">

        <ConfirmationRow
          label={`Item owner${isOwner ? " (You)" : ""}`}
          confirmed={ownerConfirmed}
        />

        <ConfirmationRow
          label={`Borrower${!isOwner ? " (You)" : ""}`}
          confirmed={borrowerConfirmed}
        />

      </div>

      {/* Already confirmed */}

      {myConfirmed ? (

        <div className="mt-4 p-4 rounded-md
                        bg-emerald-950/30
                        border border-emerald-900/50">

          <div className="flex items-center gap-2
                          text-emerald-400 font-semibold">

            <CheckCircle2 size={18} />

            Your confirmation is recorded

          </div>

          <p className="text-sm text-st-muted mt-2">
            {otherConfirmed
              ? "Both confirmations are recorded. Updating transaction status."
              : `Waiting for the ${otherPerson} to confirm. No further action is required from you right now.`}
          </p>

        </div>

      ) : (

        <>

          {otherConfirmed && (
            <div className="mt-4 p-3 border
                            border-st-accent/30
                            bg-st-accent/5 rounded-md
                            text-sm">

              The {otherPerson} has already confirmed.
              Your confirmation is still required.

            </div>
          )}

          {!expanded ? (

            <button
              onClick={() => setExpanded(true)}
              className="mt-4 w-full flex items-center
                         justify-center gap-2 bg-st-accent
                         text-black font-semibold py-3
                         rounded-md hover:brightness-110"
            >
              {actionText}
              <ArrowRight size={17} />
            </button>

          ) : (

            <form
              onSubmit={handleSubmit}
              className="mt-4 p-4 bg-st-background
                         border border-st-border rounded-md
                         space-y-4"
            >

              <div className="flex items-start gap-2
                              text-amber-300 text-sm">

                <AlertCircle
                  size={18}
                  className="shrink-0 mt-0.5"
                />

                Confirm only after the physical
                {isPickup ? " pickup" : " return"} has occurred.

              </div>

              <div>

                <label className="block text-sm mb-2">
                  Current item condition
                </label>

                <select
                  required
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full bg-st-surface
                             border border-st-border
                             rounded-md p-3 text-sm"
                >
                  <option value="">Select condition</option>
                  <option value="good">Good</option>
                  <option value="minor_wear">Minor wear</option>
                  <option value="damaged">Damaged</option>
                </select>

              </div>

              <div>

                <label className="block text-sm mb-2">
                  Condition note (optional)
                </label>

                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder="Mention any scratches or damage..."
                  className="w-full bg-st-surface
                             border border-st-border
                             rounded-md p-3 text-sm"
                />

              </div>

              <label className="flex items-start gap-3
                                text-sm cursor-pointer">

                <input
                  type="checkbox"
                  checked={acknowledged}
                  onChange={(e) =>
                    setAcknowledged(e.target.checked)
                  }
                  className="mt-1 accent-orange-500"
                />

                <span>{confirmationText}</span>

              </label>

              {error && (
                <p role="alert" className="text-red-300 text-sm">
                  {error}
                </p>
              )}

              <div className="flex gap-3">

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setExpanded(false);
                    setAcknowledged(false);
                    setError("");
                  }}
                  className="flex-1 border border-st-border
                             rounded-md py-3 text-sm"
                >
                  Go back
                </button>

                <button
                  type="submit"
                  disabled={
                    loading ||
                    !acknowledged ||
                    !condition
                  }
                  className="flex-1 bg-st-accent text-black
                             rounded-md py-3 text-sm
                             font-semibold disabled:opacity-40
                             disabled:cursor-not-allowed"
                >
                  {loading
                    ? "Confirming..."
                    : "Submit confirmation"}
                </button>

              </div>

            </form>

          )}

        </>

      )}

    </section>
  );
}

export default HandoverActions;
