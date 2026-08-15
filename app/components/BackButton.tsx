export function BackButton({
  onClick,
  label = "이전으로",
}: {
  onClick: () => void;
  label?: string;
}) {
  return (
    <button className="back-button" type="button" onClick={onClick}>
      <span aria-hidden="true">←</span> {label}
    </button>
  );
}
