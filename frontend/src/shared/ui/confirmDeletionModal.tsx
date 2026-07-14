import React from 'react';
import { Trash2, AlertTriangle, X } from "lucide-react";

interface ConfirmDeletionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  itemName: string;
}

const ConfirmDeletionModal = ({
  isOpen,
  onClose,
  onConfirm,
  itemName,
}: ConfirmDeletionModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md rounded-[2rem] border border-white/10 bg-black/70 p-8 shadow-2xl shadow-black/40 animate-in fade-in zoom-in-95 slide-in-from-bottom-4 duration-300">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition-all hover:bg-white/5 hover:text-white"
        >
          <X size={18} />
        </button>

        {/* Icon */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10">
          <AlertTriangle size={30} className="text-red-400" />
        </div>

        {/* Content */}
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-black tracking-tight text-white">
            Delete <span className="text-red-400">Scenario?</span>
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-400">
            You are about to delete{" "}
            <span className="font-semibold text-white">"{itemName}"</span>.
            This action is permanent and may remove related performance data.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <button
            onClick={onConfirm}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-red-600 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white shadow-lg shadow-red-900/20 transition-all hover:bg-red-500 active:scale-[0.98]"
          >
            <Trash2 size={16} />
            Confirm Deletion
          </button>

          <button
            onClick={onClose}
            className="w-full rounded-2xl border border-white/10 bg-white/[0.03] py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400 transition-all hover:bg-white/[0.06] hover:text-white"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeletionModal;