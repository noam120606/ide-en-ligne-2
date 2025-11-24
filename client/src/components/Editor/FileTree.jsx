import React from "react";

export default function FileTree({ projectId, files, onFileOpen, onFilesChange }) {
  // Fonction pour créer/supprimer/renommer fichiers - utilise fetch API

  function createFile() {
    const name = prompt("Nom du nouveau fichier (ex: index.js) :");
    if (!name) return;
    fetch(`/api/v1/projects/${projectId}/files`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ path: name, content: "" }),
    })
      .then((res) => res.json())
      .then((newFile) => onFilesChange([...files, newFile]));
  }

  function deleteFile(file) {
    if (!window.confirm(`Supprimer ${file.path} ?`)) return;
    fetch(`/api/v1/projects/${projectId}/files/${file.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    }).then(() => onFilesChange(files.filter((f) => f.id !== file.id)));
  }

  return (
    <div>
      <button
        onClick={createFile}
        className="mb-2 bg-green-500 text-white px-2 py-1 rounded"
      >
        Nouveau fichier
      </button>
      <ul>
        {files.map((file) => (
          <li key={file.id} className="flex justify-between items-center">
            <span
              className="cursor-pointer text-blue-600 hover:underline"
              onClick={() => onFileOpen(file)}
            >
              {file.path}
            </span>
            <button
              onClick={() => deleteFile(file)}
              className="text-red-600 ml-2"
              title="Supprimer fichier"
            >
              &times;
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
