import {
  useSuspenseQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { noteByIdQueryOptions } from "../utils/notes";
import { updateNote, deleteNote } from "../api/notes";
import { useState } from "react";

export const Route = createFileRoute("/notes_/$id")({
  loader: async ({ params: { id }, context }) => {
    const noteId = Number(id);
    const data = await context.queryClient.ensureQueryData(
      noteByIdQueryOptions(noteId)
    );
    return { title: data.title };
  },
  component: NoteComponent,
});

function NoteComponent() {
  const { id } = Route.useParams();
  const noteId = Number(id);
  const qc = useQueryClient();
  const navigate = useNavigate();

  const noteQuery = useSuspenseQuery(noteByIdQueryOptions(noteId));
  const [title, setTitle] = useState(noteQuery.data.title);
  const [body, setBody] = useState(noteQuery.data.body ?? "");

  const updateMutation = useMutation({
    mutationFn: (patch: { id: number; patch: any }) =>
      updateNote({ data: patch }),
    onMutate: async (variables) => {
      await qc.cancelQueries({ queryKey: ["notes", noteId] });
      const previous = qc.getQueryData(["notes", noteId]);
      qc.setQueryData(["notes", noteId], (old: any) => ({
        ...old,
        ...variables.patch,
      }));
      qc.setQueryData(["notes"], (old: any[]) =>
        old?.map((n) =>
          n.id === variables.id ? { ...n, ...variables.patch } : n
        )
      );
      return { previous };
    },
    onError: (_err, _vars, context: any) => {
      if (context?.previous)
        qc.setQueryData(["notes", noteId], context.previous);
      qc.invalidateQueries({ queryKey: ["notes"] });
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["notes"] });
      qc.invalidateQueries({ queryKey: ["notes", noteId] });
      navigate({ to: "/notes" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteNote({ data: id }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notes"] });
      navigate({ to: "/notes" });
    },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white dark:bg-gray-800 rounded-lg border p-6 shadow-sm space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h4 className="text-xl font-bold">Edit Note</h4>
            <div className="text-sm text-gray-500">ID: {noteId}</div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded px-3 py-2 bg-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Body</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full border rounded px-3 py-2 bg-transparent h-40"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() =>
              updateMutation.mutate({ id: noteId, patch: { title, body } })
            }
            className="px-4 py-2 bg-green-600 text-white rounded"
            disabled={updateMutation.status === "pending"}
          >
            {updateMutation.status === "pending" ? "Saving..." : "Save"}
          </button>

          <button
            onClick={() => deleteMutation.mutate(noteId)}
            className="px-4 py-2 bg-red-600 text-white rounded"
            disabled={deleteMutation.status === "pending"}
          >
            {deleteMutation.status === "pending" ? "Deleting..." : "Delete"}
          </button>

          <Link
            to="/notes"
            className="px-3 py-2 text-sm text-blue-800 hover:text-blue-600 self-center"
          >
            Back
          </Link>
        </div>
      </div>
    </div>
  );
}
