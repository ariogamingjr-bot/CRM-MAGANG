import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export default async function TodosPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: todos, error } = await supabase.from("todos").select();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-sm border border-border">
        <h1 className="text-lg font-semibold text-foreground mb-4">
          Supabase Test: Todos
        </h1>

        {error ? (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-md text-xs mb-4">
            <p className="font-semibold">Info dari Supabase:</p>
            <p>{error.message}</p>
            <p className="mt-1 text-muted-foreground">
              (Jika tabel <code>todos</code> belum dibuat di Supabase SQL Editor, buat tabel dengan kolom <code>id</code> dan <code>name</code>).
            </p>
          </div>
        ) : (
          <ul className="space-y-2 text-sm">
            {todos?.map((todo: { id: string | number; name: string }) => (
              <li key={todo.id} className="p-2 bg-gray-50 rounded border">
                {todo.name}
              </li>
            ))}
            {(!todos || todos.length === 0) && (
              <p className="text-xs text-muted-foreground">
                Tabel todos kosong atau belum ada data.
              </p>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

