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
    <div className="space-y-2">
      <h4 className="text-xl font-bold">Edit Note</h4>

      <div>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border p-1"
        />
      </div>

      <div>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="border p-1"
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={() =>
            updateMutation.mutate({ id: noteId, patch: { title, body } })
          }
          className="px-3 py-1 bg-green-600 text-white"
          disabled={updateMutation.status === "pending"}
        >
          {updateMutation.status === "pending" ? "Saving..." : "Save"}
        </button>

        <button
          onClick={() => deleteMutation.mutate(noteId)}
          className="px-3 py-1 bg-red-600 text-white"
          disabled={deleteMutation.status === "pending"}
        >
          {deleteMutation.status === "pending" ? "Deleting..." : "Delete"}
        </button>
      </div>

      <div>
        <Link to="/notes" className="text-blue-800 hover:text-blue-600">
          Back
        </Link>
      </div>
    </div>
  );
}
