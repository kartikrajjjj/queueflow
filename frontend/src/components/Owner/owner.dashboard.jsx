
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import http from "../../utils/http";

const OwnerDashboard = () => {
  const [business, setBusiness] = useState(null);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setError("");

      const businessResponse = await http.get(
        "/api/owner/verify-session"
      );

      setBusiness(businessResponse.data);

      const queueResponse = await http.get("/api/queue/owner");

      setQueue(queueResponse.data.queue || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleCallNext = async () => {
    try {
      setActionLoading(true);
      setError("");

      await http.post("/api/queue/owner/call-next");

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not call next customer"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async (queueId) => {
    try {
      setActionLoading(true);
      setError("");

      await http.patch(`/api/queue/owner/${queueId}/complete`);

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not complete customer"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const waitingCount = queue.filter(
    (item) => item.status === "WAITING"
  ).length;

  const calledCustomer = queue.find(
    (item) => item.status === "CALLED"
  );

  const joinUrl = business?.businessId
    ? `${window.location.origin}/join/${business.businessId}`
    : "";

  if (loading) {
    return <div className="p-6">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-3xl font-bold">
          {business?.businessname || "Owner Dashboard"}
        </h1>
        <p className="mt-1 text-gray-500">
          Manage your customers and queue
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-gray-500">Waiting customers</p>
          <p className="mt-2 text-3xl font-bold">{waitingCount}</p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-gray-500">Currently called</p>
          <p className="mt-2 text-xl font-bold">
            {calledCustomer
              ? `Token ${calledCustomer.tokenNumber}`
              : "No customer"}
          </p>
          {calledCustomer && (
            <p className="mt-1 text-gray-600">
              {calledCustomer.customerName}
            </p>
          )}
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <p className="text-gray-500">Total today's entries</p>
          <p className="mt-2 text-3xl font-bold">{queue.length}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl bg-white p-5 shadow">
          <h2 className="mb-4 text-xl font-semibold">
            Customer QR Code
          </h2>

          {joinUrl ? (
            <div className="flex flex-col items-center">
              <QRCodeSVG value={joinUrl} size={200} />

              <p className="mt-4 break-all text-center text-sm text-gray-600">
                {joinUrl}
              </p>

              <a
                href={joinUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
              >
                Open customer page
              </a>
            </div>
          ) : (
            <p>Business QR code unavailable.</p>
          )}
        </div>

        <div className="rounded-xl bg-white p-5 shadow lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Today's Queue</h2>

            <div className="flex gap-2">
              <button
                onClick={loadDashboard}
                disabled={actionLoading}
                className="rounded-lg border px-4 py-2 hover:bg-gray-100 disabled:opacity-60"
              >
                Refresh
              </button>

              <button
                onClick={handleCallNext}
                disabled={actionLoading || waitingCount === 0}
                className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {actionLoading ? "Please wait..." : "Call Next"}
              </button>
            </div>
          </div>

          {queue.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              No customers have joined the queue yet.
            </p>
          ) : (
            <div className="space-y-3">
              {queue.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
                >
                  <div>
                    <p className="font-semibold">
                      Token #{item.tokenNumber} — {item.customerName}
                    </p>
                    <p className="text-sm text-gray-500">
                      {item.serviceName}
                    </p>
                    <p className="mt-1 text-sm">
                      Status:{" "}
                      <span className="font-semibold">
                        {item.status}
                      </span>
                    </p>
                  </div>

                  {item.status !== "COMPLETED" && (
                    <button
                      onClick={() => handleComplete(item._id)}
                      disabled={actionLoading}
                      className="rounded-lg bg-green-600 px-3 py-2 text-white hover:bg-green-700 disabled:opacity-60"
                    >
                      Complete
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;
