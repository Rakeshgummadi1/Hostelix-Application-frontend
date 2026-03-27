const ConfirmDialog = ({ open, title, description }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-md w-80">
        <h2 className="font-bold text-lg">{title}</h2>
        <p className="text-sm text-gray-500 mt-2">
          {description}
        </p>

        <div className="flex justify-end gap-2 mt-4">
          <button className="px-3 py-1 border rounded">
            Cancel
          </button>
          <button className="px-3 py-1 bg-red-500 text-white rounded">
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
