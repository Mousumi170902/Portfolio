export default function Profile() {
  return (
    <div className="flex items-center gap-4 mt-10">
      <img src="/profile.png" className="w-20 h-20 rounded-full border-2 border-purple-500"/>
      <div>
        <h2 className="text-xl font-bold">Mousumi Das</h2>
        <p className="text-gray-400">Full Stack Developer</p>
      </div>
    </div>
  );
}