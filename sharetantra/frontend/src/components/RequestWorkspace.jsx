
import {
  useEffect,
  useState,
  useCallback,
  useRef
} from "react";

import { Link } from "react-router-dom";

import {
  ArrowRight,
  CalendarDays,
  MapPin,
  UserRound,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Package,
  X,
  AlertCircle
} from "lucide-react";

import DashboardNavbar from "./DashboardNavbar";
import HandoverActions from "./HandoverActions";
import TransactionTimeline from "./TransactionTimeline";
import ReviewForm from "./ReviewForm";
import MeetingDetails from "./MeetingDetails";

import { apiRequest } from "../services/api";

const statusLabels = {
  pending: "Awaiting approval",
  approved: "Awaiting pickup",
  active: "Borrowing in progress",
  returned: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled"
};

const statusStyles = {
  pending: "bg-amber-950/50 text-amber-300",
  approved: "bg-orange-950/50 text-orange-300",
  active: "bg-blue-950/50 text-blue-300",
  returned: "bg-emerald-950/50 text-emerald-300",
  rejected: "bg-red-950/50 text-red-300",
  cancelled: "bg-st-background text-st-muted"
};

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function getStageMessage(request, isOwner) {

  const myRole = isOwner ? "owner" : "borrower";

  const otherRole = isOwner ? "borrower" : "owner";

  switch (request.status) {

    case "pending":

      return {
        title: isOwner
          ? "A student wants to borrow your item"
          : "Your request has been submitted",

        description: isOwner
          ? "Review the borrowing dates. If you approve, you will need to provide the exact meeting location and pickup time."
          : "Waiting for the owner to approve your request and share pickup arrangements."
      };

    case "approved":

      if (Number(request[`${myRole}_pickup_confirmed`])) {
        return {
          title: "Your pickup confirmation is recorded",
          description:
            `Waiting for the ${otherRole} to confirm pickup. No further action is required from you.`
        };
      }

      if (Number(request[`${otherRole}_pickup_confirmed`])) {
        return {
          title: `The ${otherRole} has confirmed pickup`,
          description:
            "Your confirmation is still required. Confirm only after the physical handover."
        };
      }

      return {
        title: "Request approved — arrange pickup",

        description: isOwner
          ? "Your pickup arrangements are available to the borrower. Meet them at the specified location and confirm after handing over the item."
          : "The owner has approved your request. Check the meeting details below and collect the item."
      };

    case "active":

      if (Number(request[`${myRole}_return_confirmed`])) {
        return {
          title: "Your return confirmation is recorded",
          description:
            `Waiting for the ${otherRole} to confirm the return.`
        };
      }

      if (Number(request[`${otherRole}_return_confirmed`])) {
        return {
          title: `The ${otherRole} has confirmed return`,
          description:
            "Your confirmation is required to complete this transaction."
        };
      }

      return {
        title: isOwner
          ? "Your item is with the borrower"
          : "Your borrowing period is active",

        description: isOwner
          ? `Your item is due back on ${formatDate(request.end_date)}. Confirm return only after receiving it.`
          : `Take care of the item and return it by ${formatDate(request.end_date)}.`
      };

    case "returned":

      return {
        title: "Transaction completed successfully",
        description:
          "Both participants have confirmed the return. You may now leave a review."
      };

    case "rejected":

      return {
        title: "Request declined",
        description: isOwner
          ? "You have declined this request."
          : "The owner declined your request. Explore other available items."
      };

    case "cancelled":

      return {
        title: "Request cancelled",
        description:
          "This borrowing request was cancelled before approval."
      };

    default:

      return {
        title: "Request status",
        description: "Check the latest transaction details."
      };
  }
}

const emptyMeeting = {
  meeting_location: "",
  meeting_time: "",
  meeting_instructions: ""
};

