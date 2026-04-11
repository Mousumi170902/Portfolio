export default function Skills() {
  const skills = ["React","Node","MongoDB","JS","Git","Docker"];

  return (
    <div className="flex flex-wrap gap-3 mt-6">
      {skills.map((s,i)=>(
        <div key={i} className="bg-[#0f172a] px-4 py-2 rounded border">
          {s}
        </div>
      ))}
    </div>
  );
}