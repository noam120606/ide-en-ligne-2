import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    // Charger liste projets existants
    fetch("/api/v1/projects", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setProjects(data))
      .catch(() => setProjects([]));
  }, [token]);

  const openProject = (project) => {
    navigate("/editor", { state: { project } });
  };

  const createProject = async () => {
    if (!newProjectName.trim()) {
      setError("Le nom du projet est obligatoire");
      return;
    }
    setError(null);
    try {
      const res = await fetch("/api/v1/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newProjectName.trim(),
          description: newProjectDesc.trim(),
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        setError(err.message || "Erreur lors de la création");
        return;
      }
      const project = await res.json();
      setProjects([...projects, project]);
      setShowModal(false);
      setNewProjectName("");
      setNewProjectDesc("");
      openProject(project);
    } catch {
      setError("Erreur réseau");
    }
  };

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">Bienvenue sur l’éditeur en ligne</h1>

      <button
        onClick={() => setShowModal(true)}
        className="mb-6 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
      >
        Créer un nouveau projet
      </button>

      {projects.length === 0 && <p>Aucun projet disponible.</p>}

      <ul>
        {projects.map((proj) => (
          <li
            key={proj.id}
            className="cursor-pointer p-2 border rounded mb-2 hover:bg-gray-100"
            onClick={() => openProject(proj)}
          >
            <h3 className="font-semibold">{proj.name}</h3>
            {proj.description && (
              <p className="text-gray-600 text-sm">{proj.description}</p>
            )}
          </li>
        ))}
      </ul>

      {/* Modal création projet */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Créer un nouveau projet</h2>

            {error && (
              <div className="mb-3 p-2 bg-red-200 text-red-800 rounded">{error}</div>
            )}

            <input
              type="text"
              className="w-full p-2 mb-3 border border-gray-300 rounded"
              placeholder="Nom du projet *"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
            />

            <textarea
              className="w-full p-2 mb-4 border border-gray-300 rounded resize-none"
              rows="3"
              placeholder="Description (optionnelle)"
              value={newProjectDesc}
              onChange={(e) => setNewProjectDesc(e.target.value)}
            />

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setShowModal(false);
                  setError(null);
                  setNewProjectName("");
                  setNewProjectDesc("");
                }}
                className="px-4 py-2 rounded border border-gray-400 hover:bg-gray-100"
              >
                Annuler
              </button>

              <button
                onClick={createProject}
                className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
              >
                Créer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