function RequestWorkspace({ role }) {

  const isOwner = role === "owner";

  const endpoint = isOwner
    ? "/requests/incoming"
    : "/requests/mine";

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [processingId, setProcessingId] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [dialogError, setDialogError] = useState("");
  const [feedback, setFeedback] = useState({});

  const [meeting, setMeeting] = useState(emptyMeeting);

  const fetchVersion = useRef(0);

  const fetchRequests = useCallback(async () => {

    const version = ++fetchVersion.current;

    try {
      const data = await apiRequest(endpoint);

      if (version !== fetchVersion.current) return;

      setRequests(data.requests || []);
      setError("");

    } catch (err) {

      if (version !== fetchVersion.current) return;

      setError(err.message || "Unable to load requests.");

    } finally {

      if (version === fetchVersion.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }

  }, [endpoint]);

  useEffect(() => {

    fetchRequests();

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchRequests();
      }
    }, 10000);

    const handleFocus = () => fetchRequests();

    window.addEventListener("focus", handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      fetchVersion.current++;
    };

  }, [fetchRequests]);

  useEffect(() => {

    const handleKeyDown = (event) => {
      if (
        event.key === "Escape" &&
        processingId === null
      ) {
        setDialog(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () =>
      window.removeEventListener("keydown", handleKeyDown);

  }, [processingId]);

  const refreshNow = () => {
    setRefreshing(true);
    fetchRequests();
  };

  const openDialog = (request, action) => {

    setMeeting({ ...emptyMeeting });
    setDialogError("");
    setDialog({ request, action });
  };

  const closeDialog = () => {

    if (processingId !== null) return;

    setDialog(null);
    setDialogError("");
  };

  const updateMeeting = (event) => {

    const { name, value } = event.target;

    setMeeting((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const showFeedback = (id, message) => {

    setFeedback((previous) => ({
      ...previous,
      [id]: message
    }));
  };

  const executeAction = async (event) => {

    event.preventDefault();

    if (!dialog || processingId !== null) return;

    const { request, action } = dialog;

    setDialogError("");

    if (action === "approved") {

      if (meeting.meeting_location.trim().length < 5) {
        setDialogError(
          "Please enter a specific meeting location."
        );
        return;
      }

      if (!meeting.meeting_time) {
        setDialogError("Please select a pickup time.");
        return;
      }
    }

    setProcessingId(request.id);

    try {

      const data = await apiRequest(
        action === "cancelled"
          ? `/requests/${request.id}/cancel`
          : `/requests/${request.id}/status`,
        {
          method: "PATCH",

          ...(action !== "cancelled"
            ? {
                body: JSON.stringify({
                  status: action,

                  ...(action === "approved" && {
                    meeting_location:
                      meeting.meeting_location.trim(),

                    meeting_time:
                      meeting.meeting_time,

                    meeting_instructions:
                      meeting.meeting_instructions.trim()
                  })
                })
              }
            : {})
        }
      );

      fetchVersion.current++;

      setRequests((previous) =>
        previous.map((item) =>
          item.id === request.id
            ? {
                ...item,
                status: data.status || action,

                ...(action === "approved" && {
                  meeting_location: data.meeting_location,
                  meeting_time: data.meeting_time,
                  meeting_instructions:
                    data.meeting_instructions
                })
              }
            : item
        )
      );

      const messages = {
        approved:
          "Request approved successfully. The borrower can now view your meeting location, time and contact details.",

        rejected:
          "Request declined successfully.",

        cancelled:
          "Your borrowing request has been cancelled."
      };

      showFeedback(request.id, messages[action]);

      // Keep the updated request visible.

      setFilter("all");

      setDialog(null);

      await fetchRequests();

    } catch (err) {

      setDialogError(
        err.message || "Unable to update request."
      );

    } finally {

      setProcessingId(null);
    }
  };

  const handleHandover = (requestId, data, type) => {

    fetchVersion.current++;

    setRequests((previous) =>
      previous.map((request) => {

        if (request.id !== requestId) return request;

        const updated = {
          ...request,
          status: data.status || request.status,
          [`${role}_${type}_confirmed`]: 1
        };

        if (Number(data.confirmations) === 2) {
          updated[`owner_${type}_confirmed`] = 1;
          updated[`borrower_${type}_confirmed`] = 1;
        }

        return updated;
      })
    );

    showFeedback(
      requestId,
      data.status === "returned"
        ? "Both return confirmations are complete. Transaction completed successfully!"
        : data.status === "active"
          ? "Both pickup confirmations are complete. Borrowing is now active."
          : "Your confirmation has been saved."
    );

    setFilter("all");

    fetchRequests();
  };

  const filters = [
    { value: "all", label: "All requests" },
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Pickup" },
    { value: "active", label: "Active" },
    { value: "returned", label: "Completed" },
    { value: "closed", label: "Closed" }
  ];

  const filteredRequests = requests.filter((request) => {

    if (filter === "all") return true;

    if (filter === "closed") {
      return ["cancelled", "rejected"].includes(request.status);
    }

    return request.status === filter;
  });

  const fieldClass =
    "w-full bg-st-background border border-st-border " +
    "rounded-md px-3 py-3 text-sm text-st-text " +
    "focus:border-st-accent outline-none";

  return (
    <div className="min-h-screen bg-st-background text-st-text">

      <DashboardNavbar />

      <main className="max-w-6xl mx-auto px-5 py-10">

        {/* Page heading */}

        <div className="flex flex-wrap items-start
                        justify-between gap-4">

          <div>

            <p className="text-xs uppercase tracking-widest
                          text-st-accent mb-2">
              Your workspace
            </p>

            <h1 className="text-3xl sm:text-4xl
                           font-bold font-heading">

              {isOwner
                ? "Incoming Requests"
                : "My Borrow Requests"}

            </h1>

            <p className="text-st-muted mt-2">

              {isOwner
                ? "Manage lending requests from approval to return."
                : "Follow every stage of your borrowing transactions."}

            </p>

          </div>

          <button
            onClick={refreshNow}
            disabled={refreshing}
            className="flex items-center gap-2 border
                       border-st-border px-4 py-3
                       rounded-md text-sm hover:border-st-accent"
          >

            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />

            Refresh

          </button>

        </div>

        {/* Summary cards */}

        <div className="grid grid-cols-2 sm:grid-cols-4
                        gap-3 mt-8">

          {[
            ["Pending approval", "pending"],
            ["Awaiting pickup", "approved"],
            ["Active borrowing", "active"],
            ["Completed", "returned"]
          ].map(([label, status]) => (

            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`text-left p-4 rounded-md
                          border bg-st-surface
                ${filter === status
                  ? "border-st-accent"
                  : "border-st-border"}`}
            >

              <p className="text-2xl font-bold">

                {requests.filter(
                  (request) => request.status === status
                ).length}

              </p>

              <p className="text-xs text-st-muted mt-1">
                {label}
              </p>

            </button>

          ))}

        </div>

        {/* Filters */}

        <div className="flex flex-wrap gap-2 my-7">

          {filters.map((item) => (

            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`px-4 py-2 rounded-md text-sm border
                ${filter === item.value
                  ? "bg-st-accent border-st-accent text-black font-semibold"
                  : "border-st-border text-st-muted hover:text-st-text"}`}
            >

              {item.label}

            </button>

          ))}

        </div>

        {error && (

          <div
            role="alert"
            className="flex items-start gap-3 mb-5 p-4
                       rounded-md bg-red-950/40 text-red-300"
          >

            <AlertCircle size={20} className="shrink-0" />

            {error}

          </div>

        )}

        {loading && (

          <p className="text-st-muted py-10">
            Loading transactions...
          </p>

        )}

        {/* Empty state */}

        {!loading && !error && filteredRequests.length === 0 && (

          <div className="border border-st-border
                          bg-st-surface rounded-md
                          text-center p-12">

            <Package
              size={36}
              className="mx-auto text-st-muted mb-4"
            />

            <h2 className="text-xl font-semibold">
              No requests found
            </h2>

            <p className="text-sm text-st-muted mt-2">
              There are no requests in this category.
            </p>

            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2
                         mt-5 bg-st-accent text-black
                         px-5 py-3 rounded-md font-semibold"
            >

              Explore marketplace
              <ArrowRight size={16} />

            </Link>

          </div>

        )}

        {/* Request cards */}

        <div className="grid grid-cols-1 lg:grid-cols-2
                        gap-6 items-start">

          {filteredRequests.map((request) => {

            const stage = getStageMessage(request, isOwner);

            const hasMeeting = [
              "approved",
              "active",
              "returned"
            ].includes(request.status);

            return (

              <article
                key={request.id}
                className="bg-st-surface border border-st-border
                           rounded-lg p-5 sm:p-6"
              >

                <div className="flex flex-wrap
                                justify-between gap-3">

                  <div>

                    <p className="text-xs text-st-muted
                                  tracking-wider uppercase">
                      Request #{request.id}
                    </p>

                    <Link
                      to={`/items/${request.item_id}`}
                      className="block mt-1 text-xl font-bold
                                 hover:text-st-accent"
                    >
                      {request.item_title}
                    </Link>

                  </div>

                  <span
                    className={`self-start px-3 py-1.5
                      rounded-md text-xs font-semibold
                      ${statusStyles[request.status] || ""}`}
                  >

                    {statusLabels[request.status] ||
                      request.status}

                  </span>

                </div>

                <TransactionTimeline status={request.status} />

                {/* Current stage */}

                <div className="bg-st-background
                                border-l-2 border-st-accent
                                p-4 rounded-r-md">

                  <p className="text-xs uppercase
                                tracking-widest text-st-accent mb-2">
                    Current stage
                  </p>

                  <h3 className="font-semibold">
                    {stage.title}
                  </h3>

                  <p className="text-sm text-st-muted
                                leading-relaxed mt-2">

                    {stage.description}

                  </p>

                </div>

                {/* Feedback */}

                {feedback[request.id] && (

                  <div
                    role="status"
                    className="mt-4 flex items-start gap-3
                               bg-emerald-950/30
                               border border-emerald-900/50
                               text-emerald-300
                               rounded-md p-3 text-sm"
                  >

                    <CheckCircle2
                      size={18}
                      className="shrink-0 mt-0.5"
                    />

                    <span className="flex-1">
                      {feedback[request.id]}
                    </span>

                    <button
                      aria-label="Dismiss message"
                      onClick={() =>
                        setFeedback((previous) => ({
                          ...previous,
                          [request.id]: ""
                        }))
                      }
                    >
                      <X size={16} />
                    </button>

                  </div>

                )}

                {/* Transaction information */}

                <div className="grid grid-cols-2
                                gap-5 mt-6 text-sm">

                  <div>

                    <p className="flex items-center gap-2
                                  text-st-muted text-xs mb-1">

                      <UserRound size={14} />

                      {isOwner ? "Borrower" : "Item owner"}

                    </p>

                    <p className="font-medium">

                      {isOwner
                        ? request.borrower_name
                        : request.owner_name}

                    </p>

                    {isOwner && request.borrower_department && (

                      <p className="text-xs text-st-muted mt-1">
                        {request.borrower_department}
                      </p>

                    )}

                  </div>

                  {!hasMeeting && (

                    <div>

                      <p className="flex items-center gap-2
                                    text-st-muted text-xs mb-1">

                        <MapPin size={14} />

                        General pickup area

                      </p>

                      <p className="font-medium">

                        {request.pickup_location || "KIET Campus"}

                      </p>

                    </div>

                  )}

                  <div>

                    <p className="flex items-center gap-2
                                  text-st-muted text-xs mb-1">

                      <CalendarDays size={14} />

                      Borrowing starts

                    </p>

                    <p>{formatDate(request.start_date)}</p>

                  </div>

                  <div>

                    <p className="flex items-center gap-2
                                  text-st-muted text-xs mb-1">

                      <CalendarDays size={14} />

                      Return deadline

                    </p>

                    <p>{formatDate(request.end_date)}</p>

                  </div>

                </div>

                {/* Meeting arrangements */}

                <MeetingDetails
                  request={request}
                  role={role}
                />

                {/* Price */}

                <div className="flex justify-between
                                items-center gap-4 mt-5
                                p-4 rounded-md bg-st-background">

                  <div>

                    <p className="text-xs text-st-muted">
                      Estimated total
                    </p>

                    <p className="text-2xl font-bold mt-1">

                      {Number(request.total_amount) === 0
                        ? "Free"
                        : `₹${Number(request.total_amount).toFixed(2)}`}

                    </p>

                  </div>

                  <p className="text-xs text-st-muted">

                    ₹{Number(request.agreed_price_per_day).toFixed(2)}
                    / day

                  </p>

                </div>

                {request.message && (

                  <div className="mt-5 text-sm">

                    <p className="text-xs text-st-muted mb-2">

                      {isOwner
                        ? "Message from borrower"
                        : "Your message"}

                    </p>

                    <p className="border-l-2 border-st-border
                                  pl-3 break-words">

                      {request.message}

                    </p>

                  </div>

                )}

                {/* Pending actions */}

                {request.status === "pending" && (

                  isOwner ? (

                    <div className="flex gap-3 mt-6">

                      <button
                        onClick={() =>
                          openDialog(request, "approved")
                        }
                        disabled={processingId !== null}
                        className="flex-1 bg-st-accent
                                   text-black font-semibold
                                   py-3 rounded-md disabled:opacity-50"
                      >
                        Approve request
                      </button>

                      <button
                        onClick={() =>
                          openDialog(request, "rejected")
                        }
                        disabled={processingId !== null}
                        className="flex-1 border border-red-900/50
                                   text-red-300 py-3 rounded-md
                                   disabled:opacity-50"
                      >
                        Decline
                      </button>

                    </div>

                  ) : (

                    <button
                      onClick={() =>
                        openDialog(request, "cancelled")
                      }
                      disabled={processingId !== null}
                      className="mt-6 w-full border border-red-900/50
                                 text-red-300 py-3 rounded-md
                                 disabled:opacity-50"
                    >
                      Cancel request
                    </button>

                  )

                )}

                <HandoverActions
                  key={`${request.id}-${request.status}`}
                  request={request}
                  role={role}
                  onConfirmed={(data, type) =>
                    handleHandover(request.id, data, type)
                  }
                />

                {request.status === "returned" && (

                  <ReviewForm
                    requestId={request.id}
                    status={request.status}
                  />

                )}

              </article>

            );
          })}

        </div>

        <p className="mt-8 flex items-center justify-center
                      gap-2 text-xs text-st-muted">

          <Clock3 size={14} />

          Requests refresh automatically every 10 seconds
          while this page is visible.

        </p>

      </main>

      {/* Approval / rejection / cancellation dialog */}

      {dialog && (

        <div className="fixed inset-0 z-50 bg-black/80
                        flex items-center justify-center p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-dialog-title"
            className="w-full max-w-lg max-h-[90vh]
                       overflow-y-auto bg-st-surface
                       border border-st-border rounded-lg p-6"
          >

            <div className="flex justify-between
                            items-start gap-3">

              <h2
                id="request-dialog-title"
                className="text-xl font-bold"
              >

                {dialog.action === "approved"
                  ? "Arrange item pickup"
                  : dialog.action === "rejected"
                    ? "Decline this request?"
                    : "Cancel your request?"}

              </h2>

              <button
                type="button"
                aria-label="Close dialog"
                disabled={processingId !== null}
                onClick={closeDialog}
              >

                <X size={20} />

              </button>

            </div>

            <p className="text-sm text-st-muted
                          mt-3 leading-relaxed">

              {dialog.action === "approved"
                ? "Tell the borrower exactly where and when to collect your item."
                : dialog.action === "rejected"
                  ? "This request will be declined and cannot be approved afterward."
                  : "Your request will be cancelled. You will need to submit a new request if you change your mind."}

            </p>

            <div className="mt-5 bg-st-background
                            rounded-md p-4">

              <p className="font-semibold">
                {dialog.request.item_title}
              </p>

              {isOwner && (

                <p className="text-sm text-st-muted mt-1">
                  Borrower: {dialog.request.borrower_name}
                </p>

              )}

              <p className="text-sm text-st-muted mt-2">

                {formatDate(dialog.request.start_date)}
                {" — "}
                {formatDate(dialog.request.end_date)}

              </p>

              <p className="text-sm font-semibold mt-2">

                ₹{Number(dialog.request.total_amount).toFixed(2)}

              </p>

            </div>

            <form onSubmit={executeAction}>

              {dialog.action === "approved" && (

                <div className="mt-6 space-y-5">

                  {/* Exact location */}

                  <div>

                    <label
                      htmlFor="meeting-location"
                      className="flex items-center gap-2
                                 text-sm font-medium mb-2"
                    >

                      <MapPin
                        size={16}
                        className="text-st-accent"
                      />

                      Exact pickup location *

                    </label>

                    <input
                      id="meeting-location"
                      type="text"
                      name="meeting_location"
                      value={meeting.meeting_location}
                      onChange={updateMeeting}
                      required
                      autoFocus
                      minLength={5}
                      maxLength={255}
                      disabled={processingId !== null}
                      placeholder="e.g. MCA Block, Ground Floor"
                      className={fieldClass}
                    />

                    <p className="text-xs text-st-muted mt-2">
                      Include the building, floor, room number
                      or a recognizable landmark.
                    </p>

                  </div>

                  {/* Pickup date */}

                  <div>

                    <label className="flex items-center gap-2
                                      text-sm font-medium mb-2">

                      <CalendarDays
                        size={16}
                        className="text-st-accent"
                      />

                      Pickup date

                    </label>

                    <div className="bg-st-background border
                                    border-st-border rounded-md
                                    p-3 text-sm">

                      {formatDate(dialog.request.start_date)}

                    </div>

                    <p className="text-xs text-st-muted mt-2">
                      Based on the borrower's requested start date.
                    </p>

                  </div>

                  {/* Pickup time */}

                  <div>

                    <label
                      htmlFor="meeting-time"
                      className="flex items-center gap-2
                                 text-sm font-medium mb-2"
                    >

                      <Clock3
                        size={16}
                        className="text-st-accent"
                      />

                      Preferred pickup time *

                    </label>

                    <input
                      id="meeting-time"
                      type="time"
                      name="meeting_time"
                      value={meeting.meeting_time}
                      onChange={updateMeeting}
                      required
                      disabled={processingId !== null}
                      className={fieldClass}
                      style={{ colorScheme: "dark" }}
                    />

                  </div>

                  {/* Instructions */}

                  <div>

                    <label
                      htmlFor="meeting-instructions"
                      className="block text-sm font-medium mb-2"
                    >
                      Additional instructions (optional)
                    </label>

                    <textarea
                      id="meeting-instructions"
                      name="meeting_instructions"
                      value={meeting.meeting_instructions}
                      onChange={updateMeeting}
                      maxLength={500}
                      rows={3}
                      disabled={processingId !== null}
                      placeholder="e.g. Meet near the staircase beside Room 101."
                      className={fieldClass}
                    />

                    <p className="text-xs text-st-muted
                                  text-right mt-1">

                      {meeting.meeting_instructions.length}/500

                    </p>

                  </div>

                  <div className="flex items-start gap-3
                                  bg-st-background
                                  border border-st-border
                                  rounded-md p-3 text-xs
                                  text-st-muted">

                    <AlertCircle
                      size={17}
                      className="text-st-accent shrink-0"
                    />

                    <p>
                      After approval, both participants can
                      view each other's college email address
                      to coordinate the meeting.
                      Approval does not confirm physical pickup.
                    </p>

                  </div>

                </div>

              )}

              {dialogError && (

                <div
                  role="alert"
                  className="mt-4 p-3 bg-red-950/40
                             text-red-300 text-sm rounded-md"
                >
                  {dialogError}
                </div>

              )}

              <div className="flex gap-3 mt-6">

                <button
                  type="button"
                  disabled={processingId !== null}
                  onClick={closeDialog}
                  className="flex-1 border border-st-border
                             rounded-md py-3 font-medium text-sm"
                >
                  Go back
                </button>

                <button
                  type="submit"
                  disabled={
                    processingId !== null ||
                    (
                      dialog.action === "approved" &&
                      (
                        meeting.meeting_location.trim().length < 5 ||
                        !meeting.meeting_time
                      )
                    )
                  }
                  className={`flex-[2] rounded-md py-3 px-3
                              font-semibold text-sm
                              disabled:opacity-40
                              disabled:cursor-not-allowed
                    ${dialog.action === "approved"
                      ? "bg-st-accent text-black"
                      : "bg-red-900 text-white"}`}
                >

                  {processingId !== null
                    ? "Processing..."
                    : dialog.action === "approved"
                      ? "Approve & share pickup details"
                      : dialog.action === "rejected"
                        ? "Decline request"
                        : "Cancel request"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default RequestWorkspace;
