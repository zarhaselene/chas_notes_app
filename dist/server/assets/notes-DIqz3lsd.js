import { a as createServerRpc, c as createServerFn } from "../server.js";
import fs from "fs/promises";
import { notFound } from "@tanstack/react-router";
import "@tanstack/history";
import "@tanstack/router-core/ssr/client";
import "@tanstack/router-core";
import "node:async_hooks";
import "@tanstack/router-core/ssr/server";
import "h3-v2";
import "tiny-invariant";
import "seroval";
import "react/jsx-runtime";
import "@tanstack/react-router/ssr/server";
const filePath = "notes.json";
const fetchNotes_createServerFn_handler = createServerRpc("ec48fbfff8f261b4c15b104ec8f7b5514956d4acd6d70674f033da682d6bf55b", (opts, signal) => {
  return fetchNotes.__executeServer(opts, signal);
});
const fetchNote_createServerFn_handler = createServerRpc("986dd301423e077df24aebf830797785e63baf18aa5743514a6e3f907032b2d4", (opts, signal) => {
  return fetchNote.__executeServer(opts, signal);
});
const addNote_createServerFn_handler = createServerRpc("885fe1640f5b56264929b6b95c887780fdd68408e6ba0cf293819be676d91bb8", (opts, signal) => {
  return addNote.__executeServer(opts, signal);
});
const updateNote_createServerFn_handler = createServerRpc("0cbedc4a44b3204ff5a5a4d9a95bda73f50fecb7a1b7b1296ee050eaa65d799d", (opts, signal) => {
  return updateNote.__executeServer(opts, signal);
});
const deleteNote_createServerFn_handler = createServerRpc("e22229fe5c9b23891b6e28fa35d6630648929e6c862b4a1e18d4307cceeb5fe3", (opts, signal) => {
  return deleteNote.__executeServer(opts, signal);
});
async function readNotes() {
  try {
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch {
    const initial = [];
    await writeNotes(initial);
    return initial;
  }
}
async function writeNotes(notes) {
  await fs.writeFile(filePath, JSON.stringify(notes, null, 2), "utf-8");
}
const fetchNotes = createServerFn({
  method: "GET"
}).handler(fetchNotes_createServerFn_handler, async () => {
  console.info("Fetch notes from file...");
  return await readNotes();
});
const fetchNote = createServerFn({
  method: "GET"
}).inputValidator((d) => d).handler(fetchNote_createServerFn_handler, async ({
  data
}) => {
  const notes = await readNotes();
  const note = notes.find((n) => n.id === data);
  if (!note) throw notFound();
  return note;
});
const addNote = createServerFn({
  method: "POST"
}).inputValidator((d) => d).handler(addNote_createServerFn_handler, async ({
  data
}) => {
  const notes = await readNotes();
  const maxId = notes.length ? Math.max(...notes.map((n) => n.id)) : 0;
  const note = {
    id: maxId + 1,
    title: data.title,
    body: data.body ?? "",
    favorite: false
  };
  const updated = [...notes, note];
  await writeNotes(updated);
  return note;
});
const updateNote = createServerFn({
  method: "POST"
}).inputValidator((d) => d).handler(updateNote_createServerFn_handler, async ({
  data
}) => {
  const notes = await readNotes();
  const idx = notes.findIndex((n) => n.id === data.id);
  if (idx === -1) throw notFound();
  const updatedNote = {
    ...notes[idx],
    ...data.patch
  };
  notes[idx] = updatedNote;
  await writeNotes(notes);
  return updatedNote;
});
const deleteNote = createServerFn({
  method: "POST"
}).inputValidator((d) => d).handler(deleteNote_createServerFn_handler, async ({
  data
}) => {
  const notes = await readNotes();
  const idx = notes.findIndex((n) => n.id === data);
  if (idx === -1) throw notFound();
  const updated = notes.filter((n) => n.id !== data);
  await writeNotes(updated);
  return {
    ok: true
  };
});
export {
  addNote_createServerFn_handler,
  deleteNote_createServerFn_handler,
  fetchNote_createServerFn_handler,
  fetchNotes_createServerFn_handler,
  updateNote_createServerFn_handler
};
