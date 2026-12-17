
import { Check, XCircle } from "lucide-react";

const steps = [
  "Requested",
  "Approved",
  "Pickup",
  "Return",
  "Complete"
];

function TransactionTimeline({ status }) {

  if (["rejected", "cancelled"].includes(status)) {
    return (
      <div className="mt-5 flex items-center gap-3
                      bg-red-950/20 border border-red-900/40
                      rounded-md p-4 text-red-300">

        <XCircle size={20} />

        <span className="text-sm font-medium">
          {status === "rejected"
            ? "This request was rejected."
            : "This request was cancelled."}
        </span>

      </div>
    );
  }

  const currentStep = {
    pending: 1,
    approved: 2,
    active: 3,
    returned: 5
  }[status] ?? 0;

  return (
    <div className="mt-6 mb-6">

      <p className="text-xs uppercase tracking-widest
                    text-st-muted mb-4">
        Transaction progress
      </p>

      <div className="flex items-start">

        {steps.map((step, index) => {

          const completed = index < currentStep;
          const current = index === currentStep;

          return (
            <div
              key={step}
              className="flex-1 relative text-center"
            >

              {index < steps.length - 1 && (
                <div
                  className={`absolute top-4 left-1/2
                    w-full h-[2px]
                    ${index < currentStep
                      ? "bg-st-accent"
                      : "bg-st-border"}`}
                />
              )}

              <div
                className={`relative z-10 mx-auto
                  w-8 h-8 rounded-full border-2
                  flex items-center justify-center
                  text-xs font-bold
                  ${completed
                    ? "bg-st-accent border-st-accent text-black"
                    : current
                      ? "bg-st-surface border-st-accent text-st-accent"
                      : "bg-st-surface border-st-border text-st-muted"
                  }`}
              >

                {completed
                  ? <Check size={16} />
                  : index + 1}

              </div>

              <p
                className={`mt-2 text-[10px] sm:text-xs
                  ${completed || current
                    ? "text-st-text"
                    : "text-st-muted"}`}
              >
                {step}
              </p>

            </div>
          );
        })}

      </div>
    </div>
  );
}

export default TransactionTimeline;
