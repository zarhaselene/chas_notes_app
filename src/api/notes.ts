import fs from "fs/promises";
import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { db } from "../db/db";
import { notes } from "../db/schema";
import { eq } from "drizzle-orm";

// const filePath = "notes.json";

export type Note = {
  id: number;
  title: string;
  body?: string | null;
  // favorite: boolean;
  createdAt: Date;
};

// get all
export const getNotes = createServerFn({ method: "GET" }).handler(async () => {
  console.info("Fetching notes from database...");
  const allNotes = await db.select().from(notes);
  return allNotes;
});

// get one
export const getNote = createServerFn({ method: "GET" })
  .inputValidator((d: number) => d)
  .handler(async ({ data }) => {
    const note = await db
      .select()
      .from(notes)
      .where(eq(notes.id, data))
      .limit(1);

    if (!note.length) throw notFound();
    return note[0];
  });

// add note
export const addNote = createServerFn({ method: "POST" })
  .inputValidator((d: { title: string; body?: string }) => d)
  .handler(async ({ data }) => {
    const result = await db.insert(notes).values({
      title: data.title,
      body: data.body ?? "",
      // favorite: false,
    });

    const insertId = Number(result[0].insertId);
    const newNote = await db
      .select()
      .from(notes)
      .where(eq(notes.id, insertId))
      .limit(1);

    return newNote[0];
  });

// update note
export const updateNote = createServerFn({ method: "POST" })
  .inputValidator(
    (d: { id: number; patch: Partial<Omit<Note, "id" | "createtAt">> }) => d
  )
  .handler(async ({ data }) => {
    const result = await db
      .update(notes)
      .set(data.patch)
      .where(eq(notes.id, data.id));

    if (!result[0].affectedRows) throw notFound();

    const updated = await db
      .select()
      .from(notes)
      .where(eq(notes.id, data.id))
      .limit(1);

    return updated[0];
  });

// delete note
export const deleteNote = createServerFn({ method: "POST" })
  .inputValidator((d: number) => d)
  .handler(async ({ data }) => {
    const result = await db.delete(notes).where(eq(notes.id, data));

    if (!result[0].affectedRows) throw notFound();
    return { ok: true };
  });

// ==================== OLD CODE =========================

// export async function readNotes(): Promise<Note[]> {
//   try {
//     const data = await fs.readFile(filePath, "utf-8");
//     return JSON.parse(data);
//   } catch {
//     const initial: Note[] = [];
//     await writeNotes(initial);
//     return initial;
//   }
// }

// export async function writeNotes(notes: Note[]) {
//   await fs.writeFile(filePath, JSON.stringify(notes, null, 2), "utf-8");
// }

// export const fetchNotes = createServerFn({ method: "GET" }).handler(
//   async () => {
//     console.info("Fetch notes from file...");
//     return await readNotes();
//   }
// );

// export const fetchNote = createServerFn({ method: "GET" })
//   .inputValidator((d: number) => d)
//   .handler(async ({ data }) => {
//     const notes = await readNotes();
//     const note = notes.find((n) => n.id === data);
//     if (!note) throw notFound();
//     return note;
//   });

// export const addNote = createServerFn({ method: "POST" })
//   .inputValidator((d: { title: string; body?: string }) => d)
//   .handler(async ({ data }) => {
//     const notes = await readNotes();
//     const maxId = notes.length ? Math.max(...notes.map((n) => n.id)) : 0;
//     const note = {
//       id: maxId + 1,
//       title: data.title,
//       body: data.body ?? "",
//       // favorite: false,
//     };
//     const updated = [...notes, note];
//     await writeNotes(updated);
//     return note;
//   });

// export const updateNote = createServerFn({ method: "POST" })
//   .inputValidator((d: { id: number; patch: Partial<Note> }) => d)
//   .handler(async ({ data }) => {
//     const notes = await readNotes();
//     const idx = notes.findIndex((n) => n.id === data.id);
//     if (idx === -1) throw notFound();
//     const updatedNote = { ...notes[idx], ...data.patch };
//     notes[idx] = updatedNote;
//     await writeNotes(notes);
//     return updatedNote;
//   });

// export const deleteNote = createServerFn({ method: "POST" })
//   .inputValidator((d: number) => d)
//   .handler(async ({ data }) => {
//     const notes = await readNotes();
//     const idx = notes.findIndex((n) => n.id === data);
//     if (idx === -1) throw notFound();
//     const updated = notes.filter((n) => n.id !== data);
//     await writeNotes(updated);
//     return { ok: true };
//   });
