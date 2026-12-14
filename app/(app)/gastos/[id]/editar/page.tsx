import { notFound } from "next/navigation";
import ExpenseForm from "@/components/ExpenseForm";
import PageHeader from "@/components/PageHeader";
import { sql } from "@/lib/db";
import { updateExpense } from "../../actions";

export default async function EditExpensePage({ params }: PageProps<"/gastos/[id]/editar">) {
  const id = Number((await params).id);
  const [[expense], properties] = await Promise.all([
    sql`select property_id, to_char(date, 'YYYY-MM-DD') as date, amount, currency, category, notes
        from expenses where id = ${id}`,
    sql`select id, name from properties order by id`,
  ]);
  if (!expense) notFound();

  return (
    <>
      <PageHeader eyebrow="Gastos" title="Editar gasto" />
      <div className="card p-6">
        <ExpenseForm
          action={updateExpense.bind(null, id)}
          properties={properties as { id: number; name: string }[]}
          defaults={expense}
          submitLabel="Guardar cambios"
        />
      </div>
    </>
  );
}
