import React, { useEffect, useState } from "react";

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetch("/api/v1/admin/users", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((r) => r.json())
      .then(setUsers);

    fetch("/api/v1/admin/projects", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((r) => r.json())
      .then(setProjects);
  }, []);

  function deleteUser(id) {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    fetch(`/api/v1/admin/users/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    }).then(() => setUsers(users.filter((u) => u.id !== id)));
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Administration</h1>
      <section>
        <h2 className="text-xl font-semibold mb-2">Utilisateurs</h2>
        <ul>
          {users.map((u) => (
            <li key={u.id} className="flex justify-between items-center">
              <span>{u.email} {u.admin ? "(admin)" : ""}</span>
              <button
                onClick={() => deleteUser(u.id)}
                className="text-red-600 hover:underline"
              >
                Supprimer
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-6">
        <h2 className="text-xl font-semibold mb-2">Projets</h2>
        <ul>
          {projects.map((p) => (
            <li key={p.id}>{p.name}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
