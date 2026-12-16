import { useEffect, useState } from "react";
import { getApiBaseUrl } from "./config/env.js";

function App() {
  const [apiStatus, setApiStatus] = useState("checking");
  const apiBaseUrl = getApiBaseUrl();

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${apiBaseUrl}/health`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("API error"))))
      .then((data) => {
        setApiStatus(data?.status === "OK" ? "online" : "offline");
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setApiStatus("offline");
        }
      });

    return () => controller.abort();
  }, [apiBaseUrl]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <section className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-lg">
        <h1 className="text-4xl font-bold text-blue-600">
          Welcome to BoardLink
        </h1>

        <p className="mt-4 text-gray-600">
          React + Tailwind CSS + Express + MongoDB
        </p>

        <p className="mt-5 font-semibold text-green-600">
          Frontend is running successfully!
        </p>

        <div className="mt-6 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          <span>API Status: </span>
          <span
            className={
              apiStatus === "online"
                ? "font-semibold text-green-600"
                : apiStatus === "checking"
                  ? "font-semibold text-amber-600"
                  : "font-semibold text-slate-500"
            }
          >
            {apiStatus}
          </span>
        </div>
      </section>
    </main>
  );
}

export default App;
