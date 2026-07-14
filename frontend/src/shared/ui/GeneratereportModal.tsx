import { ITest } from "@/features/performance-tests/types/testTypes";
import { useState } from "react";


type GenerateReportModalProps = {
  test: ITest;
  isOpen: boolean;
  onClose: () => void;
};

const GenerateReportModal = ({
  test,
  isOpen,
  onClose,
}: GenerateReportModalProps) => {
  const [description, setDescription] = useState("");
  const [mimeType, setMimeType] = useState("PDF");
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `http://localhost:8000/reports/tests/${test.id}/generate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            description,
            mime_type: mimeType,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to generate report");
      }

      const blob = await response.blob();

      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = `test-report.${mimeType.toLowerCase()}`;

      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match?.[1]) {
          filename = match[1];
        }
      }

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

      onClose();
    } catch (error: unknown) {
      console.error(error);

      if (error instanceof Error) {
        alert(error.message);
      } else {
        alert("Failed to generate report");
      }
    } finally {
      setLoading(false);
      window.location.href=`/dashboard`
    }
  };

  if (!isOpen) return null;

return (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-black/40 p-6 text-white backdrop-blur-xl shadow-xl shadow-black/30">
      <h2 className="mb-5 text-xl font-black uppercase tracking-wide">
        Generate Report
      </h2>

      <div className="mb-4">
        <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-500">
          Description
        </label>

        <textarea
          className="min-h-[120px] w-full rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white outline-none placeholder:text-slate-500 transition focus:border-blue-500/40 focus:bg-white/10"
          placeholder="Enter report description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="mb-6">
        <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-slate-500">
          File Format
        </label>

        <select
          className="w-full rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white outline-none transition focus:border-blue-500/40 focus:bg-white/10"
          value={mimeType}
          onChange={(e) => setMimeType(e.target.value)}
        >
          <option className="bg-slate-900 text-white" value="PDF">
            PDF
          </option>
          <option className="bg-slate-900 text-white" value="CSV">
            CSV
          </option>
        </select>
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          className="rounded-xl border border-white/10 px-5 py-3 text-sm font-medium tracking-wide text-slate-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </button>

        <button
          type="button"
          className="rounded-xl border border-blue-500/20 bg-blue-600/20 px-5 py-3 text-sm font-medium tracking-wide text-blue-400 shadow-md shadow-blue-500/10 transition hover:bg-blue-600/30 disabled:opacity-50"
          onClick={handleGenerate}
          disabled={loading || !description.trim()}
        >
          {loading ? "Generating with AI ..." : "Generate with AI"}
        </button>
       
      </div>
       {loading && (<span className="
       text-sm font-medium tracking-wide text-blue-400 shadow-md

        
        
        ">
          please wait a moment 
          
        </span>)}
    </div>
  </div>
);
};

export default GenerateReportModal;