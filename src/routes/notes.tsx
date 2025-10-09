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
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <section className="md:col-span-2 bg-white dark:bg-gray-800 rounded-lg border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold">Notes</h3>
            <div className="text-sm text-gray-500">
              {notesQuery.data.length} items
            </div>
          </div>

          <ul className="space-y-2">
            {notesQuery.data.map((note) => (
              <li key={note.id}>
                <Link
                  to="/notes/$id"
                  params={{ id: String(note.id) } as any}
                  className="block p-3 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 border hover:border-gray-200"
                  activeProps={{ className: "bg-gray-100 dark:bg-gray-700" }}
                >
                  <div className="font-medium">{note.title}</div>
                  {note.body ? (
                    <div className="text-sm text-gray-500 mt-1 line-clamp-2">
                      {note.body}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-400 mt-1">(no body)</div>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <aside className="bg-white dark:bg-gray-800 rounded-lg border p-6 shadow-sm">
          <h4 className="text-lg font-semibold mb-2">Add Note</h4>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim()) return;
              mutation.mutate({ title: title.trim(), body: body.trim() });
              setTitle("");
              setBody("");
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border rounded px-3 py-2 bg-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Body</label>
              <textarea
                placeholder="Body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full border rounded px-3 py-2 bg-transparent h-28"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!title.trim() || mutation.isPending}
                className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
              >
                {mutation.isPending ? "Adding..." : "Add"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTitle("");
                  setBody("");
                }}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded"
              >
                Clear
              </button>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
}
