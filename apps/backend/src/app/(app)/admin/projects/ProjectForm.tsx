"use client";

import { useState } from "react";

import { StudioBar, StudioSide } from "@/components/admin/Studio";
import { EditorLayoutField } from "@/components/admin/EditorLayoutField";
import { ImageUploadField } from "@/components/ImageUploadField";
import { RichTextEditor } from "@/components/RichTextEditor";
import { CategoryField } from "@/components/CategoryField";
import { TeamMemberPicker } from "@/components/TeamMemberPicker";

import { createProjectAction, updateProjectAction } from "./actions";

type FormAction = (formData: FormData) => Promise<void>;

type ProjectFormProps = {
  mode: "create" | "edit";
  createAction?: FormAction;
  updateAction?: FormAction;
  /** Lecturer mode: saving submits the project for admin review. */
  forReview?: boolean;
  /** A lecturer an admin has trusted with the HTML mode. */
  htmlAllowed?: boolean;
  defaultStatus?: string;
  initial?: {
    categories?: string[];
    teamMembers?: string[];
    _id: string;
    title: string;
    description: string;
    cardTitle?: string;
    cardSummary?: string;
    /** The public page of this project uses a designed layout; undefined when it has none. */
    editorLayout?: boolean;
    content: string;
    status: string;
    image?: string;
    publishedAt?: string;
    publishedAtManual?: boolean;
  };
};

