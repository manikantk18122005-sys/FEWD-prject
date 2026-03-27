export default function Header() {
  return (
    <div className="bg-[#f4ebe6] border-b p-4 flex items-center gap-3">
      <div className="w-10 h-10 bg-orange-400 rounded-lg"></div>
      <div>
        <h1 className="text-xl font-bold">Team Tasks</h1>
        <p className="text-sm text-gray-600">Demo Mode</p>
      </div>
    </div>
  );
}