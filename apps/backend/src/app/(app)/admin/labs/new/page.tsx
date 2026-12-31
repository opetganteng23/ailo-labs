import Link from "next/link";

import { LabForm } from "../LabForm";

export default function AdminLabNewPage() {
  return (
    <div>
      <div className="admin2-crumb">
        <Link href="/admin/labs" style={{ color: "#5b6664", fontWeight: 500 }}>
          Labs
        </Link>
        <span>/</span>
        <span style={{ color: "#15201f", fontWeight: 600 }}>Add lab</span>
      </div>
      <LabForm mode="create" />
    </div>
  );
}
