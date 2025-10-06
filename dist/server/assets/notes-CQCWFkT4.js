import { jsxs, jsx } from "react/jsx-runtime";
import { useQueryClient, useSuspenseQuery, useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { n as notesListQueryOptions, a as addNote } from "./router-DXVGiNHR.js";
import { useState } from "react";
import "@tanstack/react-router-ssr-query";
import "@tanstack/react-query-devtools";
import "@tanstack/react-router-devtools";
import "../server.js";
import "@tanstack/history";
import "@tanstack/router-core/ssr/client";
import "@tanstack/router-core";
import "node:async_hooks";
import "@tanstack/router-core/ssr/server";
import "h3-v2";
import "tiny-invariant";
import "seroval";
import "@tanstack/react-router/ssr/server";
import "fs/promises";
import "redaxios";
function NotesComponent() {
  const qc = useQueryClient();
  const notesQuery = useSuspenseQuery(notesListQueryOptions());
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const mutation = useMutation({
    mutationFn: (data) => addNote({
      data
    }),
    onMutate: async (newNote) => {
      await qc.cancelQueries({
        queryKey: ["notes"]
      });
      const previous = qc.getQueryData(["notes"]);
      qc.setQueryData(["notes"], (old) => {
        const temp = {
          id: Date.now() * -1,
          title: newNote.title,
          body: newNote.body ?? "",
          favorite: false
        };
        return [...old ?? [], temp];
      });
      return {
        previous
      };
    },
    onError: (_err, _newNote, context) => {
      if (context?.previous) qc.setQueryData(["notes"], context.previous);
    },
    onSettled: () => {
      qc.invalidateQueries({
        queryKey: ["notes"]
      });
    }
  });
  return /* @__PURE__ */ jsxs("div", { className: "p-2 flex gap-4", children: [
    /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold", children: "Notes" }),
      /* @__PURE__ */ jsx("ul", { className: "list-disc pl-4", children: notesQuery.data.map((note) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/notes/$id", params: {
        id: String(note.id)
      }, className: "text-blue-800 hover:text-blue-600", activeProps: {
        className: "text-black font-bold"
      }, children: note.title }) }, note.id)) })
    ] }),
    /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("h4", { className: "font-bold", children: "Add Note" }),
      /* @__PURE__ */ jsxs("form", { onSubmit: (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        mutation.mutate({
          title: title.trim(),
          body: body.trim()
        });
        setTitle("");
        setBody("");
      }, children: [
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("input", { placeholder: "Title", value: title, onChange: (e) => setTitle(e.target.value), className: "border p-1" }) }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("textarea", { placeholder: "Body", value: body, onChange: (e) => setBody(e.target.value), className: "border p-1 mt-1" }) }),
        /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("button", { type: "submit", disabled: !title.trim() || mutation.isPending, className: "mt-2 px-3 py-1 bg-blue-600 text-white disabled:opacity-50", children: mutation.isPending ? "Adding..." : "Add" }) })
      ] })
    ] })
  ] });
}
export {
  NotesComponent as component
};
