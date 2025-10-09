import { queryOptions } from "@tanstack/react-query";
import { getNotes, getNote } from "../api/notes";

export const notesListQueryOptions = () =>
  queryOptions({
    queryKey: ["notes"],
    queryFn: () => getNotes(),
  });

export const noteByIdQueryOptions = (id: number) =>
  queryOptions({
    queryKey: ["notes", id],
    queryFn: () => getNote({ data: id }),
  });
