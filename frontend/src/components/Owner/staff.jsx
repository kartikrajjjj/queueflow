
import { useEffect, useState } from "react";
import http from "../../utils/http";

function getServiceName(service, index) {
  return (
    service.name ||
    service.serviceName ||
    service.servicename ||
    service.title ||
    service.label ||
    service.service ||
    `Service ${index + 1}`
  );
}

export default function Staff() {
  const [workers, setWorkers] = useState([]);
  const [services, setServices] = useState([]);
  const [name, setName] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [workersResponse, servicesResponse] = await Promise.all([
        http.get("/api/owner/workers"),
        http.get("/api/owner/services"),
      ]);

      const workerList = workersResponse.data.workers || [];
      const serviceList = servicesResponse.data.services || [];

      setWorkers(workerList);
      setServices(serviceList);

      if (serviceList.length > 0) {
        setServiceId((current) =>
          serviceList.some((service) => service._id === current)
            ? current
            : serviceList[0]._id
        );
      } else {
        setServiceId("");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load staff information."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAddWorker(e) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      await http.post("/api/owner/workers", {
        name: name.trim(),
        serviceId,
      });

      setName("");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to add staff member."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteWorker(workerId) {
    const confirmed = window.confirm(
      "Are you sure you want to remove this staff member?"
    );

    if (!confirmed) return;

    setError("");

    try {
      await http.delete(`/api/owner/workers/${workerId}`);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to remove staff member."
      );
    }
  }

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800">
          Staff Management
        </h1>

        <p className="mt-2 text-gray-500">
          Add staff members and assign them a service.
        </p>

        <div className="mt-8 bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-semibold mb-5">
            Add Staff Member
          </h2>

          <form
            onSubmit={handleAddWorker}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Staff member name"
              required
              minLength={2}
              className="border rounded-lg px-4 py-3"
            />

            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              required
              disabled={services.length === 0}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 bg-white text-gray-800"
            >
              {services.length === 0 ? (
                <option value="">
                  No services available
                </option>
              ) : (
                services.map((service, index) => (
                  <option
                    key={service._id}
                    value={service._id}
                  >
                    {getServiceName(service, index)}
                  </option>
                ))
              )}
            </select>

            <button
              type="submit"
              disabled={saving || services.length === 0}
              className="bg-blue-600 text-white rounded-lg px-5 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Adding..." : "Add Staff"}
            </button>
          </form>

          {services.length === 0 && !loading && (
            <p className="mt-3 text-sm text-orange-600">
              Add a service first before assigning staff.
            </p>
          )}
        </div>

        {error && (
          <p className="mt-4 text-red-600">{error}</p>
        )}

        <div className="mt-8 bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-semibold mb-5">
            Staff Members ({workers.length})
          </h2>

          {loading ? (
            <p className="text-gray-500">Loading staff...</p>
          ) : workers.length === 0 ? (
            <p className="text-gray-500">
              No staff members have been added yet.
            </p>
          ) : (
            <div className="space-y-3">
              {workers.map((worker) => (
                <div
                  key={worker._id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border rounded-lg p-4"
                >
                  <div>
                    <p className="font-semibold text-gray-800">
                      {worker.name}
                    </p>

                    <p className="text-sm text-gray-500 mt-1">
                      Service:{" "}
                      {worker.serviceName ||
                        services.find(
                          (service) =>
                            service._id === worker.serviceId
                        )?.name ||
                        "Assigned"}
                    </p>

                    <p className="text-sm text-gray-500">
                      Status:{" "}
                      {worker.active ? "Active" : "Inactive"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleDeleteWorker(worker._id)
                    }
                    className="bg-red-100 text-red-600 rounded-lg px-4 py-2 hover:bg-red-200"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
