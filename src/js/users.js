let user = {
  id: null,
  name: "Argie Rincon",
  src: "https://res.cloudinary.com/dvvwfb2tr/image/upload/v1792867758/generation/AVATAR_ARGIE_2_wsclb7.svg",
  role: "Software Developer",
};

let team = [user];

function roleLabel(role) {
  if (role === "ADMIN") return "Administrador";
  if (role === "USER") return "Miembro del equipo";
  return role || "Miembro del equipo";
}

async function loadUsers() {
  try {
    const users = await api.listUsers();
    if (!Array.isArray(users) || users.length === 0) return;

    team = users.map((member) => ({
      id: member.id,
      name: member.name,
      src: member.src,
      role: roleLabel(member.role),
      rawRole: member.role,
    }));
    user = team.find((member) => member.rawRole === "ADMIN") || team[0];

    window.dispatchEvent(new CustomEvent("impulsus:users-loaded"));
  } catch (error) {
    console.error("No se pudo cargar el equipo desde el backend", error);
  }
}
