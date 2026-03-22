export default function HonorCodeModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 px-6 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-lg">
            !
          </div>
          <h2 className="text-white font-semibold text-lg">Honor Code Required</h2>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <p className="text-gray-800 font-medium mb-3">
            You must check the honor code box to proceed.
          </p>
          <p className="text-gray-500 text-sm">
            Please read and accept the honor code before entering your self-ratings.
            Click <strong>Confirm</strong> to automatically check the honor code box.
          </p>
        </div>

        {/* Footer */}
        <div className="px-6 pb-5 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-5 py-2 text-sm font-medium border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-5 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}
