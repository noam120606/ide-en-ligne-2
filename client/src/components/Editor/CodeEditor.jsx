import React, { useState, useEffect } from "react";

export default function CodeEditor({ file, onSave }) {
  const [content, setContent] = useState(file.content);

  useEffect(() => {
    setContent(file.content);
  }, [file]);

  const handleSave = () => {
    onSave(file.id, content);
  };

  return (
    <div className="flex flex-col h-full p-2 bg-white">
      <textarea
        className="flex-1 font-mono text-sm border border-gray-300 rounded p-2 resize-none"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <button
        onClick={handleSave}
        className="mt-2 bg-blue-600 text-white py-1 rounded w-24 self-end"
      >
        Sauvegarder
      </button>
    </div>
  );
}
