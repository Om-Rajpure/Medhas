"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-[#FAF8F5] px-4 text-[#202020]">
        <div className="max-w-md rounded-2xl border border-[#E8E3DD] bg-white p-6 text-center shadow-xs">
          <h1 className="text-xl font-extrabold">MEDHAS encountered a critical error</h1>
          <p className="mt-2 text-sm text-[#716A63]">
            Please reload the application to continue learning.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#C65D25] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#A94B1C]"
          >
            Reload MEDHAS
          </button>
        </div>
      </body>
    </html>
  );
}
