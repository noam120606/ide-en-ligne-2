import React from "react";

export default function FileTabs({ files, activeFileId, onClose, onSelect }) {
  return (
    <div className="flex border-b border-gray-300 bg-white">
      {files.map((file) => (
        <div
          key={file.id}
          className={`px-3 py-1 cursor-pointer select-none ${
            file.id === activeFileId ? "border-b-2 border-blue-600 font-bold" : ""
          }`}
          onClick={() => onSelect(file.id)}
        >
          {file.path}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose(file.id);
            }}
            className="ml-2 text-gray-600 hover:text-red-600"
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
}
