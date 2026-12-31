/** Shown for the few projects and services whose public page has a designed layout of its own. */
export function EditorLayoutField({ defaultChecked }: { defaultChecked?: boolean }) {
  return (
    <label style={{ display: "flex", flexDirection: "row", alignItems: "flex-start", gap: 10, margin: "0 0 14px", fontSize: 14, fontWeight: 500 }}>
      <input type="checkbox" name="editorLayout" defaultChecked={defaultChecked} style={{ marginTop: 3 }} />
      <span>
        Show the content below on the public page
        <span style={{ display: "block", fontSize: 12.5, fontWeight: 400, color: "#4b575c" }}>This page currently has a designed layout with its own text, so changes made here only appear once this is ticked.</span>
      </span>
    </label>
  );
}
