import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
  error?: string | null;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Delete',
  loading = false,
  error = null,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <p className="text-sm text-[#4B5452] leading-relaxed">{message}</p>

      {error && (
        <div
          className="mt-4 px-3.5 py-2.5 text-sm text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-md"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="px-4 py-2 text-sm font-medium text-[#4B5452] bg-white border border-[#E2E6E4] rounded-md hover:bg-[#F7F8F7] hover:text-[#141918] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => void onConfirm()}
          disabled={loading}
          className="px-4 py-2 text-sm font-medium text-white bg-[#B42318] rounded-md hover:bg-[#912018] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {loading ? 'Deleting...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
