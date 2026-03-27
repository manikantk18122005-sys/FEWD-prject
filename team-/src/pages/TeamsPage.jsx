import TeamList from "../components/TeamList";
import TeamMembers from "../components/TeamMembers";

export default function TeamsPage() {
  return (
    <div>
      <div className="mb-8">
        <h2 className="font-display text-3xl font-bold" style={{ color: "var(--text)" }}>
          Teams
        </h2>
        <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
          Manage your teams and members
        </p>
      </div>
      <div className="grid grid-cols-2 gap-6">
        <TeamList />
        <TeamMembers />
      </div>
    </div>
  );
}
