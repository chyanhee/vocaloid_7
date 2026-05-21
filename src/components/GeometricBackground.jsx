const shapes = [
  { type: "square", className: "left-[4%] top-[8%] h-24 w-24 rotate-12", delay: "0s" },
  { type: "triangle", className: "left-[34%] top-[4%] h-24 w-28 rotate-[18deg]", delay: "1.1s" },
  { type: "square", className: "right-[16%] top-[14%] h-36 w-36 rotate-45", delay: "2s" },
  { type: "prism", className: "right-[6%] top-[38%] h-52 w-40 rotate-12", delay: "0.7s" },
  { type: "triangle", className: "left-[48%] bottom-[18%] h-32 w-40 -rotate-12", delay: "2.8s" },
  { type: "square", className: "left-[14%] bottom-[16%] h-28 w-28 -rotate-12", delay: "1.8s" },
  { type: "prism", className: "left-[61%] top-[56%] h-28 w-44 -rotate-[22deg]", delay: "3.4s" },
];

export default function GeometricBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[radial-gradient(circle_at_24%_20%,rgba(255,255,255,0.45),transparent_24%),linear-gradient(135deg,#20d9e0_0%,#15bdd1_38%,#4fe7cf_68%,#2ac5df_100%)]">
      <div className="scanlines absolute inset-0 opacity-30" />
      <div className="diagonal-grid absolute inset-0 opacity-60" />
      <div className="dot-field absolute inset-0 opacity-55" />

      {shapes.map((shape, index) => (
        <span
          aria-hidden="true"
          className={`geo-shape geo-${shape.type} absolute ${shape.className}`}
          style={{ animationDelay: shape.delay }}
          key={`${shape.type}-${index}`}
        />
      ))}

      <div className="absolute -right-16 -top-16 h-96 w-96 rounded-full border-[34px] border-white/20" />
      <div className="absolute bottom-28 right-[31%] h-1 w-[46rem] -rotate-[22deg] bg-white/40 shadow-[0_0_24px_rgba(255,255,255,0.55)]" />
      <div className="absolute bottom-10 left-[22%] h-2 w-80 -rotate-[22deg] bg-fuchsia-300/55" />
    </div>
  );
}
