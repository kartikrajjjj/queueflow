
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import http from "../utils/http";

function findValue(data, keys) {
  if (!data || typeof data !== "object") return null;

  for (const key of keys) {
    if (data[key] !== undefined && data[key] !== null && data[key] !== "") {
      const value = data[key];

      if (typeof value === "object") {
        return findValue(value, keys);
      }

      return value;
    }
  }

  for (const value of Object.values(data)) {
    if (value && typeof value === "object") {
      const result = findValue(value, keys);
      if (result !== null) return result;
    }
  }

  return null;
}

export default function JoinQueue() {
  const { businessId } = useParams();

  const [business, setBusiness] = useState(null);
  const [customerName, setCustomerName] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchBusiness() {
      try {
        const response = await http.get(
          `/api/queue/business/${businessId}`
        );

        const businessData = response.data?.business || response.data;
        setBusiness(businessData);

        if (businessData.services?.length > 0) {
          setServiceId(businessData.services[0]._id);
        }
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load business."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchBusiness();
  }, [businessId]);

  async function handleJoinQueue(e) {
    e.preventDefault();
    setError("");

    if (!serviceId) {
      setError("Please select a service.");
      return;
    }

    setJoining(true);

    try {
      const response = await http.post(
        `/api/queue/business/${businessId}/join`,
        {
          customerName,
          serviceId,
        }
      );

      const responseData = response.data;

      const tokenNumber = findValue(responseData, [
        "tokenNumber",
        "queueNumber",
        "token",
        "number",
      ]);

      const serviceName =
        findValue(responseData, ["serviceName"]) ||
        business?.services?.find(
          (service) => service._id === serviceId
        )?.name ||
        "Selected service";

      if (tokenNumber === null) {
        console.log("Queue join response:", responseData);
        setError(
          "You joined the queue, but the server did not return a token number. Please contact the business owner."
        );
        return;
      }

      setToken({
        tokenNumber: String(tokenNumber),
        serviceName,
        status:
          findValue(responseData, ["status"]) || "WAITING",
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to join the queue."
      );
    } finally {
      setJoining(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading business...
      </div>
    );
  }

  if (error && !business) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-xl font-bold">Business not found</h2>
          <p className="mt-2 text-red-500">{error}</p>
        </div>
      </div>
    );
  }

  if (token) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-800">
            You joined the queue!
          </h1>

          <p className="mt-3 text-gray-600">
            Please wait until your token is called.
          </p>

          <div className="mt-6 rounded-xl bg-blue-50 p-6">
            <p className="text-sm text-gray-600">
              Your token number
            </p>

            <p className="text-5xl font-bold text-blue-700 mt-3 wrap-break-word">
              {token.tokenNumber}
            </p>

            <p className="mt-4 font-medium text-gray-800">
              {token.serviceName}
            </p>

            <p className="mt-2 text-sm text-gray-600">
              Status: {token.status}
            </p>
          </div>

          <p className="mt-6 text-sm text-gray-500">
            Keep this page open and wait for your turn.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-gray-800 text-center">
          {business?.businessname || "Join Queue"}
        </h1>

        <p className="text-center text-gray-500 mt-2">
          Enter your details to get a queue token.
        </p>

        <form onSubmit={handleJoinQueue} className="mt-8 space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-800">
              Your name
            </label>

            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter your name"
              required
              minLength={2}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white text-gray-900"
              style={{
                color: "#111827",
                backgroundColor: "#ffffff",
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-3 text-gray-800">
              Select service
            </label>

            <div className="space-y-3">
              {business?.services?.map((service, index) => {
                const name =
                  service.name ||
                  service.serviceName ||
                  service.servicename ||
                  service.title ||
                  `Service ${index + 1}`;

                return (
                  <label
                    key={service._id}
                    className={`flex items-center gap-3 rounded-lg border p-4 cursor-pointer ${
                      serviceId === service._id
                        ? "border-blue-600 bg-blue-50"
                        : "border-gray-300 bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="service"
                      value={service._id}
                      checked={serviceId === service._id}
                      onChange={() => setServiceId(service._id)}
                      required
                    />

                    <span className="text-gray-900 font-medium">
                      {name}
                    </span>
                  </label>
                );
              })}
            </div>

            {!business?.services?.length && (
              <p className="text-sm text-red-600">
                No services are available at this business.
              </p>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-600 wrap-break-word">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={joining || !business?.services?.length}
            className="w-full bg-blue-600 text-white rounded-lg py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {joining ? "Joining..." : "Get Queue Token"}
          </button>
        </form>
      </div>
    </div>
  );
}
