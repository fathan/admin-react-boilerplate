import { http } from "msw";

import type { CreateRolePayload, RoleItem, RoleOption } from "@/types/role.types";
import { API_URL, failure, paginate, success, withSession } from "./helpers";
import { mockRoles, setMockRoles, type MockRole } from "./roleStore";
import { mockUsers } from "./users";

const URL = `${API_URL}/cms/roles`;

const toResponse = (role: MockRole): RoleItem => ({
  ...role,
  users_count: mockUsers.filter((user) => user.role === role.name).length,
});
const find = (id: unknown) => mockRoles.find((role) => role.id === Number(id));
const notFound = () => failure(404, "Role not found.");

const refuseLabel = (label: string | undefined, exceptId?: number) => {
  const isTaken = mockRoles.some((role) => role.id !== exceptId && role.label.toLowerCase() === label?.trim().toLowerCase());
  const message = "The label has already been taken.";
  return isTaken ? failure(422, message, { label: [message] }) : undefined;
};

const toName = (label: string) => label.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const roleHandlers = [
  // Harus sebelum `/:id`, karena handler dicocokkan dari atas
  http.get(
    `${URL}/options`,
    withSession(
      () => success(mockRoles.map(({ name, label, permissions }): RoleOption => ({ name, label, permissions }))),
      ["users.view"]
    )
  ),

  http.get(
    URL,
    withSession(({ request }) => success(paginate(request, mockRoles.map(toResponse), ["label", "description"])), ["roles.view"])
  ),

  http.get(
    `${URL}/:id`,
    withSession(({ params }) => {
      const role = find(params["id"]);
      return role ? success(toResponse(role)) : notFound();
    }, ["roles.view"])
  ),

  http.post(
    URL,
    withSession(async ({ request }) => {
      const { label, description, permissions } = (await request.json()) as CreateRolePayload;
      const refusal = refuseLabel(label);
      if (refusal) return refusal;

      const role: MockRole = {
        id: Math.max(...mockRoles.map(({ id }) => id)) + 1,
        name: toName(label),
        label,
        description,
        permissions,
        is_system: false,
        created_at: new Date().toISOString(),
      };
      setMockRoles([...mockRoles, role]);
      return success(toResponse(role), "Role created", 201);
    }, ["roles.create"])
  ),

  http.put(
    `${URL}/:id`,
    withSession(async ({ params, request }) => {
      const role = find(params["id"]);
      if (!role) return notFound();
      if (role.name === "superadmin") return failure(403, "The superadmin role cannot be changed.");

      const { label = role.label, description = role.description, permissions = role.permissions } =
        (await request.json()) as Partial<CreateRolePayload>;
      const refusal = refuseLabel(label, role.id);
      if (refusal) return refusal;

      const updated = { ...role, label, description, permissions };
      setMockRoles(mockRoles.map((item) => (item.id === role.id ? updated : item)));
      return success(toResponse(updated), "Role updated");
    }, ["roles.update"])
  ),

  http.delete(
    `${URL}/:id`,
    withSession(({ params }) => {
      const role = find(params["id"]);
      if (!role) return notFound();
      if (role.is_system) return failure(403, "System roles cannot be deleted.");
      if (toResponse(role).users_count > 0) return failure(409, "This role is still used by some users.");

      setMockRoles(mockRoles.filter(({ id }) => id !== role.id));
      return success(null, "Role deleted");
    }, ["roles.delete"])
  ),
];
