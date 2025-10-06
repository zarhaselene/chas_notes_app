import {
  useSuspenseQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { notesListQueryOptions } from "../utils/notes";
import { addNote } from "../api/notes";
import { useState } from "react";

export const Route = createFileRoute("/notes")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(notesListQueryOptions());
  },
  component: NotesComponent,
});

function NotesComponent() {
  const qc = useQueryClient();
  const notesQuery = useSuspenseQuery(notesListQueryOptions());
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const mutation = useMutation({
    mutationFn: (data: { title: string; body?: string }) => addNote({ data }),
    onMutate: async (newNote) => {
      await qc.cancelQueries({ queryKey: ["notes"] });
      const previous = qc.getQueryData<Awaited<ReturnType<typeof addNote>>[]>([
        "notes",
      ]);
      // optimistic: append a temp note with negative id
      qc.setQueryData(["notes"], (old: any[] | undefined) => {
        const temp = {
          id: Date.now() * -1,
          title: newNote.title,
          body: newNote.body ?? "",
          favorite: false,
        };
        return [...(old ?? []), temp];
      });
      return { previous };
    },
    onError: (_err, _newNote, context: any) => {
      if (context?.previous) qc.setQueryData(["notes"], context.previous);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  return (
    <div className="p-2 flex gap-4">
      <div>
        <h3 className="text-lg font-bold">Notes</h3>
        <ul className="list-disc pl-4">
          {notesQuery.data.map((note) => (
            <li key={note.id}>
              <Link
                to="/notes/$id"
                params={{ id: String(note.id) } as any}
                className="text-blue-800 hover:text-blue-600"
                activeProps={{ className: "text-black font-bold" }}
              >
                {note.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="font-bold">Add Note</h4>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            mutation.mutate({ title: title.trim(), body: body.trim() });
            setTitle("");
            setBody("");
          }}
        >
          <div>
            <input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border p-1"
            />
          </div>
          <div>
            <textarea
              placeholder="Body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="border p-1 mt-1"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={!title.trim() || mutation.isPending}
              className="mt-2 px-3 py-1 bg-blue-600 text-white disabled:opacity-50"
            >
              {mutation.isPending ? "Adding..." : "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
