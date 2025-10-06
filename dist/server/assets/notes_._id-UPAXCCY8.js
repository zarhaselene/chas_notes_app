import { jsxs, jsx } from "react/jsx-runtime";
import { useQueryClient, useSuspenseQuery, useMutation } from "@tanstack/react-query";
import { useNavigate, Link } from "@tanstack/react-router";
import { e as Route, f as noteByIdQueryOptions, g as updateNote, h as deleteNote } from "./router-DXVGiNHR.js";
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
function NoteComponent() {
  const {
    id
  } = Route.useParams();
  const noteId = Number(id);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const noteQuery = useSuspenseQuery(noteByIdQueryOptions(noteId));
  const [title, setTitle] = useState(noteQuery.data.title);
  const [body, setBody] = useState(noteQuery.data.body ?? "");
  const updateMutation = useMutation({
    mutationFn: (patch) => updateNote({
      data: patch
    }),
    onMutate: async (variables) => {
      await qc.cancelQueries({
        queryKey: ["notes", noteId]
      });
      const previous = qc.getQueryData(["notes", noteId]);
      qc.setQueryData(["notes", noteId], (old) => ({
        ...old,
        ...variables.patch
      }));
      qc.setQueryData(["notes"], (old) => old?.map((n) => n.id === variables.id ? {
        ...n,
        ...variables.patch
      } : n));
      return {
        previous
      };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) qc.setQueryData(["notes", noteId], context.previous);
      qc.invalidateQueries({
        queryKey: ["notes"]
      });
    },
    onSettled: () => {
      qc.invalidateQueries({
        queryKey: ["notes"]
      });
      qc.invalidateQueries({
        queryKey: ["notes", noteId]
      });
    }
  });
  const deleteMutation = useMutation({
    mutationFn: (id2) => deleteNote({
      data: id2
    }),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: ["notes"]
      });
      navigate({
        to: "/notes"
      });
    }
  });
  return /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
    /* @__PURE__ */ jsx("h4", { className: "text-xl font-bold", children: "Edit Note" }),
    /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("input", { value: title, onChange: (e) => setTitle(e.target.value), className: "border p-1" }) }),
    /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("textarea", { value: body, onChange: (e) => setBody(e.target.value), className: "border p-1" }) }),
    /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsx("button", { onClick: () => updateMutation.mutate({
        id: noteId,
        patch: {
          title,
          body
        }
      }), className: "px-3 py-1 bg-green-600 text-white", disabled: updateMutation.status === "pending", children: updateMutation.status === "pending" ? "Saving..." : "Save" }),
      /* @__PURE__ */ jsx("button", { onClick: () => deleteMutation.mutate(noteId), className: "px-3 py-1 bg-red-600 text-white", disabled: deleteMutation.status === "pending", children: deleteMutation.status === "pending" ? "Deleting..." : "Delete" })
    ] }),
    /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(Link, { to: "/notes", className: "text-blue-800 hover:text-blue-600", children: "Back" }) })
  ] });
}
export {
  NoteComponent as component
};
