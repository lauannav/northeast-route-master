<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture
- Admin pages live under `src/routes/_authenticated/` and reuse `EntityPage` (config-driven CRUD) — keeps modules consistent.
- EntityPage supports an opt-in stacked layout for budgets, placing actions in the header and details below at full width — prevents payment summaries from competing with edit/delete controls without changing other modules.
- Every app table is scoped by `owner_id = auth.uid()` RLS; roles (admin/motorista/cliente) live in `public.user_roles` with `has_role()` — first signup becomes admin, later signups default to cliente. Role-specific access is not yet enforced in pages.