function toDateInputValue(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

/** Full-page project editor - same layout family as News/Research (§2 of the eval doc). */
export function ProjectForm({
  mode,
  initial,
  defaultStatus,
  createAction = createProjectAction,
  updateAction = updateProjectAction,
  forReview = false,
  htmlAllowed = false,
}: ProjectFormProps) {
  const [status, setStatus] = useState(initial?.status ?? defaultStatus ?? "planned");
  const [dateMode, setDateMode] = useState<"auto" | "manual">(initial?.publishedAtManual ? "manual" : "auto");
  const [manualDate, setManualDate] = useState(toDateInputValue(initial?.publishedAt));
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [cover, setCover] = useState(initial?.image ?? "");

  const checklist = [
    { label: "Title", done: title.trim().length > 0 },
    { label: "Short description", done: description.trim().length > 0 },
    { label: "Content", done: (initial?.content ?? "").trim().length > 0 },
    { label: "Cover image", done: cover.length > 0 },
  ];
  const doneCount = checklist.filter((c) => c.done).length;

  return (
    <form action={mode === "edit" ? updateAction : createAction} className="studio">
      {mode === "edit" && initial && <input type="hidden" name="id" value={initial._id} />}
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="dateMode" value={dateMode} />
      <input type="hidden" name="publishedAtManual" value={manualDate} />

      <StudioBar href={forReview ? "/dosen/projects" : "/admin/projects"} section="Projects" title={title} save={forReview ? "Submit for review" : mode === "edit" ? "Save changes" : "Create project"} />

      <div className="admin2-editor-grid">
        <div className="studio-canvas">
          <section className="admin2-section studio-head">
            <div className="admin2-field">
              <label htmlFor="title">
                Title<span className="req">*</span>
              </label>
              <input id="title" name="title" type="text" required maxLength={200} placeholder="Project name" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="admin2-field">
              <label htmlFor="description">
                Short description<span className="req">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                required
                rows={3}
                placeholder="One or two sentences shown on cards"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            {!forReview && (
              <>
                <div className="admin2-field">
                  <label htmlFor="cardTitle">
                    Card title <span style={{ fontWeight: 400, color: "#6b7573" }}>(optional, one short line for the list cards)</span>
                  </label>
                  <input id="cardTitle" name="cardTitle" type="text" maxLength={60} defaultValue={initial?.cardTitle} placeholder="e.g. NOTAM AI Generator (leave empty to use the title without its version)" />
                </div>
                <div className="admin2-field">
                  <label htmlFor="cardSummary">
                    Card summary <span style={{ fontWeight: 400, color: "#6b7573" }}>(optional, one or two sentences, up to 160 characters)</span>
                  </label>
                  <textarea id="cardSummary" name="cardSummary" rows={2} maxLength={160} defaultValue={initial?.cardSummary} placeholder="Shown on the cards instead of the long short description" />
                </div>
              </>
            )}
          </section>

          <section className="admin2-section studio-body" style={{ padding: 0 }}>
            <div className="admin2-panel-toolbar" style={{ padding: "18px 28px" }}>
              <h2>Content</h2>
            </div>
            <div style={{ padding: "0 28px 28px" }}>
              {!forReview && initial?.editorLayout !== undefined && <EditorLayoutField defaultChecked={initial?.editorLayout} />}
              <RichTextEditor allowHtml={!forReview || htmlAllowed} name="content" defaultValue={initial?.content} placeholder="Goals, team, results, links…" minHeight={320} required />
            </div>
          </section>
        </div>

        <StudioSide tabs={["details", "organise"]}>
          <section data-tab="organise" className="admin2-section pad-sm">
            <h2>Categories</h2>
            <CategoryField kind="project" defaultValue={initial?.categories} />
          </section>

          <section data-tab="organise" className="admin2-section pad-sm">
            <h2>Team members</h2>
            <p style={{ margin: "0 0 10px", fontSize: 13, color: "#5b6664" }}>Siapa yang mengerjakan ini. Karya ini akan tampil di profil mereka.</p>
            <TeamMemberPicker defaultValue={initial?.teamMembers} />
          </section>

          <section data-tab="details" className="admin2-section pad-sm">
            <h2>Stage</h2>
            <div className="admin2-radio-group" role="radiogroup" aria-label="Status">
              {(["planned", "ongoing", "completed"] as const).map((s) => (
                <button key={s} type="button" className={status === s ? "active" : ""} onClick={() => setStatus(s)}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
            {forReview && <p style={{ margin: "10px 0 0", fontSize: 13, lineHeight: 1.55, color: "#5b6664" }}>An admin reviews it before it goes live.</p>}
            {!forReview && (
              <div className="admin2-field" style={{ marginTop: 16 }}>
                <label>Publish date</label>
                <div className="admin2-radio-group" role="radiogroup" aria-label="Publish date mode">
                  <button type="button" className={dateMode === "auto" ? "active" : ""} onClick={() => setDateMode("auto")}>
                    Automatic
                  </button>
                  <button type="button" className={dateMode === "manual" ? "active" : ""} onClick={() => setDateMode("manual")}>
                    Manual
                  </button>
                </div>
                {dateMode === "auto" ? (
                  <p style={{ margin: "8px 0 0", fontSize: 12.5, color: "#6b7573" }}>Uses the moment this project is saved.</p>
                ) : (
                  <input type="date" aria-label="Publish date" style={{ marginTop: 8 }} value={manualDate} onChange={(e) => setManualDate(e.target.value)} />
                )}
              </div>
            )}
          </section>

          <section data-tab="details" className="admin2-section pad-sm">
            <h2>Cover image</h2>
            <ImageUploadField name="image" label="" defaultValue={cover} onChangeUrl={setCover} hint="16:9 works best - PNG, JPG or WEBP" />
          </section>

          <section className="admin2-section pad-sm">
            <div style={{ display: "flex", alignItems: "center" }}>
              <h2>Ready to publish?</h2>
              <span style={{ marginLeft: "auto", fontSize: 13, fontWeight: 700, color: "#7a4a12" }}>
                {doneCount} / {checklist.length}
              </span>
            </div>
            <ul className="admin2-checklist">
              {checklist.map((c) => (
                <li key={c.label} className={c.done ? "done" : ""}>
                  {c.done ? (
                    <span className="dot-done">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12l5 5 9-10" />
                      </svg>
                    </span>
                  ) : (
                    <span className="dot-todo" />
                  )}
                  {c.label}
                </li>
              ))}
            </ul>
          </section>

        </StudioSide>
      </div>
    </form>
  );
}
