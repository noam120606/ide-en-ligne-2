import React, { useEffect, useState } from "react";
import FileTree from "../components/Editor/FileTree";
import FileTabs from "../components/Editor/FileTabs";
import CodeEditor from "../components/Editor/CodeEditor";

export default function EditorPage() {
  const [projects, setProjects] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);
  const [files, setFiles] = useState([]);
  const [openFiles, setOpenFiles] = useState([]);
  const [activeFileId, setActiveFileId] = useState(null);

  // Chargement des projets depuis API
  useEffect(() => {
    fetch("/api/v1/projects", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((res) => res.json())
      .then((data) => setProjects(data));
  }, []);

  // Charger fichiers du projet choisi
  useEffect(() => {
    if (!currentProject) return;
    fetch(`/api/v1/projects/${currentProject.id}/files`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((res) => res.json())
      .then((data) => setFiles(data));
  }, [currentProject]);

  function openFile(file) {
    if (!openFiles.find((f) => f.id === file.id)) {
      setOpenFiles([...openFiles, file]);
    }
    setActiveFileId(file.id);
  }

  function closeFile(fileId) {
    setOpenFiles(openFiles.filter((f) => f.id !== fileId));
    if (activeFileId === fileId && openFiles.length > 1) {
      const idx = openFiles.findIndex((f) => f.id === fileId);
      const nextFile =
        openFiles[idx + 1] || openFiles[idx - 1] || null;
      setActiveFileId(nextFile ? nextFile.id : null);
    }
  }

  function saveFile(fileId, content) {
    fetch(`/api/v1/projects/${currentProject.id}/files/${fileId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ content }),
    });
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 border-r border-gray-300 p-2 overflow-auto">
        <h2 className="font-bold mb-2">Projets</h2>
        <ul>
          {projects.map((p) => (
            <li
              key={p.id}
              className={`cursor-pointer p-1 rounded ${
                currentProject?.id === p.id ? "bg-blue-200" : ""
              }`}
              onClick={() => setCurrentProject(p)}
            >
              {p.name}
            </li>
          ))}
        </ul>
        {currentProject && (
          <FileTree
            projectId={currentProject.id}
            files={files}
            onFileOpen={openFile}
            onFilesChange={setFiles}
          />
        )}
      </aside>

      <main className="flex-1 flex flex-col">
        <FileTabs
          files={openFiles}
          activeFileId={activeFileId}
          onClose={closeFile}
          onSelect={setActiveFileId}
        />
        {activeFileId && (
          <CodeEditor
            key={activeFileId}
            file={openFiles.find((f) => f.id === activeFileId)}
            onSave={saveFile}
          />
        )}
      </main>
    </div>
  );
}
