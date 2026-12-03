export function AnnotationAppliedPatch({
  box,
  text,
}: {
  box: { left: number; top: number; height: number };
  text: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        left: box.left,
        top: box.top,
        minHeight: box.height + 4,
        zIndex: 10,
        padding: "2px 4px",
        background: "#ffffff",
        color: "#111111",
        lineHeight: 1.4,
        borderRadius: 3,
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        pointerEvents: "none",
      }}
    >
      {text}
    </div>
  );
}
